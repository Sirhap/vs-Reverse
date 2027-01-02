import assert from "node:assert/strict";

// No actor/HP overrides: the caller enters practice from the unmodified title and walks P2 into reach.
export async function verifyKonanJ2({p,cdp,wait,read}){
 const key="Numpad1",button=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();
 const touch=down=>cdp.send("Input.dispatchTouchEvent",{type:down?"touchStart":"touchEnd",touchPoints:down?[{id:7,x:button.x+button.width/2,y:button.y+button.height/2}]:[]});
 const walk=async(key,dist)=>{await p.keyboard.down(key);await wait(w=>dist(w.f.p2.x-w.f.p1.x),"set real distance",10);await p.keyboard.up(key);await wait(w=>w.f.p2.pose==="idle","release walk");};
 // Observe successful draws on the actual fight canvas and the PCM fed to WebAudio;
 // instrument outputs only. F192 and F194 use distinct layered source rectangles.
 await p.evaluate(async()=>{
  const {loadOriginalKonanFirstJ}=await import("./core/original-stock-konan.mjs");
  const source=await loadOriginalKonanFirstJ(),expected=source.sound(163).getChannelData(0).slice();source.dispose();
  const drawn=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.konanJ2Observation={cells:[],sounds:0,slashes:[],fists:0};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
   const out=drawn.call(this,image,...a);
   if(this.canvas.id==="duel"&&image.width===512&&image.height===97&&a.length===8)konanJ2Observation.cells.push([a[0],Math.sign(this.getTransform().a)]);
   if(this.canvas.id==="duel"&&image.width===116&&image.height===605&&this.globalCompositeOperation==="lighter")konanJ2Observation.slashes.push(a[1]);
   if(this.canvas.id==="duel"&&image.width===59&&image.height===184&&this.globalCompositeOperation==="lighter")konanJ2Observation.fists++;
   return out;
  };
  AudioBufferSourceNode.prototype.start=function(...args){
   const b=this.buffer,out=start.apply(this,args);
   if(!this.loop&&b?.sampleRate===22050&&b.numberOfChannels===1&&b.length===expected.length&&b.getChannelData(0).every((v,i)=>v===expected[i]))konanJ2Observation.sounds++;
   return out;
  };
 });
 for(const route of ["near","whiff","late"]){
  if(route==="whiff")await walk("ArrowRight",gap=>gap>200);
  const old=(await read()).f,media=await p.evaluate(()=>({sounds:konanJ2Observation.sounds,cells:konanJ2Observation.cells.length,slashes:konanJ2Observation.slashes.length,fists:konanJ2Observation.fists,formats:rooftopObserved.formats.length}));
  const press=down=>route==="whiff"?touch(down):p.keyboard[down?"down":"up"](key);
  await press(true);await wait(w=>[161,162].includes(w.f.p2.frame),"real J1",4);await press(false);
  await wait(w=>w.f.p2.frame===(route==="late"?175:169),"source grant or endAct",4);
  await press(true);await p.clock.runFor(34);await press(false);
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","J2 original exit");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),old.tick);
  const frames=[...new Set(rows.map(r=>r.p2.frame))],hits=rows.flatMap(r=>r.contacts);
  const {signedPCM,cells,slashCells,slashPCM,fistPaint,fistPCM}=await p.evaluate(old=>{
   const cues=rooftopObserved.formats.slice(old.formats).map(v=>v.join()),paint=konanJ2Observation.slashes.slice(old.slashes);
   return {signedPCM:konanJ2Observation.sounds-old.sounds,cells:[...new Set(konanJ2Observation.cells.slice(old.cells).map(String))],
    slashCells:paint.filter((v,i)=>!i||v!==paint[i-1]),slashPCM:cues.filter(v=>v==="22050,1,7423").length,
    fistPaint:konanJ2Observation.fists-old.fists,fistPCM:cues.filter(v=>v==="22050,1,16128").length};
  },media);
  console.log(JSON.stringify({route,frames,hits,signedPCM,cells,slashCells,slashPCM,fistPaint,fistPCM,qi:[old.p2.qi,rows.at(-1).p2.qi],energy:[old.p2.energy,rows.at(-1).p2.energy]}));
  assert.equal(slashPCM,route==="near"?1:0,"original Type1 #27 contact sound");
  assert.deepEqual(slashCells,route==="near"?[1,122,243,364,485]:[],"exactly one full #519 timeline only on contact");
  assert.equal(fistPCM,route==="near"?1:0,"Type2 J1 still emits #3 once");assert.equal(fistPaint>0,route==="near","Type2 J1 still draws #662");
  if(route==="late"){assert(!frames.some(f=>f>=187&&f<210));assert.equal(cells.length,0);assert.equal(signedPCM,1);continue;}
  assert((frames.includes(187)||frames.includes(188))&&[191,192,193,194,199,207,209].every(f=>frames.includes(f)),"F169 grant must play original J2");
  assert([1,88,175,257,344].every(x=>cells.includes([x,old.p2.facing].join())));
  assert.equal(signedPCM,2);assert.equal(rows.at(-1).p2.energy,old.p2.energy);
  if(route==="whiff"){assert.equal(hits.length,0);assert.equal(rows.at(-1).p2.qi,old.p2.qi);continue;}
  assert.deepEqual(hits.map(h=>[h.id,h.hitType,h.hpBefore,h.hpAfter]),[["k1",2,1000,980],["k2",1,980,940]]);
  const j2=hits[1];assert(j2.sourceFrame>=192&&j2.sourceFrame<=194);assert.equal(j2.hurtVelocity.x,-3);assert.equal(j2.hitVO.hurtTime,500);
  const k=rows.findIndex(r=>r.contacts.includes(j2)||r.contacts.some(h=>h.id==="k2"));let offset=1;while(rows[k+offset]&&!rows[k+offset].worldRan)offset++;assert.equal(offset,3);
  await wait(w=>w.f.p1.hp===1000,"practice recovery");
 }
 await walk("ArrowLeft",gap=>gap<32);
}
