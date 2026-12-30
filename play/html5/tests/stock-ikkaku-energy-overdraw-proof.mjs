import assert from "node:assert/strict";
export async function proveIkkakuBurstOverdraw(p,c,read,wait){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze,
 rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 await wait(w=>idle(w)&&w.f.p2.energy===100&&w.f.p2.qi===300,"initial full resources");
 // Native grounded L spends 20, positioning #437 near #642 without
 // changing his Qi. Reorient the attacker toward the real body's location.
 await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad3");
 await wait(w=>w.f.p2.ikkakuDash?.frame===28&&w.f.p2.energy===80,"source twenty body cost");
 await p.keyboard.up("Numpad3");await p.keyboard.up("ArrowLeft");await wait(idle,"actual dash recovery");
 let w=await read(),dir=w.f.p1.x<w.f.p2.x?"KeyD":"KeyA";
 await p.keyboard.down(dir);await wait(z=>z.f.p1.facing===(dir==="KeyD"?1:-1)&&Math.abs(z.f.p1.x-z.f.p2.x)<=29,"actual front-melee attack position",4);
 await p.keyboard.up(dir);await wait(idle,"melee stand");
 await p.keyboard.down("KeyJ");w=await wait(z=>z.f.p1.active==="attack"&&[129,130].includes(z.f.p1.frame),"actual Ichigo J1",4);await p.keyboard.up("KeyJ");
 w=await wait(z=>z.f.p2.active==="candidate-hurt"&&z.f.p2.hp===960,"real 40 hurt",4);
 const energy=w.f.p2.energy,t=w.f.tick;assert(energy>=50&&energy<100&&w.f.p2.qi===300&&!w.f.p2.energyOverLoad);
 await p.keyboard.down("Numpad6");w=await wait(z=>z.f.p2.burst?.hold>30,"native eligible energy overdraw",4);await p.keyboard.up("Numpad6");
 assert.equal(w.f.p2.qi,200);assert.equal(w.f.p2.fzqi,100);assert.equal(w.f.p2.energy,0);assert(w.f.p2.energyOverLoad&&w.f.p2.burst.overload);
 await wait(z=>z.f.p1.hp===950,"source Type5 energy explosion contact");await wait(idle,"burst real recovery");
 const h=await rows(t),hit=h.flatMap(z=>z.contacts).find(q=>q.attacker==="p2"&&q.hitVO.power===50);
 assert(hit?.energyBurst&&hit.hitType===5&&hit.hpAfter===950);assert(h.filter(z=>z.p2.burst?.hold>0).length===42);assert(!h.some(z=>z.garra?.events?.some(q=>q.type==="garra-summon")));
 console.log(JSON.stringify({bodyEnergy:energy,paid:0,overload:true,qi:[300,200],contact:hit.hpAfter}));
}
