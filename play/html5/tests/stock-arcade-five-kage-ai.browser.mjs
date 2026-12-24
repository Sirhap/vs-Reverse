import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-candidate-ai.mjs",url).href);
 const out=await p.evaluate(async()=>{
  const {sampleArcadeFiveKageNeutral:sample,readArcadeFiveKageNeutralGrant:grant,sampleArcadeHotSpringsNeutral:old}=await import("./stock-arcade-candidate-ai.mjs");
  const {loadOriginalMode40WuyingcunPack}=await import("./original-mode40-wuyingcun-resources.mjs"),{resolveStagePosition}=await import("./xianshi-stage.mjs");
  const map=await loadOriginalMode40WuyingcunPack({id:"wuyingcun"}),stage=map.stage,out={};
  const actor=(x,y,facing)=>resolveStagePosition({x,y,facing,alive:true,frame:1,isAllowBeHit:true,actionState:0,pose:"idle",energy:100,qi:0,isFighter:true,vecX:0,vecY:0},{stage});
  for(const [id,symbol,first,follow,end,dash] of [["pain",622,169,177,181,27],["konan",561,161,169,175,30]]){
   const seed=(a=actor(900,570,-1),t=actor(id==="pain"?880:865,570,1))=>({map,level:1,cpu:{...a,id,actorSymbol:symbol},target:{...t,id:"ichigo",actorSymbol:642},moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.95});
   const init=seed(actor(stage.p2pos.x,stage.p2pos.y,-1),actor(stage.p1pos.x,stage.p1pos.y,1)),opening=sample(init);
   const roll=(rate)=>{const a=seed();let i=0;a.rng=()=>i++===1?rate:.95;return sample(a);},below=roll(.04999),edge=roll(.05);
   const frames=f=>{const a=seed();Object.assign(a.cpu,{frame:f,pose:"j1",actionState:f>=end?40:10,qi:300});return sample(a).draws.filter(z=>["attack","zhao1","bisha","bishaUp","bishaSuper"].includes(z.key)).map(z=>z.key);};
   const d=seed();Object.assign(d.cpu,{frame:dash,pose:"dash",actionState:15,qi:300});
   const followDash=f=>{const a=seed(actor(1000,570,-1),actor(740,570,1));Object.assign(a.cpu,{frame:f,pose:"j1",actionState:10});let i=0;a.rng=()=>i++===0?.04:.95;return sample(a).action;};
   const bad=seed();bad.map={...map};bad.rng=()=>{throw Error("wrong map consumed RNG");};
   out[id]={opening:[opening.action,init.cpu.y,init.target.y,opening.inRange.attack],pick:[below.action,below.frame,edge.action],attack:grant(id,"attack"),follow:[frames(first),frames(follow),frames(end)],dash:sample(d).draws.filter(z=>z.key.startsWith("bisha")).map(z=>z.key),followDash:[followDash(follow-1),followDash(follow)],assist:below.draws.find(z=>z.key==="assist"),bad:sample(bad)===null&&old(seed())===null};
  }
  map.dispose();return out;
 });
 for(const [id,first,follow,followDash] of [["pain",169,["attack","zhao1","bisha"],["j1","j1"]],["konan",161,["attack"],["j1","follow-dash"]]]){
  const r=out[id];assert.deepEqual(r.opening,["walk",569.5,569.5,false]);assert.deepEqual(r.pick.slice(0,2),["attack",first]);assert.notEqual(r.pick[2],"attack");
  assert.deepEqual(r.follow,[[],follow,[]]);assert.deepEqual(r.dash,["bisha","bishaUp","bishaSuper"]);assert.deepEqual(r.followDash,followDash);
  assert(r.bad&&!r.assist.pass&&r.assist.threshold===0);
 }
 console.log(JSON.stringify(out));
}finally{await b.close();}
