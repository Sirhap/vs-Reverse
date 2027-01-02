import assert from "node:assert/strict";
async function mediaHook(p){
 await p.evaluate(async()=>{
  const m=await import("./core/original-stock-neji.mjs"),fx=await import("./core/original-naruto-j1-fx.mjs");
  const [a,f]=await Promise.all([m.loadOriginalNejiAir(),fx.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"})]);
  if(!m.isOriginalNejiAir(a)||f.state!=="verified")throw Error("Missing signed air J media");
  const [voice,clip]=a.sounds(80);
  const cues=[["#60-F80",voice],["#61-F80",clip],["#3-hit",f.audio.hit]].map(([name,b])=>({name,pcm:b.getChannelData(0).slice(),rate:b.sampleRate,channels:b.numberOfChannels}));
  a.dispose();f.dispose();
  const seen=window.nejiAirJMedia={sound:[],paint:[]},oldStart=AudioBufferSourceNode.prototype.start,oldDraw=CanvasRenderingContext2D.prototype.drawImage;
  const now=()=>window.bvnStockTrainingFightEvidence?.rows?.at(-1)?.tick??null;
  AudioBufferSourceNode.prototype.start=function(...args){
   const b=this.buffer;if(b&&!this.loop)for(const c of cues)if(b.length===c.pcm.length&&b.sampleRate===c.rate&&b.numberOfChannels===c.channels&&b.getChannelData(0).every((x,i)=>x===c.pcm[i]))seen.sound.push({name:c.name,rate:c.rate,channels:c.channels,length:b.length,running:this.context.state==="running",tick:now()});
   return oldStart.apply(this,args);
  };
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
   if(this.canvas.id==="duel"){const kind=({"114x1217":"#539-air","#59x184":"#662","59x184":"#662"})[im.width+"x"+im.height];if(kind)seen.paint.push({kind,cellY:args[1],tick:now()});}
   return oldDraw.call(this,im,...args);
  };
 });
}
export async function verifyNejiAirJ({p,wait,cdp}){
 const K="Numpad2",J="Numpad1",down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k);
 const at=async(fn,label,step=2)=>(await wait(w=>fn(w.f),label,step)).f;
 const safe=(hp=1000)=>at(f=>f.p1.hp===hp&&f.p2.hp===1000&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&f.p1.y===570&&f.p2.y===570&&!f.freeze,"true Mode40 ground recovery HP "+hp,10);
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),media=()=>p.evaluate(()=>nejiAirJMedia);
 const touch=async(start)=>{if(!start)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const r=await p.locator('#local-duel-controls [data-key="'+J+'"]').boundingBox();assert(r?.height);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:9}]});};
 async function point(seat,x,minus,plus){
  let b=await safe(),q=b[seat];if(Math.abs(q.x-x)>3){const right=q.x<x,key=right?plus:minus;await down(key);await at(f=>right?f[seat].x>=x:f[seat].x<=x,"walk "+seat+" to "+x);await up(key);b=await safe();assert(Math.abs(b[seat].x-x)<9);}
 }
 await safe();await mediaHook(p);
 async function route(name,face,{far=false,useTouch=false,held=false}={}){
  const px=face===-1?640:460,tx=px+face*(far?190:35);
  // Move P1 out of the path before crossing to the other side. Native actor
  // cannot overlap bodies, so crossing takes a real jump if necessary.
  let b=await safe();
  if(Math.sign(b.p1.x-b.p2.x)!==face){
   const key=face===1?"KeyD":"KeyA";await down(key);await down("KeyK");
   await at(f=>face===1?f.p1.x>f.p2.x+70:f.p1.x<f.p2.x-70,"native cross and move aside");await up(key);await up("KeyK");await safe();
  }
  await point("p2",px,"ArrowLeft","ArrowRight");await point("p1",tx,"KeyA","KeyD");
  b=await safe();const dir=face===1?"ArrowRight":"ArrowLeft";
  if(b.p2.facing!==face){await down(dir);await at(f=>f.p2.pose==="walk"&&f.p2.facing===face,"actual facing");await up(dir);}
  let base=await safe();
  const desired=far?190:35;
  if(Math.abs(Math.abs(base.p1.x-base.p2.x)-desired)>=15){await point("p1",base.p2.x+face*desired,"KeyA","KeyD");base=await safe();}
  const before=await media();console.log(JSON.stringify({nejiAirJPosition:name,p1:base.p1.x,p2:base.p2.x,face:base.p2.facing,desired}));assert.equal(base.p2.facing,face);assert(Math.sign(base.p1.x-base.p2.x)===face&&Math.abs(Math.abs(base.p1.x-base.p2.x)-desired)<15);
  await down(K);await at(f=>f.p2.frame===50,"Neji actual launch F50");await up(K);
  await at(f=>f.p2.frame===50&&f.p2.y<565,"real air strike grant");
  if(useTouch)await touch(true);else await down(J);
  const enter=await at(f=>f.p2.active==="neji-air-j","Neji own F78 air J");assert([78,79].includes(enter.p2.frame));
  if(!held){if(useTouch)await touch(false);else await up(J);}else await down("ArrowLeft");
  await at(f=>f.p2.active==="neji-air-j"&&f.p2.frame>=85,"real F85 U authorization (not U execution)");
  if(held){await up(J);await up("ArrowLeft");}
  const last=await safe(far?1000:970),trace=await rows(base.tick),after=await media(),air=trace.filter(r=>r.p2.active==="neji-air-j"),hits=trace.flatMap(r=>r.contacts);
  const sounds=after.sound.slice(before.sound.length),paints=after.paint.slice(before.paint.length),cue=air.find(r=>r.p2.nejiAirJ.soundFrame===80);
  console.log(JSON.stringify({nejiAirJ:name,base:[base.p1.x,base.p2.x],entry:[enter.tick,enter.p2.frame],cue:cue?.p2,frames:[...new Set(air.map(r=>r.p2.frame))],hits,sounds,paints:[...new Set(paints.map(r=>r.kind))],returned:last.tick}));
  assert(cue);assert.deepEqual([cue.p2.nejiAirJ.raw[0],cue.p2.nejiAirJ.raw[1],cue.p2.nejiAirJ.dampX],[8*face,0,.8]);
  assert(air.every(r=>r.p2.nejiAirJ.jumpTimes===0&&r.p2.nejiAirJ.airHitTimes===0&&r.p2.nejiAirJ.skillGrant===(r.p2.frame>=85)));
  assert(air.some(r=>Math.abs(r.p2.x-enter.p2.x)>8),"F80 native horizontal displacement");
  assert.equal(air.filter((r,i)=>r.p2.frame===78&&(!i||air[i-1].p2.frame!==78)).length,enter.p2.frame===78?1:0);
  assert.equal(last.p2.frame,1);assert.equal(last.p2.y,570);assert(paints.some(r=>r.kind==="#539-air"));
  assert.equal(sounds.filter(s=>s.name==="#61-F80"&&s.length===5286&&s.rate===44100&&s.channels===1&&s.running).length,1);
  const voice=sounds.filter(s=>s.name==="#60-F80"),clipped=sounds.filter(s=>s.name==="#61-F80");assert.equal(voice.length,1);assert.deepEqual([voice[0].length,voice[0].rate,voice[0].channels,voice[0].running],[3304,22050,1,true]);assert.equal(voice[0].tick,clipped[0].tick);assert(sounds.indexOf(voice[0])<sounds.indexOf(clipped[0]));
  if(far){assert.equal(hits.length,0);assert(!sounds.some(s=>s.name==="#3-hit"));assert(!paints.some(r=>r.kind==="#662"));}
  else{
   assert.equal(hits.length,1);const h=hits[0],struck=trace.find(r=>r.contacts.length);
   assert.deepEqual([h.hitVO.power,h.hitType,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y],[30,2,1000,970,4*face,0]);
   assert([80,81].includes(h.sourceFrame));assert.equal(struck.p1.frame,777);assert.equal(struck.p1.actionState,21);
   assert.equal(struck.p1.qi,Math.min(300,base.p1.qi+2.4));assert(Math.abs(struck.p2.qi-Math.min(300,base.p2.qi+5.1))<1e-8);
   const i=trace.indexOf(struck);assert(!trace[i+1].worldRan&&!trace[i+2].worldRan&&trace[i+3].worldRan);
   assert.equal(sounds.filter(s=>s.name==="#3-hit"&&s.length===16128&&s.rate===22050&&s.channels===1&&s.running).length,1);assert(paints.some(r=>r.kind==="#662"));
  }
  const restored=await safe();
  if(!far){const receipt=(await rows(last.tick)).flatMap(r=>r.restore?.patches??[]).find(q=>q.seat==="p1"&&q.key==="hp"&&q.before===970&&q.after===1000&&q.reason==="training-restore");assert(receipt&&restored.tick>last.tick);}
 }
 await route("far-held", -1,{far:true,held:true});
 await route("left-key", -1);
 await route("right-touch",1,{useTouch:true});
}
