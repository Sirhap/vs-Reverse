import assert from "node:assert/strict";
// Enter a real S+I in front of Ichigo's approaching J1, before #696 loses
// its authored BDMN at F800. The hit adds 3.2 qi; never set the meter in JS.
export async function verifyRenjiBurstQi({p,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle";
 await wait(idle,"fighters ready");await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<32,"genuine front overlap");await p.keyboard.up("ArrowLeft");await wait(idle,"standing both");
 const start=(await read()).f.tick;
 await p.keyboard.down("KeyJ");await wait(w=>w.f.p1.frame===130,"J1 anticipates counter");await p.keyboard.up("KeyJ");
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");
 const impact=await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960&&w.f.p2.qi<100,"native F798/F799 startup interrupted by F131 once");
 await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");await p.keyboard.down("Numpad6");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"recover normally");await p.keyboard.up("Numpad6");
 const rows=await p.evaluate(start=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=start),start);
 const h=rows.flatMap(r=>r.contacts).find(h=>h.target==="p2"&&h.hpAfter===960);
 assert(h&&[131,132].includes(h.sourceFrame));assert.equal(impact.f.p2.qi,3.2);assert.equal(impact.f.p2.energy,100);
 assert(rows.every(r=>!r.p2.burst));assert(rows.some(r=>r.p2.active==="candidate-hurt"&&r.p2.frame>1035&&r.p2.qi===3.2));
 assert(!await p.evaluate(()=>rooftopObserved.formats.some(v=>v[2]===21572||v[2]===31505)));
 console.log("Renji original low qi rejection",JSON.stringify({sourceAttack:h.sourceFrame,qi:impact.f.p2.qi,energy:impact.f.p2.energy,damage:h.hpBefore-h.hpAfter}));
}
