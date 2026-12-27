import assert from "node:assert/strict";
export async function verifyRenjiGuardRecoveryGrants({p,cdp,read,wait}){
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p2.qi===300;
 async function near(){
  await wait(ready,"both recovered");
  const f=(await read()).f,k=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(k);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p1.x-w.f.p2.x)<35,"genuine near opponent");await p.keyboard.up(k);await wait(ready,"near ready");
 }
 async function guardRecovery(){
  await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.renjiGuard?.active&&w.f.p2.frame===1020,"native stable sword guard");
  await p.keyboard.up("ArrowDown");return await wait(w=>w.f.p2.pose==="guard-recovery"&&w.f.p2.frame===1023,"native actual release frame");
 }
 for(const [key,next,first] of [["Numpad1","renji-direction-j",203],["Numpad4","renji-down-u",331],["Numpad5","renji-super-bisha",798]]){
  await near();const r=await guardRecovery(),t=r.f.tick;
  await p.keyboard.down("ArrowDown");await p.keyboard.down(key);
  await p.clock.runFor(34);await p.keyboard.up(key);await p.keyboard.up("ArrowDown");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
  const entry=rows.findIndex(r=>r.p2.active===next);assert(entry>0,"missing original recovery grant "+key);
  assert(!rows.slice(0,entry).some(r=>r.p2.active==="move"||r.p2.frame===1),"late stand cannot substitute recovery grant");
  const moved=rows[entry].p2;
  assert([first,first+1].includes(moved.frame),JSON.stringify(moved));
  if(key==="Numpad5"){assert.equal(moved.renjiBisha.from,"guard");assert.equal(moved.qi,0);}
  console.log("recovery grant",key,t,moved.frame,moved.qi);
  await wait(ready,"native move complete");
 }
}
