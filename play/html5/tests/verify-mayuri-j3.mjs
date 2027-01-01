import assert from "node:assert/strict";
export async function verifyMayuriJ3({p,wait,read,cdp}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const key="Numpad1",tap=async down=>{
  const r=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();
  assert(r?.width);await cdp.send("Input.dispatchTouchEvent",{type:down?"touchStart":"touchEnd",touchPoints:down?[{id:11,x:r.x+r.width/2,y:r.y+r.height/2}]:[]});
 };
 const walk=async (k,done)=>{await p.keyboard.down(k);await wait(done,"Mayuri position",10);await p.keyboard.up(k);await wait(idle,"position idle",10);};
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 await p.evaluate(async()=>{
  const M=await import("./core/original-stock-mayuri.mjs"),pack=await M.loadOriginalMayuriThirdJ();
  const expected=[74,43,83,65].map(id=>{const b=pack.sound(id);return {id,hz:b.sampleRate,length:b.length,data:Array.from({length:b.numberOfChannels},(_,i)=>b.getChannelData(i).slice())};});pack.dispose();
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.mayuriJ3Observed={draws:[],audio:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"&&im.width===53&&im.height===483)mayuriJ3Observed.draws.push([a[1],Math.sign(this.getTransform().a)]);return draw.call(this,im,...a);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(!this.loop&&b){const row=expected.find(e=>b.sampleRate===e.hz&&b.length===e.length&&b.numberOfChannels===e.data.length&&e.data.every((x,ch)=>b.getChannelData(ch).every((v,i)=>v===x[i])));if(row)mayuriJ3Observed.audio.push(row.id);}return start.apply(this,args);};
 });
 await wait(idle,"initial ready");
 await walk("ArrowRight",w=>w.f.p2.x-w.f.p1.x>=235);
 for(const route of ["far","left","right","early","late"]){
  const mirror=route==="right"||route==="early"||route==="late",near=route==="left"||route==="right",admitted=route==="far"||near;
  if(route==="right"){
   await p.keyboard.down("KeyD");await wait(w=>w.f.p2.x-w.f.p1.x<65,"near cross",10);
   await p.keyboard.down("KeyK");await wait(w=>w.f.p1.x>w.f.p2.x+45&&w.f.p1.pose==="jump","cross",10);
   await p.keyboard.up("KeyD");await p.keyboard.up("KeyK");await wait(idle,"cross settle");
   await p.keyboard.down("KeyA");await wait(w=>w.f.p1.facing===-1&&w.f.p1.pose==="walk","face back",10);
   await p.keyboard.up("KeyA");await wait(idle,"face idle");
  }
  if(near)await walk(mirror?"ArrowRight":"ArrowLeft",w=>Math.abs(w.f.p1.x-w.f.p2.x)<=30);
  const pre=(await read()).f,t=pre.tick,before=await p.evaluate(()=>({draws:mayuriJ3Observed.draws.length,audio:mayuriJ3Observed.audio.length}));
  await p.keyboard.down(key);await wait(w=>w.f.p2.frame===146,"first J",4);await p.keyboard.up(key);
  await wait(w=>w.f.p2.frame===151,"J2 grant",4);
  if(mirror)await tap(true);else await p.keyboard.down(key);
  await wait(w=>w.f.p2.frame>=166&&w.f.p2.frame<=181,"second J",4);
  if(mirror)await tap(false);else await p.keyboard.up(key);
  await wait(w=>w.f.p2.frame===(route==="late"?177:route==="early"?170:172),"J3 grant",4);
  if(mirror)await tap(true);else await p.keyboard.down(key);
  if(admitted)await wait(w=>w.f.p2.frame>=186&&w.f.p2.frame<224,"third J",4);
  else if(route==="early")await wait(w=>w.f.p2.frame===171,"pre-grant release",4);
  else await p.clock.runFor(33);
  if(mirror)await tap(false);else await p.keyboard.up(key);
  await wait(idle,"chain recovery");
  const rows=await trace(t),hits=rows.flatMap(r=>r.contacts),frames=[...new Set(rows.map(r=>r.p2.frame))];
  const after=await p.evaluate(()=>({draws:mayuriJ3Observed.draws.slice(0),audio:mayuriJ3Observed.audio.slice(0)})),draws=after.draws.slice(before.draws),audio=after.audio.slice(before.audio);
  const held=hits.map(h=>{const i=rows.findIndex(r=>r.contacts.some(c=>c.id===h.id&&c.attacker===h.attacker));let n=0;while(rows[i+1+n]&&!rows[i+1+n].worldRan)n++;return [h.id,n];});
  console.log(JSON.stringify({route,pre:[pre.p1.x,pre.p2.x],frames,hits,held,audio,draws:[...new Set(draws.map(String))],resources:[pre.p2.qi,pre.p2.energy,rows.at(-1).p2.qi,rows.at(-1).p2.energy]}));
  if(!admitted){assert(!frames.includes(195)&&!frames.includes(202));assert(!audio.includes(74)&&!audio.includes(83));continue;}
  assert(frames.includes(195)&&frames.includes(202)&&frames.includes(216)&&frames.includes(223));
  assert.deepEqual(audio,[43,65,74,43,83,65]);
  assert(draws.some(d=>d[1]===(mirror?1:-1))||route==="far");
  if(near){
   const expected=mirror?1:-1;
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hitType,h.hitVO.power,h.hurtVelocity.x]),[["k1",146,2,20,3*expected],["k2",169,3,60,6*expected],["k31",195,2,30,4*expected],["k3",202,3,70,5*expected]]);
   assert.deepEqual(hits.map(h=>h.hpAfter),[980,920,890,820]);
   assert.deepEqual(held,[["k1",2],["k2",23],["k31",2],["k3",23]]);
   assert(rows.some(r=>r.mayuriJ2Media?.effects.some(e=>e.source===651)));
  }else assert.equal(hits.length,0);
 }
}
