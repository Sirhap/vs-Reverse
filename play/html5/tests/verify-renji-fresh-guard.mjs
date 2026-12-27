import assert from "node:assert/strict";
export async function verifyRenjiFreshGuard({p,read,wait}){
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle";
 await wait(idle,"ready");await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.x-w.f.p1.x>120,"face away for genuine whiff");await p.keyboard.up("ArrowRight");await wait(idle,"back turned");
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j"&&w.f.p2.frame===132,"one true J");await p.keyboard.up("Numpad1");await wait(w=>w.f.p2.frame===145,"end of J1");const first=(await read()).f.tick;
 await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.renjiGuard?.active&&w.f.p2.frame===1020,"guard after recovery");await p.keyboard.up("ArrowDown");await wait(idle,"release first guard");await p.clock.runFor(280);
 const second=(await read()).f.tick;await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.renjiGuard?.active&&w.f.p2.frame===1020,"ordinary guard after six expired walls");await p.keyboard.up("ArrowDown");await wait(idle,"release second guard");
 const trace=await p.evaluate(([f,s])=>[bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=f&&r.tick<s),bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=s)],[first,second]);
 const [imm,late]=trace.map(xs=>xs.find(r=>r.p2.renjiGuard));assert(imm&&late);assert(imm.p2.frame<=1018&&imm.p2.renjiGuard.active,"must honor original idle() justDefenseFrame after #696 J1, even on first guard wall");
 assert(late.p2.frame<=1018&&!late.p2.renjiGuard.active,"expired natural start is not already blocking");assert(trace[0].some(r=>r.p2.frame===1&&r.tick<imm.tick));console.log("fresh/late guard",imm.p2.frame,imm.p2.renjiGuard.active,late.p2.frame,late.p2.renjiGuard.active);
}
