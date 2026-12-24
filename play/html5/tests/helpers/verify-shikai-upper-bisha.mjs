import assert from "node:assert/strict";
export function recordShikaiUpperBisha(){
 const draws={actor:0,cutIn:0,face:0,ice:0,attached:0,glow:0},sounds=[],glowCanvases=new WeakSet(),put=OffscreenCanvasRenderingContext2D.prototype.putImageData,draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 OffscreenCanvasRenderingContext2D.prototype.putImageData=function(p,...args){const d=p.data;if(d.length&&d[0]===255&&d[1]===255&&d[2]===0&&d.some((v,i)=>i%4===3&&v>0))glowCanvases.add(this.canvas);return Reflect.apply(put,this,[p,...args]);};
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  if(this.canvas.id==="duel"){
   if(im.width===182&&im.height===2711)draws.actor++;
   if(im.width===800&&im.height===669)draws.cutIn++;
   if(im.width===169&&im.height===120&&a.length===4)draws.face++;
   if(im.width===197&&im.height>700)draws.ice++;
   if(im.width===133&&im.height>1000)draws.attached++;
   if(glowCanvases.has(im)&&a.length===2)draws.glow++;
  }return Reflect.apply(draw,this,[im,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push([this.buffer.length,...a]);return Reflect.apply(start,this,a);};
 window.__shikaiUpperBisha={draws,sounds};
}
export async function verifyShikaiUpperBisha({p,c,until,down,up,touchCombat}){
 const wait=(fn,label,step=8)=>until(fn,label,{step,n:1300}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function press(on){
  if(cdp){const b=await Promise.all(["KeyW","KeyI"].map(key=>p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox()));assert(b.every(Boolean));await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?b.map((q,i)=>({x:q.x+q.width/2,y:q.y+q.height/2,id:i+1})):[]});}
  else if(on){await down("w");await down("i");}else{await up("i");await up("w");}
 }
 await wait(w=>idle(w)&&w.g.r.restore.seats.p1.qi===300,"formed before original upper I");
 async function cast(){
  const from=(await rows()).at(-1).world;
  await press(true);await wait(w=>w.g.r.p1Mode==="shikai-upper-bisha","actual transformed W+I request");await press(false);
  await wait(w=>w.g.r.bishaScreen?.frame>=4,"original #926 cut-in");
  await wait(w=>w.g.r.bishaScreen?.frame===71,"terminal black before F731");
  const rgb=await p.evaluate(()=>Array.from(document.querySelector("#duel").getContext("2d").getImageData(10,510,1,1).data));assert.deepEqual(rgb,[0,0,0,255]);
  await wait(w=>idle(w)&&!w.g.r.iceStatus,"original upper I and target recovered",40);
  return (await rows()).filter(r=>r.world>=from);
 }
 const miss=await cast();assert(!miss.some(r=>r.shikaiUpperBishaContact));assert.equal(miss.at(-1).p2.hp,1000);
 await down("d");await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<34,"physical near range");await up("d");
 await wait(w=>idle(w)&&w.g.r.restore.seats.p1.qi===300,"close form restored qi");
 const nativeBefore=await p.evaluate(()=>__shikaiUpperBisha),r=await cast(),hits=r.flatMap(w=>w.shikaiUpperBishaContact?[w.shikaiUpperBishaContact]:[]),events=r.flatMap(w=>w.events),native=await p.evaluate(()=>__shikaiUpperBisha);
 const cut=r.filter(w=>w.bishaScreen),steel=[...new Set(r.filter(w=>w.p1.superSteel).map(w=>w.p1.frame))],sounds=native.sounds.slice(nativeBefore.sounds.length);
 console.log(JSON.stringify({hits:hits.map(h=>[h.hitVO.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),cut:[cut[0].p1.frame,cut.at(-1).p1.frame],steel,sounds,draws:native.draws,ice:r.filter(w=>w.iceStatus?.tinted).length,fly:r.some(w=>w.p2Mode==="shikai-upper-bisha-fly"&&w.p2.frame===1046)}));
 assert.equal(hits.length,1);const h=hits[0];assert(h.hitVO.id==="sbs"&&h.sourceFrame>=739&&h.sourceFrame<=741&&h.hpBefore===1000&&h.hpAfter===700&&h.hurtVelocity.x===10&&h.hurtVelocity.y===-16&&h.ownerQiDelta===0&&h.targetQiDelta===20);
 assert.equal(r.find(w=>w.shikaiUpperBishaContact).freeze,24);
 assert(cut[0].p1.frame===684&&cut.at(-1).p1.frame<731&&cut.some(w=>w.bishaScreen.frame===71));
 assert(r.filter(w=>w.p1Mode==="shikai-upper-bisha"&&w.p1.frame>=685&&w.p1.frame<=730).every(w=>!w.restore.worldRan&&!w.p1.bodyWarm));
 assert(r.some(w=>w.p1.frame===731&&w.p1.bodyWarm&&w.p1.superSteel)&&r.some(w=>w.p1.frame===756&&!w.p1.superSteel));
 assert(steel.every(x=>x>=731&&x<=755)&&steel.includes(731)&&steel.includes(755));
 assert(r.some(w=>w.p2Mode==="shikai-upper-bisha-fly"&&w.p2.frame===1046)&&r.some(w=>w.iceStatus?.tinted)&&r.some(w=>w.iceStatus?.finished));
 assert(events.some(e=>e.type==="shikai-upper-bisha-request"&&e.qiBefore===300&&e.qiAfter===200));
 const segments=sounds.filter(x=>x[0]===107893);assert.equal(segments.length,2);
 assert(Math.abs(segments[0][2])<1e-6&&Math.abs(segments[0][3]-126253/44100)<1e-6);
 assert(Math.abs(segments[1][2]-132289/44100)<1e-6&&Math.abs(segments[1][3]-(215786-132289)/44100)<1e-6);
 assert(sounds.some(x=>x[0]===13248)&&sounds.some(x=>x[0]===32128));
 assert(sounds.indexOf(segments[1])<sounds.findIndex(x=>x[0]===10944)&&sounds.findIndex(x=>x[0]===10944)<sounds.findIndex(x=>x[0]===32128),"F739 authored voice, victim fly voice, then actual ICE collision");
 assert(native.draws.actor>nativeBefore.draws.actor&&native.draws.cutIn>nativeBefore.draws.cutIn&&native.draws.face>nativeBefore.draws.face&&native.draws.ice>nativeBefore.draws.ice&&native.draws.attached>nativeBefore.draws.attached&&native.draws.glow>nativeBefore.draws.glow);
}
