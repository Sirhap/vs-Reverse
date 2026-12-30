import assert from "node:assert/strict";
export async function exerciseDidalaBomb(p,up){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(pred,label){
  for(let i=0;i<520;i++){
   const r=await read();
   if(pred(r))return r;
   await p.clock.runFor(22);
  }
  throw Error(label+" "+JSON.stringify((await read()).p2));
 }
 const ready=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p1.hp===1000&&!r.didalaShots?.length,"restored");
 const start=await ready();
 const dir=start.p2.x>start.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(dir);
 await wait(r=>Math.abs(r.p2.x-r.p1.x)<(up?48:210)&&r.p1.y===570&&r.p2.y===570,"approach");
 await p.keyboard.up(dir);
 const before=await ready();
 if(up)await p.keyboard.down("ArrowUp");
 await p.keyboard.down("Numpad4");
 await wait(r=>r.p2.frame===(up?382:304),"fire");
 await p.keyboard.up("Numpad4");
 if(up)await p.keyboard.up("ArrowUp");
 await wait(r=>r.p1.hp===(up?860:900),"hit");
 if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE});
 await ready();
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before.tick);
 const hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
 const media=await p.evaluate(()=>window.didalaObserved);
 assert.equal(hits.length,1);
 assert.equal(hits[0].detachedSymbol,up?268:198);
 assert(rows.some(r=>r.xzJ4?.effects?.some(e=>e.source===825)));
 for(const count of [4156,up?7933:6345,11520])assert.equal(media.pcm.filter(a=>a[2]===count).length,1);
 console.log("Default ground U",hits[0].id,hits[0].hpAfter);
 for(const frame of (up?[195,229]:[130,148,168])){
  const r=await ready();
  const away=r.p2.x>r.p1.x?"ArrowRight":"ArrowLeft";
  await p.keyboard.down(away);
  await wait(r=>r.p2.pose==="walk","face away");
  await p.keyboard.up(away);
  await ready();
  if(frame===229)await p.keyboard.down("ArrowDown");
  await p.keyboard.down("Numpad1");
  const grant=await wait(r=>r.p2.frame===frame,"J grant "+frame);
  await p.keyboard.up("Numpad1");
  if(frame===229)await p.keyboard.up("ArrowDown");
  if(up)await p.keyboard.down("ArrowUp");
  await p.keyboard.down("Numpad4");
  const cast=await wait(r=>(up?[380,381]:[301,302]).includes(r.p2.frame),"J to U");
  await p.keyboard.up("Numpad4");
  if(up)await p.keyboard.up("ArrowUp");
  assert(cast.tick-grant.tick<=2);
  await wait(r=>r.p2.frame===(up?382:304),"chain spawn");
  console.log("J to U",frame,cast.p2.frame);
 }
 const restored=await ready();
 const away=restored.p2.x>restored.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);
 const walking=await wait(r=>r.p2.pose==="walk","walking");
 if(up)await p.keyboard.down("ArrowUp");
 await p.keyboard.down("Numpad4");
 const cast=await wait(r=>(up?[380,381]:[301,302]).includes(r.p2.frame),"walking to U");
 await p.keyboard.up("Numpad4");
 if(up)await p.keyboard.up("ArrowUp");
 await p.keyboard.up(away);
 assert(cast.tick-walking.tick<=2);
 await wait(r=>r.didalaShots?.some(q=>q.symbol===(up?268:198)),"walking launch");
 await ready();
 console.log("Walking to U",walking.p2.frame,cast.p2.frame);
}
