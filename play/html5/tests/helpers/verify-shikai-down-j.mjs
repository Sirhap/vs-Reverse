import assert from "node:assert/strict";
export function recordShikaiDownJ(){
 const draws={actor:0,lighten:0,magic:0,ice:0,attached:0},sounds=[],lightCells=new Set(),draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  if(this.canvas.id==="duel"){
   if(im.width===140&&im.height===1193)draws.actor++;
   if(im.width===113&&im.height===647&&this.globalCompositeOperation==="lighten"){draws.lighten++;lightCells.add(a[1]);}
   if(im.width===59&&im.height===185)draws.magic++;
   if(im.width===197&&im.height>700)draws.ice++;
   if(im.width===133&&im.height>1000)draws.attached++;
  }return Reflect.apply(draw,this,[im,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
 window.__shikaiDownJ={draws,sounds,get lightCells(){return [...lightCells];}};
}
export async function verifyShikaiDownJ({p,c,until,down,up,touchCombat}){
 const wait=(fn,label)=>until(fn,label,{step:8,n:1300}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const ready=await wait(idle,"formed host before S+J"),dir=ready.g.r.p1.x<ready.g.r.p2.x?1:-1,near=dir===1?"d":"a";
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function cast(){
  const from=(await rows()).at(-1).world;
  if(cdp){const controls=await Promise.all(["KeyS","KeyJ"].map(k=>p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox()));
   assert(controls.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:controls.map((b,i)=>({id:i+1,x:b.x+b.width/2,y:b.y+b.height/2}))});}
  else{await down("s");await down("j");}
  await wait(w=>w.g.r.p1Mode==="shikai-down-j","actual S+J request");
  if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await up("j");await up("s");}
  await wait(w=>idle(w)&&!w.g.r.iceStatus,"source skill and target real recovery");
  return (await rows()).filter(r=>r.world>=from);
 }
 const miss=await cast();assert(miss.every(r=>!r.contact)&&miss.some(r=>r.p1.frame===296)&&miss.some(r=>r.p1.frame===314));
 const s=await wait(idle,"after source S+J whiff");
 if(Math.abs(s.g.r.p1.x-s.g.r.p2.x)>38){await down(near);await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<36,"actual melee range");await up(near);}
 await wait(w=>idle(w)&&w.g.r.p1.facing===dir,"original oriented host");
 const before=await p.evaluate(()=>__shikaiDownJ.sounds.length),r=await cast(),hits=r.flatMap(w=>w.contact?[w.contact]:[]),events=r.flatMap(w=>w.events);
 const native=await p.evaluate(()=>__shikaiDownJ);
 console.log(JSON.stringify({hits:hits.map(h=>[h.hitVO.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),native,lightFrames:[...new Set(r.map(w=>w.shikaiDownJLight).filter(Boolean))],
   motion:[296,308,314,335].map(f=>{const w=r.find(w=>w.p1.frame===f);return w&&[f,w.p1.x,w.p1.y,w.p1.vecX,w.p2.x,w.p2.y,w.p2.frame];}),ice:r.filter(w=>w.iceStatus?.tinted).length}));
 assert.deepEqual(hits.map(h=>[h.hitVO.id,h.sourceFrame,h.hpBefore,h.hpAfter]),[["kj11",296,1000,985],["kj11",300,985,970],["kj11",304,970,955],["kj1",314,955,885]]);
 for(const h of hits.slice(0,-1))assert(h.hitVO.id==="kj11"&&h.hitType===4&&h.hpBefore-h.hpAfter===15&&h.sourceFrame>=296&&h.sourceFrame<=307);
 assert(hits.at(-1).sourceFrame>=314&&hits.at(-1).sourceFrame<=315&&hits.at(-1).hurtVelocity.y===-11);
 assert(r.some(w=>w.iceStatus?.tinted)&&r.some(w=>w.iceStatus?.finished));
 assert(r.some(w=>w.shikaiIceShines?.some(s=>s.color==="#a3e5f5")));
 assert.deepEqual([...new Set(r.map(w=>w.shikaiDownJLight).filter(Boolean))],[2,3,4,5,6,7,8,1]);
 assert(events.some(e=>e.type==="shikai-down-j-qi"&&e.frame===293&&e.gain===10));
 assert.deepEqual(events.filter(e=>e.type==="shikai-down-j-swing").map(e=>[e.frame,e.soundId]),[[293,633],[297,651]]);
 assert(native.draws.actor>0&&native.draws.lighten>0&&native.draws.magic>0&&native.draws.ice>0&&native.draws.attached>0&&native.lightCells.length===8);
 assert([10469,13205,16128,32128].every(n=>native.sounds.slice(before).includes(n)));
}
