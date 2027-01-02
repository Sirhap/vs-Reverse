import assert from "node:assert/strict";
export async function verifyKonanBisha({p,cdp,read,wait}){
 const J="Numpad1",I="Numpad5",L="Numpad3",left="ArrowLeft",right="ArrowRight",up="ArrowUp";
 const recover=()=>wait(w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300,"practice complete",80);
 const point=async(key,id)=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2,id};};
 const walk=async(key,dist)=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(key==="ArrowRight"?1:-1),"real direction before distance",4);await wait(w=>dist(w.f.p2.x-w.f.p1.x),"set real distance",10);await p.keyboard.up(key);await wait(w=>w.f.p2.pose==="idle","release walk");};
 const floorAndOrder=async()=>{
  let f=(await read()).f;
  if(f.p1.y<570){const dir=f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(dir);await wait(w=>w.f.p1.y===570,"walk target off nearest real roof edge",4);await p.keyboard.up(dir);await wait(w=>w.f.p1.pose==="idle","target floor");}
  f=(await read()).f;
  if(f.p1.x>f.p2.x){
   // The victim can walk above and then beyond the caster while leaving a roof.
   // Restore the left/right geometry with actual jumping inputs, not state writes.
   await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.x>w.f.p1.x+70,"real K crosses target",4);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"cross lands on middle floor",4);
  }
 };
 const pressJ=async(chord,entry)=>{if(chord)await p.keyboard.down(chord);await p.keyboard.down(J);await wait(w=>[entry,entry+1].includes(w.f.p2.frame),"original J action entry "+entry,4);await p.keyboard.up(J);if(chord)await p.keyboard.up(chord);};
 await p.evaluate(async()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  const M=await import("./core/original-stock-konan.mjs"),F=await M.loadOriginalKonanFirstJ(),e=await M.loadKonanTrainingExtras(undefined,F);
  const {getOriginalKonAudioBuffers}=await import("./core/original-kon-audio.mjs"),K=e.fields;
  const named=[[8,getOriginalKonAudioBuffers(K.konanBishaAudio)[8]],[197,K.konanBisha.sound(617)],[357,K.konanBisha.sound(619)],[6,K.konanType5.audio]]
   .map(([id,b])=>[id,b.sampleRate,b.getChannelData(0).slice()]);e.dispose();F.dispose();
  window.bsProof={root:0,face:0,magic:0,fly:0,sounds:[],touch:[]};
  document.addEventListener("touchstart",e=>{if(e.isTrusted)bsProof.touch.push(e.touches.length);},true);
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   if(this.canvas.id==="duel"){
    if(im.width===512&&im.height===960)bsProof.root++;
    if(im.width===169&&im.height===120&&args[2]===254&&args[3]===180)bsProof.face++;
    if(im.width===756&&im.height===756&&this.globalCompositeOperation==="lighter")bsProof.magic++;
    if(im.width===101&&im.height===649)bsProof.fly++;
   }
   return draw.call(this,im,...args);
  };
  AudioBufferSourceNode.prototype.start=function(...args){
   const b=this.buffer;
   if(b&&!this.loop&&this.context.state==="running")for(const [id,hz,pcm] of named)
    if(b.sampleRate===hz&&b.numberOfChannels===1&&b.length===pcm.length&&b.getChannelData(0).every((v,i)=>v===pcm[i]))bsProof.sounds.push(id);
   return start.apply(this,args);
  };
 });
 const proof=()=>p.evaluate(()=>bsProof);
 for(const route of ["idle","touch","砍3","砍技2","瞬步"]){
  await recover();
  if(route!=="idle")await walk(right,d=>d>385);
  if(route==="砍3"){
   await pressJ(null,161);await wait(w=>w.f.p2.frame===169,"J2 grant",8);
   await pressJ(null,187);await wait(w=>w.f.p2.frame===199,"J3 grant",8);
   await pressJ(null,225);await wait(w=>w.f.p2.frame===239,"J3 to I",8);
  }
  if(route==="砍技2"){await pressJ(up,329);await wait(w=>w.f.p2.frame===355,"upper J to I",8);}
  if(route==="瞬步"){
   await wait(w=>w.f.p2.facing===-1,"face target");
   await p.keyboard.down(L);await wait(w=>w.f.p2.frame===30,"L to I",8);await p.keyboard.up(L);
  }
  const start=(await read()).f,before=await proof();
  if(route==="touch"){
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point(left,7),await point(I,8)]});
   await p.clock.runFor(65);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  }else{
   await p.keyboard.down(I);await p.clock.runFor(68);await p.keyboard.up(I);
  }
  await p.clock.runFor(2670);
  const a=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),start.tick);
  const cast=a.filter(r=>r.p2.konanBisha),first=cast[0]?.p2,exclusive=cast.filter(r=>!r.worldRan&&r.p2.frame<=615);
  const hits=a.flatMap(r=>r.contacts),frames=[...new Set(a.map(r=>r.p2.frame))],after=await proof();
  const sounds=after.sounds.slice(before.sounds.length),draws=["root","face","magic","fly"].map(k=>after[k]-before[k]);
  console.log(JSON.stringify({route,from:first?.konanBisha.from,frames,hits,qi:[start.p2.qi,first?.qi],exclusive:exclusive.length,sounds,draws}));
  assert(first&&first.qi===start.p2.qi-100&&first.actionState===12);
  if(route==="touch")assert(after.touch.slice(before.touch.length).includes(2));else assert.equal(first.konanBisha.from,route);
  assert(frames.includes(649)&&frames.includes(1)&&cast.some(r=>r.p2.frame===627&&r.p2.actionState===40));
  assert(exclusive.length>=27&&new Set(exclusive.map(r=>r.world)).size===1);
  assert(draws[0]>0&&draws[1]>0);
  assert.deepEqual(sounds.filter(s=>s!==6),[8,197,357]);
  if(route==="idle"){
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hitType]),[["bs",616,700,5]]);
   assert(draws[2]>0&&draws[3]>0&&sounds.includes(6));
   await recover();await floorAndOrder();
  }else{
   assert.equal(hits.length,0);assert.equal(draws[2],0);assert(!sounds.includes(6));
  }
 }
 await recover();await walk(left,d=>d<28);
 await pressJ(null,161);
 await wait(w=>w.f.p1.hp===980,"ordinary slash after cut-in");await recover();
}
