import assert from "node:assert/strict";
export function recordShikaiUpU(){
 const draws={actor:0,slash:0,ice:0,attached:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
  if(this.canvas.id==="duel"){
   if(im.width===113&&im.height===2058)draws.actor++;
   if(im.width===116&&im.height===605)draws.slash++;
   if(im.width===197&&im.height>700)draws.ice++;
   if(im.width===133&&im.height>1000)draws.attached++;
  }return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
 window.__shikaiUpU={draws,sounds};
}
export async function verifyShikaiUpU({p,c,until,down,up,touchCombat}){
 const wait=(fn,label)=>until(fn,label,{step:8,n:1200}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const ready=await wait(idle,"formed host before real W+U"),dir=ready.g.r.p1.x<ready.g.r.p2.x?1:-1,near=dir===1?"d":"a";
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function cast(){
  const from=(await rows()).at(-1).world;
  if(cdp){const controls=await Promise.all(["KeyW","KeyU"].map(k=>p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox()));
   assert(controls.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:controls.map((b,i)=>({id:i+1,x:b.x+b.width/2,y:b.y+b.height/2}))});}
  else{await down("w");await down("u");}
  await wait(w=>w.g.r.p1Mode==="shikai-up-u","actual W+U request");
  if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await up("u");await up("w");}
  await wait(w=>idle(w)&&!w.g.r.iceStatus,"original air-to-floor and victim recovery");
  return (await rows()).filter(r=>r.world>=from);
 }
 const miss=await cast();
 assert(miss.every(r=>!r.contact)&&miss.some(r=>r.p1.frame===500)&&miss.some(r=>r.p1.frame===508));
 let s=await wait(idle,"after source launch whiff");assert.equal(s.g.r.p1.y,570);
 if(Math.abs(s.g.r.p1.x-s.g.r.p2.x)>55){await down(near);await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<48,"actual launch near distance");await up(near);}
 await wait(w=>idle(w)&&w.g.r.p1.facing===dir,"stable original host orientation");
 const before=await p.evaluate(()=>__shikaiUpU.sounds.length),hitRows=await cast(),hits=hitRows.flatMap(r=>r.contact?[r.contact]:[]);
 const events=hitRows.flatMap(r=>r.events),native=await p.evaluate(()=>__shikaiUpU);
 console.log(JSON.stringify({hits:hits.map(h=>[h.hitVO.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),native,shot:[499,500,504,508,510].map(f=>{const r=hitRows.find(r=>r.p1Mode==="shikai-up-u"&&r.animation&&r.p1.frame===f);return [r.p1.frame,r.p1.x,r.p1.y,r.p1.vecX,r.p1.vecY,r.p1.bodyWarm,r.p2.x,r.p2.y,r.p2.frame];}),landing:[hitRows.at(-1).p1.y,hitRows.at(-1).p2.y],ice:hitRows.filter(r=>r.iceStatus?.tinted).length}));
 assert.deepEqual(hits.map(h=>[h.hitVO.id,h.hitType,h.hpBefore,h.hpAfter]),[["zh3",1,1000,960],["zh31",8,960,870]]);
 assert(hits[0].sourceFrame>=500&&hits[0].sourceFrame<=502&&hits[1].sourceFrame>=508&&hits[1].sourceFrame<=509);
 assert.deepEqual(hits.map(h=>h.hurtVelocity),[{x:10*dir,y:-18},{x:-10*dir,y:15}]);
 assert(hitRows.filter(r=>r.p1Mode==="shikai-up-u"&&r.p1.frame>=499&&r.p1.frame<=509).every(r=>r.p1.bodyWarm===false));
 assert(hitRows.some(r=>r.p1Mode==="shikai-up-u"&&r.p1.frame===510&&r.p1.bodyWarm));
 assert(hitRows.some(r=>r.iceStatus?.tinted)&&hitRows.some(r=>r.iceStatus?.finished)&&hitRows.some(r=>r.shikaiIceShines?.some(s=>s.color==="#a3e5f5")));
 assert(hitRows.some(r=>r.p1Mode==="shikai-jump"&&r.p1.phase==="landing"));
 assert(events.some(e=>e.type==="shikai-up-u-launch"&&e.frame===499)&&events.some(e=>e.type==="shikai-up-u-fall-handoff"&&e.callbackFrame===525));
 assert(native.draws.actor>0&&native.draws.slash>0&&native.draws.ice>0&&native.draws.attached>0);
 assert([4642,13205,7423,32128].every(n=>native.sounds.slice(before).includes(n)));
}
