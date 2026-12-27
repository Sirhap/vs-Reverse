import assert from "node:assert/strict";
export async function verifyRenjiGuardDrop({p,cdp,read,wait}){
 const idle=w=>w.f.p2.pose==="idle",hold=async()=>{await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.renjiGuard?.active&&w.f.p2.frame===1020,"original standing guard");};
 await wait(idle,"standing");await hold();await p.keyboard.down("Numpad2");await p.clock.runFor(84);await p.keyboard.up("Numpad2");const main=(await read()).f.p2;assert.equal(main.frame,1020);assert.equal(main.y,570);await p.keyboard.up("ArrowDown");await wait(idle,"floor correctly refuses");
 const pt=async(k,id)=>{const b=await p.locator('[data-key="'+k+'"]').boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2,id};};
 for(const [dir,test,height] of [["ArrowRight",x=>x>770,492.2],["ArrowLeft",x=>x<180,493.2]]){
  await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&test(w.f.p2.x),"walk underneath roof");await p.keyboard.up(dir);await wait(idle,"under original roof");
  await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<height-20,"jump above native roof");await p.keyboard.up("Numpad2");await wait(w=>idle(w)&&Math.abs(w.f.p2.y-height)<1e-6,"real rooftop landing");
  const b=await pt("ArrowDown",1),k=await pt("Numpad2",2);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[b]});await wait(w=>w.f.p2.frame===1020&&w.f.p2.renjiGuard?.active,"stable guarded rooftop");
  const from=(await read()).f.tick;await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[b,k]});await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y>height,"real drop");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(w=>idle(w)&&w.f.p2.y===570,"authored F75 to main floor");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),from),first=rows.find(r=>r.narutoJump.event==="drop");assert(first);
  assert.equal(first.p2.frame,65);assert.equal(first.p2.vecY,5);assert(Math.abs(first.p2.y-height-1)<1e-6);assert.equal(first.p2.actionState,20);assert.equal(first.narutoJump.jumpTimes,0);assert.equal(first.p2.renjiGuard,null);
  assert(rows.some(r=>r.narutoJump.event==="land"));assert(!rows.some(r=>["launch","air-launch"].includes(r.narutoJump.event)));assert(rows.filter(r=>r.p2.pose==="jump").every(r=>r.p2.actionState===20));assert.equal(rows.at(-1).p2.actionState,0);console.log("guard roof drop",height,first.p2.y,first.p2.vecY,rows.at(-1).p2.y);
 }
}
