import assert from "node:assert/strict";

// Match the registered independent original Gaara actor/child atlases and
// cue buffer lengths, including actual contact PCM rather than source events.
export function recordRukiaGarraAssist(){
  const proof=window.__rukiaGarra={voice:[],actor:0,child:0,kon:0,konStarts:0},start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...args){
    const b=this.buffer;
    if(b&&!this.loop&&b.numberOfChannels===1){
      const id=({"22050/8992":10,"11025/13248":8,"22050/11520":27,"11025/4130":53,"11025/9216":6})[b.sampleRate+"/"+b.length];
      if(id)proof.voice.push({id,state:this.context.state});
      if(b.sampleRate===22050&&b.length===17952&&this.context.state==="running")proof.konStarts++;
    }
    return Reflect.apply(start,this,args);
  };
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    if(this.canvas.id==="duel"){if(im?.width===62&&im.height===1513)proof.actor++;
      if(im?.width===108&&im.height===802)proof.child++;
      if(im?.width===187&&im.height===1989)proof.kon++;}
    return Reflect.apply(draw,this,[im,...args]);
  };
}
export async function verifyRukiaGarraAssist({p,c,until,directShikai,touchCombat}){
  const priorCues=await p.evaluate(()=>window.__rukiaGarra.voice.length);
  const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
  const rows=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const wait=(fn,label,options)=>until(w=>w.g?.r&&fn(w.g.r,w.g),label,options).then(w=>w.g.r);
  const ev=(r,type)=>r.garra?.events?.find(e=>e.type===type);
  async function activate(){
    if(!touchCombat){await p.keyboard.down("Numpad6");return ()=>p.keyboard.up("Numpad6");}
    const box=await p.locator('#local-duel-controls [data-key="Numpad6"]').boundingBox();assert(box,"genuine visible P2 assist control");
    const cdp=await c.newCDPSession(p);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:61,x:box.x+box.width/2,y:box.y+box.height/2}]});
    return ()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  }
  await wait(r=>r.p1.frame===1&&r.p2.frame===1,"actual two standing players");
  await p.clock.runFor(80);
  const release=await activate();await p.clock.runFor(80);await release();
  const summoned=(await rows()).find(r=>ev(r,"garra-summon"));
  assert(summoned,"Standing actual P2 Numpad6 must summon the signed Gaara");
  assert.equal(ev(summoned,"garra-summon").owner,"p2");assert(summoned.p2.fzqi<1);assert.equal(summoned.p1.fzqi,100);
  assert.equal(summoned.p1.actorSymbol,directShikai?952:499);
  const cut=await wait(r=>r.garra?.frame===16,"original Gaara F16 cut",{step:8});
  await p.keyboard.down("KeyO");await p.keyboard.down("KeyJ");await p.keyboard.down("Numpad1");
  await p.clock.runFor(100);await p.keyboard.up("KeyO");await p.keyboard.up("KeyJ");await p.keyboard.up("Numpad1");
  const still=await read();assert.equal(still.p1.frame,cut.p1.frame);assert.equal(still.p2.frame,cut.p2.frame);
  assert.equal(still.p2.fzqi,cut.p2.fzqi);assert.equal(still.p1.fzqi,100);assert(!still.kon?.visible);
  await wait(r=>r.garra?.frame>=38&&!r.garra.cinematic,"original F38 restore");
  const denied=await activate();await p.clock.runFor(65);await denied();
  assert.equal((await rows()).filter(r=>ev(r,"garra-summon")).length,1,"active Garra/cooldown cannot spawn another");
  await wait(r=>r.garra?.frame>=49,"detached Gaara true contact window");
  const trace=await rows(),detach=trace.find(r=>ev(r,"garra-detach")),hit=trace.find(r=>r.garra?.hit?.sourceFrame===7);
  assert(detach&&hit,"actual source F44 detach and F7 hit");
  assert.equal(ev(detach,"garra-detach").symbolId,50);assert.equal(ev(detach,"garra-detach").x,detach.p1.x);
  assert.equal(detach.garra.child.frame,2);assert.equal(hit.garra.hit.hitType,5);assert.equal(hit.garra.hit.hpAfter,950);
  assert.equal(hit.p1.hp,950);assert.equal(hit.p1.frame,directShikai?950:854);assert.equal(hit.p2.hp,1000);assert.equal(hit.freeze,24);
  assert.equal(hit.garra.hit.targetActor,directShikai?952:499);
  // Real source ordinary hurtType0 and hurtTime2000: _hurtHoldFrame=63;
  // renderHurtAnimate post-decrement resumes after callback64.
  await wait(r=>r.p1.frame===1&&r.garra?.frame===84,"full authored Type5 hurt and Gaara removal");
  const ran=(await rows()).filter(r=>r.world>=hit.world),hurt=ran.filter(r=>r.p1.phase==="hurt"||r.p1.pose==="hurt"),ages=new Set(hurt.map(r=>r.p1.hurtAge));
  assert(ages.has(0)&&ages.has(63));assert.equal(ages.size,64);
  assert(hurt.some(r=>r.p1.frame===(directShikai?957:861)));assert(hurt.every(r=>r.p1.hp===950));
  assert(ran.some(r=>r.garra?.child?.frame===30&&!r.garra.child.visible));
  const media=await p.evaluate(n=>({...window.__rukiaGarra,voice:window.__rukiaGarra.voice.slice(n)}),priorCues);assert(media.actor>20&&media.child>10);
  assert.deepEqual(media.voice.map(x=>x.id),[10,8,27,53,6,10]);assert(media.voice.every(x=>x.state==="running"));
  await wait(r=>r.p2.fzqi===100&&r.p1.hp===1000,"Mode40 original independent gauge and HP refill");
  const hud=await p.evaluate(()=>bvnStockTrainingFightEvidence.hud.assists);assert.deepEqual(hud.map(x=>[x.id,x.fzqi]),[["kon",100],["garra",100]]);
  const recovery=(await rows()).filter(r=>r.world>=summoned.world);
  const refill=recovery.findIndex(r=>r.restore?.patches?.some(e=>e.seat==="p2"&&e.key==="fzqi"&&e.after===100));
  assert(refill>0);assert.equal(recovery.slice(1,refill+1).filter(r=>r.restore.worldRan).length,120);
  assert(recovery.slice(0,refill+1).every(r=>r.p1.fzqi===100));
  let dual=null;
  if(directShikai){
    // Both owners first spend their own real gauges; each ordinary actor
    // freezes on the other assister's exclusive source animation.
    const start=await read();
    await p.keyboard.down("KeyO");const stopBoth=await activate();await p.clock.runFor(80);
    await p.keyboard.up("KeyO");await stopBoth();
    const combined=await wait(r=>r.kon?.visible&&r.garra?.visible,"both actual original assists present",{step:5});
    assert(combined.p1.fzqi<10&&combined.p2.fzqi<10);
    await wait(r=>r.kon?.frame>=30&&!r.kon.cinematic&&r.garra?.frame>=38&&!r.garra.cinematic,"both original independent cut-ins finish");
    const dualTrace=(await rows()).filter(r=>r.world>=start.world);
    const kon=dualTrace.find(r=>r.kon?.events?.some(e=>e.type==="kon-summon")),garra=dualTrace.find(r=>ev(r,"garra-summon"));
    assert(kon&&garra);
    assert.equal(kon.kon.events.find(e=>e.type==="kon-summon").owner,"p1");assert.equal(ev(garra,"garra-summon").owner,"p2");
    const konExclusive=dualTrace.filter(r=>r.kon.cinematic&&!r.garra.cinematic),garraExclusive=dualTrace.filter(r=>r.garra.cinematic&&!r.kon.cinematic);
    assert(konExclusive.length>=10&&garraExclusive.length>=10);
    assert(konExclusive.every(r=>r.garra.frame===konExclusive[0].garra.frame));
    assert(garraExclusive.every(r=>r.kon.frame===garraExclusive[0].kon.frame));
    assert(konExclusive.every(r=>r.p1.fzqi===konExclusive[0].p1.fzqi&&r.p2.fzqi===konExclusive[0].p2.fzqi));
    assert(garraExclusive.every(r=>r.p1.fzqi===garraExclusive[0].p1.fzqi&&r.p2.fzqi===garraExclusive[0].p2.fzqi));
    const proof=await p.evaluate(()=>window.__rukiaGarra);assert(proof.kon>10&&proof.konStarts>=1);
    dual={owners:["p1","p2"],konCut:konExclusive.length,garraCut:garraExclusive.length,konDraws:proof.kon,konPortalPcm:proof.konStarts};
  }
  console.log(JSON.stringify({role:directShikai?952:499,touch:touchCombat,contact:hit.garra.hit.sourceFrame,body:hit.garra.hit.bodyRect,damage:50,hurtAges:ages.size,pcm:media.voice,draws:[media.actor,media.child],seats:hud.map(x=>[x.id,x.fzqi]),refillCallbacks:120,dual}));
}
