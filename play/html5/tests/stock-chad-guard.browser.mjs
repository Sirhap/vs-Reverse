import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 await p.evaluate(async()=>{
  const R=await import("./original-arcade-second-stage.mjs"),H=await import("./stock-training-candidate-lane.mjs"),D=await import("./local-duel-state.mjs"),A=await import("./local-duel-actors.mjs"),K=await import("./local-duel-input.mjs"),S=await import("./xianshi-stage.mjs");
  const entry=await R.loadOriginalArcadeSecondFighter({id:"chad",seat:2,training:true}),hooks=H.createTrainingCandidateHooks(entry),input=K.bindLocalDuelInput(window,{p2Skill:true});
  const canvas=document.createElement("canvas");canvas.width=canvas.height=300;const ctx=canvas.getContext("2d",{willReadFrequently:true});
  const mediaProof=(c)=>{
   if(c.kind!=="break"&&c.kind!=="block")return null;
   const r=entry.chadGuard.frame(c.hitType,1),a=r.cell,sound=entry.chadGuard.audio[c.hitType===2?14:26];ctx.clearRect(0,0,300,300);ctx.drawImage(r.image,a.sx,a.sy,a.sw??a.width,a.sh??a.height,0,0,a.width??a.sw,a.height??a.sh);
   return {ink:ctx.getImageData(0,0,300,300).data.some((v,i)=>i%4===3&&v>30),pcm:[sound.length,sound.sampleRate]};
  };
  let w,rows=[],breakFrames=[],holds=[];
  window.reset=(f,g,energy,back)=>{rows=[];breakFrames=[];holds=[];w=D.createLocalDuel({mode:40,fightTime:-1,stage:S.XIANSHI_STAGE,createActor:(id,pos)=>({...A.createLocalStockActor(pos.slot==="p1"?"ichigo":"chad",{...pos,x:450+(pos.slot==="p2"?g*f:0),facing:pos.slot==="p1"?(back?-f:f):-f}),hp:1000,hpMax:1000,qi:0,fzqi:100,energy,energyCooldown:320})});};
  window.run=n=>{for(let i=0;i<n;i++){w=D.stepLocalDuel(w,input.sample(),hooks);if(w.p1.defenseHiting)holds.push(w.p1.defenseHold);if(w.p1.sasukeGuardBreakHold!=null)breakFrames.push(w.p1.frame);for(const c of w.contacts)rows.push({id:c.id,frame:c.sourceFrame,kind:c.kind,hp:c.hpAfter,energy:c.energyAfter,gap:c.hitGap,hold:c.holdAnimation,guard:w.p1.defenseActive,media:mediaProof(c),freeze:w.freeze,actor:w.p2.x,other:w.p1.x});}return rows;};
  window.holds=()=>[...new Set(holds)];
  window.breakFrames=()=>[...new Set(breakFrames)];
  window.until=frame=>{for(let k=0;k<200;k++){window.run(1);if(w.p2.frame===frame)return true;}return false;};
 });
 const results=[];for(const f of [1,-1])for(const [keys,g,energy,back] of [
 [["Numpad1"],30,100,false],[["Numpad4"],30,100,false],[["ArrowUp","Numpad1"],30,100,false],[["ArrowUp","Numpad4"],30,100,false],[["ArrowDown","Numpad4"],128,100,false],[["ArrowDown","Numpad4"],128,90,false],[["ArrowDown","Numpad4"],128,89.999,false],[["ArrowDown","Numpad4"],128,100,true],[["ArrowDown","Numpad4"],410,100,false]]){
  await p.evaluate(args=>window.reset(...args),[f,g,energy,back]);await p.keyboard.down("KeyS");await p.evaluate(()=>window.run(16));
  for(const k of keys)await p.keyboard.down(k);const r=await p.evaluate(()=>window.run(110));for(const k of keys.toReversed())await p.keyboard.up(k);await p.keyboard.up("KeyS");results.push({f,keys,g,energy,back,r:r.slice(0,1)});const ix=(results.length-1)%9, exp=[
   ["k1",165,"block",999,96,4,5,3],["zh1",321,"block",993.5,74,8,10,24],
   ["kj2",406,"block",996,84,4,9,24],["zh3",434,"block",992.5,70,8,10,24],
   ["zh2",372,"block",996,10,4,7,24],["zh2",372,"block",996,0,4,7,24],
   ["zh2",372,"break",988,0,4,42,30],["zh2",372,"hit",920,undefined,undefined,undefined,24]
  ][ix];if(exp){const h=r[0];assert(h,JSON.stringify({f,g,energy,back}));assert.deepEqual([h.id,h.frame,h.kind,h.hp,h.energy,h.gap,h.hold,h.freeze],exp);if(ix<6)assert.deepEqual((await p.evaluate(()=>window.holds())).slice(0,exp[6]+1),Array.from({length:exp[6]+1},(_,i)=>exp[6]-i));if(ix===6)assert.deepEqual(await p.evaluate(()=>window.breakFrames()),[777,778,779,780,781,782,783,784]);if(ix<7)assert.deepEqual(h.media,{ink:true,pcm:[ix===0?13824:14842,22050]});}else assert(!r.length);
 }
 for(const dir of [1,-1]){
  for(const gap of [30,72]){
   await p.evaluate(args=>window.reset(...args),[dir,gap,100,false]);await p.keyboard.down("KeyS");await p.evaluate(()=>window.run(16));if(gap===72)await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");const r=await p.evaluate(()=>window.run(370));await p.keyboard.up("Numpad1");if(gap===72)await p.keyboard.up("ArrowDown");await p.keyboard.up("KeyS");const marks=r.slice(0,gap===30?4:1).map(h=>[h.id,h.frame,h.kind,h.hp,h.energy,h.freeze]);assert.deepEqual(marks,gap===30?[["k1",165,"block",999,96,3],["k2",181,"block",997,88,3],["k3",201,"block",996,84,3],["k4",226,"block",993,72,24]]:[["kj1",271,"block",995,80,24]]);
  }
  await p.evaluate(args=>window.reset(...args),[dir,30,100,false]);await p.keyboard.down("Numpad1");assert(await p.evaluate(()=>window.until(164)));await p.keyboard.down("KeyS");const startup=await p.evaluate(()=>window.run(6));await p.keyboard.up("Numpad1");await p.keyboard.up("KeyS");assert.deepEqual(startup.map(h=>[h.kind,h.hp]),[["hit",980]]);
 }
 console.log(JSON.stringify({directions:[1,-1],verified:results.length+6,ordinaryLabels:9,at90:"block",below90:"break",rear:"full",far:"no-hit"}));
}finally{await b.close();}
