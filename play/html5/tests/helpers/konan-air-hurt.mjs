import assert from "node:assert/strict";
export async function verifyKonanAirHurt({p,cdp,wait,read}){
 const K="Numpad2",J="Numpad1",U="Numpad4",A="KeyJ",down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k);
 const at=async(fn,label,step=4)=>(await wait(w=>fn(w.f),label,step)).f;
 const safe=(hp=1000,y1=570)=>at(f=>f.p1.hp===1000&&(hp===null?[960,1000].includes(f.p2.hp):f.p2.hp===hp)&&f.p1.pose==="idle"&&f.p2.pose==="idle"&&(y1===null||Math.abs(f.p1.y-y1)<.1)&&f.p2.y===570&&!f.freeze,"actual safe idle",10);
 const touch=async keys=>{const points=await Promise.all(keys.map(async(k,i)=>{const b=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();return {id:i+9,x:b.x+b.width/2,y:b.y+b.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:keys.length?"touchStart":"touchEnd",touchPoints:points});};
 const press=(k,t)=>t?touch([k]):down(k),release=(k,t)=>t?touch([]):up(k);
 const trace=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),media=()=>p.evaluate(()=>({sounds:konanHurtMedia.sounds.length,paint:konanHurtMedia.paint.length}));
 await p.evaluate(async()=>{
  const E=await import("./core/original-stock-konan.mjs"),F=await import("./core/original-first-j-fx.mjs"),G=await import("./core/original-stock-ground-jump-fx.mjs");
  const [e,u,fx,g]=await Promise.all([E.loadOriginalKonanEncounter(),E.loadOriginalKonanAirU(),F.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"}),G.loadOriginalStockGroundJumpFx({air:true})]);
  if(!E.isOriginalKonanEncounter(e)||!E.isOriginalKonanAirU(u)||!F.isVerifiedOriginalFirstJFx(fx)||!g)throw Error("missing original material");
  const cues=[[27,fx.audio.hit],[89,u.sound(124)],[96,u.sound(127)],["hurt-voice",e.voice("hurt")],[7,g.audio[7]],[17,g.audio[17]]].map(([n,b])=>[n,b.sampleRate,Array.from({length:b.numberOfChannels},(_,c)=>b.getChannelData(c).slice())]);
  const m=window.konanHurtMedia={sounds:[],paint:[]},start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of cues)if(b.sampleRate===hz&&b.length===pcm[0].length&&b.numberOfChannels===pcm.length&&pcm.every((a,d)=>b.getChannelData(d).every((x,i)=>x===a[i])))m.sounds.push(n);return start.apply(this,args);};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){if(this.canvas.id==="duel"){const k=({"116x605":"#519","512x513":"#561-reaction","512x396":"air-j","512x160":"air-u","333x17":"land"})[im.width+"x"+im.height];if(k)m.paint.push(k);}return draw.call(this,im,...args);};
  e.dispose();u.dispose();fx.dispose();g.dispose();
 });
 async function walk(seat,x,y1=570){
  let b=await safe(1000,y1);if(Math.abs(b[seat].x-x)<=5)return b;const right=b[seat].x<x,k=seat==="p1"?(right?"KeyD":"KeyA"):(right?"ArrowRight":"ArrowLeft");
  await down(k);await at(f=>right?f[seat].x>=x-5:f[seat].x<=x+5,"actual walk "+seat+" to "+x,10);await up(k);return safe(1000,y1);
 }
 async function near(){
  let b=await safe();if(b.p2.x-b.p1.x<27||b.p2.x-b.p1.x>50) b=await walk("p2",b.p1.x+38);
  if(b.p2.facing!==-1){await down("ArrowLeft");await at(f=>f.p2.pose==="walk"&&f.p2.facing===-1,"P2 face P1");await up("ArrowLeft");b=await safe();}
  if(b.p1.facing!==1){await down("KeyD");await at(f=>f.p1.pose==="walk"&&f.p1.facing===1,"P1 face P2");await up("KeyD");b=await safe();}
  return b;
 }
 async function route(kind,t=false,high=false,double=false){
  let b=high?await safe(1000,double?493.2:570):await near();
  if(high&&!double){
   await walk("p2",Math.max(b.p1.x+50,415));await walk("p1",278);b=await safe();
   if(b.p1.facing!==1){await down("KeyD");await at(f=>f.p1.pose==="walk"&&f.p1.facing===1,"face roof edge");await up("KeyD");await safe();}
   await down("KeyK");await at(f=>f.p1.pose==="jump"&&f.p1.y<535,"P1 original roof rise");await up("KeyK");await safe(1000,493.2);b=await walk("p2",320,493.2);
  }
  if(double)b=await walk("p2",320,493.2);
  const m=await media(),start=b.tick;
  if(kind==="jump"&&!high)await down(A);
  await press(K,t);await at(f=>f.p2.frame===58,"original K entered");await release(K,t);
  if(kind==="jump"&&!high){await at(f=>f.p1.pose==="attack","P1 native J");await up(A);}
  if(kind==="air-j"||kind==="air-u"){
   if(kind==="air-u")await down(A);
   await at(f=>f.p2.frame===58&&f.p2.y<=555.25,"native air input");
   if(kind==="air-u"){await press(U,t);await at(f=>f.p2.active==="konan-air-u","original U entered");await release(U,t);await up(A);}
   else{await press(J,t);await at(f=>f.p2.active==="konan-air-j","original J entered");await release(J,t);await down(A);await at(f=>f.p1.pose==="attack","P1 original J entered");await up(A);}
  }
  if(double){await at(f=>f.p2.konanAirMove?.jumpGranted&&f.p2.konanAirMove.jumps===1,"real K2 permission");await press(K,t);await at(f=>f.p2.konanAirMove?.jumps===0&&f.p2.frame===58,"genuine second K");await release(K,t);await at(f=>f.p2.konanAirMove?.phase==="descent"&&f.p2.y>=420,"second K actual descent");}
  if(high){if(!double)await at(f=>f.p2.frame===58&&f.p2.y<=525.75,"native roof edge");await down(A);await at(f=>f.p1.pose==="attack","P1 roof J");await up(A);}
  const struck=await at(f=>f.contacts.some(h=>h.attacker==="p1"&&h.target==="p2")||f.p1.pose==="idle"&&f.p2.pose==="idle","native J contact or natural finish");
  if(!struck.p2.konanAirHurt){console.log(JSON.stringify({failed:kind,high,base:[b.p1.x,b.p1.y,b.p2.x],timeline:(await trace(start)).slice(0,90).map(r=>[r.tick,r.p1.frame,r.p2.frame,r.p2.y,r.p2.active,r.contacts])}));assert.fail("native incoming J1 did not hit "+kind);}
  if(double){await touch([K,J,U,"Numpad3"]);const rejected=await at(f=>f.p2.konanAirHurt&&Object.values(f.p2.konanAirHurt.input).every(Boolean)&&f.p2.konanAirHurt.age>=1,"true hurt cancels K/J/U/L");assert.equal(rejected.p2.active,"candidate-hurt");await touch([]);}
  if(high){await at(f=>f.p2.konanLanding?.grant&&f.p2.frame===75,"new lawful landing grant");await press(J,true);await at(f=>f.p2.konanLandingJ?.from===75,"actual F75 landing J");await release(J,true);}
  const end=await safe(null,double?null:high?493.2:570),rows=await trace(start),mediaAfter=await p.evaluate(m=>({sounds:konanHurtMedia.sounds.slice(m.sounds),paint:konanHurtMedia.paint.slice(m.paint)}),m),h=struck.contacts.find(h=>h.attacker==="p1"),s=struck.p2.konanAirHurt,hurt=rows.filter(q=>q.p2.konanAirHurt),resume=rows.find(q=>q.p2.konanAirMove?.event==="konan-air-hurt-resume");
  console.log(JSON.stringify({kind,high,double,t,base:[b.p1.x,b.p1.y,b.p2.x],hit:h,source:s,hurt:hurt.map(q=>[q.p2.frame,q.p2.y,q.p2.konanAirHurt]),resume:resume?.p2,media:{sounds:mediaAfter.sounds,paint:[...new Set(mediaAfter.paint)]},end:[end.p2.frame,end.p2.y,end.p2.hp]}));
  assert.deepEqual([h.hitType,h.hitVO.power,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y],[1,40,1000,960,3,s.inAir?-3:0]);
  assert.equal(s.from,kind);assert.deepEqual([s.jumpTimes,s.airHitTimes],double?[0,1]:kind==="jump"?[1,1]:[0,0]);assert(hurt.some(q=>q.p2.frame===953)&&hurt.some(q=>q.p2.konanAirHurt.age>=4&&q.p2.konanAirHurt.hittable));
  assert(hurt.every(q=>q.p2.konanAirHurt.hold===12&&q.p2.konanAirHurt.gravity));assert(mediaAfter.paint.includes("#519")&&mediaAfter.paint.includes("#561-reaction"));assert.equal(mediaAfter.sounds.filter(x=>x===27).length,1);assert(!mediaAfter.sounds.includes("hurt-voice"));
  assert.equal(Boolean(resume),high);if(high){assert.deepEqual([resume.p2.frame,resume.p2.konanAirMove.jumps,resume.p2.konanAirMove.airHits],[68,double?0:1,1]);assert(mediaAfter.sounds.includes(17));}else assert(!mediaAfter.sounds.includes(17));
  await safe(1000,double?null:high?493.2:570);
 }
 await route("jump");await route("air-j",true);await route("air-u");
 await near();const t=(await read()).f.tick;await down(J);await at(f=>f.p2.active==="candidate-j","fresh standing J after true hurt recovery");await up(J);await at(f=>f.contacts.some(h=>h.attacker==="p2"&&h.hitVO.power===20),"original recovered ordinary J1 hit");assert((await trace(t)).some(r=>r.p2.frame===163));await safe();
 await route("jump",true,true);await route("jump",true,true,true);
}
