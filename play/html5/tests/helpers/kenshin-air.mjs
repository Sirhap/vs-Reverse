import assert from "node:assert/strict";
export async function verifyKenshinAir({p,hold,read,wait}){
 const idle=()=>wait(w=>w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p2.pose==="idle","recovered before jump");
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 const start=(await idle()).f.tick;
 await p.keyboard.down("Numpad2");
 await wait(w=>w.f.p2.frame===53,"Kenshin midair");
 await p.keyboard.up("Numpad2");
 await wait(w=>w.f.p2.frame===64,"first land callback",5);
 await hold("Numpad1",100);
 await p.clock.runFor(650);
 const land=await rows(start),frames=[...new Set(land.map(r=>r.p2.frame))];
 console.log(JSON.stringify({land:frames}));
 assert(frames.includes(65)&&frames.includes(158)&&!frames.includes(67),"delayed landing grant should accept real J before F68");
 const jump=(await idle()).f.tick;
 await p.keyboard.down("Numpad2");
 await wait(w=>w.f.p2.frame===53,"first jump");await p.keyboard.up("Numpad2");
 await p.clock.runFor(200);await hold("Numpad2",250);
 await p.clock.runFor(1400);const ticks=await rows(jump);
 const launches=ticks.filter((r,i)=>r.p2.frame===48&&ticks[i-1]?.p2.frame!==48);
 console.log(JSON.stringify({jumps:launches.map(r=>[r.p2.y,r.p2.vecY])}));
 assert.equal(launches.length,2);assert(launches[1].p2.y<440);
 await idle();
 await p.evaluate(()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage;
  window.airProof={paints:0,dust:0,keys:[]};
  document.addEventListener("touchstart",e=>{if(e.isTrusted)airProof.keys.push(e.target.closest?.("[data-key]")?.dataset.key);},true);
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   if(this.canvas.id==="duel"&&im.width===257&&im.height===3702)airProof.paints++;
   if(this.canvas.id==="duel"&&im.width===69&&im.height===1028)airProof.dust++;
   return draw.call(this,im,...args);
  };
 });
 const proof=()=>p.evaluate(()=>({...airProof,sounds:rooftopObserved.sounds}));
 const approach=async()=>{
  await idle();await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<33,"within sword reach",10);await p.keyboard.up("ArrowLeft");
  await idle();
 };
 const launch=async high=>{
  await p.keyboard.down("Numpad2");
  await wait(w=>high?w.f.p2.frame===53:w.f.p2.frame===48&&w.f.p2.y<570,"Kenshin actual launch",5);
  await p.keyboard.up("Numpad2");
 };
 for(const miss of [false,true]){
  await approach();const before=await proof(),t=(await read()).f.tick;
  await launch(miss);
  if(miss)await hold("Numpad1",80);
  else{await p.keyboard.down("Numpad1");await p.clock.runFor(100);await p.keyboard.up("Numpad1");}
  await p.clock.runFor(1600);
  const trace=await rows(t),after=await proof(),sounds=after.sounds.slice(before.sounds.length);
  const contacts=trace.flatMap(r=>r.contacts),frames=[...new Set(trace.map(r=>r.p2.frame))];
  console.log(JSON.stringify({miss,frames,contacts,sounds,paints:after.paints-before.paints}));
  assert(frames.includes(83)&&frames.includes(91)&&frames.includes(58));
  assert(after.paints>before.paints&&sounds.filter(n=>n===5286).length===1);
  if(miss){assert(after.keys.includes("Numpad1"));assert.equal(contacts.length,0);}
  else{
   assert.deepEqual(contacts.map(h=>[h.sourceFrame,h.hpAfter]),[[83,970],[87,940]]);
   assert.equal(sounds.filter(n=>n===7423).length,2);
   const h=contacts[0];assert.equal(h.id,"tk");assert(h.sourceFrame>=83&&h.sourceFrame<=89);
   assert.equal(h.hpAfter,970);assert(h.hitRect.width>0&&h.hitRect.height>0);
  }
  await idle();
 }
 for(const route of ["direct","early","chain","miss"]){
  await approach();
  if(route==="miss"){
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>164,"clear the landing radius");await p.keyboard.up("ArrowRight");await idle();
  }
  const t=(await read()).f.tick,before=await proof();
  await launch(true);
  if(route==="early"||route==="chain"){
   await hold("Numpad1",65);
   await wait(w=>w.f.p2.frame===(route==="early"?85:91),"J cancel boundary",10);
   await p.keyboard.down("Numpad4");await p.clock.runFor(85);await p.keyboard.up("Numpad4");
  }else await hold("Numpad4",100);
  await p.clock.runFor(1900);
  const trace=await rows(t),after=await proof(),sounds=after.sounds.slice(before.sounds.length);
  const contacts=trace.flatMap(r=>r.contacts),frames=[...new Set(trace.map(r=>r.p2.frame))];
  console.log(JSON.stringify({route,frames,contacts,sounds,paints:after.paints-before.paints}));
  if(route==="early"){assert(!frames.includes(106)&&frames.includes(97));continue;}
  if(route==="chain")assert(frames.includes(91)&&!frames.includes(97));
  else assert(after.keys.includes("Numpad4"));
  assert(frames.includes(110)&&frames.includes(129)&&frames.includes(148));
  assert(trace.some(r=>r.p2.frame===110&&r.p2.vecY===24));
  assert(trace.some(r=>r.p2.frame===130&&r.p2.actionState===40));
  for(const n of [5938,6345,9216])assert.equal(sounds.filter(x=>x===n).length,1,"original cue "+n);
  if(route==="miss")assert.equal(contacts.length,0);
  else{
   assert.equal(contacts.length,1);
   assert.equal(contacts[0].id,"tz");assert.equal(contacts[0].hitType,7);assert.equal(contacts[0].hpAfter,920);
  }
  await idle();
 }
 for(const mode of ["spent","keyboard","touch"]){
  await idle();
  await wait(w=>w.f.p2.energy===100,"dash energy restored");
  const t=(await read()).f.tick,before=await proof();
  await launch(true);
  await p.keyboard.down("Numpad5");await p.clock.runFor(66);await p.keyboard.up("Numpad5");
  if(mode==="spent")await hold("Numpad2",150);
  if(mode==="touch")await hold("Numpad3",100);
  else{await p.keyboard.down("Numpad3");await p.clock.runFor(100);await p.keyboard.up("Numpad3");}
  await p.clock.runFor(1550);
  const trace=await rows(t),after=await proof(),sounds=after.sounds.slice(before.sounds.length);
  const dash=trace.filter(r=>r.p2.active==="dash").map(r=>r.p2);
  const frames=[...new Set(trace.map(r=>r.p2.frame))];
  console.log(JSON.stringify({mode,frames,energy:dash[0]?.energy,sounds,dust:after.dust-before.dust,vel:dash.find(r=>r.frame===29)?.vecX}));
  assert(!frames.some(n=>n>=520));assert(trace.some(r=>r.p2.dashHeld));
  assert(frames.includes(64)&&frames.includes(67)&&frames.includes(1)&&sounds.includes(3990));
  if(mode==="spent"){assert.equal(dash.length,0);assert(!sounds.includes(17952));continue;}
  if(mode==="touch")assert(after.keys.includes("Numpad3"));
  assert.equal(dash[0].energy,70);
  assert.equal(Math.abs(dash.find(r=>r.frame===29).vecX),54);
  assert(dash.every(r=>r.allowBeHit===(r.frame>=32)));
  assert(dash.every(r=>!!r.dashBody===(r.frame>=34)));
  assert(frames.includes(37)&&frames.includes(58));
  assert.equal(sounds.filter(n=>n===17952).length,1);
  assert(after.dust>before.dust);
 }
}
