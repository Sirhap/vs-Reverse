import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),K=await import("./local-duel-input.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),input=K.bindLocalDuelInput(window,{p2Skill:true});let w;
  window.reset=d=>{w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"chad",{...pos,x:pos.slot==="p1"?450-200*d:450,facing:pos.slot==="p1"?-d:d}),hp:1000,hpMax:1000,qi:0,fzqi:100})});};
  window.run=(target,count)=>{const frames=[],hits=[];for(let i=0;i<count;i++){w=D.stepLocalDuel(w,input.sample(),hooks);frames.push(w.p2.frame);hits.push(...w.contacts.map(c=>[c.id,c.hpAfter]));if(w.p2.frame===target)break;}return {frame:w.p2.frame,active:w.p2.active,qi:w.p2.qi,frames,hits};};
 });
 const cases=[];for(const d of [-1,1])for(const start of [384,385,391,392]){
  await p.evaluate(d=>window.reset(d),d);await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad4");
  assert.equal((await p.evaluate(f=>window.run(f,200),start)).frame,start);
  await p.keyboard.up("ArrowDown");await p.keyboard.down("ArrowUp");const r=await p.evaluate(()=>window.run(-1,1));
  await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");const tail=await p.evaluate(()=>window.run(1,200));
  cases.push([d,start,r.active,r.frame,tail.qi,[...new Set(tail.frames)]]);
 }
 console.log(JSON.stringify(cases));for(const [,f,active,frame,qi,tail] of cases){
  if(f===385||f===391){assert.equal(active,"chad-up-u");assert(frame===429||frame===430);assert(tail.includes(434));assert(tail.includes(67));assert(qi>=25);}
  else{assert.equal(active,"chad-down-u");assert(!tail.includes(429)&&!tail.includes(434));assert(qi>=15);}
 }
}finally{await b.close();}
