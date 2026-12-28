import assert from "node:assert/strict";
export async function verifyIchigoZeroAirInteractions({p,wait,read}){
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze;
 async function close(){
  await wait(w=>idle(w)&&w.f.p1.hp===1000&&w.f.p2.hp===1000,"both recover");let a=(await read()).f;
  if(a.p1.y!==570){const dir=a.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(dir);await wait(w=>w.f.p1.y===570,"real victim return ground");await p.keyboard.up(dir);await wait(idle,"ground stand");a=(await read()).f;}
  const dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<32,"same ground close");await p.keyboard.up(dir);await wait(idle,"close idle");
 }
 await close();const tick=(await read()).f.tick;await p.keyboard.down("KeyK");await p.keyboard.down("Numpad2");
 await wait(w=>w.f.p1.pose==="jump"&&w.f.p2.pose==="jump"&&w.f.p1.y<535&&w.f.p2.y<535&&Math.abs(w.f.p1.y-w.f.p2.y)<25,"both true jump");
 await p.keyboard.up("KeyK");await p.keyboard.up("Numpad2");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="zero-air-j","native air attack");await p.keyboard.up("Numpad1");
 await wait(w=>w.hitRows.some(r=>r.tick>=tick&&r.contacts.some(h=>h.id==="tk"&&h.hpAfter===960)),"actual airborne target hit");await wait(w=>idle(w)&&w.f.p1.hp===1000,"original air hurt landing");
 const rows=(await trace()).filter(r=>r.tick>=tick),hit=rows.find(r=>r.contacts.some(h=>h.id==="tk"));assert(hit.p1.y<560&&hit.p2.y<560&&hit.p1.actionState===21&&hit.contacts.find(h=>h.id==="tk").hurtVelocity.y===5);assert(!rows.some(r=>r.p1.actionState===22));console.log(JSON.stringify({zeroAirAir:true,contact:hit.contacts,p1Y:hit.p1.y,p2Y:hit.p2.y}));
 await close();let a=(await read()).f;const away=a.p2.x>a.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>w.f.p2.facing===(away==="ArrowRight"?1:-1),"reverse face");await p.keyboard.up(away);await wait(idle,"reverse stance");
 a=(await read()).f;const face=a.p1.x<a.p2.x?"KeyD":"KeyA";await p.keyboard.down(face);await wait(w=>w.f.p1.facing===(face==="KeyD"?1:-1),"attacker faces air target");await p.keyboard.up(face);await wait(idle,"counter close idle");
 const ct=(await read()).f.tick;await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<560&&w.f.p2.y>540,"target low jump");await p.keyboard.up("Numpad2");
 await p.keyboard.down("KeyJ");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="zero-air-j","target reverse air J");await p.keyboard.up("Numpad1");await p.keyboard.up("KeyJ");
 await wait(w=>w.hitRows.some(r=>r.tick>=ct&&r.contacts.some(h=>h.attacker==="p1"&&h.target==="p2"&&h.hpAfter===960)),"true air interception");await wait(w=>idle(w)&&w.f.p2.hp===1000,"native air hurt recovers");
 const tail=(await trace()).filter(r=>r.tick>=ct),counter=tail.find(r=>r.contacts.some(h=>h.attacker==="p1"&&h.target==="p2"));assert(counter.p2.zeroAirCounter&&counter.p2.y<570&&counter.p2.frame===604);assert(tail.some(r=>r.p2.frame>=605&&r.p2.frame<=611));assert(!tail.some(r=>r.p2.actionState===22));console.log(JSON.stringify({zeroAirCounter:true,contact:counter.contacts,p2Y:counter.p2.y,frames:[604,605,611]}));
}
