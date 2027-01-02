import assert from "node:assert/strict";
async function mediaHook(p){
 await p.evaluate(async()=>{
  const m=await import("./core/original-stock-gaara.mjs"),fx=await import("./core/stock-gaara-air-u-media.mjs"),floor=await import("./core/original-stock-rukia-air-u-floor-effects.mjs"),light=await import("./core/original-naruto-j1-fx.mjs");
  const [a,f,l]=await Promise.all([m.loadOriginalGaaraAir(),fx.loadGaaraAirUImpact(),light.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"})]);
  if(!m.isOriginalGaaraAir(a)||!fx.isOriginalGaaraAirUImpact(f)||l.state!=="verified")throw Error("Missing signed Gaara air U media");
  const cues=[["#58-F82",a.sound(82)],["#77-F98",a.sound(98)],["#80-F99",a.sound(99)],["#3",l.audio.hit],["#6",f.impact.audio],["#2-fly",f.fly.audio[2]],["#19-floor",f.heavyFloor.audio]].map(([name,b])=>({name,pcm:Array.from({length:b.numberOfChannels},(_,c)=>b.getChannelData(c).slice()),rate:b.sampleRate,channels:b.numberOfChannels,length:b.length}));
  const dims={};
  for(const [k,im] of [["#679",f.impact.read(1).image],["#280",floor.readOriginalRukiaAirUFloorEffectFrame(f.heavyFloor.floor,"heavy-floor",1).image],["#246",floor.readOriginalRukiaAirUFloorEffectFrame(f.heavyFloor.floor,"floor-smoke",1).image],["#642-fly",f.fly.image],["#642-down",f.ko.images.ichigo],["#662",l.atlas]])dims[im.width+"x"+im.height]=k;
  dims["222x2832"]="#500-air";a.dispose();f.dispose();l.dispose();
  const seen=window.gaaraAirUMedia={sound:[],paint:[]},oldStart=AudioBufferSourceNode.prototype.start,oldDraw=CanvasRenderingContext2D.prototype.drawImage;
  const now=()=>window.bvnStockTrainingFightEvidence?.rows?.at(-1)?.tick??null;
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop)for(const c of cues)if(b.length===c.length&&b.sampleRate===c.rate&&b.numberOfChannels===c.channels&&c.pcm.every((q,k)=>b.getChannelData(k).every((v,i)=>v===q[i])))seen.sound.push({name:c.name,rate:c.rate,channels:c.channels,length:c.length,running:this.context.state==="running",tick:now()});return oldStart.apply(this,args);};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){const kind=dims[im.width+"x"+im.height];if(kind)seen.paint.push({kind,blend:this.globalCompositeOperation,cellY:args[1],tick:now()});}return oldDraw.call(this,im,...args);};
 });
}
export async function verifyGaaraAirU({p,wait,cdp}){
 const K="Numpad2",J="Numpad1",U="Numpad4",down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k);
 const at=async(fn,label,step=2)=>(await wait(w=>fn(w.f),label,step)).f;
 const safe=(hp=1000)=>at(f=>f.p1.hp===hp&&f.p2.hp===1000&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&f.p1.y===570&&f.p2.y===570&&!f.freeze,"true Mode40 recovery "+hp,10);
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),media=()=>p.evaluate(()=>gaaraAirUMedia);
 const touch=async(start)=>{if(!start)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const r=await p.locator('#local-duel-controls [data-key="'+U+'"]').boundingBox();assert(r?.height);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:9}]});};
 async function point(seat,x,minus,plus){let b=await safe(),q=b[seat];if(Math.abs(q.x-x)>3){const right=q.x<x,key=right?plus:minus;await down(key);await at(f=>right?f[seat].x>=x:f[seat].x<=x,"walk "+seat+" to "+x);await up(key);b=await safe();assert(Math.abs(b[seat].x-x)<9);}}
 async function position(face,far){
  const px=face===-1?640:460,d=far?190:45,tx=px+face*d;let b=await safe();
  if(Math.sign(b.p1.x-b.p2.x)!==face){
   // Use already verified Gaara native air dash to cross horizontally; a P1 jump
   // can land on the legitimate rooftop platform at y492, not the main floor.
   const turn=face===1?"ArrowLeft":"ArrowRight",L="Numpad3";
   if(b.p2.facing!==-face){await down(turn);await at(f=>f.p2.pose==="walk"&&f.p2.facing===-face,"native crossing direction");await up(turn);await safe();}
   await takeJump();await down(L);await at(f=>f.p2.active==="dash"&&f.p2.frame===28,"native crossing air dash");await up(L);
   b=await safe();assert(Math.sign(b.p1.x-b.p2.x)===face,"native crossed on main floor");
  }
  await point("p2",px,"ArrowLeft","ArrowRight");await point("p1",tx,"KeyA","KeyD");b=await safe();
  const dir=face===1?"ArrowRight":"ArrowLeft";if(b.p2.facing!==face){await down(dir);await at(f=>f.p2.pose==="walk"&&f.p2.facing===face,"source facing");await up(dir);b=await safe();}
  if(Math.abs(Math.abs(b.p1.x-b.p2.x)-d)>=15){await point("p1",b.p2.x+face*d,"KeyA","KeyD");b=await safe();}
  assert.equal(b.p2.facing,face);assert(Math.sign(b.p1.x-b.p2.x)===face&&Math.abs(Math.abs(b.p1.x-b.p2.x)-d)<15);return b;
 }
 async function takeJump(){await down(K);await at(f=>f.p2.frame===50,"native Gaara K F50");await up(K);await at(f=>f.p2.frame===50&&f.p2.y<565,"real free-air permission");}
 async function takeJ(){await down(J);await at(f=>f.p2.active==="gaara-air-j","signed F80 J");await up(J);}
 await safe();await mediaHook(p);
 assert.equal(await p.locator('#local-duel-controls [data-key="'+U+'"]').isHidden(),false);
 const ground=await safe(),old=await media();await down(U);await p.clock.runFor(112);await up(U);assert((await rows(ground.tick)).every(r=>r.p2.active!=="gaara-air-u"));assert.equal((await media()).sound.length,old.sound.length);
 // A real early U tap while still in F84 and a release before F87 must not
 // manufacture an early or buffered F87 permission.
 await position(-1,true);const early=await safe();await takeJump();await takeJ();const e=await at(f=>f.p2.active==="gaara-air-j"&&f.p2.frame===83,"pre-F87");
 await down(U);await at(f=>f.tick>e.tick&&f.p2.frame===84,"actual early tap");await up(U);
 await at(f=>f.p2.active==="gaara-air-j"&&f.p2.frame===88,"F87 has passed without a held U");
 await safe();assert((await rows(early.tick)).every(r=>r.p2.active!=="gaara-air-u"));
 console.log(JSON.stringify({gaaraAirUEarly:early.tick,actualPress:e.tick,cold:true}));
 async function route(name,face,{far=false,chain=false,touchU=false}={}){
  const base=await position(face,far),before=await media();await takeJump();
  if(chain){await takeJ();await at(f=>f.p2.active==="gaara-air-j"&&f.p2.frame===87&&f.p2.gaaraAirJ.skillGrant,"actual original F87 permission");}
  if(touchU)await touch(true);else await down(U);
  const enter=await at(f=>f.p2.active==="gaara-air-u","real F96 Gaara U");
  if(touchU)await touch(false);else await up(U);
  assert([96,97].includes(enter.p2.frame));assert.equal(enter.p2.gaaraAirU.from,chain?"跳砍":"jump");
  const hp=far?1000:chain?860:900;
  if(!far){const actualHit=await at(f=>f.contacts.some(h=>h.id==="tz"&&h.attacker==="p2"),"real native tz contact");assert.equal(actualHit.p1.hp,hp);}
  const last=await at(f=>(f.p1.hp===hp||f.p1.hp===1000)&&f.p2.hp===1000&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&f.p1.y===570&&f.p2.y===570,"true F1 post-U before/after real training restore",10),trace=await rows(base.tick),after=await media(),u=trace.filter(r=>r.p2.active==="gaara-air-u"),hits=trace.flatMap(r=>r.contacts),sounds=after.sound.slice(before.sound.length),paints=after.paint.slice(before.paint.length);
  console.log(JSON.stringify({gaaraAirU:name,base:[base.p1.x,base.p2.x],entered:[enter.tick,enter.p2.frame],frames:[...new Set(u.map(r=>r.p2.frame))],hits,sounds,paints:[...new Set(paints.map(r=>r.kind))],returned:last.tick}));
  assert(u.every(r=>r.p2.gaaraAirU.jumpTimes===0&&r.p2.gaaraAirU.airHitTimes===0&&Math.abs(r.p2.x-enter.p2.x)<.01));
  assert.deepEqual([enter.p2.gaaraAirU.raw[0],enter.p2.gaaraAirU.raw[1],enter.p2.gaaraAirU.dampY],[0,-2,.05]);
  assert(u.some(r=>r.p2.frame===97&&r.p2.gaaraAirU.qiDelta===5));assert(u.some(r=>r.p2.frame===105&&r.p2.actionState===40));
  assert.equal(last.p2.frame,1);assert.equal(last.p2.y,570);assert(paints.some(r=>r.kind==="#500-air"));
  const hear=(k,n,hz,c)=>sounds.filter(r=>r.name===k&&r.length===n&&r.rate===hz&&r.channels===c&&r.running).length;
  assert.equal(hear("#77-F98",5292,22050,1),1);assert.equal(hear("#80-F99",8261,22050,2),1);assert.equal(hear("#58-F82",5286,44100,1),Number(chain));
  if(far){assert.equal(hits.length,0);assert(!sounds.some(r=>["#6","#19-floor","#2-fly"].includes(r.name)));assert(!paints.some(r=>["#679","#280","#246"].includes(r.kind)));assert.equal(last.p2.qi,Math.min(300,base.p2.qi+5));}
  else{
   assert.deepEqual(hits.map(h=>[h.id,h.hitType,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y]),chain?[["tk",2,1000,960,3*face,3],["tz",5,960,860,2*face,6]]:[["tz",5,1000,900,2*face,6]]);
   const strike=trace.find(r=>r.contacts.some(h=>h.id==="tz")),h=strike.contacts.find(h=>h.id==="tz"),i=trace.indexOf(strike);assert([100,101,102].includes(h.sourceFrame));
   assert.deepEqual([strike.p1.frame,strike.p1.actionState,strike.p1.vecY],[777,22,6]);assert(trace.slice(i+1,i+24).length===23&&trace.slice(i+1,i+24).every(r=>!r.worldRan)&&trace[i+24].worldRan);
   assert(Math.abs(strike.p1.qi-Math.min(300,base.p1.qi+(chain?11.2:8)))<1e-8);assert(Math.abs(strike.p2.qi-Math.min(300,base.p2.qi+(chain?28.8:22)))<1e-8);
   assert(trace.some(r=>r.p1.frame===795)&&trace.some(r=>r.p1.frame===814)&&trace.some(r=>r.p1.frame===823));
   const floorAt=trace.findIndex(r=>r.p1.gaaraAirUVictim?.events?.some(e=>e.type==="heavy-floor"&&e.symbol===280&&e.soundId===19));assert(floorAt>i);
   assert(trace.slice(i,floorAt).every(r=>r.gaaraAirUImpact.shakeY===0),"original Type5 pow is not an x/y shake");
   assert(trace.slice(floorAt).some(r=>Math.abs(r.gaaraAirUImpact.shakeY)>0),"real heavy floor does shake through FighterEffectCtrl");
   assert.equal(hear("#6",9216,11025,1),1);assert.equal(hear("#2-fly",11635,22050,1),1);assert.equal(hear("#19-floor",33888,22050,1),1);assert.equal(hear("#3",16128,22050,1),Number(chain));
   for(const k of ["#679","#280","#246","#642-down","#642-fly"])assert(paints.some(r=>r.kind===k),"actual original canvas "+k);
   assert(paints.some(r=>r.kind==="#246"&&r.blend==="lighten"));
  }
  const restored=await safe();if(!far){const receipt=(await rows(base.tick)).flatMap(r=>r.restore?.patches??[]).find(q=>q.seat==="p1"&&q.key==="hp"&&q.before===hp&&q.after===1000&&q.reason==="training-restore");assert(receipt&&restored.tick>=last.tick);}
 }
 await route("far-direct",-1,{far:true});
 await route("left-direct",-1);
 await route("right-F87-derived-touch",1,{chain:true,touchU:true});
}
