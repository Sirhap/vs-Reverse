import assert from "node:assert/strict";
export async function verifyKenshinThrow2({p,cdp,read,wait}){
 const U="Numpad4",K="Numpad2",Left="ArrowLeft",Right="ArrowRight";
 const neutral=async()=>(await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.p2.kenshinCatchReserved,"original actors ready",5)).f;
 const touch=async keys=>{const points=await Promise.all(keys.map(async(key,id)=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {id:id+93,x:b.x+b.width/2,y:b.y+b.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:points.length?"touchStart":"touchEnd",touchPoints:points});};
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 await p.evaluate(async()=>{
  const {loadOriginalKenshinThrow2}=await import("./core/original-stock-kenshin.mjs"),{loadOriginalNarutoThrow1Contact}=await import("./core/original-naruto-throw1.mjs"),{loadOriginalTentenType6}=await import("./core/original-tenten-type6.mjs"),{loadOriginalLaunchImpactMedia}=await import("./core/original-stock-renji-direction-media.mjs");
  const [a,c,h,l]=await Promise.all([loadOriginalKenshinThrow2(),loadOriginalNarutoThrow1Contact(),loadOriginalTentenType6(),loadOriginalLaunchImpactMedia()]);
  const clip=(tag,b)=>({tag,hz:b.sampleRate,n:b.length,ch:[...Array(b.numberOfChannels)].map((_,i)=>b.getChannelData(i).slice())});
  const sounds=[clip(147,a.sound(493)),clip(399,a.sound(494)),clip(25,c.audio),clip(29,h.voice),clip(16,l.floor.audio[16]),clip(22,l.floor.audio[22])];
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;window.kenshinThrow2Media={actor:0,catch:0,hit:0,sounds:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===57&&image.height===442)kenshinThrow2Media.actor++;if(image.width===134&&image.height===630)kenshinThrow2Media.catch++;if(image.width===283&&image.height===2547)kenshinThrow2Media.hit++;}return draw.apply(this,[image,...args]);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const q of sounds)if(b.sampleRate===q.hz&&b.length===q.n&&b.numberOfChannels===q.ch.length&&q.ch.every((pcm,i)=>b.getChannelData(i).every((x,j)=>x===pcm[j])))kenshinThrow2Media.sounds.push(q.tag);return start.apply(this,args);};
  a.dispose();c.dispose();h.dispose();l.dispose();
 });
 const snap=()=>p.evaluate(()=>({...kenshinThrow2Media,sounds:kenshinThrow2Media.sounds.length})),delta=m=>p.evaluate(m=>({actor:kenshinThrow2Media.actor-m.actor,catch:kenshinThrow2Media.catch-m.catch,hit:kenshinThrow2Media.hit-m.hit,sounds:kenshinThrow2Media.sounds.slice(m.sounds)}),m);
 async function near(){
  const q=await neutral(),dir=q.p2.x>q.p1.x?Left:Right,d=q.p2.x>q.p1.x?-1:1;
  await p.keyboard.down(dir);await wait(w=>w.f.p2.facing===d&&Math.abs(w.f.p2.x-w.f.p1.x)<=20,"actual close approach",5);await p.keyboard.up(dir);await neutral();await p.clock.runFor(60);
  return {before:(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.kenshinCatchGate?.geometry&&w.f.p2.kenshinCatchButtons?.u?.held===false,"warm actual signed gate and sampled release",5)).f,dir,d};
 }
 async function perform(before,dir,d,tactile,wantFinish,guard=false){
  const m=await snap();if(tactile)await touch([dir,U]);else{await p.keyboard.down(dir);await p.keyboard.down(U);}
  const first=(await wait(w=>w.f.tick>before.tick&&w.f.p2.skillHeld,"actual U and direction sampled",5)).f;
  if(tactile)await touch([]);else{await p.keyboard.up(U);await p.keyboard.up(dir);}
  if(guard){await wait(w=>w.f.p1.kenshinCatchStopped===true,"true defense held until original capture",5);await p.keyboard.up("KeyS");}
  console.log("actual throw2 admission",JSON.stringify({before:before.p2.kenshinCatchGate,input:[first.p2.left,first.p2.right,first.p2.skillHeld],frame:first.p2.frame,active:first.p2.active,guard,buttons:before.p2.kenshinCatchButtons,now:first.p2.kenshinCatchGate,nowButtons:first.p2.kenshinCatchButtons,receipt:first.p2.kenshinThrow??null}));
  assert(first.p2.active==="kenshin-throw"&&[488,489].includes(first.p2.frame),"native F488 missing");
  const end=await neutral(),trace=await rows(before.tick),h=trace.flatMap(x=>x.contacts).filter(x=>x.attacker==="p2"),media=await delta(m),launch=trace.find(x=>x.p2.frame===493&&x.p2.kenshinThrow?.vecY===-12);
  const aFrames=[...new Set(trace.map(x=>x.p2.frame))],bFrames=[...new Set(trace.map(x=>x.p1.frame))],minY=Math.min(...trace.map(x=>x.p2.y)),minVictimY=Math.min(...trace.map(x=>x.p1.y));
  console.log("actual throw2 finish",JSON.stringify({d,tactile,guard,wantFinish,aFrames,bFrames,hits:h.map(x=>[x.id,x.sourceFrame,x.hitType,x.kind,x.hpBefore-x.hpAfter,x.hurtVelocity]),hold:trace.filter(x=>x.p1.kenshinCatchStopped&&x.worldRan).map(x=>[x.p1.frame,x.p1.hitGap,x.p1.kenshinThrowHold]),launch:launch?.p2.kenshinThrow,minY,minVictimY,end:[end.p1.hp,end.p2.qi,end.p2.energy,end.p2.y,end.p1.y],media}));
  assert.deepEqual(h.map(x=>[x.id,x.sourceFrame,x.hitType,x.kind,x.hpBefore-x.hpAfter]),wantFinish?[["sh2",489,11,"hit",0],["sh22",495,6,"hit",150]]:[["sh2",489,11,"hit",0]]);
  assert(trace.some(x=>x.p1.kenshinCatchStopped&&x.p1.frame===777&&x.p1.hitGap===0));assert.equal(end.p2.energy,before.p2.energy);assert(launch&&launch.p2.vecX===12*d&&launch.p2.kenshinThrow.dampingX===1.2&&launch.p2.kenshinThrow.dampingY===1.2);assert(minY<570&&end.p2.y===570);
  assert(media.actor>0&&media.catch>0);
  if(wantFinish){assert.equal(h[1].hurtVelocity.x,10*d);assert.equal(h[1].hurtVelocity.y,-16);assert(minVictimY<450);assert(bFrames.includes(790)&&bFrames.includes(814)&&bFrames.includes(823));assert(media.hit>0);assert.deepEqual(media.sounds,[25,147,399,29,16,22]);}
  else {assert.equal(media.hit,0);assert.deepEqual(media.sounds,[25,147,399]);}
  return end;
 }
 let {before,dir,d}=await near();const firstD=d,one=await perform(before,dir,d,false,false);
 // The original body launches across the close victim even if the independent
 // finisher misses. Use the actual post-action side, never fake a position.
 if((one.p2.x>one.p1.x?-1:1)===firstD){
  const cross=firstD===-1?Left:Right;
  await p.keyboard.down(cross);await p.keyboard.down(K);await wait(w=>w.f.p2.frame===53,"actual cross jump",5);await p.keyboard.up(K);
  await wait(w=>firstD===-1?w.f.p2.x<w.f.p1.x-25:w.f.p2.x>w.f.p1.x+25,"actual cross over target",5);await p.keyboard.up(cross);
  const landed=await neutral();if(landed.p2.y<landed.p1.y){await p.keyboard.down("ArrowDown");await p.keyboard.down(K);await wait(w=>w.f.p2.kenshinMove?.phase==="drop","actual platform drop after cross",5);await p.keyboard.up(K);await p.keyboard.up("ArrowDown");await neutral();}
 }
 ({before,dir,d}=await near());assert.equal(d,-firstD);await perform(before,dir,d,true,false);
 // Guarded body changes source geometry. Pull away, then approach actual
 // signed gate in the outer 30-36px zone, where the independent finisher hits.
 let q=await neutral();const gd=q.p2.x>q.p1.x?Left:Right,face=gd===Left?-1:1,away=gd===Left?Right:Left;
 await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>=65,"actual guard setup distance",5);await p.keyboard.up(away);await neutral();
 await p.keyboard.down("KeyS");await wait(w=>w.f.p1.guarding&&w.f.p1.frame===756,"true one-arm defense",5);
 await p.keyboard.down(gd);await wait(w=>w.f.p2.facing===face&&Math.abs(w.f.p2.x-w.f.p1.x)<=42&&Math.abs(w.f.p2.x-w.f.p1.x)>=36,"actual guarded catch outer zone",5);await p.keyboard.up(gd);await p.clock.runFor(60);
 const guarded=(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.kenshinCatchGate?.geometry&&w.f.p2.kenshinCatchButtons?.u?.held===false&&w.f.p1.guarding,"original guarded geometry before catch",5)).f;
 console.log("guard outer gap",Math.abs(guarded.p2.x-guarded.p1.x));assert(Math.abs(guarded.p2.x-guarded.p1.x)>=29);
 await perform(guarded,gd,face,false,true,true);
 // Genuine far directional U fallback, target may have flown to a platform.
 q=await neutral();const farAway=q.p2.x>q.p1.x?Right:Left;await p.keyboard.down(farAway);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>=115&&w.f.p2.facing===(farAway===Right?1:-1),"actual far spacing",5);await p.keyboard.up(farAway);const far=await neutral();
 const m=await snap();await touch([farAway,U]);const u=(await wait(w=>[316,317].includes(w.f.p2.frame),"actual far ordinary U",5)).f;await touch([]);await neutral();
 const t=await rows(far.tick),media=await delta(m);assert(!t.some(x=>x.p2.kenshinThrow||x.contacts.some(c=>c.id==="sh2"||c.id==="sh22")));assert.deepEqual(media,{actor:0,catch:0,hit:0,sounds:[]});console.log("actual far catch rejected",JSON.stringify({first:u.p2.frame,gate:u.p2.kenshinCatchGate,media}));
}
