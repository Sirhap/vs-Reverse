import assert from "node:assert/strict";
export function recordShikaiThrows(){
 const draws={actor:0,catch:0,slash:0,ice:0,attached:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  if(this.canvas.id==="duel"){if(im.width===139&&im.height===1415)draws.actor++;if(im.width===134&&im.height===630)draws.catch++;if(im.width===116&&im.height===605)draws.slash++;if(im.width===197&&im.height>700)draws.ice++;if(im.width===133&&im.height>1000)draws.attached++;}
  return Reflect.apply(draw,this,[im,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
 window.__shikaiThrows={draws,sounds};
}
export async function verifyShikaiThrows({p,c,until,down,up,touchCombat}){
 const wait=(fn,label,step=8)=>until(fn,label,{step,n:1500}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function chord(keys,on){if(cdp){const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="Key'+k.toUpperCase()+'"]').boundingBox()));assert(boxes.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?boxes.map((b,i)=>({x:b.x+b.width/2,y:b.y+b.height/2,id:i+1})):[]});}
  else if(on){for(const k of keys)await down(k);}else{for(const k of keys.slice().reverse())await up(k);}}
 await wait(idle,"formed before source throws");
 // Real horizontal failed throw grants must fall through, not silence J/U.
 for(const [key,mode] of [["j","shikai-j1"],["u","shikai-u"]]){
  const before=(await rows()).at(-1);assert(Math.abs(before.p1.x-before.p2.x)>100);
  await chord(["d",key],true);await wait(w=>w.g.r.p1Mode===mode,"far horizontal fallback "+mode);await chord(["d",key],false);
  await wait(w=>idle(w)&&!w.g.r.fireStatus&&w.g.r.p2.hp===1000,"real fallback recovery",30);
  const rr=(await rows()).filter(w=>w.world>=before.world);assert(!rr.some(w=>w.throwContact||w.p1Mode==="throw"));
 }
 for(const [key,kind] of [["j","sh1"],["u","sh2"]]){
  await wait(w=>idle(w)&&w.g.r.p2.hp===1000,"source new throw prelude");
  if(key==="j"){await p.keyboard.down("ArrowDown");await wait(w=>w.g.r.p2.defenseActive,"actual P2 front guard");}
  await down("d");await wait(w=>w.g.r.p2.x-w.g.r.p1.x<=(key==="j"?30:28),"physical close source body");await up("d");
  const stamp=(await rows()).at(-1).world,nativeBefore=await p.evaluate(()=>__shikaiThrows);
  await chord(["d",key],true);await wait(w=>w.g.r.p1Mode==="throw"&&w.g.r.p1.actorSymbol===952,"actual transformed "+kind);
  await chord(["d",key],false);
  if(key==="j"){await wait(w=>w.g.r.p2Mode==="throw-held","actual grab bypass guard");await p.keyboard.up("ArrowDown");}
  await wait(w=>idle(w)&&!w.g.r.iceStatus,"source throw and target recovery",35);
  const r=(await rows()).filter(w=>w.world>=stamp),hits=r.flatMap(w=>w.throwContact?[w.throwContact]:[]),events=r.flatMap(w=>w.events),native=await p.evaluate(()=>__shikaiThrows);
  console.log(JSON.stringify({kind,hits:hits.map(h=>[h.hitVO.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity,h.bypassedGuard]),sounds:native.sounds.slice(nativeBefore.sounds.length),draws:native.draws,ice:r.filter(w=>w.iceStatus?.tinted).length,fly:r.some(w=>w.p2Mode==="throw-u-fly"&&w.p2.frame===1046)}));
  if(key==="j"){assert.deepEqual(hits.map(h=>[h.hitVO.id,h.sourceFrame,h.hpBefore,h.hpAfter]),[["sh1",533,1000,1000],["sh12",539,1000,950]]);assert(hits[0].bypassedGuard);assert(hits[1].hitType===8);}
  else{assert.deepEqual(hits.map(h=>[h.hitVO.id,h.sourceFrame,h.hpBefore,h.hpAfter]),[["sh2",558,1000,1000],["sh21",566,1000,950],["sh22",570,950,850]]);assert(hits[1].hitType===1&&hits[1].hurtVelocity.y===-11);assert(hits[2].hurtVelocity.y===-13&&r.some(w=>w.p2Mode==="throw-u-fly"&&w.p2.frame===1046));}
  assert(events.some(e=>e.type==="throw-request"&&e.id===kind));
  assert(r.some(w=>w.iceStatus?.tinted)&&r.some(w=>w.iceStatus?.finished));
  assert(native.draws.actor>nativeBefore.draws.actor&&native.draws.catch>nativeBefore.draws.catch&&native.draws.ice>nativeBefore.draws.ice&&native.draws.attached>nativeBefore.draws.attached);
  if(key==="u"){assert(native.draws.slash>nativeBefore.draws.slash);assert(native.sounds.slice(nativeBefore.sounds.length).includes(7423));}
  assert([5344,13824,8261,32128].every(n=>native.sounds.slice(nativeBefore.sounds.length).includes(n)));
 }
}
