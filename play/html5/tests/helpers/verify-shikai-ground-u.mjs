import assert from "node:assert/strict";
export function recordShikaiGroundU(){
 const draws={actor:0,bullet:0,spark:0,fire:0,black:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
  if(this.canvas.id==="duel"){
   if(im.width===42&&im.height===193)draws.actor++;
   if(im.width===46&&im.height===600)draws.bullet++;
   if(im.width===209&&im.height===1773)draws.spark++;
   if(im.width===78&&im.height===1235)draws.fire++;
  }return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
 const put=OffscreenCanvasRenderingContext2D.prototype.putImageData;
 OffscreenCanvasRenderingContext2D.prototype.putImageData=function(data,...args){
  let visible=0,black=true;for(let i=0;i<data.data.length;i+=4)if(data.data[i+3]){visible++;if(data.data[i]||data.data[i+1]||data.data[i+2])black=false;}
  if(visible>20&&black)draws.black++;
  return Reflect.apply(put,this,[data,...args]);
 };
 window.__shikaiGroundU={draws,sounds};
}
export async function verifyShikaiGroundU({p,until,down,up}){
 const wait=(fn,label)=>until(fn,label,{step:8,n:1200}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const ready=await wait(idle,"original formed host");
 const first=(await rows()).at(-1).world;
 await down("u");await wait(w=>w.g.r.p1Mode==="shikai-u","real U F399");await up("u");
 await wait(w=>w.g.r.p2Mode==="shikai-u-fly","real fire projectile hits Naruto");
 await wait(w=>idle(w)&&w.g.r.shikaiBullets.length===0&&!w.g.r.fireStatus,"real fire and fall recovery");
 const hitRows=(await rows()).filter(r=>r.world>=first),hits=hitRows.flatMap(r=>r.contact?[r.contact]:[]).filter(h=>h.attackerSeat===1);
 const cues=hitRows.flatMap(r=>r.events);
 const shot=cues.find(e=>e.type==="shikai-u-fire");
 assert.deepEqual(cues.filter(e=>e.type==="shikai-u-swing").map(e=>[e.frame,e.soundId]),[[400,558],[406,563]]);
 assert(cues.some(e=>e.type==="shikai-u-qi"&&e.frame===400&&e.gain===10));
 assert(shot&&shot.frame===407&&shot.symbol===586);assert.deepEqual(hits.map(h=>[h.hitVO.id,h.hitType,h.hpBefore,h.hpAfter,h.projectileSymbol]),[["zh1",7,1000,910,586]]);
 assert(hitRows.some(r=>r.fireStatus?.tinted)&&hitRows.some(r=>r.fireStatus?.finished));
 assert(hitRows.some(r=>r.p2.frame===1046)&&hitRows.some(r=>r.p2.frame===1070));
 assert(hitRows.flatMap(r=>r.events).some(e=>e.type==="shikai-u-bullet-retire"));
 const shotFrames=hitRows.flatMap(r=>r.shikaiBullets??[]);
 assert(shotFrames.some(b=>b.speed===30&&b.hittable));
 const native=await p.evaluate(()=>__shikaiGroundU);
 console.log(JSON.stringify({hit:[hits[0].sourceFrame,hits[0].rawDamage,hits[0].hpAfter],shot,projectile:shotFrames.slice(0,5),burn:hitRows.filter(r=>r.fireStatus?.tinted).length,native}));
 assert(native.draws.actor>0&&native.draws.bullet>0&&native.draws.spark>0&&native.draws.fire>0&&native.draws.black>0&&native.sounds.includes(8848)&&native.sounds.includes(10275)&&native.sounds.includes(51350));
 // Turn and physically fire away, keeping the owner separate from the shot.
 const here=await wait(idle,"before reverse miss"),away=here.g.r.p1.x<here.g.r.p2.x?"a":"d",facing=away==="a"?-1:1;
 await down(away);await wait(w=>w.g.r.p1.phase==="walk"&&w.g.r.p1.facing===facing,"true movement for reverse U");await up(away);
 const mark=(await rows()).at(-1).world;
 await down("u");await wait(w=>w.g.r.p1Mode==="shikai-u","real reverse fire request");await up("u");
 await wait(w=>idle(w)&&w.g.r.shikaiBullets.length===0,"projectile left original map range");
 const miss=(await rows()).filter(r=>r.world>=mark),fire=miss.flatMap(r=>r.events).find(e=>e.type==="shikai-u-fire");
 console.log(JSON.stringify({miss:fire&&[fire.facing,fire.frame],retire:miss.flatMap(r=>r.events).filter(e=>e.type==="shikai-u-bullet-miss"),hp:miss.at(-1).p2.hp,contacts:miss.flatMap(r=>r.contact?[r.contact]:[])}));
 assert(fire?.facing===facing&&miss.flatMap(r=>r.events).some(e=>e.type==="shikai-u-bullet-miss"&&(facing<0?e.x< -20:e.x>1020)));
 assert(miss.every(r=>!r.contact));
 if(process.env.BVN_SHIKAI_FIRE_LINK==="1"){
  await wait(w=>idle(w)&&w.g.r.p1.facing===-facing,"real auto-facing after reverse shot");
  const linkStart=(await rows()).at(-1).world;await down("j");
  await wait(w=>w.g.r.p1Mode==="shikai-j1"&&w.g.r.p1.frame<160,"original J begins");await up("j");
  await wait(w=>w.g.r.p1Mode==="shikai-j1"&&w.g.r.p1.frame>=160&&w.g.r.p1.frame<=164,"source F160 U grant");
  await down("u");await wait(w=>w.g.r.p1Mode==="shikai-u","real J to U link");await up("u");
  await wait(w=>w.g.r.p2Mode==="shikai-u-fly","linked detached projectile real hit");
  await wait(w=>idle(w)&&w.g.r.shikaiBullets.length===0&&!w.g.r.fireStatus,"linked U real recovery");
  const linked=(await rows()).filter(r=>r.world>=linkStart),grant=linked.flatMap(r=>r.events).find(e=>e.type==="shikai-u-request");
  const lhit=linked.flatMap(r=>r.contact?[r.contact]:[]).find(h=>h.projectileId===3);
  console.log(JSON.stringify({link:grant,hit:lhit&&[lhit.sourceFrame,lhit.hpBefore,lhit.hpAfter]}));
  assert(grant?.fromSwordGrant===true&&grant.grantFrame>=160&&grant.grantFrame<=170&&lhit?.hpBefore-lhit?.hpAfter===90);
 }
}
