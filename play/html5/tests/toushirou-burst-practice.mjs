import assert from "node:assert/strict";
export async function practiceBurst({p,read,wait,rows,mirror,cdp}){
 if(mirror){
  const t=(await read()).f.tick;
  await p.keyboard.down("KeyJ");
  await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960,"hurt without O",4);await p.keyboard.up("KeyJ");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p2.hp===1000&&!w.f.freeze,"unassisted recovery");
  const unassisted=await rows(t);
  assert(unassisted.every(r=>!r.p2.burst&&r.p1.hp===1000));
  const k="ArrowRight";await p.keyboard.down(k);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=29,"second approach",4);await p.keyboard.up(k);
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","ground stand");
 }
 const from=(await read()).f.tick;
 await p.evaluate(()=>{
  const m=toushirouObserved,draw=CanvasRenderingContext2D.prototype.drawImage;
  m.burstDraws=[];m.audioStart=m.formats.length;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   if(this.canvas.id==="duel"&&im.width===966&&im.height===2433)m.burstDraws.push(args.slice(0,4));
   return draw.call(this,im,...args);
  };
 });
 await p.keyboard.down("KeyJ");
 const hurt=(await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960,"P1 k1 real hurt",4)).f;
 await p.keyboard.up("KeyJ");
 assert.equal(hurt.p2.frame,873);
 if(mirror){
  const box=await p.locator('#local-duel-controls [data-key="Numpad6"]').boundingBox();assert(box);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:6,x:box.x+box.width/2,y:box.y+box.height/2}]});
 }else await p.keyboard.down("Numpad6");
 await p.clock.runFor(160);
 if(mirror)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad6");
 const now=(await read()).f;
 console.log(JSON.stringify({mirror,hurt:hurt.p2.frame,hp:hurt.p2.hp,afterO:now.p2.burst??null,qi:now.p2.qi,energy:now.p2.energy}));
 assert(now.p2.burst?.hold>0,"O during authenticated ground hurt must start the common burst");
 await wait(w=>!w.f.p2.burst&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","burst recovery");
 const h=await rows(from),holds=h.filter(w=>w.p2.burst?.hold>0),hits=h.flatMap(w=>w.contacts);
 const media=await p.evaluate(()=>({draws:toushirouObserved.burstDraws,pcm:toushirouObserved.formats.slice(toushirouObserved.audioStart)}));
 console.log(JSON.stringify({mirror,holds:holds.length,hits,draws:media.draws.length,pcm:media.pcm}));
 assert.deepEqual(holds.map(w=>w.p2.burst.hold),Array.from({length:42},(_,i)=>42-i));
 assert(holds.every(w=>w.p2.qi===200&&w.p2.energy===0&&w.p2.fzqi===100&&!w.p2.toushirouHittable));
 assert.equal(new Set(holds.map(w=>[w.p1.x,w.p1.frame,w.p2.x,w.p2.frame].join())).size,1);
 assert(h.some(w=>w.p2.burst?.hit===8&&w.p2.pose==="idle"&&!w.p2.toushirouHittable));
 assert(h.some(w=>w.p2.burst?.hit===0&&w.p2.toushirouHittable));
 assert(!h.some(w=>w.garra?.events?.some(e=>e.type==="garra-summon")));
 assert.deepEqual(hits.map(v=>[v.attacker,v.hpAfter]),[["p1",960],["p2",950]]);
 const hit=hits[1];
 assert(hit.energyBurst&&hit.hitType===5&&hit.hitVO.power===50&&hit.hurtVelocity.x===(mirror?15:-15));
 assert(hit.hitRect.width>0&&hit.hitRect.height>0);
 assert(h.some(w=>w.toushirouHeavy.effects.some(e=>e.source===679)));
 assert(h.some(w=>w.p2.burst?.steel===1));
 for(const n of [21572,31505])assert.equal(media.pcm.filter(f=>f.join()===n+",22050,1").length,1);
 for(const y of [1,478])assert(media.draws.some(d=>d[1]===y));
}
