import assert from "node:assert/strict";
export function recordShikaiAirJ(){
 const draws={slash:0,spark:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
  if(this.canvas.id==="duel"){if(im.width===82&&im.height===330)draws.slash++;if(im.width===116&&im.height===605)draws.spark++;}
  return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
 window.__shikaiAirJ={draws,sounds};
}
export async function verifyShikaiAirJ({p,until,down,up}){
 const wait=(fn,label)=>until(fn,label,{step:5,n:1100}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const ready=await wait(idle,"formed neutral");
 async function slash(high){
  const from=(await rows()).at(-1).world;
  await down("k");
  await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.y<565,"original #952 ground takeoff");await up("k");
  if(high)await wait(w=>w.g.r.p1.y<460,"real apex before far miss");
  await down("j");await wait(w=>w.g.r.p1.phase==="air-j","real airborne slash");await up("j");
  await wait(idle,"air slash to #952 idle, target recovered");
  return (await rows()).filter(r=>r.world>=from);
 }
 const miss=await slash(true);
 assert(miss.some(r=>r.p1.phase==="air-j"&&r.p1.frame===91));
 assert(miss.every(r=>!r.contact));
 const near=ready.g.r.p1.x<ready.g.r.p2.x?"d":"a",dir=near==="d"?1:-1;
 await down(near);await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<39,"real near for air slash");await up(near);
 await wait(w=>idle(w)&&w.g.r.p1.facing===dir,"ready near, no fake teleport");
 const before=await p.evaluate(()=>__shikaiAirJ.sounds.length);
 const nearRows=await slash(false);
 const hits=nearRows.flatMap(r=>r.contact?[r.contact]:[]).filter(h=>h.attackerSeat===1);
 const native=await p.evaluate(()=>__shikaiAirJ);
 console.log(JSON.stringify({miss:[...new Set(miss.filter(r=>r.p1.phase==="air-j").map(r=>r.p1.frame))],hit: hits.map(h=>[h.sourceFrame,h.hitVO.id,h.hpBefore,h.hpAfter,h.hurtVelocity]), native,nearPhase:nearRows.filter(r=>r.p1.phase==="air-j").map(r=>[r.p1.frame,r.p1.x,r.p1.y,r.p2.x,r.p2.y])}));
 assert.deepEqual(hits.map(h=>[h.hitVO.id,h.hpBefore,h.hpAfter]),[["tk",1000,960]]);
 assert(hits[0].sourceFrame>=91&&hits[0].sourceFrame<=93&&hits[0].hitType===1);
 assert(nearRows.some(r=>r.p1.frame===73||r.p1.frame===74));
 assert(native.draws.slash>0&&native.draws.spark>0);
 assert.deepEqual(nearRows.flatMap(r=>r.events).filter(e=>e.type==="shikai-air-j-swing").map(e=>[e.frame,e.soundId]),[[88,142],[90,72]]);
 assert.deepEqual(native.sounds.slice(before).filter(n=>[13824,8064,7423].includes(n)).slice(-3),[13824,8064,7423]);
}
