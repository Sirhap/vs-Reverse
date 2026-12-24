import assert from "node:assert/strict";
export function recordShikaiAirU(){
 const draws={actor:0,diagonal:0,impact:0,fire:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
  if(this.canvas.id==="duel"){
   if(im.width===52&&im.height===321)draws.actor++;
   if(im.width===46&&im.height===600&&Math.abs(this.getTransform().b)>.1)draws.diagonal++;
   if(im.width===209&&im.height===1773)draws.impact++;
   if(im.width===78&&im.height===1235)draws.fire++;
  }return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
 window.__shikaiAirU={draws,sounds};
}
export async function verifyShikaiAirU({p,until,down,up}){
 const wait=(fn,label)=>until(fn,label,{step:8,n:1200}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const ready=await wait(idle,"formed host for air U"),dir=ready.g.r.p1.x<ready.g.r.p2.x?1:-1;
 const near=dir===1?"d":"a",away=dir===1?"a":"d";
 async function move(key,pred){await down(key);await wait(pred,"real movement toward test spacing");await up(key);await wait(w=>idle(w)&&w.g.r.p1.facing===dir,"auto-facing before air U");}
 async function airU(){
  const from=(await rows()).at(-1).world;
  await down("k");await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.y<475,"actual high original K");await up("k");
  await down("u");await wait(w=>w.g.r.p1.phase==="air-u","actual jumping original U");await up("u");
  await wait(w=>idle(w)&&w.g.r.shikaiBullets.length===0&&!w.g.r.fireStatus,"projectile and actors finish");
  return (await rows()).filter(r=>r.world>=from);
 }
 if(Math.abs(ready.g.r.p1.x-ready.g.r.p2.x)<320)await move(away,w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)>320);
 const miss=await airU(),missEv=miss.flatMap(r=>r.events);
 const floor=missEv.find(e=>e.type==="shikai-u-bullet-floor");
 assert(floor?.air===true&&floor.y>570&&miss.every(r=>!r.contact));
 await move(near,w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<142);
 const hitRows=await airU(),events=hitRows.flatMap(r=>r.events),hits=hitRows.flatMap(r=>r.contact?[r.contact]:[]);
 const birth=events.find(e=>e.type==="shikai-u-fire"),native=await p.evaluate(()=>__shikaiAirU);
 console.log(JSON.stringify({miss:floor,birth,hits:hits.map(h=>[h.hitVO.id,h.projectileId,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),motion:[112,122,137].map(f=>{const r=hitRows.find(r=>r.p1.frame===f);return [f,r.p1.x,r.p1.y,r.p1.isApplyG,r.p1.vecX,r.p1.vecY];}),projectiles:hitRows.flatMap(r=>r.shikaiBullets??[]).slice(0,5),native}));
 assert(birth?.air&&birth.frame===122&&birth.symbol===586);
 assert.deepEqual(hits.map(h=>[h.hitVO.id,h.hitType,h.hpBefore,h.hpAfter]),[["tz",7,1000,920]]);
 assert(hits[0].airProjectile===true&&hits[0].hurtVelocity.x===8*dir);
 assert.deepEqual(events.filter(e=>e.type==="shikai-air-u-swing").map(e=>[e.frame,e.soundId]),[[113,558],[121,563]]);
 assert(events.some(e=>e.type==="shikai-u-qi"&&e.frame===112&&e.gain===5));
 assert(hitRows.some(r=>r.p1.phase==="air-u"&&r.p1.frame>=112&&r.p1.frame<122&&r.p1.isApplyG===false));
 assert(hitRows.some(r=>r.p1.frame===122&&r.p1.isApplyG===true&&r.p1.vecX===-5*dir&&r.p1.vecY===-5));
 assert(hitRows.some(r=>r.fireStatus?.tinted)&&hitRows.some(r=>r.fireStatus?.finished));
 assert(hitRows.some(r=>r.fireShines.some(s=>s.frame===122&&s.color==="#ff0000"))&&hitRows.some(r=>r.fireShines.some(s=>s.color==="#ffff67")));
 assert(native.draws.actor>0&&native.draws.diagonal>0&&native.draws.fire>0&&native.draws.impact>0&&native.sounds.includes(8848)&&native.sounds.includes(10816)&&native.sounds.includes(51350));
 if(process.env.BVN_SHIKAI_AIR_U_LINK==="1"){
  let s=await wait(idle,"ready for actual air J cancellation");
  if(Math.abs(s.g.r.p1.x-s.g.r.p2.x)>165)await move(near,w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<155);
  else if(Math.abs(s.g.r.p1.x-s.g.r.p2.x)<135)await move(away,w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)>145);
  const mark=(await rows()).at(-1).world;
  await down("k");await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.y<475,"actual high K before airborne J");await up("k");
  await down("j");await wait(w=>w.g.r.p1.phase==="air-j","actual high J");await up("j");
  await wait(w=>w.g.r.p1.phase==="air-j"&&w.g.r.p1.frame>=95&&w.g.r.p1.frame<=97&&w.g.r.p1.inAir,"original F95 air U grant");
  await down("u");await wait(w=>w.g.r.p1.phase==="air-u","actual air J to U cancellation");await up("u");
  await wait(w=>idle(w)&&w.g.r.shikaiBullets.length===0&&!w.g.r.fireStatus,"linked diagonal fire returns");
  const linked=(await rows()).filter(r=>r.world>=mark),le=linked.flatMap(r=>r.events);
  const lhit=linked.flatMap(r=>r.contact?[r.contact]:[]).find(h=>h.airProjectile&&h.projectileId===3);
  console.log(JSON.stringify({airLink:le.find(e=>e.type==="shikai-air-u"),fire:le.find(e=>e.type==="shikai-u-fire"),hit:lhit&&[lhit.hitVO.id,lhit.hpBefore,lhit.hpAfter]}));
  assert(le.some(e=>e.type==="shikai-air-u"&&e.fromAirJ===true)&&le.some(e=>e.type==="shikai-u-fire"&&e.air&&e.frame===122));
  assert(lhit&&lhit.hpBefore-lhit.hpAfter===80);
 }
}
