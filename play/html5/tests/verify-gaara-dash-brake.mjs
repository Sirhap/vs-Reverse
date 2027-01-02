import assert from "node:assert/strict";

async function observe(p){
 await p.evaluate(async()=>{
  const m=await import("./core/original-arcade-candidate-dash.mjs"),fx=await import("./core/original-first-j-fx.mjs"),
   j=await import("./core/stock-first-j.mjs"),geom=await import("./core/stock-second-j.mjs");
  const [a,f]=await Promise.all([m.loadOriginalArcadeCandidateDash({id:"gaara"}),fx.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"})]);
  if(!m.isOriginalArcadeCandidateDash(a,"gaara")||!fx.isVerifiedOriginalFirstJFx(f))throw Error("No original dash/hit signed resources");
  const raw=f.audio.hit,pcm=raw.getChannelData(0).slice(),rate=raw.sampleRate,channels=raw.numberOfChannels;f.dispose();
  const seen=window.gaaraBrakeMedia={sound:[],paint:[],overlaps(rows){
   return rows.flatMap(r=>{
    const d=r.p2.gaaraDash,vf=r.p2.active==="dash"?r.p2.frame:d?.phase==="hurt"&&r.contacts.some(c=>c.target==="p2")?d.frame:null;
    const mark=j.readStockFirstJFrame("ichigo",r.p1.frame)?.attack,b=vf!==null&&a.body({...r.p2,frame:vf});
    const overlap=mark&&b&&geom.stockSecondJIntersection(geom.stockSecondJWorldRect(mark,r.p1),{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height});
    return overlap?[{tick:r.tick,ownerFrame:r.p1.frame,victimFrame:vf,overlap,allowed:d.hittable,contacts:r.contacts}]:[];
   });
  },dispose(){a.dispose();}};
  const oldDraw=CanvasRenderingContext2D.prototype.drawImage,oldStart=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   if(this.canvas.id==="duel"){
    const kind=({"116x605":"#519","64x781":"#500-hurt","34x130":"#500-dash"})[im.width+"x"+im.height];
    if(kind)seen.paint.push({kind,frameY:args[1],tick:window.bvnStockTrainingFightEvidence?.rows?.at(-1)?.tick??null});
   }return oldDraw.call(this,im,...args);
  };
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;
   if(!this.loop&&b&&b.length===pcm.length&&b.sampleRate===rate&&b.numberOfChannels===channels&&b.getChannelData(0).every((v,i)=>v===pcm[i]))
    seen.sound.push({rate,channels,length:b.length,running:this.context.state==="running",tick:window.bvnStockTrainingFightEvidence?.rows?.at(-1)?.tick??null});
   return oldStart.apply(this,args);
  };
 });
}
export async function verifyGaaraDashBrake({p,read,wait}){
 const K="Numpad2",L="Numpad3",J="KeyJ",down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k);
 const at=async (fn,label,step=5)=>(await wait(w=>fn(w.f),label,step)).f;
 const safe=(hp=1000)=>at(f=>f.p1.hp===1000&&f.p2.hp===hp&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&f.p2.y===570&&!f.freeze,"actual floor idle / HP "+hp,10);
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),media=()=>p.evaluate(()=>({sound:gaaraBrakeMedia.sound,paint:gaaraBrakeMedia.paint}));
 await safe();await observe(p);
 async function point(seat,x,minus,plus){
  let f=await safe(),q=f[seat];
  if(Math.abs(q.x-x)>3){
   const right=q.x<x,key=right?plus:minus;
   await down(key);await at(f=>right?f[seat].x>=x:f[seat].x<=x,seat+" native walk x "+x,2);await up(key);
   f=await safe();assert(Math.abs(f[seat].x-x)<9);
  }
 }
 async function route(name,trigger,expected){
  await safe();await point("p2",647,"ArrowLeft","ArrowRight");await point("p1",452,"KeyA","KeyD");
  // Native idle auto-faces the opposing fighter. Explicit short walk may
  // also settle the required Gaara left orientation without altering state.
  await down("ArrowLeft");await at(f=>f.p2.pose==="walk"&&f.p2.facing===-1,"Gaara source facing left",2);await up("ArrowLeft");await safe();
  let base=await safe();
  if(base.p1.facing!==1){await down("KeyD");await at(f=>f.p1.pose==="walk"&&f.p1.facing===1,"Ichigo source facing right",2);await up("KeyD");base=await safe();}
  const before=await media();assert(base.p2.facing===-1&&base.p1.facing===1);
  assert(Math.abs(base.p2.x-640)<12&&Math.abs(base.p1.x-452)<9);
  await down(K);await at(f=>f.p2.frame===50,"first K launch",2);await up(K);
  await at(f=>f.p2.frame===50&&f.p2.y<565,"horizontal air grant",2);await down(L);
  await at(f=>f.p2.active==="dash"&&f.p2.frame===28,"source F28 L launch",2);await up(L);
  const triggerRow=await at(f=>f.p2.active==="dash"&&f.p2.frame===trigger,"P1 real J input before victim F"+expected,2);
  await down(J);await at(f=>f.tick>triggerRow.tick&&f.p1.active==="attack","P1 native J1 admission",2);await up(J);
  let struck=null;if(expected>=35)struck=await at(f=>f.contacts.some(c=>c.attacker==="p1"&&c.target==="p2"),"actual ordinary airborne brake contact",2);
  const last=await safe(expected>=35?960:1000),rows=await trace(base.tick),now=await media(),hits=rows.flatMap(r=>r.contacts),
   overlaps=await p.evaluate(rows=>gaaraBrakeMedia.overlaps(rows),rows),sound=now.sound.slice(before.sound.length),paint=now.paint.slice(before.paint.length);
  console.log(JSON.stringify({gaaraBrake:name,base:{x1:base.p1.x,x2:base.p2.x},trigger:[triggerRow.tick,trigger],overlaps,hits,struck:struck?.p2,last:last.p2,sound,paint:[...new Set(paint.map(x=>x.kind))]}));
  if(expected<35){
   assert(overlaps.some(r=>r.victimFrame===34&&r.allowed===false),"must actually overlap original invulnerable F34 body");assert.equal(hits.length,0);assert.equal(sound.length,0);assert(!paint.some(q=>q.kind==="#519"||q.kind==="#500-hurt"));
  }else{
   assert.equal(hits.length,1);const h=hits[0],r=struck.p2;
   assert.deepEqual([h.kind,h.hitType,h.hitVO.power,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y],["hit",1,40,1000,960,3,-3]);
   assert.equal(r.gaaraDash.frame,expected);assert(overlaps.some(o=>o.victimFrame===expected&&o.contacts.length===1),"source original #500 dash actor box really overlaps");
   assert.deepEqual([r.frame,r.actionState,r.active,r.vecY,r.gaaraDash.phase,r.gaaraDash.cross,r.gaaraDash.gravity,r.gaaraDash.hittable,r.gaaraDash.jumps],[1005,21,"candidate-hurt",-3,"hurt",false,true,false,0]);
   const contactIndex=rows.findIndex(q=>q.tick===struck.tick);
   assert(contactIndex>=0);let held=0;while(rows[contactIndex+1+held]&&!rows[contactIndex+1+held].worldRan)held++;
   console.log(JSON.stringify({gaaraBrakeFreeze:name,contactTick:struck.tick,held,world:rows.slice(contactIndex,contactIndex+4).map(q=>[q.tick,q.world,q.worldRan,q.p2.frame])}));
   assert.equal(held,2,"native freeze 3 holds the following two world callbacks");
   assert(rows.some(q=>q.tick>struck.tick&&q.p2.y<r.y));assert(rows.some(q=>q.p2.frame===1012));
   assert.equal(sound.length,1);assert.deepEqual([sound[0].rate,sound[0].channels,sound[0].length,sound[0].running],[22050,1,7423,true]);
   assert(paint.some(q=>q.kind==="#519")&&paint.some(q=>q.kind==="#500-hurt")&&paint.some(q=>q.kind==="#500-dash"));
  }
  assert.equal(last.p2.frame,1);assert.equal(last.p2.y,570);
  const restored=await safe();
  if(expected>=35){
   const recovery=await trace(last.tick);
   const receipt=recovery.flatMap(r=>r.restore?.patches??[]).find(q=>q.seat==="p2"&&q.key==="hp"&&q.before===960&&q.after===1000&&q.reason==="training-restore");
   assert(receipt&&restored.tick>last.tick,"let the real Mode40 recovery owner restore 960 to 1000 before the next route");
   console.log(JSON.stringify({gaaraBrakeRestore:name,last:last.tick,restored:restored.tick,receipt}));
  }
 }
 await route("F34-invulnerable",29,34);
 await route("F35-brake",30,35);
 await route("F39-late-brake",35,39);
 await p.evaluate(()=>gaaraBrakeMedia.dispose());
}
