import assert from "node:assert/strict";
export function recordShikaiChain(){
 const draws={chain:0,impact:0,ice:0,tint:0},sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){
  if(im.width===95&&im.height===875)draws.chain++;
  if(im.width===197&&im.height>700)draws.impact++;
  if(im.width===133&&im.height>1000)draws.ice++;
 }return Reflect.apply(draw,this,[im,...args]);};
 AudioBufferSourceNode.prototype.start=function(...a){if(!this.loop&&this.buffer)sounds.push(this.buffer.length);return Reflect.apply(start,this,a);};
 const put=OffscreenCanvasRenderingContext2D.prototype.putImageData;
 OffscreenCanvasRenderingContext2D.prototype.putImageData=function(data,...args){
  let visible=0,blue=true;for(let i=0;i<data.data.length;i+=4)if(data.data[i+3]){visible++;if(data.data[i+2]!==255)blue=false;}
  if(visible>20&&blue)draws.tint++;
  return Reflect.apply(put,this,[data,...args]);
 };
 window.__shikaiChainNative={draws,sounds};
}
export async function verifyShikaiChain({p,c,until,down,up,touchCombat}){
 const wait=(fn,label)=>until(fn,label,{step:8,n:950}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&!w.g.r.freeze;
 let first=await wait(idle,"transformed host");
 const near=first.g.r.p1.x<first.g.r.p2.x?"d":"a",dir=near==="d"?1:-1;
 if(Math.abs(first.g.r.p1.x-first.g.r.p2.x)>36){await down(near);await wait(w=>Math.abs(w.g.r.p1.x-w.g.r.p2.x)<36,"real transformed approach");await up(near);}
 first=await wait(w=>idle(w)&&w.g.r.p1.facing===dir,"transformed standing ready");
 const from=(await rows()).at(-1).world;
 const cdp=touchCombat?await c.newCDPSession(p):null;
 const box=cdp?await p.locator('#local-duel-controls [data-key="KeyJ"]').boundingBox():null;
 if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:box.x+box.width/2,y:box.y+box.height/2}]});else await down("j");
 await wait(w=>w.g.r.p1Mode==="shikai-j1"&&w.g.r.p1.frame>=246,"real authored shikai J4");
 if(cdp)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await up("j");
 await wait(w=>idle(w)&&w.g.r.p2Mode==="idle","chain and victim recover");
 const r=(await rows()).filter(p=>p.world>=from),hits=r.flatMap(p=>p.contact?[p.contact]:[]).filter(h=>h.attackerSeat===1),
   native=await p.evaluate(()=>__shikaiChainNative);
 console.log(JSON.stringify({frames:[...new Set(r.filter(p=>p.p1Mode==="shikai-j1").map(p=>p.p1.frame))],hits:native&&hits.map(h=>[h.sourceFrame,h.hitVO.id,h.hpBefore,h.hpAfter]),ice:r.filter(p=>p.iceStatus?.tinted).length,native}));
 assert.deepEqual(hits.map(h=>[h.hitVO.id,h.hpBefore,h.hpAfter]),[["k1",1000,970],["k2",970,940],["k3",940,900],["k4",900,840]]);assert(hits.at(-1).hitType===8&&hits.at(-1).sourceFrame===254);
 assert(r.some(p=>p.iceStatus?.tinted)&&r.some(p=>p.iceStatus?.finished));
 assert(native.draws.chain>0&&native.draws.impact>0&&native.draws.ice>0&&native.draws.tint>0&&native.sounds.includes(32128));
}
