import assert from "node:assert/strict";
export async function verifyNeixuLanding({p,read,wait,fighter}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 await wait(idle,"native stand");let a=(await read()).f;
 if(a.p1.y<565){const off=a.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(off);await wait(w=>w.f.p1.y>=568,"P1 leaves side roof");await p.keyboard.up(off);await wait(idle,"P1 recovered on stage floor");a=(await read()).f;}
 const dir=a.p2.x>a.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<34&&Math.abs(w.f.p2.y-w.f.p1.y)<4,"ground for landing follow");await p.keyboard.up(dir);await wait(idle,"signed stand");
 const at=(await read()).f.tick;await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.frame===52,"normal F52 launch");await p.keyboard.up("Numpad2");
 await wait(w=>w.f.p2.active==="move"&&w.f.p2.pose==="jump"&&w.f.p2.frame>=68&&w.f.p2.frame<=69,"real early F68 landing");await p.keyboard.down("Numpad1");
 const active=fighter==="ichigo_zero"?"zero-neixu-j":"candidate-j";
 await wait(w=>w.f.p2.active===active&&w.f.p2.frame>=174&&w.f.p2.frame<=176,"consume original delayed landing J");await p.keyboard.up("Numpad1");await wait(idle,"root and victim recovered");
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),at),idx=rows.findIndex(r=>r.p2.active===active);
 assert(idx>0);const prev=rows[idx-1].p2;assert.equal(prev.pose,"jump");assert.equal(prev.frame,70,"F68 landing, one delayed callback, F70 grant before F73 idle");
 const h=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");assert.deepEqual(h.map(h=>[h.id,h.hpAfter]),[["k1",970]]);assert(rows.every(r=>r.p2.id===fighter));console.log(JSON.stringify({nativeLandingJ:true,owner:fighter,transition:[prev.frame,rows[idx].p2.frame],hit:h[0].sourceFrame}));
}
