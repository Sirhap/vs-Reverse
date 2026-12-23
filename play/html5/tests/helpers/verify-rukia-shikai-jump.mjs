import assert from "node:assert/strict";
export function recordShikaiJump(){
 const draws=[],sounds=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
 CanvasRenderingContext2D.prototype.drawImage=function(image,...r){const out=Reflect.apply(draw,this,[image,...r]);
   if(this.canvas.id==="duel"&&image instanceof ImageBitmap&&r.length===8){
     if(image.width===60&&image.height===314)draws.push(["body",r[1],Math.sign(this.getTransform().a)]);
     if(image.width===111&&image.height===101)draws.push(["air",r[1],this.globalCompositeOperation]);
   }return out;};
 AudioBufferSourceNode.prototype.start=function(...args){const out=Reflect.apply(start,this,args),b=this.buffer;if(!this.loop&&b?.numberOfChannels===1){
   if(b.sampleRate===11025&&b.length===8064)sounds.push(7);if(b.sampleRate===22050&&b.length===3990)sounds.push(17);
 }return out;};
 Object.defineProperty(window,"__shikaiJumpMedia",{get:()=>({draws:[...draws],sounds:[...sounds]})});
}
export async function verifyShikaiJump({p,down,up,until,touchCombat}){
 const wait=(fn,why)=>until(fn,why,{step:8,n:1200}),rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 // A preceding real slash can leave the opponent at 970 until Mode40 restores them.
 await wait(w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p1.hp===1000&&w.g.r.p2.hp===1000,"fresh training baseline after prior fight");
 for(const jumps of [1,2]){
  const before=(await rows()).at(-1),media=await p.evaluate(()=>__shikaiJumpMedia);assert.equal(before.p1.actorSymbol,952);
  await down("k");await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.y<before.p1.y&&w.g.r.held.k,"real transformed K launches");
  if(jumps===2)await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.jumpTimes===0&&w.g.r.p1.frame===58,"original fifth animator grant permits held second K");
  await up("k");await wait(w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p1.y===before.p1.y,"signed transformed landing to idle");
  const r=(await rows()).filter(v=>v.world>before.world),e=r.flatMap(v=>v.events),m=await p.evaluate(()=>__shikaiJumpMedia);
  const events=e.filter(e=>e.effectId);assert.deepEqual(events.map(e=>e.effectId),jumps===1?[181,196]:[181,172,196]);
  assert.deepEqual(m.sounds.slice(media.sounds.length),jumps===1?[7,17]:[7,7,17]);
  assert(r.some(v=>v.p1.actorSymbol===952&&v.p1.frame===53)&&r.some(v=>v.p1.frame===63)&&!r.some(v=>v.p1.frame===68));
  assert(r.some(v=>v.p1.frame===74||v.p1.frame===75));assert(e.some(e=>e.type==="shikai-jump-idle"&&e.callbackFrame===78));
  assert(r.every(v=>v.p1.actorSymbol===952&&v.p1.hp===1000&&v.p2.hp===1000));
  const draws=m.draws.slice(media.draws.length);assert(new Set(draws.filter(v=>v[0]==="body").map(v=>v[1])).size>=4);
  assert.equal(draws.some(v=>v[0]==="air"&&v[2]==="lighter"),jumps===2);
  const altitude=before.p1.y-Math.min(...r.map(v=>v.p1.y));assert(jumps===1?Math.abs(altitude-116.25)<.01:altitude>220);
  console.log(JSON.stringify({shikaiJump:jumps,input:touchCombat?"touch":"keyboard",height:altitude,actor:952,effects:events.map(e=>e.effectId),voices:m.sounds.slice(media.sounds.length)}));
 }
 if(process.env.BVN_WANKAI_EDGE==="1"){
  // Walk onto a roof by the real jump and air steering first; never set x/y.
  const start=(await rows()).at(-1),left=start.p1.x<500,key=left?"a":"d",exit=left?"d":"a";
  await down("k");await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.y<start.p1.y,"lift toward platform");await up("k");
  await down(key);await wait(w=>left?w.g.r.p1.x<284:w.g.r.p1.x>731,"air-steer above native roof");await up(key);
  const roof=await wait(w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p1.y<start.p1.y,"authentic platform landing");
  const count=(await p.evaluate(()=>__shikaiJumpMedia)).sounds.length;await down(exit);
  await wait(w=>w.g.r.p1Mode==="shikai-jump"&&w.g.r.p1.frame===68&&!w.g.r.held.k,"walk off edge without K");await up(exit);
  await wait(w=>w.g.r.p1Mode==="shikai"&&w.g.r.p1.phase==="idle"&&w.g.r.p1.y===start.p1.y,"fall to lower main floor");
  const fall=(await rows()).filter(v=>v.world>roof.g.r.world),events=fall.flatMap(v=>v.events);
  assert(events.some(e=>e.type==="shikai-edge-fall"));assert(!events.some(e=>e.type==="shikai-jump-request"||e.type==="shikai-air-jump"));
  assert.equal(new Set(fall.filter(v=>v.p1.frame===68).map(v=>v.p1.childFrame)).size,6);
  assert.deepEqual((await p.evaluate(()=>__shikaiJumpMedia)).sounds.slice(count),[17]);
  console.log(JSON.stringify({walkedOffRoof:true,platformY:roof.g.r.p1.y,mainY:start.p1.y,fall:68,animatedChild:537,childFrames:6,voices:[17]}));
 }

}
