import assert from "node:assert/strict";
export async function verifyNeixuDive({p,read,wait,fighter}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 const ix=await p.evaluate(()=>{const m=rooftopObserved;m.diveInk=0;const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(i,...a){if(this.canvas.id==="duel"&&i.width===252&&i.height===2215)m.diveInk++;return old.call(this,i,...a);};return m.formats.length;});
 for(const near of [true,false]){
  await wait(idle,"native recovery");const a=(await read()).f,dir=(a.p2.x>a.p1.x)===near?"ArrowLeft":"ArrowRight";
  await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(dir==="ArrowLeft"?-1:1)&&(near?Math.abs(w.f.p2.x-w.f.p1.x)<72&&w.f.p2.y===w.f.p1.y:Math.abs(w.f.p2.x-w.f.p1.x)>185),"native dive spacing");await p.keyboard.up(dir);await wait(idle,"native stand");
  const tick=(await read()).f.tick;await p.keyboard.down("Numpad2");
  await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<=a.p1.y-30,"genuine jump");await p.keyboard.up("Numpad2");
  await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="neixu-air"&&w.f.p2.frame>=80&&w.f.p2.frame<=82,"native air U");await p.keyboard.up("Numpad4");await wait(w=>idle(w)&&w.f.p2.actionState===0,"native F106 returns to actionable stand");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),tick),h=rows.flatMap(r=>r.contacts);
  console.log(JSON.stringify({near,owner:fighter,h,air:rows.filter(r=>r.p2.active==="neixu-air").map(r=>[r.p2.frame,r.p2.x,r.p2.y,r.p2.vecX,r.p2.vecY]),before:a.p1}));
  assert(rows.some(r=>r.p2.frame===82&&r.p2.vecY===-4.5)&&rows.some(r=>r.p2.frame===90)&&rows.some(r=>r.p2.frame===97));assert(rows.every(r=>r.p2.id===fighter));
  if(near){assert.deepEqual(h.map(k=>[k.id,k.hpAfter,k.hitVO.hurtType]),[["tz",910,1]]);assert(rows.some(r=>r.p1.actionState===22));const i=rows.findIndex(r=>r.contacts.some(h=>h.id==="tz"));assert(i>0);assert(Math.abs(rows[i].p2.qi-Math.min(300,rows[i-1].p2.qi+15))<1e-6,"native body hit +15 cap");}else {assert.deepEqual(h,[]);const land=rows.find(r=>r.p2.frame===90&&r.narutoJump?.fx.some(e=>e.key==="land"&&e.age===0));assert(land,"F90 original floor trigger emits touchdown FX before recovery");}
 }
 const obs=await p.evaluate(n=>({ink:rooftopObserved.diveInk,pcm:rooftopObserved.formats.slice(n)}),ix);assert(obs.ink>0&&obs.pcm.some(f=>f.join()==="11025,1,8515")&&obs.pcm.some(f=>f.join()==="22050,1,8261")&&obs.pcm.some(f=>f.join()==="22050,1,3990"));console.log(JSON.stringify({neixuDive:true,obs}));
}
