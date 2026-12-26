import assert from "node:assert/strict";

// Starting at the actual near position in the normal Mode40 match.
export async function proveSasukeLandingJ(p,read,wait,down,up){
 const mark=(await read()).f.tick;
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<530,"jump above floor");
 await p.keyboard.up("Numpad2");
 await p.keyboard.down("ArrowDown");
 const airborne=await wait(w=>w.f.p2.frame===62,"original jump-mid frame");
 assert(!airborne.f.p2.guarding);await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.p2.y===570&&w.f.p2.frame===75,"native landing attack grant");
 await down();
 // Just one world poll. A later idle J would be an incorrect false positive.
 await p.clock.runFor(22);await up();
 const start=(await read()).f;
 assert.equal(start.p2.active,"candidate-j","did not consume grounded landing F75 grant");
 assert([161,162].includes(start.p2.frame));
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","native J ends");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),mark),hits=rows.flatMap(r=>r.contacts);
 assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),[["k1",167,980]]);
 assert.equal(Math.abs(hits[0].hurtVelocity.x),4);
 console.log(JSON.stringify({landing:75,start:start.p2.frame,hit:hits[0].sourceFrame,hp:rows.at(-1).p1.hp}));
}
