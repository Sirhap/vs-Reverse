import assert from "node:assert/strict";
export async function verifyRenjiGuardActions({p,cdp,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 const hold=async()=>{await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.renjiGuard?.active&&w.f.p2.frame===1020,"retained sword guard");};
 const near=async()=>{await wait(idle,"both recovered");const f=(await read()).f,k=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(k);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p1.x-w.f.p2.x)<35,"near target");await p.keyboard.up(k);await wait(idle,"in range");};
 await near();await hold();let since=(await read()).f.tick;await p.keyboard.down("Numpad1");
 await wait(w=>w.f.p2.active==="renji-direction-j","guard skill1");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");
 let w=await wait(w=>w.hitRows.some(r=>r.tick>=since&&r.contacts.some(c=>c.id==="kj1"&&c.attacker==="p2")),"actual guard→S+J contact");
 const hit=w.hitRows.find(r=>r.tick>=since&&r.contacts.some(c=>c.id==="kj1")).contacts[0];assert.deepEqual([hit.sourceFrame,hit.hpAfter,hit.hitType],[217,850,5]);
 await near();await hold();since=(await read()).f.tick;await p.keyboard.down("KeyJ");
 w=await wait(w=>w.hitRows.some(r=>r.tick>=since&&r.contacts.some(c=>c.target==="p2"&&c.kind==="block")),"actual light guard contact");await p.keyboard.up("KeyJ");
 const first=w.hitRows.find(r=>r.tick>=since&&r.contacts.some(c=>c.kind==="block"));assert.equal(first.p2.hp,998);
 await p.keyboard.down("Numpad1");await p.clock.runFor(81);await p.keyboard.up("Numpad1");const hitHold=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),first.tick);
 assert(hitHold.some(r=>r.p2.renjiGuard?.hiting)&&hitHold.every(r=>r.p2.active==="guard"),"cannot use guard action during defenseHit");
 await wait(w=>w.f.p2.renjiGuard?.active&&!w.f.p2.renjiGuard.hiting,"hit hold released");const base=(await read()).f.tick;
 const bb=await p.locator('[data-key="Numpad4"]').boundingBox(),point={id:1,x:bb.x+bb.width/2,y:bb.y+bb.height/2};await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[point]});
 await wait(w=>w.f.p2.active==="renji-down-u","guard zhao2 after hold");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.keyboard.up("ArrowDown");
 w=await wait(w=>w.hitRows.some(r=>r.tick>=base&&r.contacts.some(c=>c.id==="zh2"&&c.attacker==="p2")),"detached child after guard");const u=w.hitRows.find(r=>r.tick>=base&&r.contacts.some(c=>c.id==="zh2")).contacts[0];assert.deepEqual([u.sourceFrame,u.hpAfter,u.hitType],[5,890,6]);await wait(idle,"post-guard action recovers");
 console.log("guard actions",hit.sourceFrame,hit.hpAfter,first.p2.hp,hitHold.length,u.sourceFrame,u.hpAfter);
}
