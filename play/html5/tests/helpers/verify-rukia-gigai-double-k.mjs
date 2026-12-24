import assert from "node:assert/strict";
export async function verifyGigaiDoubleK({p,down,up,until,touchCombat}){
 const base=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),old=await p.evaluate(()=>__shikaiJumpMedia);
 assert.equal(base.p1.actorSymbol,499);
 await down("k");
 await until(w=>w.g.r.p1.y<base.p1.y-200&&w.g.r.held.k,"real held K takes the second jump",{step:16,n:400});
 // Keep holding through the second apex; the third request is never granted.
 await until(w=>w.g.r.p1.y>base.p1.y-196&&w.g.r.held.k,"fall after second apex",{step:16,n:200});
 await up("k");await until(w=>w.g.r.p1Mode==="walk"&&w.g.r.p1.frame===1,"back to original standing frame");
 const q=await p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>w).map(r=>({y:r.p1.y,a:r.p1.actorSymbol,fr:r.p1.frame,h:r.p1.hp,e:r.events})),base.world);
 const effects=q.flatMap(r=>r.e).filter(e=>e.effectId);assert.deepEqual(effects.map(e=>[e.frame,e.effectId]),[[53,181],[53,172],[68,196]]);
 assert(q.every(r=>r.a===499&&r.h===1000));assert(q.some(r=>r.fr===58));assert(q.some(r=>r.fr===69));
 const height=base.p1.y-Math.min(...q.map(r=>r.y));assert(Math.abs(height-231.6)<.01);
 const m=await p.evaluate(()=>__shikaiJumpMedia);assert.deepEqual(m.sounds.slice(old.sounds.length),[7,7,17]);
 const airDraws=m.draws.slice(old.draws.length).filter(r=>r[0]==="air"&&r[2]==="lighter");assert(new Set(airDraws.map(r=>r[1])).size>=2);
 console.log(JSON.stringify({gigaiDoubleK:true,input:touchCombat?"touch":"keyboard",height,actor:499,effects:effects.map(e=>e.effectId),sounds:m.sounds.slice(old.sounds.length)}));
}
