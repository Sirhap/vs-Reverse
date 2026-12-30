import assert from "node:assert/strict";

export async function exerciseDidalaAir(p){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(pred,label){
  for(let i=0;i<420;i++){
   const row=await read();
   if(pred(row))return row;
   await p.clock.runFor(18);
  }
  throw Error(label+" "+JSON.stringify((await read()).p2));
 }
 const idle=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p1.hp===1000,"idle");
 const start=await idle(),dir=start.p2.x>start.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(dir);
 await wait(r=>Math.abs(r.p2.x-r.p1.x)<42&&r.p1.y===570&&r.p2.y===570,"approach");
 await p.keyboard.up(dir);
 const before=await idle();
 await p.keyboard.down("Numpad2");
 await wait(r=>r.p2.frame===50&&r.p2.y<558,"rise");
 await p.keyboard.up("Numpad2");
 await p.keyboard.down("Numpad1");
 await wait(r=>r.p2.frame===82,"jump strike");
 if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE});
 await p.keyboard.up("Numpad1");
 await wait(r=>r.p2.frame===87,"chain window");
 await p.keyboard.down("Numpad1");
 await wait(r=>r.p2.frame===67,"landing");
 await wait(r=>r.p2.frame===125||r.p2.frame===126,"landing J");
 await p.keyboard.up("Numpad1");
 await idle();
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),before.tick);
 // A single clock poll may observe F126 after the game has already recorded F125.
 // Assert the entire recorded transition through the first active ground strike.
 const frames=rows.map(r=>r.p2.frame).filter((v,i,a)=>v!==a[i-1]);
 const hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
 const media=await p.evaluate(()=>window.didalaObserved);
 console.log("air J",frames,hits.map(h=>[h.id,h.hpAfter]),media.airJ,media.pcm.map(a=>a[2]));
 assert(media.airJ>0);
 assert.equal(media.pcm.filter(a=>a[2]===5286).length,1);
 assert.deepEqual(hits.map(h=>h.id),["tk","k1"]);
 assert.deepEqual(hits.map(h=>h.hpAfter),[960,940]);
 assert.deepEqual(frames.slice(frames.indexOf(87),frames.indexOf(127)+1),[87,88,89,90,91,60,65,66,67,125,126,127]);
}
