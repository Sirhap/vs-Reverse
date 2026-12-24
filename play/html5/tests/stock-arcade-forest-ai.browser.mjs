import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-candidate-ai.mjs",url).href);
 const rows=await p.evaluate(async()=>{
  const {sampleArcadeForestNeutral:sample,sampleArcadeCandidateNeutral:old,readArcadeForestNeutralGrant:grant}=await import("./stock-arcade-candidate-ai.mjs");
  const {loadOriginalMode40SenlinPack}=await import("./original-mode40-senlin-resources.mjs");
  const {ARCADE_ENEMY_GUARD_PROFILES,createStockGuard,pollStockGuard}=await import("./stock-guard.mjs");
  const {resolveStagePosition}=await import("./xianshi-stage.mjs"),map=await loadOriginalMode40SenlinPack({id:"senlin"});
  const out={};for(const [id,[actor,swing,follow,end]] of Object.entries({kakashi:[642,140,148,153],lee:[472,148,154,160],neji:[539,122,128,133]})){
   function fixture(x=526,face=-1){
    const actorPos=(x,facing)=>resolveStagePosition({x,y:317.85,facing,alive:true,frame:1,isAllowBeHit:true,actionState:0,pose:"idle",energy:100,qi:0,isFighter:true,vecX:0,vecY:0},{stage:map.stage});
    return {level:1,map,cpu:{...actorPos(550,face),id,actorSymbol:actor},target:{...actorPos(x,-face),id:"ichigo",actorSymbol:642},moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.99};
   }
   const f=fixture();f.cpu.qi=300;const a=sample(f),j1=fixture();let i=0;j1.rng=()=>i++===1?0:.99;
   const pick=sample(j1);const seq=(frame,actionState)=>{const f=fixture();Object.assign(f.cpu,{frame,actionState,pose:"j1",qi:300});return sample(f).draws.filter(x=>["attack","zhao1","zhao2","bisha","bishaUp","bishaSuper"].includes(x.key)).map(x=>x.key);};
   let badDraws=0;const reject=[];for(const change of [f=>f.map={...map},f=>f.cpu.platformContact={...f.cpu.platformContact},f=>f.cpu.y+=.01,f=>f.target.platformContact=map.stage.floors[0],f=>f.cpu.isTouchBottom=true,f=>f.level=2,f=>f.cpu.id="sasuke",f=>f.cpu.actionState=15,f=>f.cpu.x=f.cpu.platformContact.xTo]){
    const f=fixture();change(f);f.rng=()=>{badDraws++;return 0;};reject.push(sample(f)===null);
   }
   function drop(x,pose){const a=fixture(x);Object.assign(a.cpu,{pose,frame:pose==="walk"?10:1});const keys=sample(a).draws.map(x=>x.key);let i=0;a.rng=()=>keys[i++]==="jumpDown"?0:.99;return sample(a).action;}
   let guard=null;
   if(id!=="neji"){
     const p=ARCADE_ENEMY_GUARD_PROFILES[id],f=fixture();f.cpu={...f.cpu,...createStockGuard({...f.cpu,grounded:true},{profile:p}),
       active:"guard",pose:"guard",frame:p.hold,actionState:20};
     // The source controller abandons moving pursuit and samples the strictly >1 direction test while defending.
     f.moveFrame=35;f.defenseWasHeld=true;
     const keys=sample(f).draws.map(x=>x.key);
     let n=0;f.rng=()=>["guardTurn","heldDefense"].includes(keys[n++])?.09:.99;
     const kept=sample(f);const close=fixture(549);close.cpu={...f.cpu};close.moveFrame=f.moveFrame;close.defenseWasHeld=f.defenseWasHeld;let m=0;close.rng=()=>["guardTurn","heldDefense"].includes(keys[m++])?.09:.99;
     const tangent=sample(close);
     guard={keys,turn:[kept.action,kept.left,kept.right,kept.nextMoveFrame],tangent:[tangent.left,tangent.right],
       source:pollStockGuard(createStockGuard({...fixture().cpu,grounded:true},{profile:p}),{down:true}).dampingX};
   }
   out[id]={guard,box:grant(id,"attack").body,up:grant(id,"bishaUp")?.frame??null,primary:pick.action,frame:pick.frame,far:sample(fixture(850)).inRange.attack,mirror:sample(fixture(574,1)).inRange.attack,
     seq:[seq(swing,10),seq(follow,10),seq(end,40)],supers:a.draws.filter(x=>x.key.startsWith("bisha")).map(x=>x.key),drop:[drop(526,"idle"),drop(526,"walk"),drop(850,"idle")],
     badDraws,reject,old:old(f)===null};
  }
  map.dispose();return out;
 });
 for(const [id,[start,up,onFollow]] of Object.entries({kakashi:[140,714,["attack","zhao1","bisha"]],lee:[148,null,["attack"]],neji:[122,607,["attack","zhao1","zhao2"]]})){
  const r=rows[id];assert.equal(r.primary,"attack");assert.equal(r.frame,start);assert.equal(r.far,false);assert.equal(r.mirror,true);assert.deepEqual(r.seq,[[],onFollow,[]]);
  assert.equal(r.up,up);assert.deepEqual(r.supers,id==="lee"?["bisha","bishaSuper"]:["bisha","bishaUp","bishaSuper"]);assert.deepEqual(r.drop,["jump-down","idle","walk"]);assert.equal(r.badDraws,0);assert(r.reject.every(Boolean)&&r.old);
  if(id!=="neji"){
   assert.deepEqual(r.guard.keys,["dash","skill1","zhao2","catch1","catch2","assist","guardTurn","jump","jumpDown","downJump","heldDefense","defense"]);
   assert.deepEqual(r.guard.turn,["guard",true,false,35]);assert.deepEqual(r.guard.tangent,[false,false]);assert.equal(r.guard.source,10);
  }
 }
 assert.equal(rows.kakashi.box.x,-21.3);assert(Math.abs(rows.lee.box.width-29.290644946)<1e-8);assert.notDeepEqual(rows.neji.box,rows.lee.box);console.log(JSON.stringify(rows));
}finally{await browser.close();}
