import assert from "node:assert/strict";
export async function proveDashBrake(p,c,read,wait){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze,
 rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 // Actor starts right of P1. Align P1's facing by a real short walk if
 // necessary. Set the distance so the authored ~275 horizontal step F38
 // ends inside the real #642 k1 rectangle, with no debug coordinates.
 await wait(idle,"ready");
 let w=await read();
 if(w.f.p1.facing!==1){await p.keyboard.down("KeyD");await wait(z=>z.f.p1.facing===1,"P1 faces right");await p.keyboard.up("KeyD");await wait(idle,"P1 stands");}
 w=await read();const gap=w.f.p2.x-w.f.p1.x;
 if(gap<295||gap>325){const k=gap<295?"ArrowRight":"ArrowLeft";await p.keyboard.down(k);await wait(z=>z.f.p2.x-z.f.p1.x>=295&&z.f.p2.x-z.f.p1.x<=325,"native brake-contact range");await p.keyboard.up(k);await wait(idle,"brake setup stand");}
 w=await read();const t=w.f.tick;
 await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad3");
 await wait(z=>z.f.p2.ikkakuDash?.frame===28,"native F28",4);await p.keyboard.up("Numpad3");await p.keyboard.up("ArrowLeft");
 // The attack starts a little before brake so the true F131 hitbox
 // intersects at release, never before the dash's hittable boundary.
 await wait(z=>z.f.p2.ikkakuDash?.frame===36,"actual F36 before brake",4);
 await p.keyboard.down("KeyJ");await wait(z=>z.f.p1.active==="attack"&&[129,130].includes(z.f.p1.frame),"actual J1",4);await p.keyboard.up("KeyJ");
 w=await wait(z=>z.f.contacts?.some(q=>q.attacker==="p1"&&q.target==="p2"&&q.kind==="hit"),"actual brake contact",4);
 assert.equal(w.f.p2.hp,960);assert.equal(w.f.p2.active,"candidate-hurt");
 const h=await rows(t),i=h.findIndex(r=>r.contacts?.some(q=>q.attacker==="p1"&&q.target==="p2"&&q.kind==="hit"));
 assert(i>0&&h[i-1].p2.active==="dash"&&h[i-1].p2.frame>=37&&h[i-1].p2.frame<41&&h[i].p2.ikkakuDashHurtFrame>=38&&h[i].p2.ikkakuDashHurtFrame<41);assert(h.slice(0,i).every(r=>!r.contacts?.some(q=>q.target==="p2")));
 await wait(idle,"real brake hurt recovery");
 console.log(JSON.stringify({brakeHurt:[h[i-1].p2.frame,h[i].p2.frame,h[i].p2.ikkakuDashHurtFrame],facing:h[i].p1.facing,gap:w.f.p2.x-w.f.p1.x,damage:40}));
}
