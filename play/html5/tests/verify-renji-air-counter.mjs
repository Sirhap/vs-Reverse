import assert from "node:assert/strict";
// P1 J starts on the ground. Its painted F131 meets P2's *inAir*
// F55 while ↓ is held, not ground defense or a manufactured standing body.
export async function verifyRenjiAirCounter({p,wait,read}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 const reposition=async(far)=>{const {f}=await read(),toward=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight",key=far?(toward==="ArrowLeft"?"ArrowRight":"ArrowLeft"):toward;
  await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&(far?Math.abs(w.f.p1.x-w.f.p2.x)>175:Math.abs(w.f.p1.x-w.f.p2.x)<31),"actual walk");
  await p.keyboard.up(key);await wait(idle,"recovered before counter");};
 for(const distant of [false,true]){
  await wait(idle,"both recovered");await reposition(true);if(!distant)await reposition(false);
  const start=(await read()).f.tick,n=await p.evaluate(()=>rooftopObserved.formats.length);
  await p.keyboard.down("KeyJ");await wait(w=>w.f.p1.frame===128,"P1 original attack playing");await p.keyboard.up("KeyJ");
  await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===50,"P2 original windup");await p.keyboard.up("Numpad2");await p.keyboard.down("ArrowDown");
  await wait(w=>w.f.p2.frame===55||w.f.p2.frame===1035,"source launch");await p.clock.runFor(150);await p.keyboard.up("ArrowDown");await wait(idle,"counter and original recovery");
  const rows=await p.evaluate(b=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=b),start);
  const hitRows=rows.filter(r=>r.contacts.length),hits=hitRows.flatMap(r=>r.contacts),hurt=[...new Set(rows.filter(r=>r.p2.pose==="hurt").map(r=>r.p2.frame))],audio=await p.evaluate(n=>rooftopObserved.formats.slice(n).map(v=>v.join()),n);
  console.log(JSON.stringify({distant,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),hurt,owner:hitRows.map(r=>[r.p2.x,r.p2.y]),air:rows.filter(r=>r.p2.frame===55||r.p1.frame===131).map(r=>[r.p1.frame,r.p2.frame,r.p1.x,r.p2.x,r.p2.y]).slice(0,12),audio}));
  assert(!rows.some(r=>r.p2.frame===1017||r.p2.pose==="guard"),"air Down is not defense");
  if(distant){assert(!hits.length);continue;}
  assert.equal(hits.length,1);const [h]=hits;assert.equal(h.attacker,"p1");assert.equal(h.sourceFrame,131);assert.equal(h.hpAfter,960);assert.equal(h.hurtVelocity.y,-3);assert(hitRows[0].p2.y<570);
  assert(audio.includes("22050,1,7423")&&audio.includes("11025,1,8064"));assert(!audio.includes("22050,1,3990"),"ordinary hurt landing cannot manufacture touchFloor FX");assert(hurt.includes(1035)&&hurt.includes(1042));assert(!rows.some(r=>r.p2.pose==="fly"||r.p2.actionState===22));assert(rows.at(-1).p2.y===570);
 }
}
