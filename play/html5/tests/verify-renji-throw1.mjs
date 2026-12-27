import assert from "node:assert/strict";
export async function verifyRenjiThrow1({p,read,wait}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000;
 await wait(idle,"recover");const previous=(await read()).f.p1;
 // A preceding upward launch can legitimately leave P1 atop a city roof.
 // Walk P1 off that real ledge before asking for a same-floor catch.
 if(previous.y<569){const prior=(await read()).f,side=prior.p2.x>previous.x?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(side);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<26&&Math.abs(w.f.p1.y-w.f.p2.y)>50,"same x on different floors");
  const floorStart=(await read()).f.tick;await p.keyboard.down("Numpad1");await p.clock.runFor(110);await p.keyboard.up("Numpad1");await p.keyboard.up(side);await wait(idle,"ordinary remote J");
  const cross=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t).some(r=>r.p2.active==="renji-throw"||r.contacts.some(c=>c.id==="sh2")),floorStart);
  assert.equal(cross,false,"the same X on two floors does not grant a catch");console.log(JSON.stringify({wrongFloor:previous.y,ground:prior.p2.y,caught:cross}));
  const k=previous.x<500?"KeyD":"KeyA";await p.keyboard.down(k);
  await wait(w=>w.f.p1.y===570&&Math.abs(w.f.p1.x-500)<120,"P1 descends from original roof");await p.keyboard.up(k);await wait(idle,"P1 floor");}
 const f=(await read()).f,toward=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight",away=toward==="ArrowLeft"?"ArrowRight":"ArrowLeft";
 const from=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1).tick),rowsSince=start=>p.evaluate(start=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=start),start);
 const ix=await p.evaluate(()=>{const m=rooftopObserved;m.catchInk=m.heavyInk=0;const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"&&i.width===134&&i.height===630)m.catchInk++;if(this.canvas.id==="duel"&&i.width===197&&i.height===1773&&this.globalCompositeOperation==="lighter")m.heavyInk++;return draw.call(this,i,...a);};return m.formats.length;});
 await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>160,"away");await p.keyboard.up(away);await wait(idle,"remote");
 const miss=await from();await p.keyboard.down(toward);await p.keyboard.down("Numpad1");await p.clock.runFor(88);await p.keyboard.up("Numpad1");await p.keyboard.up(toward);await wait(idle,"remote J finishes");assert(!(await rowsSince(miss)).some(r=>r.p2.active==="renji-throw"));
 const begin=await from();await p.keyboard.down(toward);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<26,"actual body contact");await p.keyboard.down("Numpad1");
 await wait(w=>w.f.p2.active==="renji-throw","captured from real walk");await p.keyboard.up("Numpad1");await p.keyboard.up(toward);await wait(idle,"both completely recover");
 const rows=await rowsSince(begin),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),summary=hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]);console.log(JSON.stringify(summary));assert.deepEqual(summary,[["sh2",424,1000,1000],["sh12",429,1000,950]]);
 const a=rows.findIndex(r=>r.contacts.some(h=>h.id==="sh2")),b=rows.findIndex(r=>r.contacts.some(h=>h.id==="sh12"));
 assert(rows.slice(a,b).every(r=>r.p1.frame===777));// The impact wall is wall one of the original 24; the following 23 are skipped.
 for(const i of [a,b])assert.equal(rows.slice(i+1).findIndex(r=>r.worldRan),23);
 assert(rows.slice(b).some(r=>r.p1.frame===784));assert.equal(hits[1].hurtVelocity.x,7*(toward==="ArrowLeft"?-1:1));
 assert(rows.some(r=>r.p2.frame===428&&r.p2.vecX===(toward==="ArrowLeft"?-8:8)));
 const obs=await p.evaluate(ix=>({audio:rooftopObserved.formats.slice(ix),capture:rooftopObserved.catchInk,heavy:rooftopObserved.heavyInk}),ix);console.log(JSON.stringify(obs));assert(obs.capture>0&&obs.heavy>0);
 for(const samples of [5344,36864,8261])assert(obs.audio.some(f=>f[2]===samples));assert(rows.some(r=>r.renjiDirection.cues.includes(9)));
}
