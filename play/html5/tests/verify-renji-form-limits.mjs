import assert from "node:assert/strict";
export async function verifyRenjiFormLimits({p,cdp,read,wait}){
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p2.qi===300,point=async(k,id)=>{const b=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();return {id,x:b.x+b.width/2,y:b.y+b.height/2};};
 await wait(idle,"stable #696 at full Qi");
 for(const dir of [null,"ArrowUp","ArrowDown"]){
  const keys=["Numpad1","Numpad2",...(dir?[dir]:[])],start=(await read()).f.tick,points=await Promise.all(keys.map((k,i)=>point(k,i+1)));
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});await p.clock.runFor(100);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await wait(idle,"no native bankai; let other original inputs recover");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),start);
  assert(rows.some(r=>r.p2.j&&r.p2.k));assert(rows.every(r=>r.p2.id==="renji"&&r.p2.actionState!==50&&r.p2.qi===300&&!r.p2.renjiBisha));
  console.log("stock bankai unavailable",dir,rows.length);
 }
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<475&&w.f.p2.pose==="jump","genuine air");await p.keyboard.up("Numpad2");const start=(await read()).f.tick;
 await p.keyboard.down("Numpad5");await p.clock.runFor(94);await p.keyboard.up("Numpad5");await wait(idle,"original native landing");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),start);
 assert(rows.some(r=>r.p2.y<475));assert(rows.every(r=>r.p2.qi===300&&!r.p2.renjiBisha&&![12,13].includes(r.p2.actionState)));
 console.log("no air I",rows.length);
}
