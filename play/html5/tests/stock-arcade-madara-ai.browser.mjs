import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-candidate-ai.mjs",url).href);
 const r=await p.evaluate(async()=>{
  const {sampleArcadeMadaraNeutral:sample,sampleArcadeForestNeutral:old,readArcadeMadaraNeutralGrant:grant,readArcadeFiveKageNeutralGrant:five}=await import("./stock-arcade-candidate-ai.mjs");
  const {loadOriginalMode40SenlinPack}=await import("./original-mode40-senlin-resources.mjs"),{resolveStagePosition}=await import("./xianshi-stage.mjs");
  const map=await loadOriginalMode40SenlinPack({id:"senlin"}),stage=map.stage;
  const actor=(x,facing)=>resolveStagePosition({x,y:317.85,facing,alive:true,frame:1,isAllowBeHit:true,actionState:0,pose:"idle",energy:100,qi:0,isFighter:true,vecX:0,vecY:0},{stage});
  const entry=(x=550,t=530)=>({map,level:1,cpu:{...actor(x,-1),id:"madara",actorSymbol:906},target:{...actor(t,1),id:"ichigo",actorSymbol:642},moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.95});
  const opening=sample(entry(stage.p2pos.x,stage.p1pos.x));
  const roll=rate=>{const a=entry();let i=0;a.rng=()=>i++===1?rate:.95;return sample(a);},below=roll(.04999),edge=roll(.05);
  const frame=f=>{const a=entry();Object.assign(a.cpu,{frame:f,pose:"j1",actionState:10,qi:300});return sample(a)?.draws.filter(z=>["attack","zhao1","bisha","bishaUp","bishaSuper"].includes(z.key)).map(z=>z.key)??null;};
  const dash=frame=>{const a=entry(700,450);Object.assign(a.cpu,{frame,pose:"j1",actionState:10});let n=0;a.rng=()=>n++===0?.04:.95;return sample(a)?.action??null;};
  const active=entry();Object.assign(active.cpu,{frame:29,pose:"dash",actionState:15,qi:300});
  const bad=entry();bad.map={...map};bad.rng=()=>{throw Error("fake stage consumed RNG");};
  const result={opening:opening.action,pick:[below.action,below.frame,edge.action],follow:[frame(115),frame(121),frame(126),frame(127)],followDash:[dash(120),dash(121)],activeDash:sample(active).draws.filter(v=>v.key.startsWith("bisha")).map(v=>v.key),madara:grant("madara","attack"),
   seventh:["pain","konan"].map(id=>({id,j:five(id,"attack"),air:five(id,"bishaAIR"),breaks:five(id,id==="pain"?"skill2":"zhao3").breaks})),
   bad:sample(bad)===null&&old(entry())===null,assist:below.draws.find(v=>v.key==="assist")};
  map.dispose();return result;
 });
 assert.equal(r.opening,"walk");assert.deepEqual(r.pick.slice(0,2),["attack",115]);assert.notEqual(r.pick[2],"attack");
 assert.deepEqual(r.follow,[[],["attack","zhao1"],["attack","zhao1"],null]);assert.deepEqual(r.followDash,["j1","follow-dash"]);
 assert.deepEqual(r.activeDash,["bisha","bishaUp","bishaSuper"]);assert(r.bad&&!r.assist.pass);assert.equal(r.assist.threshold,0);
 assert.deepEqual(r.seventh.map(q=>[q.id,q.j.frame,q.air.body,q.breaks]),[["pain",169,null,true],["konan",161,null,true]]);
 assert(Math.abs(r.madara.body.width-48.6181841201731)<1e-9);console.log(JSON.stringify(r));
}finally{await b.close();}
