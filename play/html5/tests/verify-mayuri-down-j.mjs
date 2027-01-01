import assert from "node:assert/strict";
export async function verifyMayuriDownJ({p,wait,read,cdp}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const key="Numpad1",down="ArrowDown",frame=f=>wait(w=>w.f.p2.frame===f,"Mayuri F"+f,4);
 const touch=async pressed=>{
  const r=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();
  assert(r?.width);await cdp.send("Input.dispatchTouchEvent",{type:pressed?"touchStart":"touchEnd",touchPoints:pressed?[{id:11,x:r.x+r.width/2,y:r.y+r.height/2}]:[]});
 };
 const walk=async (k,done)=>{await p.keyboard.down(k);await wait(done,"Mayuri position",10);await p.keyboard.up(k);await wait(idle,"position idle",10);};
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 await p.evaluate(async()=>{
  const M=await import("./core/original-stock-mayuri.mjs"),pack=await M.loadOriginalMayuriDownJ();
  const expected=[90,93].map(id=>{const b=pack.sound(id);return {id,hz:b.sampleRate,length:b.length,data:Array.from({length:b.numberOfChannels},(_,i)=>b.getChannelData(i).slice())};});pack.dispose();
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.mayuriDownJObserved={draws:[],audio:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"&&im.width===174&&im.height===490)mayuriDownJObserved.draws.push([a[0],a[1],Math.sign(this.getTransform().a)]);return draw.call(this,im,...a);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&b){const row=expected.find(e=>b.sampleRate===e.hz&&b.length===e.length&&b.numberOfChannels===e.data.length&&e.data.every((x,ch)=>b.getChannelData(ch).every((v,i)=>v===x[i])));if(row)mayuriDownJObserved.audio.push(row.id);}return start.apply(this,args);};
 });
 await wait(idle,"initial ready");
 await walk("ArrowRight",w=>w.f.p2.x-w.f.p1.x>=215);
 for(const route of ["far","left","right","derive","regrant","early","late"]){
  const mirror=["right","derive","regrant","early","late"].includes(route),near=["left","right","derive","regrant"].includes(route);
  if(route==="right"){
   await p.keyboard.down("KeyD");await wait(w=>w.f.p2.x-w.f.p1.x<65,"near cross",10);
   await p.keyboard.down("KeyK");await wait(w=>w.f.p1.x>w.f.p2.x+45&&w.f.p1.pose==="jump","cross",10);
   await p.keyboard.up("KeyD");await p.keyboard.up("KeyK");await wait(idle,"cross settle");
   await p.keyboard.down("KeyA");await wait(w=>w.f.p1.facing===-1&&w.f.p1.pose==="walk","face back",10);
   await p.keyboard.up("KeyA");await wait(idle,"face idle");
  }
  if(near){
   const now=(await read()).f,face=now.p1.x>now.p2.x?1:-1;
   if(Math.abs(now.p1.x-now.p2.x)>30||now.p2.facing!==face)
    await walk(face===1?"ArrowRight":"ArrowLeft",w=>Math.abs(w.f.p1.x-w.f.p2.x)<=30&&w.f.p2.facing===face);
  }
  const pre=(await read()).f,t=pre.tick,before=await p.evaluate(()=>({draws:mayuriDownJObserved.draws.length,audio:mayuriDownJObserved.audio.length}));
  if(route==="derive"){
   await p.keyboard.down(key);await frame(146);await p.keyboard.up(key);await frame(151);
  }
  await p.keyboard.down(down);
  if(mirror)await touch(true);else await p.keyboard.down(key);
  await wait(w=>w.f.p2.frame>=233&&w.f.p2.frame<=262,"direction J",4);
  if(mirror)await touch(false);else await p.keyboard.up(key);await p.keyboard.up(down);
  if(["regrant","early","late"].includes(route)){
   await frame(route==="regrant"?253:route==="early"?251:259);
   await touch(true);
   if(route==="regrant")await wait(w=>w.f.p2.frame>=166&&w.f.p2.frame<=181,"F253 regrant",4);
   else if(route==="early")await frame(252);
   else await p.clock.runFor(33);
   await touch(false);
  }
  await wait(idle,"direction recovery");
  const rows=await trace(t),hits=rows.flatMap(r=>r.contacts),frames=[...new Set(rows.map(r=>r.p2.frame))];
  const after=await p.evaluate(()=>({draws:mayuriDownJObserved.draws.slice(0),audio:mayuriDownJObserved.audio.slice(0)})),draws=after.draws.slice(before.draws),audio=after.audio.slice(before.audio);
  const held=hits.map(h=>{const i=rows.findIndex(r=>r.contacts.some(c=>c.id===h.id&&c.attacker===h.attacker));let n=0;while(rows[i+1+n]&&!rows[i+1+n].worldRan)n++;return [h.id,n];});
  console.log(JSON.stringify({route,pre:[pre.p1.x,pre.p2.x],frames,hits,held,audio,draws:[...new Set(draws.map(String))],resources:[pre.p2.qi,pre.p2.energy,rows.at(-1).p2.qi,rows.at(-1).p2.energy]}));
  assert(frames.includes(242)&&frames.includes(247)&&frames.includes(250));
  assert.deepEqual(audio,[90,93]);assert(draws.some(d=>d[2]===pre.p2.facing)||route==="far");
  if(near){
   const expected=pre.p2.facing,h=hits.filter(x=>x.id==="kj1"||x.id==="kj12");
   assert.deepEqual(h.map(h=>[h.id,h.sourceFrame,h.hitType,h.hitVO.power,h.hurtVelocity.x]),[["kj1",242,2,30,3*expected],["kj12",247,2,30,-10*expected]]);
   assert.deepEqual(held.filter(([id])=>id.startsWith("kj")), [["kj1",2],["kj12",2]]);
  }else if(route==="far")assert.equal(hits.length,0);
  if(route==="derive")assert(hits.some(h=>h.id==="k1"));
  if(route==="regrant")assert(frames.includes(169));
  if(route==="early"||route==="late")assert(!frames.includes(169));
 }
}
