import assert from "node:assert/strict";
export function recordShikaiBisha(){
 const draws={actor:0,cutIn:0,face3:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
  if(this.canvas.id==="duel"){
   if(im.width===587&&im.height===1249)draws.actor++;
   if(im.width===800&&im.height===669)draws.cutIn++;
   if(im.width===169&&im.height===120&&a.length===4)draws.face3++;
  }return Reflect.apply(draw,this,[im,...a]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
 window.__shikaiBisha={draws,sounds};
}
export async function verifyShikaiBisha({p,c,until,down,up,touchCombat}){
 const wait=(fn,label,step=8)=>until(fn,label,{step,n:1300}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p2Mode==="idle"&&!w.g.r.freeze;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 async function press(on){
  if(cdp){const b=await p.locator('#local-duel-controls [data-key="KeyI"]').boundingBox();assert(b);await cdp.send("Input.dispatchTouchEvent",{type:on?"touchStart":"touchEnd",touchPoints:on?[{x:b.x+b.width/2,y:b.y+b.height/2,id:1}]:[]});}
  else await (on?down("i"):up("i"));
 }
 const initial=await wait(idle,"formed before original I");
 const initialQi=initial.g.r.restore.seats.p1.qi;if(initialQi<100){await press(true);await wait(w=>w.g.r.held.i,"attempt actual low qi I");await press(false);assert((await rows()).at(-1).p1Mode==="shikai");}
 await down("a");await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)>530,"actual far range");await up("a");await wait(w=>idle(w)&&w.g.r.p1.facing===1&&w.g.r.restore.seats.p1.qi===300,"far form facing/restored qi");
 async function cast(){
  const from=(await rows()).at(-1).world;
  await press(true);await wait(w=>w.g.r.p1Mode==="shikai-bisha"&&w.g.r.held.i,"actual transformed I request");await press(false);
  await wait(w=>w.g.r.bishaScreen?.frame>=4,"original #926 cut-in");
  await wait(w=>w.g.r.bishaScreen?.frame===71,"terminal black before F641");
  const rgb=await p.evaluate(()=>Array.from(document.querySelector("#duel").getContext("2d").getImageData(10,510,1,1).data));assert.deepEqual(rgb,[0,0,0,255]);
  await wait(w=>idle(w),"original I returned and target recovered",40);
  return (await rows()).filter(r=>r.world>=from);
 }
 const miss=await cast();assert(!miss.some(r=>r.shikaiBishaContact));assert.equal(miss.at(-1).p2.hp,1000);
 await down("d");await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<65,"real motion to close I");await up("d");
 await wait(w=>idle(w)&&w.g.r.restore.seats.p1.qi===300,"close form restored qi");
 const nativeBefore=await p.evaluate(()=>__shikaiBisha),r=await cast(),hits=r.flatMap(w=>w.shikaiBishaContact?[w.shikaiBishaContact]:[]),events=r.flatMap(w=>w.events),native=await p.evaluate(()=>__shikaiBisha);
 const cut=r.filter(w=>w.bishaScreen),motion=[...new Set(r.filter(w=>w.p1Mode==="shikai-bisha"&&!w.p1.bodyWarm).map(w=>w.p1.frame))];
 console.log(JSON.stringify({initialQi,hitstop:r.find(w=>w.shikaiBishaContact)?.freeze,hits:hits.map(h=>[h.hitVO.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),cut:[cut[0].p1.frame,cut.at(-1).p1.frame],motion,audio:native.sounds.slice(nativeBefore.sounds.length),draws:native.draws,fly:r.some(w=>w.p2Mode==="shikai-bisha-fly"&&w.p2.frame===1046)}));
 assert.equal(hits.length,1);assert.equal(r.find(w=>w.shikaiBishaContact)?.freeze,24);const h=hits[0];assert(h.hitVO.id==="bs"&&h.sourceFrame>=647&&h.sourceFrame<=652&&h.hpBefore===1000&&h.hpAfter===720&&h.hurtVelocity.x===15&&h.hurtVelocity.y===0&&h.ownerQiDelta===0&&h.targetQiDelta===20);
 assert(cut[0].p1.frame===597&&cut.at(-1).p1.frame<641&&cut.some(w=>w.bishaScreen.frame===71));
 assert(r.filter(w=>w.p1Mode==="shikai-bisha"&&w.p1.frame>=598&&w.p1.frame<=640).every(w=>!w.restore.worldRan));
 assert(r.some(w=>w.p1.frame===645&&w.p1.bodyWarm)&&r.some(w=>w.p2Mode==="shikai-bisha-fly"&&w.p2.frame===1046));
 assert(events.some(e=>e.type==="shikai-bisha-request"&&e.qiBefore===300&&e.qiAfter===200));
 assert([13248,55296,48288,11291,9216].every(n=>native.sounds.slice(nativeBefore.sounds.length).includes(n)));
 assert(native.draws.actor>nativeBefore.draws.actor&&native.draws.cutIn>nativeBefore.draws.cutIn&&native.draws.face3>nativeBefore.draws.face3);
}
