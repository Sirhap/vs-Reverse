import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-candidate-ai.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const {sampleArcadeHotSpringsNeutral:sample,readArcadeHotSpringsNeutralGrant:grant,sampleArcadeUchihaNeutral:uchiha}=await import("./stock-arcade-candidate-ai.mjs");
  const {loadOriginalMode40WenquanPack}=await import("./original-mode40-wenquan-resources.mjs"),{resolveStagePosition}=await import("./xianshi-stage.mjs");
  const map=await loadOriginalMode40WenquanPack({id:"wenquan"}),stage=map.stage,out={};
  const actor=(x,y,facing)=>resolveStagePosition({x,y,facing,alive:true,frame:1,isAllowBeHit:true,actionState:0,pose:"idle",energy:100,qi:0,isFighter:true,vecX:0,vecY:0},{stage});
  for(const [id,symbol,first,follow,end,dash] of [["naruto_xianren",539,147,152,156,31],["jiraiya",371,133,138,143,28],["orochimaru",559,164,169,174,30]]){
   const seed=(a=actor(550,570,-1),b=actor(530,570,1))=>({map,level:1,cpu:{...a,id,actorSymbol:symbol},target:{...b,id:"ichigo",actorSymbol:642},moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.95});
   const init=seed(actor(stage.p2pos.x,stage.p2pos.y,-1),actor(stage.p1pos.x,stage.p1pos.y,1)),opening=sample(init);
   const roll=(q,rate)=>{let n=0;q.rng=()=>n++===1?rate:.95;return sample(q);};
   const pick=roll(seed(),.04999),exact=roll(seed(),.05);
   const seq=frame=>{const q=seed();Object.assign(q.cpu,{pose:"j1",frame,actionState:frame>=end?40:10,qi:300});return sample(q).draws.filter(z=>["attack","zhao1","bisha","bishaUp","bishaSuper"].includes(z.key)).map(z=>z.key);};
   const d=seed();Object.assign(d.cpu,{pose:"dash",frame:dash,actionState:15,qi:300});const dr=sample(d);
   const recovery=id==="naruto_xianren"?[45,46,44].map(f=>{const q=seed();Object.assign(q.cpu,{frame:f,pose:"recover",actionState:0,qi:300});const r=sample(q);return r?[r.action,r.draws.filter(z=>["attack","skill1","skill2","zhao1","zhao2","zhao3","bisha","bishaUp","bishaSuper"].includes(z.key))]:null;}):null;
   const fake=seed();fake.map={...map};fake.rng=()=>{throw Error("unsigned map consumed RNG");};
   out[id]={opening:[opening.action,init.cpu.y,init.target.y,opening.inRange.attack],pick:[pick.action,pick.frame,exact.action],
    attack:grant(id,"attack"),follow:[seq(first),seq(follow),seq(end)],dash:dr.draws.filter(z=>z.key.startsWith("bisha")).map(z=>z.key),
    air:[grant(id,"attackAIR")?.frame,grant(id,"skillAIR")?.frame,grant(id,"bishaAIR")?.body??null],
    recovery,assist:pick.draws.find(z=>z.key==="assist"),bad:sample(fake)===null&&uchiha(seed())===null};
  }
  map.dispose();return out;
 });
 for(const [id,frame,follow,air] of [["naruto_xianren",147,["attack"],[85,97,null]],["jiraiya",133,["attack","zhao1","bisha"],[80,103,null]],["orochimaru",164,["attack"],[80,119,null]]]){
  const r=result[id];assert.deepEqual(r.opening,["walk",570,570,false]);assert.deepEqual(r.pick.slice(0,2),["attack",frame]);assert.notEqual(r.pick[2],"attack");
  assert.deepEqual(r.follow,[[],follow,[]]);assert.deepEqual(r.dash,["bisha","bishaUp","bishaSuper"]);assert.deepEqual(r.air,air);
  if(id==="naruto_xianren")assert.deepEqual(r.recovery,[["recover",[]],["recover",[]],null]);else assert.equal(r.recovery,null);
  assert.equal(r.assist.threshold,0);assert.equal(r.assist.pass,false);assert(r.bad);
 }
 console.log(JSON.stringify(result));
}finally{await browser.close();}
