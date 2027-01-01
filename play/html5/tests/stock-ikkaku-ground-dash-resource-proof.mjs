import assert from "node:assert/strict";
export async function proveGroundDashResources(p,c,read,wait,{guardBreak=false}={}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,
 rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 await wait(w=>idle(w)&&w.f.p2.energy===100&&w.f.p2.qi===300,"full resource");
 const spends=[];
 for(let i=0;i<(guardBreak?5:6);i++){
  const w=await wait(idle,"actual dash idle"),energy=w.f.p2.energy,overload=w.f.p2.energyOverLoad,
   key=i%2===0?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(key);await p.keyboard.down("Numpad3");
  const hit=await wait(z=>z.f.p2.active==="dash"&&z.f.p2.frame===28,"native dash "+i);await p.keyboard.up("Numpad3");await p.keyboard.up(key);
  spends.push([energy,hit.f.p2.energy,hit.f.p2.energyOverLoad]);
  assert.equal(hit.f.p2.energy,Math.max(0,energy-20));assert.equal(hit.f.p2.energyOverLoad,overload||energy<20);
  await wait(idle,"source F41 return");
 }
 console.log(JSON.stringify({spends}));
 if(guardBreak){
  let w=await read();assert(w.f.p2.energy<8);
  // Approach without spending the deficient fighter's recoverable energy.
  const key=w.f.p1.x<w.f.p2.x?"KeyD":"KeyA";
  if(Math.abs(w.f.p1.x-w.f.p2.x)>32){await p.keyboard.down(key);await wait(z=>Math.abs(z.f.p1.x-z.f.p2.x)<=30,"P1 approach guard break");await p.keyboard.up(key);await wait(idle,"near guard");}
  // The last left dash can leave the opponent behind #437. Reorient using
  // the guard's original directional poll, not an actor state injection.
  w=await read();const toward=w.f.p1.x<w.f.p2.x?"ArrowLeft":"ArrowRight",face=toward==="ArrowLeft"?-1:1;
  await p.keyboard.down("ArrowDown");await p.keyboard.down(toward);
  w=await wait(z=>z.f.p2.active==="ikkaku-guard"&&z.f.p2.frame===838&&z.f.p2.ikkakuDefense.active&&z.f.p2.facing===face,"real deficient front guard",4);await p.keyboard.up(toward);
  const e=w.f.p2.energy,t=w.f.tick,pcmMark=await p.evaluate(()=>chadObserved.formats.length);assert(e<8);
  await p.keyboard.down("KeyJ");await wait(z=>z.f.p1.active==="attack"&&[129,130].includes(z.f.p1.frame),"J1 true start",4);await p.keyboard.up("KeyJ");
  w=await wait(z=>z.f.contacts?.some(h=>h.kind==="break"&&h.target==="p2"),"original guard break");
  await p.keyboard.up("ArrowDown");const hit=w.f.contacts.find(h=>h.kind==="break"&&h.target==="p2");
  assert.equal(hit.hpBefore-hit.hpAfter,6);assert.equal(hit.energyAfter,0);assert.equal(w.f.p2.active,"ikkaku-guard-break");
  assert(w.f.ikkakuGround.effects.some(q=>q.source===603)&&w.f.ikkakuGround.effects.some(q=>q.source===679));
  await wait(idle,"native break hurt recovery");
  const trace=await rows(t),impact=trace.findIndex(r=>r.contacts?.some(h=>h.kind==="break"&&h.target==="p2"));assert(impact>=0);
  const resumedAt=trace.slice(impact+1).findIndex(r=>r.worldRan);assert.equal(resumedAt,29,"native break_def skips 29 outer callbacks before world resumes");const stopped=trace.slice(impact+1,impact+1+resumedAt);assert(stopped.every(r=>!r.worldRan));
  const pcm=await p.evaluate(i=>chadObserved.formats.slice(i),pcmMark);assert.equal(pcm.filter(x=>x.join()==="13750,22050,1").length,1);assert.equal(pcm.filter(x=>x.join()==="9216,11025,1").length,1);
  console.log(JSON.stringify({guardBreak:[e,hit.energyBefore,hit.energyAfter,hit.hpBefore,hit.hpAfter],source:hit.sourceFrame,skipped:stopped.length,pcm}));return;
 }
 let w=await read();assert(w.f.p2.energyOverLoad&&w.f.p2.energy<20);
 const t=w.f.tick;await p.keyboard.down("Numpad3");await p.clock.runFor(45);await p.keyboard.up("Numpad3");
 let h=await rows(t);assert(h.some(r=>r.p2.dashHeld)&&h.every(r=>!r.p2.ikkakuDash));console.log(JSON.stringify({overloadDashDenied:true}));
 // Original low-body-energy O denial: isolate full Qi and a signed J1 hurt.
 w=await read();const dir=w.f.p1.x<w.f.p2.x?"KeyD":"KeyA";
 if(Math.abs(w.f.p1.x-w.f.p2.x)>29){await p.keyboard.down(dir);await wait(z=>Math.abs(z.f.p1.x-z.f.p2.x)<=29,"actual P1 low-energy approach");await p.keyboard.up(dir);await wait(idle,"P1 stand");}
 await p.keyboard.down("KeyJ");w=await wait(z=>z.f.p2.active==="candidate-hurt"&&z.f.p2.hp===960,"true original hurt");await p.keyboard.up("KeyJ");
 const low=w.f.p2.energy,from=w.f.tick;assert(low<50&&w.f.p2.qi>=100);
 await p.keyboard.down("Numpad6");await p.clock.runFor(45);await p.keyboard.up("Numpad6");await wait(idle,"body-gated O denied");
 h=await rows(from);assert(h.some(r=>r.p2.assist&&r.p2.active==="candidate-hurt")&&!h.some(r=>r.p2.burst||r.garra?.events?.some(e=>e.type==="garra-summon")));
 console.log(JSON.stringify({lowEnergyO:low,qi:w.f.p2.qi,denied:true}));
}
