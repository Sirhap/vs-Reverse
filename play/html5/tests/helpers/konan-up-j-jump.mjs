import assert from "node:assert/strict";
export async function verifyKonanUpJJump({p,cdp,wait,read}){
 const J="Numpad1",K="Numpad2",W="ArrowUp",U="Numpad4";
 const point=async key=>{const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(b?.width);return {x:b.x+b.width/2,y:b.y+b.height/2};};
 const touch=async keys=>{const pts=await Promise.all(keys.map(async(key,i)=>({id:i+9,...await point(key)})));await cdp.send("Input.dispatchTouchEvent",{type:keys.length?"touchStart":"touchEnd",touchPoints:pts});};
 const walk=async(key,dist)=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===(key==="ArrowRight"?1:-1),"real walking direction",4);await wait(w=>dist(w.f.p2.x-w.f.p1.x),"real distance",4);await p.keyboard.up(key);await wait(w=>w.f.p2.pose==="idle","walk release");};
 const rowsSince=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),idle=()=>wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"both idle/HP recovery");
 const upper=async(touchInput=false)=>{if(touchInput)await touch([W,J]);else{await p.keyboard.down(W);await p.keyboard.down(J);}await wait(w=>[329,330].includes(w.f.p2.frame),"actual upper J",4);if(touchInput)await touch([]);else{await p.keyboard.up(J);await p.keyboard.up(W);}};
 const floorAndOrder=async()=>{
  for(const seat of ["p1","p2"]){const f=(await read()).f;if(f[seat].y<570){const dir=seat==="p1"?(f[seat].x<500?"KeyD":"KeyA"):(f[seat].x<500?"ArrowRight":"ArrowLeft");await p.keyboard.down(dir);await wait(w=>w.f[seat].y===570,"real walk off rooftop",4);await p.keyboard.up(dir);await idle();}}
  const f=(await read()).f;if(f.p2.x<f.p1.x){await p.keyboard.down("ArrowRight");await p.keyboard.down(K);await wait(w=>w.f.p2.x>w.f.p1.x+70,"real K crossing",4);await p.keyboard.up(K);await p.keyboard.up("ArrowRight");await idle();}
 };
 await p.evaluate(async()=>{
  const {loadOriginalStockGroundJumpFx}=await import("./core/original-stock-ground-jump-fx.mjs"),pack=await loadOriginalStockGroundJumpFx({air:true});
  if(!pack)throw Error("missing original ground jump/landing media");
  const sounds=[7,17].map(n=>[n,pack.audio[n].sampleRate,pack.audio[n].getChannelData(0).slice()]);
  const draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
  window.konanJumpMedia={actor:0,upper:0,jump:0,land:0,sounds:[]};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(this.canvas.id==="duel"){if(image.width===512&&image.height===638)konanJumpMedia.actor++;
    if(image.width===512&&image.height===1150)konanJumpMedia.upper++;
    if(image.width===342&&image.height===22)konanJumpMedia.jump++;
    if(image.width===333&&image.height===17)konanJumpMedia.land++;}
   return draw.call(this,image,...args);
  };
  AudioBufferSourceNode.prototype.start=function(...args){const b=this.buffer;if(b&&!this.loop&&this.context.state==="running")for(const [n,hz,pcm] of sounds)if(b.sampleRate===hz&&b.length===pcm.length&&b.numberOfChannels===1&&b.getChannelData(0).every((x,i)=>x===pcm[i]))konanJumpMedia.sounds.push(n);return start.apply(this,args);};
  pack.dispose();
 });
 const snap=()=>p.evaluate(()=>({...konanJumpMedia,sounds:konanJumpMedia.sounds.length}));
 const media=async m=>p.evaluate(m=>{const {sounds,...r}=konanJumpMedia;return {...Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v-m[k]])),sounds:sounds.slice(m.sounds)};},m);
 const jump=async(route,old,m,from)=>{
  const t=(await read()).f.tick;
  if(route==="touch")await touch([K]);else await p.keyboard.down(K);
  await wait(w=>w.f.p2.frame===53&&w.f.p2.pose==="jump","original F355/363 K must reach F53",4);
  if(route==="touch")await touch([]);else await p.keyboard.up(K);
  await wait(w=>w.f.p2.frame===58&&w.f.p2.vecY===-16,"source F58 launch",4);
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y<=570,"source F78 return",4);
  const rows=await rowsSince(t),all=await rowsSince(old.tick),events=rows.filter(r=>r.narutoJump?.event).map(r=>[r.narutoJump.event,r.p2.frame,r.narutoJump.jumpTimes]),frames=[...new Set(rows.map(r=>r.p2.frame))],draw=await media(m);
  const initial=rows.find(r=>r.p2.frame===53),launch=rows.find(r=>r.narutoJump?.event==="launch"),land=rows.find(r=>r.narutoJump?.event==="land");
  console.log(JSON.stringify({route,from,frames,events,draw,initial:[initial?.p2.x,initial?.p2.y,initial?.p2.facing,initial?.p2.actionState],minY:Math.min(...rows.map(r=>r.p2.y)),hits:all.flatMap(r=>r.contacts),end:[rows.at(-1).p2.x,rows.at(-1).p2.y,rows.at(-1).p2.qi,rows.at(-1).p2.energy]}));
  assert.deepEqual(events,[["admit",53,2],["launch",58,1],["land",73,2],["idle",1,2]]);
  assert([53,58,63,73,74,75,76,77,1].every(f=>frames.includes(f)));assert.equal(initial.p2.actionState,14);assert(launch.narutoJump.fx.some(x=>x.key==="launch")&&land.narutoJump.fx.some(x=>x.key==="land"));
  assert.equal(launch.p2.vecY,-16);assert.equal(initial.p2.energy,old.p2.energy);assert.equal(rows.at(-1).p2.energy,old.p2.energy);assert.equal(rows.at(-1).p2.qi,300);
  assert(draw.actor>20&&draw.jump>0&&draw.land>0);assert.deepEqual(draw.sounds,[7,17]);
  if(route==="near"){assert(draw.upper>20&&all.some(r=>r.contacts.some(h=>h.id==="kj2"&&h.hpBefore-h.hpAfter===20)));}else if(route==="touch"){assert(draw.upper>20&&!all.some(r=>r.contacts.length));}
 };
 // True near source damage with keyboard F355, then reverse/far trusted touch F363.
 let old=(await read()).f,m=await snap();await upper();await wait(w=>w.f.p2.frame===355&&w.f.worldRan,"original F355",4);await jump("near",old,m,355);await idle();await floorAndOrder();
 await walk("ArrowRight",g=>g>200);
 old=(await read()).f;m=await snap();await upper(true);await wait(w=>w.f.p2.frame===363,"original F363",4);await jump("touch",old,m,363);await idle();await floorAndOrder();
 // Source U grant beats K at the same actual sampled wall.
 old=(await read()).f;await upper();await wait(w=>w.f.p2.frame===355,"original U and K window",4);await p.keyboard.down(K);await p.keyboard.down(U);
 await wait(w=>[390,391].includes(w.f.p2.frame),"U before K",4);await p.keyboard.up(U);await p.keyboard.up(K);await idle();
 const priority=await rowsSince(old.tick);assert(priority.some(r=>r.p2.k&&r.p2.u&&[390,391].includes(r.p2.frame)));assert(!priority.some(r=>r.p2.frame===53));console.log(JSON.stringify({priority:priority.filter(r=>r.p2.k&&r.p2.u).map(r=>r.p2.frame),noJump:true}));
 // Capture real sampled early & late K (not just simulated milliseconds).
 for(const frame of [353,364]){
  await upper();await wait(w=>w.f.p2.frame===frame,"real outside grant F"+frame,4);const t=(await read()).f.tick;
  await p.keyboard.down(K);await wait(w=>w.f.p2.k&&w.f.p2.frame===frame,"real sampled outside F"+frame,4);await p.keyboard.up(K);await idle();
  const rows=await rowsSince(t-1);console.log(JSON.stringify({boundary:frame,held:rows.filter(r=>r.p2.k).map(r=>r.p2.frame),jump:rows.some(r=>r.p2.frame===53)}));assert(rows.some(r=>r.p2.k&&r.p2.frame===frame)&&!rows.some(r=>r.p2.frame===53));
 }
 // Ordinary K must share the same source jump/land art and audio; old J1 follows.
 old=(await read()).f;m=await snap();await jump("ordinary",old,m,null);await idle();await floorAndOrder();
 if((await read()).f.p2.x-(await read()).f.p1.x>32)await walk("ArrowLeft",g=>g<32);
 else {await p.keyboard.down("ArrowLeft");await p.clock.runFor(35);await p.keyboard.up("ArrowLeft");await idle();}
 const before=(await read()).f.tick;await p.keyboard.down(J);await wait(w=>[161,162].includes(w.f.p2.frame),"old J1 start",4);await p.keyboard.up(J);await wait(w=>w.hitRows.some(r=>r.tick>before&&r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1")),"ordinary J1 contacts");await idle();
}
