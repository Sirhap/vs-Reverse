import assert from "node:assert/strict";
async function observe(p){
 await p.evaluate(async()=>{
  const m=await import("./core/original-stock-gaara.mjs"),f0=await import("./core/original-first-j-fx.mjs"),j=await import("./core/stock-first-j.mjs"),geom=await import("./core/stock-second-j.mjs");
  const [air,motion,hit]=await Promise.all([m.loadOriginalGaaraAir(),m.loadOriginalGaaraMotion(),f0.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"})]);
  if(!m.isOriginalGaaraAir(air)||!m.isOriginalGaaraMotion(motion)||!f0.isVerifiedOriginalFirstJFx(hit))throw Error("No original #500/matching #642 J1");
  const cues=[["#519",hit.audio.hit],["#58-F82",air.sound(82)],["#77-F98",air.sound(98)],["#80-F99",air.sound(99)]].map(([k,b])=>({k,pcm:Array.from({length:b.numberOfChannels},(_,c)=>b.getChannelData(c).slice()),rate:b.sampleRate,channels:b.numberOfChannels,length:b.length}));hit.dispose();
  const seen=window.gaaraAirHurtMedia={sound:[],paint:[],overlap(rows){
   return rows.flatMap(r=>{
    const victim=r.p2,prior=rows.find(q=>q.tick===r.tick-1)?.p2,h=victim.gaaraAirHurt,source=r.contacts.some(c=>c.attacker==="p1"&&c.target==="p2")?h?.from:null,
     f=source?h.fromFrame:victim.frame,owner=r.p1,mk=j.readStockFirstJFrame("ichigo",owner.frame)?.attack;
    const b=source?{...victim,frame:f}:victim;
    // The contact receipt retains the exact post-push X/Y prior to the
    // recipient's new velocity; current actor x/y still have those values.
    const body=source==="jump"||!source&&b.active==="move"?motion.bodyArea(f,b.x,b.y,b.facing):source==="air-j"||source==="air-u"||["gaara-air-j","gaara-air-u"].includes(b.active)?air.bodyArea(f,b.x,b.y,b.facing):null;
    const r0=mk&&body&&geom.stockSecondJIntersection(geom.stockSecondJWorldRect(mk,owner),{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
    return r0?[{tick:r.tick,from:source??b.active,f,rect:r0,ownerFrame:owner.frame,contacts:r.contacts,prior:prior?.frame}]:[];
   });
  },dispose(){air.dispose();motion.dispose();}};
  const oldStart=AudioBufferSourceNode.prototype.start,oldDraw=CanvasRenderingContext2D.prototype.drawImage,now=()=>window.bvnStockTrainingFightEvidence?.rows?.at(-1)?.tick??null;
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop)for(const c of cues)if(b.length===c.length&&b.sampleRate===c.rate&&b.numberOfChannels===c.channels&&c.pcm.every((q,k)=>b.getChannelData(k).every((v,i)=>v===q[i])))seen.sound.push({kind:c.k,length:c.length,rate:c.rate,channels:c.channels,tick:now(),running:this.context.state==="running"});return oldStart.apply(this,args);};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){const k=({"116x605":"#519","64x781":"#500-hurt","49x1221":"#500-motion","222x2832":"#500-air"})[im.width+"x"+im.height];if(k)seen.paint.push({kind:k,tick:now(),frameY:args[1]});}return oldDraw.call(this,im,...args);};
 });
}
export async function verifyGaaraAirHurt({p,wait}){
 const K="Numpad2",J="Numpad1",U="Numpad4",A="KeyJ",down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k);
 const at=async(fn,label,step=2)=>(await wait(w=>fn(w.f),label,step)).f;
 const safe=(hp=1000,y1=570)=>at(f=>f.p1.hp===1000&&(hp===null?[960,1000].includes(f.p2.hp):f.p2.hp===hp)&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&Math.abs(f.p1.y-y1)<.1&&f.p2.y===570&&!f.freeze,"actual idle/floor "+hp+" y1 "+y1,10);
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),media=()=>p.evaluate(()=>({sound:gaaraAirHurtMedia.sound,paint:gaaraAirHurtMedia.paint}));
 async function point(seat,x,minus,plus){let b=await safe(),q=b[seat];if(Math.abs(q.x-x)>3){const right=q.x<x,key=right?plus:minus;await down(key);await at(f=>right?f[seat].x>=x:f[seat].x<=x,"native walk "+seat+" to "+x);await up(key);b=await safe();assert(Math.abs(b[seat].x-x)<9);}}
 async function faceLeft(){
  let a=await safe();
  if(a.p1.x>a.p2.x){await down("KeyA");await down("KeyK");await at(f=>f.p1.x<f.p2.x-70,"real cross left");await up("KeyA");await up("KeyK");await safe();}
  await point("p2",640,"ArrowLeft","ArrowRight");await point("p1",595,"KeyA","KeyD");
  a=await safe();if(Math.abs(a.p1.x-a.p2.x+45)>=12){await point("p1",a.p2.x-45,"KeyA","KeyD");a=await safe();}
  if(a.p1.facing!==1){await down("KeyD");await at(f=>f.p1.pose==="walk"&&f.p1.facing===1,"Ichigo face right");await up("KeyD");a=await safe();}
  if(a.p2.facing!==-1){await down("ArrowLeft");await at(f=>f.p2.pose==="walk"&&f.p2.facing===-1,"Gaara face left");await up("ArrowLeft");a=await safe();}
  assert(a.p1.x<a.p2.x&&Math.abs(a.p1.x-a.p2.x+45)<13);return a;
 }
 function count(s,k){return s.filter(x=>x.kind===k&&x.running).length;}
 await safe();await observe(p);
 async function route(kind,{high=false}={}){
  let base=await faceLeft();
  if(high){
   // Legal P1 platform entry: move both on ground, then P1 jumps vertically
   // on the original #26 left platform, Gaara remains on the lower floor.
   await point("p1",278,"KeyA","KeyD");await point("p2",320,"ArrowLeft","ArrowRight");
   await down("KeyK");await at(f=>f.p1.pose==="jump"&&f.p1.y<535,"real platform ascent");await up("KeyK");
   base=await safe(1000,493.2);
   assert(base.p1.x<297.5&&base.p2.x>297.5&&base.p1.facing===1);
  }
  const before=await media(),t=base.tick;
  if(!high)await down(A);
  await down(K);const launch=await at(f=>f.p2.frame===50,"real Gaara K");await up(K);
  if(high){await at(f=>f.p2.y<=515&&f.p2.inAir!==false,"native platform-edge attack height");await down(A);}
  else if(kind!=="jump"){
   await at(f=>f.p2.frame===50&&f.p2.y<565,"real early attack grant");
   await down(kind==="air-j"?J:U);
   await at(f=>f.p2.active==="gaara-air-"+(kind==="air-j"?"j":"u")||f.contacts.some(h=>h.target==="p2"),"true air action or interrupted contact");
   await up(kind==="air-j"?J:U);
  }
  const struck=await at(f=>f.contacts.some(h=>h.attacker==="p1"&&h.target==="p2"),"original J1 hits actual Gaara airborne body");await up(A);
  const last=await safe(null,high?493.2:570),restored=await safe(1000,high?493.2:570),rows=await trace(t),after=await media(),
   sounds=after.sound.slice(before.sound.length),paints=after.paint.slice(before.paint.length),hits=rows.flatMap(r=>r.contacts),h=struck.contacts[0],v=struck.p2,s=v.gaaraAirHurt;
  const overlaps=await p.evaluate(rows=>gaaraAirHurtMedia.overlap(rows),rows),expected=kind==="jump"?[1,1]:[0,0];
  console.log(JSON.stringify({gaaraAirHurt:kind,high,base:[base.p1.x,base.p1.y,base.p2.x],launch:launch.tick,struck:struck.tick,source:s,hits,overlaps:overlaps.filter(x=>x.contacts.length),sounds,paints:[...new Set(paints.map(z=>z.kind))],last:last.tick,restored:restored.tick}));
  assert.equal(hits.length,1);assert.deepEqual([h.id,h.hitType,h.hitVO.power,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y],["k1",1,40,1000,960,3,-3]);
  assert.deepEqual([s.from,s.jumpTimes,s.airHitTimes,v.actionState,v.frame,v.vecY,v.active],[kind,...expected,21,1005,-3,"candidate-hurt"]);
  assert(kind==="jump"?[50,55,60].includes(s.fromFrame):kind==="air-j"?[80,81,82,83].includes(s.fromFrame):[96,97,98,99].includes(s.fromFrame));
  assert(overlaps.some(q=>q.tick===struck.tick&&Math.abs(q.rect.width-h.hitRect.width)<1e-6&&Math.abs(q.rect.height-h.hitRect.height)<1e-6));
  const idx=rows.findIndex(q=>q.tick===struck.tick);assert(rows[idx+1]&&!rows[idx+1].worldRan&&!rows[idx+2].worldRan&&rows[idx+3].worldRan);
  const hurt=rows.filter(r=>r.p2.active==="candidate-hurt");assert(hurt.every(r=>r.p2.gaaraAirHurt.jumpTimes===expected[0]&&r.p2.gaaraAirHurt.airHitTimes===expected[1]&&r.p2.gaaraAirHurt.gravity));
  assert(hurt.some(r=>r.p2.frame===1012)&&hurt.some(r=>r.p2.y<v.y));
  assert(hurt.some(r=>r.p2.gaaraAirHurt.age<4&&!r.p2.gaaraAirHurt.hittable)&&hurt.some(r=>r.p2.gaaraAirHurt.age>=4&&r.p2.gaaraAirHurt.hittable));
  assert.equal(count(sounds,"#519"),1);assert(paints.some(q=>q.kind==="#519")&&paints.some(q=>q.kind==="#500-hurt"));
  const already=rows.find(q=>q.tick===struck.tick-1)?.p2;
  if(kind==="air-j"){assert.equal(count(sounds,"#58-F82"),Number(s.fromFrame>=82));assert.equal(count(sounds,"#77-F98"),0);assert.equal(count(sounds,"#80-F99"),0);}
  if(kind==="air-u"){assert.equal(count(sounds,"#58-F82"),0);assert.equal(count(sounds,"#77-F98"),Number(s.fromFrame>=98));assert.equal(count(sounds,"#80-F99"),Number(s.fromFrame>=99));}
  if(kind==="jump")assert(sounds.every(q=>q.kind==="#519"));
  if(s.cue)assert(sounds.findIndex(z=>z.kind===({"82":"#58-F82","98":"#77-F98","99":"#80-F99"})[s.cue])<sounds.findIndex(z=>z.kind==="#519"));
  if(high){const resumed=rows.find(q=>q.p2.gaaraMove?.event==="gaara-air-hurt-resume");assert(resumed&&resumed.p2.frame===60&&resumed.p2.y<570);assert.deepEqual([resumed.p2.gaaraMove.jumps,resumed.p2.gaaraMove.airHits],expected);assert(rows.some(q=>q.tick>resumed.tick&&q.p2.gaaraMove?.phase==="landing"&&q.p2.gaaraMove.jumps===2&&q.p2.gaaraMove.airHits===1));}
  assert(last.p2.frame===1&&last.p2.y===570);assert(rows.flatMap(q=>q.restore?.patches??[]).some(q=>q.seat==="p2"&&q.key==="hp"&&q.before===960&&q.after===1000&&q.reason==="training-restore"));
  // The final high route ends with P1 legally on the original platform and
  // P2 on the main floor. The enclosing runner next opens the real pause menu
  // and returns to title; no unrelated P1 platform drop is required.
 }
 await route("jump");await route("air-j");await route("air-u");await route("jump",{high:true});await p.evaluate(()=>gaaraAirHurtMedia.dispose());
}
