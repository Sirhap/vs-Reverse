import {XIANSHI_STAGE} from "../../core/xianshi-stage.mjs";
import assert from "node:assert/strict";
export async function verifyKonanThrows({p,cdp,wait,read}){
 const left="ArrowLeft",J="Numpad1",U="Numpad4";
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 const recover=()=>wait(w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","throw recovery",70);
 await p.evaluate(async()=>{
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  const M=await import("./core/original-stock-konan.mjs"),F=await M.loadOriginalKonanFirstJ(),e=await M.loadKonanTrainingExtras(undefined,F);
  const K=e.fields;if(!M.isOriginalKonanThrows(K.konanThrows))throw Error("missing original throws");
  const named=[["#25",K.konanCatchFx.audio],["#29",K.konanType6.voice]].map(([id,b])=>[id,b.sampleRate,b.getChannelData(0).slice()]);
  e.dispose();F.dispose();
  window.throwProof={root:0,grip:0,heavy:0,pcm:[],touch:[]};
  document.addEventListener("touchstart",e=>{if(e.isTrusted)throwProof.touch.push(e.touches.length);},true);
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
   if(this.canvas.id==="duel"){
    if(image.width===512&&image.height===386)throwProof.root++;
    if(image.width===134&&image.height===630)throwProof.grip++;
    if(image.width===283&&image.height===2547&&this.globalCompositeOperation==="lighter")throwProof.heavy++;
   }
   return draw.call(this,image,...a);
  };
  AudioBufferSourceNode.prototype.start=function(...args){
   const b=this.buffer;
   if(b&&!this.loop&&this.context.state==="running")for(const [name,hz,pcm] of named){
    if(b.sampleRate===hz&&b.numberOfChannels===1&&b.length===pcm.length&&b.getChannelData(0).every((v,i)=>v===pcm[i]))throwProof.pcm.push(name);
   }
   return start.apply(this,args);
  };
 });
 const point=async(key,id)=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2,id};};
 const proof=()=>p.evaluate(()=>throwProof);
 for(const route of ["keyboard","far","touch"]){
  const far=route==="far",touch=route==="touch";
  await recover();
  const direction=far?"ArrowRight":left;
  await p.keyboard.down(direction);
  await wait(w=>far?w.f.p2.x-w.f.p1.x>155:w.f.p2.x-w.f.p1.x<19,"actual distance",15);
  await p.clock.runFor(85);await p.keyboard.up(direction);
  const start=(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===-1,"face target")).f,before=await proof();
  await wait(w=>w.f.p2.konanCatch.warm,"first idle animation warms F1 body",6);
  if(touch){
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[await point(left,7),await point(U,8)]});
   await p.clock.runFor(67);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  }else{
   await p.keyboard.down(left);await p.keyboard.down(J);await p.clock.runFor(67);
   await p.keyboard.up(J);await p.keyboard.up(left);
  }
  await p.clock.runFor(2450);
  const a=await rows(start.tick),frames=[...new Set(a.map(r=>r.p2.frame))],hits=a.flatMap(r=>r.contacts);
  const after=await proof(),pcm=after.pcm.slice(before.pcm.length);
  const paints=[after.root-before.root,after.grip-before.grip,after.heavy-before.heavy];
  console.log(JSON.stringify({route,keys:a.filter(r=>r.p2.konanCatch.j||r.p2.konanCatch.u).map(r=>r.p2.konanCatch).slice(0,2),distance:start.p2.x-start.p1.x,y:[start.p1.y,start.p2.y],frames,hits,pcm,paints,landing:a.at(-1).p1.y}));
  if(far){
   assert(frames.includes(163)&&!frames.includes(557));assert.equal(hits.length,0);assert.deepEqual(pcm,[]);assert.deepEqual(paints,[0,0,0]);continue;
  }
  if(touch)assert(after.touch.slice(before.touch.length).includes(2));
  assert(frames.includes(touch?590:569)&&a.at(-1).p2.frame===1);
  assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hitType]),touch?[["sh2",576,1000,11],["sh22",582,850,6]]:[["sh1",557,1000,11],["sh12",562,950,6]]);
  assert(hits[0].hitVO.isBreakDef&&hits.every(h=>h.hitRect.width>0&&h.hitRect.height>0));
  assert.deepEqual(pcm,["#25","#29"]);assert(paints.every(n=>n>0));
  for(const h of hits){
   const idx=a.findIndex(r=>r.contacts.some(c=>c.id===h.id));let n=1;
   while(a[idx+n]&&!a[idx+n].worldRan)n++;assert.equal(n,24);
  }
  assert(a.some(r=>r.p1.frame===777));
  if(touch)assert(a.some(r=>r.p1.y<560));
  const landed=(await recover()).f.p1;
  if(landed.y!==XIANSHI_STAGE.playerBottom){
   assert(touch&&XIANSHI_STAGE.floors.some(f=>landed.x>=f.xFrom&&landed.x<=f.xTo&&Math.abs(f.y-landed.y)<1e-5));
   const dir=landed.x<500?"KeyD":"KeyA";
   await p.keyboard.down(dir);await wait(w=>w.f.p1.y===570,"walk off roof",10);await p.keyboard.up(dir);
   const f=(await recover()).f;
   if(f.p1.x>f.p2.x){
    await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad2");
    await wait(w=>w.f.p2.x>w.f.p1.x+70,"cross back to the right",10);
    await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowRight");await recover();
   }
  }
 }
 // Return to a plain J after the throw, ensuring no catch buffer leaked.
 await p.keyboard.down(left);await wait(w=>w.f.p2.x-w.f.p1.x<29,"back in J range",10);
 await p.keyboard.up(left);const last=(await recover()).f.tick;
 await p.keyboard.down(J);await p.clock.runFor(62);await p.keyboard.up(J);
 await wait(w=>w.hitRows.some(r=>r.tick>last&&r.contacts.some(h=>h.id==="k1")),"plain J after throw");
 await recover();
}
