import assert from "node:assert/strict";
export async function verifyKonanGroundU({p,cdp,wait,read}){
 const J="Numpad1",U="Numpad4",up="ArrowUp",down="ArrowDown";
 const point=await p.locator('#local-duel-controls [data-key="'+U+'"]').boundingBox();assert(point?.width);
 const touch=press=>cdp.send("Input.dispatchTouchEvent",{type:press?"touchStart":"touchEnd",touchPoints:press?[{id:7,x:point.x+point.width/2,y:point.y+point.height/2}]:[]});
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
  if(!M.isOriginalKonanGroundU(e.fields.konanGroundU))throw Error("No original ground U");
  const named=[["#197",e.fields.konanGroundU.sound(392)],["#138",e.fields.konanGroundU.sound(398)],["#6",e.fields.konanType5.audio]].map(([n,b])=>[n,b.sampleRate,b.getChannelData(0).slice()]);e.dispose();F.dispose();
  window.konanU={actor:0,magic:0,fly:0,pcm:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){const out=draw.call(this,image,...a);if(this.canvas.id==="duel"){
   if(image.width===512&&image.height===2023)konanU.actor++;
   if(image.width===756&&image.height===756&&this.globalCompositeOperation==="lighter")konanU.magic++;
   if(image.width===101&&image.height===649)konanU.fly++;
  }return out;};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of named)if(b.sampleRate===hz&&b.numberOfChannels===1&&b.length===pcm.length&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanU.pcm.push(n);return start.apply(this,args);};
 });
 for(const route of ["near","down-grant","reverse-touch","walk","third-grant","upper-grant"]){
  if(route==="down-grant")await walk("ArrowLeft",g=>g<32);
  if(route==="reverse-touch")await walk("ArrowRight",g=>g>230);
  if(route==="third-grant"||route==="upper-grant")await walk("ArrowRight",g=>g>220);
  const old=(await read()).f,observed=await p.evaluate(()=>[konanU.actor,konanU.magic,konanU.fly,konanU.pcm.length,rooftopObserved.formats.length]);
  if(route==="down-grant"){await pressJ(down,269);await wait(w=>w.f.p2.frame===277,"source down J gives U",4);}
  if(route==="third-grant"){
   // Far route: all normal J inputs remain real, only the authored F239 U window admits this next root action.
   await pressJ(null,161);await wait(w=>w.f.p2.frame===169,"J2 grant",4);await pressJ(null,187);await wait(w=>w.f.p2.frame===199,"J3 grant",4);await pressJ(null,225);await wait(w=>w.f.p2.frame===239,"source J3 gives U",4);
  }
  if(route==="upper-grant"){await pressJ(up,329);await wait(w=>w.f.p2.frame===355,"source up J gives U",4);}
  if(route==="walk"){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.frame>=12,"original walk before U",4);}
  if(route==="reverse-touch")await touch(true);else await p.keyboard.down(U);
  await wait(w=>[390,391].includes(w.f.p2.frame),"true grounded U entry",4);
  if(route==="walk")await p.keyboard.up("ArrowLeft");
  if(route==="reverse-touch")await touch(false);else await p.keyboard.up(U);
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","original U exits / target recovers",4);
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),old.tick),frames=[...new Set(rows.map(r=>r.p2.frame))],victim=[...new Set(rows.map(r=>r.p1.frame))],hits=rows.flatMap(r=>r.contacts);
  const {paint,magic,fly,pcm,sounds}=await p.evaluate(([a,m,f,n,s])=>({paint:konanU.actor-a,magic:konanU.magic-m,fly:konanU.fly-f,pcm:konanU.pcm.slice(n),sounds:rooftopObserved.formats.slice(s)}),observed);
  const own=rows.filter(r=>r.p2.frame>=390&&r.p2.frame<428),uHits=hits.filter(h=>h.id==="zh1");
  console.log(JSON.stringify({route,frames,victim,hits,paint,magic,fly,pcm,sounds,position:[own[0]?.p2.x,own.at(-1)?.p2.x],face:own[0]?.p2.facing,minY:Math.min(...rows.map(r=>r.p1.y)),qi:rows.at(-1).p2.qi,energy:rows.at(-1).p2.energy}));
  assert([391,392,398,414,415,425,427].every(f=>frames.includes(f)));assert(paint>30);assert(own.every(r=>r.p2.vecX===0&&r.p2.actionState===11&&Math.abs(r.p2.x-own[0].p2.x)<.001));
  assert.equal(pcm.filter(n=>n==="#197").length,1);assert.equal(pcm.filter(n=>n==="#138").length,["down-grant","third-grant"].includes(route)?2:1);assert.equal(pcm.filter(n=>n==="#6").length,uHits.length);
  assert.equal(rows.at(-1).p2.qi,300);assert.equal(rows.at(-1).p2.energy,old.p2.energy);
  if(route==="near"||route==="down-grant"){
   assert.deepEqual(hits.map(h=>[h.id,h.hpBefore-h.hpAfter]),route==="near"?[["zh1",80]]:[["kj1",70],["zh1",80]]);
   assert(magic>0&&fly>10);const first=uHits[0];assert.deepEqual(first.hurtVelocity,{x:-4,y:-12});
   assert([790,795,805,814,823].every(f=>victim.includes(f)));assert(Math.min(...rows.map(r=>r.p1.y))<550);
   assert(rows.some(r=>r.konanJ3Fx?.type5?.effects.some(e=>e.source===679))&&rows.some(r=>r.konanJ3Fx?.type5?.shine>0));assert(rows.some(r=>r.konanJ3Fx?.floor?.cues.includes(16))&&rows.some(r=>r.konanJ3Fx?.floor?.cues.includes(22)));
   assert.equal(sounds.filter(f=>f.join()==="22050,1,26262").length,1);assert.equal(sounds.filter(f=>f.join()==="22050,1,15296").length,1);
  }
  if(["reverse-touch","walk","third-grant","upper-grant"].includes(route)){assert.equal(hits.length,0);assert.equal(magic,0);assert.equal(fly,0);}
  if(route==="reverse-touch")assert.equal(own[0].p2.facing,1);
  for(const h of uHits){assert.equal(h.hitType,5);assert.equal(h.hitVO.hurtType,1);assert.equal(h.hpBefore-h.hpAfter,80);assert.equal(h.hitVO.hurtTime,400);assert(h.sourceFrame>=398&&h.sourceFrame<=414);const k=rows.findIndex(r=>r.contacts.some(c=>c.id==="zh1"&&c.hpAfter===h.hpAfter));let n=1;while(rows[k+n]&&!rows[k+n].worldRan)n++;assert.equal(n,24);}
  if(hits.length){await wait(w=>w.f.p1.hp===1000,"practice restore");await floorAndOrder();}
 }
 await walk("ArrowRight",g=>g>200);
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===58&&w.f.p2.vecY===-16,"base K regression",4);await p.keyboard.up("Numpad2");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"K lands");
 await walk("ArrowLeft",g=>g<32);
 const before=(await read()).f.tick;await pressJ(null,161);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"base J1 still contacts");await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000,"J1 recovers");
}
