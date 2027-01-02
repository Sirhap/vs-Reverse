import assert from "node:assert/strict";
async function observe(p){
 await p.evaluate(async()=>{
  const m=await import("./core/original-stock-neji.mjs"),f0=await import("./core/original-first-j-fx.mjs"),j=await import("./core/stock-first-j.mjs"),geom=await import("./core/stock-second-j.mjs");
  const [air,motion,hit]=await Promise.all([m.loadOriginalNejiAir(),m.loadOriginalNejiMotion(),f0.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"})]);
  if(!m.isOriginalNejiAir(air)||!m.isOriginalNejiMotion(motion)||!f0.isVerifiedOriginalFirstJFx(hit))throw Error("No original #539/matching #642 J1");
  const [jVoice,jClip]=air.sounds(80);
  const cues=[["#519",hit.audio.hit],["#60-F80",jVoice],["#61-F80",jClip],["#80-F99",air.sounds(99)[0]],["#85-F100",air.sounds(100)[0]]].map(([k,b])=>({k,pcm:Array.from({length:b.numberOfChannels},(_,c)=>b.getChannelData(c).slice()),rate:b.sampleRate,channels:b.numberOfChannels,length:b.length}));hit.dispose();
  const seen=window.nejiAirHurtMedia={sound:[],paint:[],overlap(rows){
   return rows.flatMap(r=>{
    const victim=r.p2,prior=rows.find(q=>q.tick===r.tick-1)?.p2,h=victim.nejiAirHurt,source=r.contacts.some(c=>c.attacker==="p1"&&c.target==="p2")?h?.from:null,
     f=source?h.fromFrame:victim.frame,owner=r.p1,mk=j.readStockFirstJFrame("ichigo",owner.frame)?.attack;
    const b=source?{...victim,frame:f}:victim;
    // The contact receipt retains the exact post-push X/Y prior to the
    // recipient's new velocity; current actor x/y still have those values.
    const body=source==="jump"||!source&&b.active==="move"?motion.bodyArea(f,b.x,b.y,b.facing):source==="air-j"||source==="air-u"||["neji-air-j","neji-air-u"].includes(b.active)?air.bodyArea(f,b.x,b.y,b.facing):null;
    const r0=mk&&body&&geom.stockSecondJIntersection(geom.stockSecondJWorldRect(mk,owner),{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
    return r0?[{tick:r.tick,from:source??b.active,f,rect:r0,ownerFrame:owner.frame,contacts:r.contacts,prior:prior?.frame}]:[];
   });
  },dispose(){air.dispose();motion.dispose();}};
  const oldStart=AudioBufferSourceNode.prototype.start,oldDraw=CanvasRenderingContext2D.prototype.drawImage,now=()=>window.bvnStockTrainingFightEvidence?.rows?.at(-1)?.tick??null;
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop)for(const c of cues)if(b.length===c.length&&b.sampleRate===c.rate&&b.numberOfChannels===c.channels&&c.pcm.every((q,k)=>b.getChannelData(k).every((v,i)=>v===q[i])))seen.sound.push({kind:c.k,length:c.length,rate:c.rate,channels:c.channels,tick:now(),running:this.context.state==="running"});return oldStart.apply(this,args);};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){const k=({"116x605":"#519","68x906":"#539-hurt","57x1117":"#539-motion","114x1217":"#539-air"})[im.width+"x"+im.height];if(k)seen.paint.push({kind:k,tick:now(),frameY:args[1]});}return oldDraw.call(this,im,...args);};
 });
}
export async function verifyNejiAirHurt({p,wait}){
 const K="Numpad2",J="Numpad1",U="Numpad4",A="KeyJ",down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k);
 const at=async(fn,label,step=2)=>(await wait(w=>fn(w.f),label,step)).f;
 const safe=(hp=1000,y1=570)=>at(f=>f.p1.hp===1000&&(hp===null?[960,1000].includes(f.p2.hp):f.p2.hp===hp)&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&Math.abs(f.p1.y-y1)<.1&&f.p2.y===570&&!f.freeze,"actual idle/floor "+hp+" y1 "+y1,10);
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),media=()=>p.evaluate(()=>({sound:nejiAirHurtMedia.sound,paint:nejiAirHurtMedia.paint}));
 async function point(seat,x,minus,plus,y1=570){let b=await safe(1000,y1),q=b[seat];if(Math.abs(q.x-x)>3){const right=q.x<x,key=right?plus:minus;await down(key);await at(f=>right?f[seat].x>=x-5:f[seat].x<=x+5,"native walk "+seat+" within 5 of "+x,Math.abs(q.x-x)>100?10:4);await up(key);b=await safe(1000,y1);assert(Math.abs(b[seat].x-x)<9);}}
 async function faceLeft(){
  let a=await safe();
  if(a.p1.x>a.p2.x){await down("KeyA");await down("KeyK");await at(f=>f.p1.x<f.p2.x-70,"real cross left");await up("KeyA");await up("KeyK");await safe();}
  await point("p2",640,"ArrowLeft","ArrowRight");
  a=await safe();await point("p1",a.p2.x-43,"KeyA","KeyD");
  a=await safe();
  if(a.p1.facing!==1){await down("KeyD");await at(f=>f.p1.pose==="walk"&&f.p1.facing===1,"Ichigo face right");await up("KeyD");a=await safe();}
  if(a.p2.facing!==-1){await down("ArrowLeft");await at(f=>f.p2.pose==="walk"&&f.p2.facing===-1,"Neji face left");await up("ArrowLeft");a=await safe();}
  assert(a.p1.x<a.p2.x&&a.p2.x-a.p1.x>=25&&a.p2.x-a.p1.x<=50,"signed source-proven contact-distance range");return a;
 }
 function count(s,k){return s.filter(x=>x.kind===k&&x.running).length;}
 await safe();await observe(p);
 async function route(kind,{high=false}={}){
  let base=high?await safe():await faceLeft();
  if(high){
   // Do not move both actors back to the far right before the roof route.
   // Bring P2 inward without crossing P1, let P1 walk under the signed left
   // roof and truly land on it, then move P2 along the lower main floor.
   // Long real walks use a larger wall-clock poll budget, not position injection.
   if(base.p2.x>Math.max(base.p1.x+50,415)+9)await point("p2",Math.max(base.p1.x+50,415),"ArrowLeft","ArrowRight");
   await point("p1",278,"KeyA","KeyD");
   if((await safe()).p1.facing!==1){await down("KeyD");await at(f=>f.p1.pose==="walk"&&f.p1.facing===1,"platform P1 faces target");await up("KeyD");await safe();}
   await down("KeyK");await at(f=>f.p1.pose==="jump"&&f.p1.y<535,"real platform ascent");await up("KeyK");
   base=await safe(1000,493.2);
   console.log(JSON.stringify({nejiAirHurtRoofLanded:[base.tick,base.p1.x,base.p1.y,base.p2.x,base.p2.y]}));
   await point("p2",320,"ArrowLeft","ArrowRight",493.2);
   base=await safe(1000,493.2);
   assert(base.p1.x<297.5&&base.p2.x>297.5&&base.p1.facing===1&&base.p2.facing===-1&&base.p2.x-base.p1.x>=25&&base.p2.x-base.p1.x<=50);
  }
  const before=await media(),t=base.tick;
  // Exactly one first-form J1 input. Both keys are sent before advancing the
  // paused browser clock, and released when their real actions start.
  if(!high)await down(A);
  await down(K);
  if(!high){await at(f=>f.p1.pose==="attack","native first J1 entered");await up(A);}
  const launch=await at(f=>f.p2.frame===50,"real Neji K");await up(K);
  if(high){const ready=await at(f=>f.p2.nejiJump?.phase==="descent"&&f.p2.frame===55&&f.p2.y>=464.5&&f.p2.y<=470.3,"signed platform-edge descending attack phase");console.log(JSON.stringify({nejiAirHurtRoofReady:[ready.tick,ready.p2.frame,ready.p2.y]}));await down(A);await at(f=>f.p1.pose==="attack","platform true first J1 entered");await up(A);}
  else if(kind!=="jump"){
   await at(f=>f.p2.frame===50&&f.p2.y<=555.25,"native low attack grant phase");
   await down(kind==="air-j"?J:U);
   await at(f=>f.p2.active==="neji-air-"+(kind==="air-j"?"j":"u")||f.contacts.some(h=>h.target==="p2"),"true air action or interrupted contact");
   await up(kind==="air-j"?J:U);
  }
  const struck=await at(f=>f.contacts.some(h=>h.attacker==="p1"&&h.target==="p2")||f.p1.pose==="idle","first J1 contact or natural finish");
  if(!struck.p2.nejiAirHurt){const first=await trace(t);console.log(JSON.stringify({failedActualFirstJ1:kind,high,base:[base.tick,base.p1.x,base.p2.x],launch:[launch.tick,launch.p2.y],timeline:first.slice(0,70).map(r=>[r.tick,r.p1.frame,r.p1.pose,r.p1.y,r.p2.frame,r.p2.active,r.p2.x,r.p2.y,r.contacts])}));assert.fail("single first J1 did not hit signed airborne "+kind);}
  const last=await safe(null,high?493.2:570),restored=await safe(1000,high?493.2:570),rows=await trace(t),after=await media(),
   sounds=after.sound.slice(before.sound.length),paints=after.paint.slice(before.paint.length),hits=rows.flatMap(r=>r.contacts),h=struck.contacts[0],v=struck.p2,s=v.nejiAirHurt;
  const overlaps=await p.evaluate(rows=>nejiAirHurtMedia.overlap(rows),rows),expected=kind==="jump"?[1,1]:[0,0];
  console.log(JSON.stringify({nejiAirHurt:kind,high,base:[base.p1.x,base.p1.y,base.p2.x],launch:launch.tick,struck:struck.tick,source:s,hits,overlaps:overlaps.filter(x=>x.contacts.length),sounds,paints:[...new Set(paints.map(z=>z.kind))],last:last.tick,restored:restored.tick}));
  assert.equal(hits.length,1);assert.deepEqual([h.id,h.hitType,h.hitVO.power,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y],["k1",1,40,1000,960,3,-3]);
  assert.deepEqual([s.from,s.jumpTimes,s.airHitTimes,v.actionState,v.frame,v.vecY,v.active],[kind,...expected,21,962,-3,"candidate-hurt"]);
  assert(kind==="jump"?[50,55,60].includes(s.fromFrame):kind==="air-j"?[78,79,82,83,84,85,86,87,88].includes(s.fromFrame):[94,95,96,97,101,102,103,104,105].includes(s.fromFrame));
  assert(overlaps.some(q=>q.tick===struck.tick&&Math.abs(q.rect.width-h.hitRect.width)<1e-6&&Math.abs(q.rect.height-h.hitRect.height)<1e-6));
  const idx=rows.findIndex(q=>q.tick===struck.tick);assert(rows[idx+1]&&!rows[idx+1].worldRan&&!rows[idx+2].worldRan&&rows[idx+3].worldRan);
  const hurt=rows.filter(r=>r.p2.active==="candidate-hurt");assert(hurt.every(r=>r.p2.nejiAirHurt.jumpTimes===expected[0]&&r.p2.nejiAirHurt.airHitTimes===expected[1]&&r.p2.nejiAirHurt.gravity));
  assert(hurt.some(r=>r.p2.frame===969)&&hurt.some(r=>r.p2.y<v.y));
  assert(hurt.some(r=>r.p2.nejiAirHurt.age<4&&!r.p2.nejiAirHurt.hittable)&&hurt.some(r=>r.p2.nejiAirHurt.age>=4&&r.p2.nejiAirHurt.hittable));
  assert.equal(count(sounds,"#519"),1);assert(paints.some(q=>q.kind==="#519")&&paints.some(q=>q.kind==="#539-hurt"));
  const already=rows.find(q=>q.tick===struck.tick-1)?.p2;
  if(kind==="air-j"){assert.equal(count(sounds,"#60-F80"),Number(s.fromFrame>=80));assert.equal(count(sounds,"#61-F80"),Number(s.fromFrame>=80));assert.equal(count(sounds,"#80-F99"),0);assert.equal(count(sounds,"#85-F100"),0);}
  if(kind==="air-u"){assert.equal(count(sounds,"#60-F80"),0);assert.equal(count(sounds,"#61-F80"),0);assert.equal(count(sounds,"#80-F99"),Number(s.fromFrame>=99));assert.equal(count(sounds,"#85-F100"),Number(s.fromFrame>=100));}
  if(kind==="jump")assert(sounds.every(q=>q.kind==="#519"));
  assert.equal(s.cue,null,"acknowledged scope excludes simultaneous own attack-marker frames");
  if(high){const resumed=rows.find(q=>q.p2.nejiJump?.event==="neji-air-hurt-resume"),landed=resumed&&rows.find(q=>q.tick>resumed.tick&&q.p2.nejiJump?.phase==="landing"&&q.p2.nejiJump.jumpTimes===2&&q.p2.nejiJump.airHitTimes===1);console.log(JSON.stringify({nejiAirHurtRoofResume:resumed&&[resumed.tick,resumed.p2.frame,resumed.p2.y,resumed.p2.nejiJump],landed:landed&&[landed.tick,landed.p2.frame,landed.p2.y,landed.p2.nejiJump]}));assert(resumed&&resumed.p2.frame===60&&resumed.p2.y<570);assert.deepEqual([resumed.p2.nejiJump.jumpTimes,resumed.p2.nejiJump.airHitTimes],expected);assert(landed);}
  assert(last.p2.frame===1&&last.p2.y===570);assert(rows.flatMap(q=>q.restore?.patches??[]).some(q=>q.seat==="p2"&&q.key==="hp"&&q.before===960&&q.after===1000&&q.reason==="training-restore"));
  // The final high route ends with P1 legally on the original platform and
  // P2 on the main floor. The enclosing runner next opens the real pause menu
  // and returns to title; no unrelated P1 platform drop is required.
 }
 async function actualDash(){
  await faceLeft();await point("p2",640,"ArrowLeft","ArrowRight");await point("p1",400,"KeyA","KeyD");let base=await safe();
  if(base.p1.facing!==1){await down("KeyD");await at(f=>f.p1.pose==="walk"&&f.p1.facing===1,"Ichigo toward dash");await up("KeyD");base=await safe();}
  if(base.p2.facing!==-1){await down("ArrowLeft");await at(f=>f.p2.pose==="walk"&&f.p2.facing===-1,"Neji native dash direction");await up("ArrowLeft");base=await safe();}
  if(Math.abs(base.p2.x-base.p1.x-238)>=5){await point("p1",base.p2.x-238,"KeyA","KeyD");base=await safe();}
  assert(base.p2.x-base.p1.x>=225&&base.p2.x-base.p1.x<=244&&base.p1.facing===1&&base.p2.facing===-1);const before=await media(),t=base.tick;
  await down(K);await at(f=>f.p2.frame===50,"native K before brake");await up(K);await at(f=>f.p2.frame===50&&f.p2.y<=555.25,"signed air dash input");await down("Numpad3");
  await at(f=>f.p2.active==="dash"&&f.p2.frame===29,"F29 warm declaration");await up("Numpad3");
  const f31=await at(f=>f.p2.active==="dash"&&f.p2.frame===31,"native dash advance");await down(A);
  await at(f=>f.p1.pose==="attack","single real brake J1 entered");await up(A);
  const struck=await at(f=>f.contacts.some(h=>h.attacker==="p1"&&h.target==="p2")||f.p1.pose==="idle","first brake J1 contact or finish");
  if(!struck.p2.nejiAirHurt){const first=await trace(t);console.log(JSON.stringify({failedActualFirstJ1:"dash",base:[base.tick,base.p1.x,base.p2.x],timeline:first.slice(0,70).map(r=>[r.tick,r.p1.frame,r.p2.frame,r.p2.x,r.p2.y,r.p2.active,r.contacts])}));assert.fail("single first J1 did not hit signed F35–39 brake");}
  const h=struck.contacts[0],v=struck.p2,s=v.nejiAirHurt;assert.deepEqual([h.id,h.hitType,h.hitVO.power,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y],["k1",1,40,1000,960,3,-3]);
  assert.deepEqual([s.from,s.jumpTimes,s.airHitTimes,v.frame,v.actionState], ["dash",0,1,962,21]);assert(s.fromFrame>=35&&s.fromFrame<=39);
  const last=await safe(null),restored=await safe(),rows=await trace(t),after=await media(),sounds=after.sound.slice(before.sound.length),paints=after.paint.slice(before.paint.length);
  const warm=rows.filter(q=>q.p2.active==="dash"&&q.p2.frame>=29&&q.p2.frame<33),cold=rows.filter(q=>q.p2.active==="dash"&&q.p2.frame>=33);
  assert(warm.length&&cold.length&&warm.every(q=>q.p2.nejiDash.bishaGrants.length===3&&q.p2.qi===300)&&cold.every(q=>q.p2.nejiDash.bishaGrants.length===0&&q.p2.qi===300));
  const idx=rows.findIndex(q=>q.tick===struck.tick);assert(rows[idx+1]&&!rows[idx+1].worldRan&&!rows[idx+2].worldRan&&rows[idx+3].worldRan);assert.equal(count(sounds,"#519"),1);assert(paints.some(q=>q.kind==="#539-hurt"));
  assert(rows.filter(q=>q.p2.active==="candidate-hurt").every(q=>q.p2.nejiAirHurt.jumpTimes===0&&q.p2.nejiAirHurt.airHitTimes===1&&q.p2.nejiAirHurt.gravity));
  assert(last.p2.y===570&&last.p2.frame===1&&restored.p2.hp===1000);
  console.log(JSON.stringify({nejiAirHurt:"dash",base:[base.p1.x,base.p2.x],pressed:f31.tick,struck:struck.tick,source:s,hit:h,sounds,paints:[...new Set(paints.map(q=>q.kind))],warm:warm.map(q=>q.p2.frame),cold:cold.map(q=>q.p2.frame),last:last.tick,restored:restored.tick}));
 }
 if(process.env.BVN_NEJI_AIR_HURT_HIGH_ONLY!=="1"){await route("jump");await route("air-j");await route("air-u");await actualDash();}await route("jump",{high:true});await p.evaluate(()=>nejiAirHurtMedia.dispose());
}
