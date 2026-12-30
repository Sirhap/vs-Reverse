import assert from "node:assert/strict";

export async function exerciseDidalaDownU(p){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(pred,label){
  for(let i=0;i<500;i++){
   const r=await read();
   if(pred(r))return r;
   await p.clock.runFor(22);
  }
  throw Error(label+" "+JSON.stringify((await read()).p2));
 }
 const idle=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p1.hp===1000,"recovery");
 const start=await idle(),dir=start.p2.x>start.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(dir);
 await wait(r=>Math.abs(r.p2.x-r.p1.x)<95&&r.p1.y===570&&r.p2.y===570,"approach");
 await p.keyboard.up(dir);
 const before=await idle();
 await p.keyboard.down("ArrowDown");
 await p.keyboard.down("Numpad4");
 await wait(r=>r.p2.frame>=334&&r.p2.frame<340,"down U");
 await p.keyboard.up("Numpad4");
 await p.keyboard.up("ArrowDown");
 await wait(r=>r.p2.frame===355,"finisher");
 if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE});
 await idle();
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before.tick);
 const hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
 const media=await p.evaluate(()=>window.didalaObserved);
 console.log("Down U",hits.map(h=>[h.id,h.hpAfter]),media.skill,media.pcm.map(a=>a[2]));
 assert(media.skill>0);
 assert.deepEqual(hits.map(h=>h.id),["zh21","zh21","zh21","zh2"]);
 assert.deepEqual(hits.map(h=>h.hpAfter),[980,960,940,790]);
 for(const count of [5620,4130,9970])assert.equal(media.pcm.filter(a=>a[2]===count).length,1);
 assert(rows.some(r=>r.xzJ4?.effects?.some(e=>e.source===679)));
}
