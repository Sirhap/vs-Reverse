import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),K=await import("./local-duel-input.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),input=K.bindLocalDuelInput(window,{p2Skill:true});let w;
  window.reset=d=>{w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"chad",{...pos,x:pos.slot==="p1"?500-300*d:500,facing:pos.slot==="p2"?d:-d}),hp:1000,hpMax:1000,qi:0,fzqi:100})});};
  window.run=(n,walk)=>{for(let i=0;i<n;i++){w=D.stepLocalDuel(w,input.sample(),hooks);if(walk&&w.p2.pose==="walk"&&w.p2.vecX!==0)break;}return [w.p2.pose,w.p2.active,w.p2.frame,w.p2.x,w.p2.vecX];};
 });
 const out=[];for(const d of [-1,1])for(const [keys,target,admit] of [[["ArrowDown","Numpad1"],"chad-down-j",false],[["ArrowDown","Numpad4"],"chad-down-u",false],
  [["ArrowUp","Numpad1"],"chad-up-j",true],[["Numpad4"],"chad-ground-u",true],[["ArrowUp","Numpad4"],"chad-up-u",true]]){
  const side=d===1?"ArrowRight":"ArrowLeft";await p.evaluate(d=>window.reset(d),d);await p.keyboard.down(side);
  const before=await p.evaluate(()=>window.run(120,true));assert.equal(before[0],"walk");assert.equal(before[4],d*6);
  for(const k of keys)await p.keyboard.down(k);const after=await p.evaluate(()=>window.run(1,false));
  for(const k of keys)await p.keyboard.up(k);await p.keyboard.up(side);out.push([d,target,before,after]);console.log(JSON.stringify(out.at(-1)));
  assert.equal(after[1]===target,admit);if(admit)assert.equal(after[3],before[3]+3*d);
 }
}finally{await b.close();}
