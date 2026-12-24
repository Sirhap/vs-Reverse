import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-arcade-candidate-ai.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const {sampleArcadeWaterfallNeutral:sample,readArcadeWaterfallNeutralGrant:grant,sampleArcadeRooftopNeutral:roof}=await import("./stock-arcade-candidate-ai.mjs");
  const {loadOriginalMode40PubuPack}=await import("./original-mode40-pubu-resources.mjs"),{resolveStagePosition}=await import("./xianshi-stage.mjs");
  const map=await loadOriginalMode40PubuPack({id:"pubu"}),out={};
  for(const [id,symbol,first,follow,end,dash] of [["sasuke_xz",602,179,185,188,23],["karin",425,165,171,176,25],["juggo",505,120,126,131,27]]){
   const actor=(x,y,facing)=>resolveStagePosition({x,y,facing,alive:true,frame:1,isAllowBeHit:true,actionState:0,pose:"idle",energy:100,qi:0,isFighter:true,vecX:0,vecY:0},{stage:map.stage});
   const seed=(cpu=actor(550,571,-1),target=actor(530,571,1))=>({map,level:1,cpu:{...cpu,id,actorSymbol:symbol},target:{...target,id:"ichigo",actorSymbol:642},moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.95});
   const spawn=seed(actor(map.stage.p2pos.x,map.stage.p2pos.y,-1),actor(map.stage.p1pos.x,map.stage.p1pos.y,1));
   const opening=sample(spawn);const initial=opening?.draws.map(z=>[z.key,z.threshold]);
   const f=seed();let n=0;f.rng=()=>n++===1?.04999:.95;const pick=sample(f);
   const g=seed();let m=0;g.rng=()=>m++===1?.05:.95;const exact=sample(g);
   const seq=frame=>{const x=seed();Object.assign(x.cpu,{pose:"j1",frame,actionState:frame>=end?40:10,qi:300});return sample(x)?.draws.filter(z=>["attack","skill2","bisha","bishaUp","bishaSuper"].includes(z.key)).map(z=>z.key);};
   const d=seed();Object.assign(d.cpu,{pose:"dash",frame:dash,actionState:15,qi:300});const dr=sample(d);
   const lower=sample(seed(actor(550,571,-1),actor(637.1,469.85,1)));
   const upper=sample(seed(actor(637.1,469.85,-1),actor(550,571,1)));
   const fake=seed();fake.map={...map};fake.rng=()=>{throw Error("unsigned map consumed roll");};
   const fakeFloor=seed();fakeFloor.cpu.platformContact={...map.stage.floors[8]};fakeFloor.cpu.isTouchBottom=false;fakeFloor.rng=fake.rng;
   const drops=[seed(),seed(actor(637.1,469.85,-1),actor(617.1,469.85,1))].map(q=>{let count=0;q.rng=()=>count++===11?.0001:.95;const r=sample(q);return [r.action,r.draws.find(z=>z.key==="jumpDown").pass];});
   const threshold=(r,k)=>r.draws.find(z=>z.key===k).threshold;
   out[id]={opening:[opening?.action,spawn.cpu.y,spawn.target.y,opening?.inRange.attack,initial],
    geometry:grant(id,"attack"),near:pick.inRange.attack,action:pick.action,frame:pick.frame,exact:exact.action,assist:pick.draws.find(z=>z.key==="assist"),
    seq:[seq(first),seq(follow),seq(end)],dashSupers:dr.draws.filter(z=>z.key.startsWith("bisha")).map(z=>z.key),
    drops,lower:[threshold(lower,"jump"),threshold(lower,"jumpDown")],upper:[threshold(upper,"jump"),threshold(upper,"jumpDown")],
    bad:sample(fake)===null,badFloor:sample(fakeFloor)===null,otherMap:roof(f)===null};
  }
  map.dispose();return out;
 });
 for(const [id,frame,follow,supers] of [["sasuke_xz",179,["attack"],[]],["karin",165,["attack"],["bisha","bishaUp","bishaSuper"]],["juggo",120,["attack","skill2"],["bisha","bishaUp","bishaSuper"]]]){
  const r=result[id];assert.deepEqual(r.opening.slice(0,4),["walk",469.75,478.75,false]);
  assert.equal(r.near,true);assert.equal(r.action,"attack");assert.equal(r.frame,frame);assert.notEqual(r.exact,"attack");assert.equal(r.assist.threshold,0);assert.equal(r.assist.pass,false);
  assert.deepEqual(r.seq,[[],follow,[]]);assert.deepEqual(r.dashSupers,supers);assert.deepEqual(r.lower,[2,.01]);assert.deepEqual(r.upper,[.01,2]);assert.deepEqual(r.drops,[["idle",true],["jump-down",true]]);assert(r.bad&&r.badFloor&&r.otherMap);
 }
 console.log(JSON.stringify(result));
}finally{await browser.close();}
