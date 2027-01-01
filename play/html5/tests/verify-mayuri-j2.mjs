import assert from "node:assert/strict";
export async function verifyMayuriJ2({p,wait,read,cdp}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const key="Numpad1",tap=async down=>{
  const r=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();
  assert(r?.width);await cdp.send("Input.dispatchTouchEvent",{type:down?"touchStart":"touchEnd",touchPoints:down?[{id:11,x:r.x+r.width/2,y:r.y+r.height/2}]:[]});
 };
 const walk=async (k,done)=>{await p.keyboard.down(k);await wait(done,"Mayuri position",10);await p.keyboard.up(k);await wait(idle,"position idle",10);};
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 await p.evaluate(async()=>{
  const M=await import("./core/original-stock-mayuri.mjs"),pack=await M.loadOriginalMayuriSecondJ(),pcm=pack.sound(169);
  const expected=[pcm.getChannelData(0).slice(),pcm.getChannelData(1).slice()];pack.dispose();
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.mayuriJ2Observed={draws:[],pcm:0};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"&&im.width===42&&im.height===186)mayuriJ2Observed.draws.push([a[1],Math.sign(this.getTransform().a)]);return draw.call(this,im,...a);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&b?.sampleRate===11025&&b.length===4130&&b.numberOfChannels===2&&expected.every((x,ch)=>b.getChannelData(ch).every((v,i)=>v===x[i])))mayuriJ2Observed.pcm++;return start.apply(this,args);};
 });
 await wait(idle,"initial ready");
 await walk("ArrowRight",w=>w.f.p2.x-w.f.p1.x>=180);
 for(const route of ["far","left","right","late"]){
  const mirror=route==="right"||route==="late",near=route==="left"||route==="right";
  if(route==="right"){
   await p.keyboard.down("KeyD");await wait(w=>w.f.p2.x-w.f.p1.x<65,"near cross",10);
   await p.keyboard.down("KeyK");await wait(w=>w.f.p1.x>w.f.p2.x+45&&w.f.p1.pose==="jump","cross",10);
   await p.keyboard.up("KeyD");await p.keyboard.up("KeyK");await wait(idle,"cross settle");
   await p.keyboard.down("KeyA");await wait(w=>w.f.p1.facing===-1&&w.f.p1.pose==="walk","face back",10);
   await p.keyboard.up("KeyA");await wait(idle,"face idle");
  }
  if(near)await walk(mirror?"ArrowRight":"ArrowLeft",w=>Math.abs(w.f.p1.x-w.f.p2.x)<=30);
  const pre=(await read()).f,t=pre.tick,before=await p.evaluate(()=>({draws:mayuriJ2Observed.draws.length,pcm:mayuriJ2Observed.pcm}));
  await p.keyboard.down(key);await wait(w=>w.f.p2.frame===146,"first J",4);await p.keyboard.up(key);
  await wait(w=>w.f.p2.frame===(route==="late"?157:151),"J grant",4);
  if(mirror)await tap(true);else await p.keyboard.down(key);
  if(route==="late"){
   await p.clock.runFor(33);
  }else await wait(w=>w.f.p2.frame>=166&&w.f.p2.frame<=181,"second J",4);
  if(mirror)await tap(false);else await p.keyboard.up(key);
  await wait(idle,"chain recovery");
  const rows=await trace(t),hits=rows.flatMap(r=>r.contacts),frames=[...new Set(rows.map(r=>r.p2.frame))];
  const j2=hits.find(h=>h.id==="k2"),hidx=rows.findIndex(r=>r.contacts.some(h=>h.id==="k2"));
  const after=await p.evaluate(()=>({draws:mayuriJ2Observed.draws.slice(0),pcm:mayuriJ2Observed.pcm})),draws=after.draws.slice(before.draws);
  let hold=0;while(hidx>=0&&rows[hidx+1+hold]&&!rows[hidx+1+hold].worldRan)hold++;
  console.log(JSON.stringify({route,frames,hits,hold,pcm:after.pcm-before.pcm,draws:[...new Set(draws.map(String))],resources:[pre.p2.qi,pre.p2.energy,rows.at(-1).p2.qi,rows.at(-1).p2.energy]}));
  if(route==="late"){assert(!frames.includes(166)&&!frames.includes(169));assert.equal(after.pcm-before.pcm,0);continue;}
  assert(frames.includes(169)&&frames.includes(177)&&frames.includes(181));
  assert.equal(after.pcm-before.pcm,1);
  assert(draws.some(d=>d[1]===(mirror?1:-1))||route==="far");
  if(near){assert(j2,"original k2 must connect");assert.deepEqual([j2.sourceFrame,j2.hitType,j2.hitVO.power,j2.hurtVelocity.x],[169,3,60,mirror?6:-6]);assert.equal(j2.hpBefore-j2.hpAfter,60);assert.equal(hold,23);assert(rows.some(r=>r.mayuriJ2Media?.effects.some(e=>e.source===651)));assert(rows.some(r=>r.mayuriJ2Media?.cues.includes(9)));}
  else assert.equal(hits.length,0);
 }
}
