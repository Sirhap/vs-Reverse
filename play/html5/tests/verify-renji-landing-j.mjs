import assert from "node:assert/strict";
export async function verifyRenjiLandingJ({p,wait,read}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 await wait(idle,"ordinary recovery");const from=(await read()).f;
 const toward=from.p2.x>from.p1.x?"ArrowLeft":"ArrowRight";
 // Start far and face toward P1 to avoid switching to a non-source direction.
 const away=toward==="ArrowLeft"?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>145&&w.f.p2.pose==="walk","reposition");await p.keyboard.up(away);await wait(idle,"idle before approach");
 await p.keyboard.down(toward);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<36&&w.f.p2.pose==="walk","approach");await p.keyboard.up(toward);await wait(idle,"near");
 const start=(await read()).f.tick;await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<490,"jump above head");await p.keyboard.up("Numpad2");
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="renji-air","actual air J");await p.keyboard.up("Numpad1");
 await wait(w=>w.f.p2.frame===70||w.f.p2.frame===71,"real first landing frame");
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j","actual landing J");await p.keyboard.up("Numpad1");await wait(idle,"J1 and target recover");
 const rows=await p.evaluate(b=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=b),start),i=rows.findIndex(r=>r.p2.active==="candidate-j"),old=rows.slice(0,i).reverse().find(r=>r.worldRan),next=rows[i],hits=rows.flatMap(r=>r.contacts);
 console.log(JSON.stringify({previous:[old.p2.frame,old.p2.pose],next:[next.p2.frame,next.p2.pose],hits:hits.map(h=>[h.id,h.hpBefore,h.hpAfter])}));
 assert.equal(old.p2.frame,72,"should consume the awarded landing attack before idle");assert.equal(old.p2.pose,"jump");assert([131,132].includes(next.p2.frame));
 assert(hits.some(h=>h.id==="k1"&&h.sourceFrame===135&&h.hpBefore-h.hpAfter===20));
}
