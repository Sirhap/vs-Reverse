import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),K=await import("./local-duel-input.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),input=K.bindLocalDuelInput(window,{p2Skill:true});
  let w,rows=[];
  window.reset=(facing,gap)=>{rows=[];w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"chad",{...pos,x:400+(pos.slot==="p2"?gap*facing:0),facing:pos.slot==="p1"?facing:-facing}),hp:1000,hpMax:1000,qi:0,fzqi:100})});};
  window.run=n=>{for(let i=0;i<n;i++){w=D.stepLocalDuel(w,input.sample(),hooks);if(w.contacts.length)rows.push({contacts:w.contacts.map(c=>[c.attacker,c.id,c.kind,c.hpAfter]),a:[w.p2.frame,w.p2.steelBody,w.p2.energy,w.p2.active]});}return rows;};
 });
 const results=[];for(const dir of [1,-1])for(const [gap,delay] of [[30,7],[30,9],[30,11],[55,9],[30,2]]){
  await p.evaluate(([d,g])=>window.reset(d,g),[dir,gap]);await p.keyboard.down("Numpad4");await p.evaluate(n=>window.run(n),delay);await p.keyboard.down("KeyJ");const r=await p.evaluate(()=>window.run(38));await p.keyboard.up("KeyJ");await p.keyboard.up("Numpad4");results.push([dir,gap,delay,r]);
 }
 console.log(JSON.stringify(results));
 for(const dir of [1,-1]){
  const row=(distance,delay)=>results.find(([d,g,t])=>d===dir&&g===distance&&t===delay)[3];
  for(const [gap,delay,frame] of [[30,7,321],[55,9,322]]){const [r]=row(gap,delay);assert.deepEqual(r.contacts,[["p2","zh1","hit",870],["p1","k1","steel",974]]);assert.deepEqual(r.a,[frame,true,84,"chad-ground-u"]);}
  assert.deepEqual(row(30,2)[0].contacts,[["p1","k1","hit",960]]);assert.equal(row(30,2)[0].a[3],"candidate-hurt");assert.equal(row(30,9)[0].contacts.length,1);
 }
}finally{await b.close();}
