import assert from "node:assert/strict";
export async function verifyKenshinThrow1({p,cdp,read,wait}){
 const J="Numpad1",K="Numpad2",Left="ArrowLeft",Right="ArrowRight";
 const neutral=async()=>(await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.p2.kenshinCatchReserved,"original actors ready",5)).f;
 const touch=async keys=>{const points=await Promise.all(keys.map(async(key,id)=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {id:id+93,x:b.x+b.width/2,y:b.y+b.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:points.length?"touchStart":"touchEnd",touchPoints:points});};
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t);
 await p.evaluate(async()=>{
  const {loadOriginalKenshinThrow1}=await import("./core/original-stock-kenshin.mjs"),{loadOriginalNarutoThrow1Contact}=await import("./core/original-naruto-throw1.mjs"),{loadOriginalTentenType6}=await import("./core/original-tenten-type6.mjs");
  const [a,c,h]=await Promise.all([loadOriginalKenshinThrow1(),loadOriginalNarutoThrow1Contact(),loadOriginalTentenType6()]);
  const clip=(tag,b)=>({tag,hz:b.sampleRate,n:b.length,ch:[...Array(b.numberOfChannels)].map((_,i)=>b.getChannelData(i).slice())});
  const sounds=[clip(147,a.sound(475)),clip(399,a.sound(476)),clip(25,c.audio),clip(29,h.voice)];
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;window.kenshinThrowMedia={actor:0,catch:0,hit:0,sounds:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===100&&image.height===192)kenshinThrowMedia.actor++;if(image.width===134&&image.height===630)kenshinThrowMedia.catch++;if(image.width===283&&image.height===2547)kenshinThrowMedia.hit++;}return draw.apply(this,[image,...args]);};
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const q of sounds)if(b.sampleRate===q.hz&&b.length===q.n&&b.numberOfChannels===q.ch.length&&q.ch.every((pcm,i)=>b.getChannelData(i).every((x,j)=>x===pcm[j])))kenshinThrowMedia.sounds.push(q.tag);return start.apply(this,args);};
  a.dispose();c.dispose();h.dispose();
 });
 const snap=()=>p.evaluate(()=>({...kenshinThrowMedia,sounds:kenshinThrowMedia.sounds.length})),delta=m=>p.evaluate(m=>({actor:kenshinThrowMedia.actor-m.actor,catch:kenshinThrowMedia.catch-m.catch,hit:kenshinThrowMedia.hit-m.hit,sounds:kenshinThrowMedia.sounds.slice(m.sounds)}),m);
 async function near(){
  const q=await neutral(),dir=q.p2.x>q.p1.x?Left:Right,d=q.p2.x>q.p1.x?-1:1;
  await p.keyboard.down(dir);await wait(w=>w.f.p2.facing===d&&Math.abs(w.f.p2.x-w.f.p1.x)<=20,"actual close approach",5);await p.keyboard.up(dir);await neutral();
  return {before:(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.kenshinCatchGate?.geometry,"warm actual signed body gate",5)).f,dir,d};
 }
 async function perform(before,dir,d,tactile,guard=false){
  const m=await snap();if(tactile)await touch([dir,J]);else{await p.keyboard.down(dir);await p.keyboard.down(J);}
  const first=(await wait(w=>w.f.tick>before.tick&&w.f.p2.j,"actual J and direction sampled",5)).f;
  if(tactile)await touch([]);else{await p.keyboard.up(J);await p.keyboard.up(dir);}
  if(guard){await wait(w=>w.f.p1.kenshinCatchStopped===true,"true defense held until original capture",5);await p.keyboard.up("KeyS");}
  console.log("actual throw1 admission",JSON.stringify({before:before.p2.kenshinCatchGate,input:[first.p2.left,first.p2.right,first.p2.j],frame:first.p2.frame,active:first.p2.active,guard,receipt:first.p2.kenshinThrow??null}));
  assert(first.p2.active==="kenshin-throw"&&[471,472].includes(first.p2.frame),"native F471 missing");
  const finish=(await neutral()),trace=await rows(before.tick),h=trace.flatMap(x=>x.contacts).filter(x=>x.attacker==="p2"),media=await delta(m);
  console.log("actual throw1 finish",JSON.stringify({d,tactile,guard,frames:[...new Set(trace.map(x=>x.p2.frame))],hits:h.map(x=>[x.id,x.sourceFrame,x.hitType,x.kind,x.hpBefore-x.hpAfter,x.hurtVelocity]),hold:trace.filter(x=>x.p1.kenshinCatchStopped&&x.worldRan).map(x=>[x.p1.frame,x.p1.hitGap,x.p1.kenshinThrowHold]),end:[finish.p1.hp,finish.p2.qi,finish.p2.energy],media}));
  assert.deepEqual(h.map(x=>[x.id,x.sourceFrame,x.hitType,x.kind,x.hpBefore-x.hpAfter]),[["sh1",472,11,"hit",0],["sh12",477,6,"hit",50]]);
  assert.equal(h[1].hurtVelocity.x,5*d);assert(trace.some(x=>x.p1.kenshinCatchStopped&&x.p1.frame===777&&x.p1.hitGap===0));assert.equal(finish.p2.energy,before.p2.energy);
  assert(media.actor>0&&media.catch>0&&media.hit>0);assert.deepEqual(media.sounds,[25,147,399,29]);
 }
 let {before,dir,d}=await near();await perform(before,dir,d,false);
 // Physically cross the opponent by K, then use opposite-facing trusted touch.
 const opposite=d===-1?Left:Right,back=opposite===Left?Right:Left;
 await p.keyboard.down(opposite);await p.keyboard.down(K);await wait(w=>w.f.p2.frame===53,"actual cross-over jump",5);await p.keyboard.up(K);
 await wait(w=>d===-1?w.f.p2.x<w.f.p1.x-25:w.f.p2.x>w.f.p1.x+25,"actual cross above target",5);await p.keyboard.up(opposite);const landed=await neutral();
 // The genuine left roof can catch the crossing. Use the already verified
 // physical S+K platform drop to return to the same floor as the target.
 if(landed.p2.y<landed.p1.y){await p.keyboard.down("ArrowDown");await p.keyboard.down(K);await wait(w=>w.f.p2.kenshinMove?.phase==="drop","actual platform drop after cross",5);await p.keyboard.up(K);await p.keyboard.up("ArrowDown");await neutral();}
 ({before,dir,d}=await near());assert.equal(dir,back);await perform(before,dir,d,true);
 // Genuine guard body has a different left edge from normal idle. Approach
 // its valid source gate; no forcing HP, poses or coordinates.
 await p.keyboard.down("KeyS");await wait(w=>w.f.p1.guarding&&w.f.p1.frame===756,"true one-arm defense",5);
 const guardStart=(await read()).f,gd=guardStart.p2.x>guardStart.p1.x?Left:Right,face=gd===Left?-1:1;
 await p.keyboard.down(gd);await wait(w=>w.f.p2.facing===face&&w.f.p2.kenshinCatchGate?.geometry&&w.f.p1.guarding,"original guarded geometry before catch",5);await p.keyboard.up(gd);
 const guarded=(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.kenshinCatchGate?.geometry&&w.f.p1.guarding,"original guard and warm owner",5)).f;
 await perform(guarded,gd,face,false,true);
 // True far horizontal fallback remains ordinary J, not a throw.
 const away=gd===Left?Right:Left;await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>=115&&w.f.p2.facing===-face,"actual far spacing",5);await p.keyboard.up(away);const far=await neutral();
 const m=await snap();await touch([away,J]);const j=(await wait(w=>[156,157].includes(w.f.p2.frame),"actual far ordinary J",5)).f;await touch([]);await neutral();
 const t=await rows(far.tick),media=await delta(m);assert(!t.some(x=>x.p2.kenshinThrow||x.contacts.some(c=>c.id==="sh1"||c.id==="sh12")));assert.deepEqual(media,{actor:0,catch:0,hit:0,sounds:[]});
 console.log("actual far catch rejected",JSON.stringify({first:j.p2.frame,gate:j.p2.kenshinCatchGate,media}));
}
