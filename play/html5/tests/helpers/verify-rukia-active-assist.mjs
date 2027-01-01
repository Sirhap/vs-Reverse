import assert from "node:assert/strict";
export function recordRukiaActiveAssist(){
  const proof=window.__rukiaKon={voice:[],draws:0,impact:0},start=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...args){
    const b=this.buffer;
    if(b&&!this.loop&&b.numberOfChannels===1){
      const id=({"11025/4130":19,"22050/35210":44,"22050/17952":20,"11025/13248":8})[b.sampleRate+"/"+b.length];
      if(id)proof.voice.push({id,state:this.context.state});
      if(b.sampleRate===22050&&b.length===16128&&this.context.state==="running")proof.impact++;
    }
    return Reflect.apply(start,this,args);
  };
  CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
    if(im?.width===187&&im.height===1989&&this.canvas.id==="duel")proof.draws++;
    return Reflect.apply(draw,this,[im,...args]);
  };
}
export async function verifyRukiaActiveAssist({p,c,until,directShikai,touchCombat}){
  const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
  const ev=(r,type)=>r.kon?.events?.find(e=>e.type===type);
  const wait=(fn,label,options)=>until(w=>w.g?.r&&fn(w.g.r,w.g),label,options).then(w=>w.g.r);
  const activate=async()=>{
    if(!touchCombat){await p.keyboard.down("KeyO");return ()=>p.keyboard.up("KeyO");}
    const r=await p.locator('#local-duel-controls [data-key="KeyO"]').boundingBox();assert(r);
    const cdp=await c.newCDPSession(p);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:41,x:r.x+r.width/2,y:r.y+r.height/2}]});
    return ()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  };
  // Air O cannot summon the floor-mode assister or spend its full FZ.
  await p.keyboard.down("KeyK");await wait(r=>r.p1.y<540,"actual Rukia jump");
  await p.keyboard.up("KeyK");let releaseAir=await activate();await p.clock.runFor(80);await releaseAir();
  const inAir=await read();assert.equal(inAir.p1.fzqi,100);assert(!inAir.kon?.visible);
  await wait(r=>r.p1.frame===1&&r.p1.y===570,"real Rukia lands");
  await p.keyboard.down("KeyD");
  await wait(r=>r.p2.x-r.p1.x<=103,"Rukia moves to signed Kon range",{step:5});
  await p.keyboard.up("KeyD");
  const standing=await wait(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.y===570,"Rukia at rest");
  const release=await activate();
  await p.clock.runFor(150);
  await release();
  const trace=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const summoned=trace.find(r=>ev(r,"kon-summon"));
  assert(summoned,"Standing O must actually summon the signed, already loaded Kon");
  assert.equal(summoned.p1.actorSymbol,directShikai?952:499);
  assert.equal(ev(summoned,"kon-summon").owner,"p1");
  assert.equal(ev(summoned,"kon-summon").fzqiBefore,100);assert(summoned.p1.fzqi<1);
  assert.equal(summoned.p1.energy,standing.p1.energy);
  const gauges=await p.evaluate(()=>bvnStockTrainingFightEvidence.hud.assists);assert.equal(gauges.length,2);assert.equal(gauges[0].id,"kon");assert(gauges[0].fzqi<10);assert.deepEqual([gauges[1].id,gauges[1].fzqi],["garra",100]);
  const cut=await wait(r=>r.kon?.frame===15,"actual Kon exclusive source cut");
  await p.keyboard.down("KeyJ");await p.keyboard.down("Numpad1");await p.clock.runFor(100);
  await p.keyboard.up("KeyJ");await p.keyboard.up("Numpad1");
  const still=await read();assert.equal(still.p1.frame,cut.p1.frame);assert.equal(still.p2.frame,cut.p2.frame);
  assert.equal(still.p1.fzqi,cut.p1.fzqi);assert(still.kon.frame>15);
  await wait(r=>r.kon?.frame>=65,"complete original attack window");
  const hit=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows.find(r=>r.kon?.hit?.sourceFrame>=37));
  assert(hit,"expected actual original source contact");
  assert.equal(hit.p2.hp,990);assert.equal(hit.kon.hit.ownerQiDelta,1.5);
  const contactImpact=await p.evaluate(()=>window.__rukiaKon.impact);assert.equal(contactImpact,1);
  const buff=await wait(r=>r.kon?.buff?.remaining>0,"authored F69 owner buff");
  assert.equal(buff.kon.buff.ownerId,"p1");assert.equal(buff.kon.buff.attackRate,1.3);
  let transformed=false,transformProof=null;
  if(process.env.BVN_RUKIA_ACTIVE_ASSIST==="transform"){
    assert(!directShikai);
    // Transform while the actual first Kon is still alive and its real owner
    // power effect is active. The source only animates the caster, NOT its
    // FighterMain.render -> buff clock; ordinary Kon and P2 are stopped.
    assert(buff.kon.frame>=69&&buff.kon.frame<101);
    const start=await read();assert.equal(start.p1.actorSymbol,499);
    await p.keyboard.down("KeyJ");await p.keyboard.down("KeyK");
    const entered=await wait(r=>r.p1Mode==="wankai"&&r.held.j&&r.held.k,"real chord while owner buff active",{step:5});
    await p.keyboard.up("KeyJ");await p.keyboard.up("KeyK");
    assert.equal(entered.restore.seats.p1.qi,0);
    const changed=await wait(r=>r.p1.actorSymbol===952&&r.p1Mode==="shikai"&&r.p1.phase==="idle","real source handoff settled",{step:5});
    const timeline=await p.evaluate(w=>bvnStockTrainingFightEvidence.rows.filter(r=>r.world>=w),entered.world);
    const cut=timeline.filter(r=>r.p1.casterOnly&&r.world>entered.world);
    assert(cut.length>=50);assert(cut.some(r=>r.p1.actorSymbol===499)&&cut.some(r=>r.p1.actorSymbol===952));
    assert(cut.every(r=>r.kon.buff.ownerId==="p1"&&r.kon.buff.attackRate===1.3));
    assert(cut.every(r=>r.kon.frame===cut[0].kon.frame&&r.kon.x===cut[0].kon.x&&r.kon.y===cut[0].kon.y));
    assert(cut.every(r=>r.p2.frame===cut[0].p2.frame&&r.p2.x===cut[0].p2.x&&r.p2.hp===cut[0].p2.hp));
    assert(cut.every(r=>r.kon.buff.remaining===cut[0].kon.buff.remaining),"source justRenderAnimate must not spend owner's render-only power buff");
    assert(cut.at(-1).p1.fzqi>=cut[0].p1.fzqi);
    const ages=cut.flatMap(r=>r.kon.powerEffects.filter(e=>e.kind==="sustain").map(e=>e.age));assert(ages.length>10&&ages.at(-1)>ages[0],"independent source effect still animates");
    assert.equal(changed.kon.buff.ownerId,"p1");assert(changed.kon.buff.remaining>0);assert.equal(changed.p1.hitPowerRate,1);
    const art=await p.evaluate(()=>window.__wanKaiNative);assert(art.draws.includes("cut-in"));
    assert.deepEqual(art.voices.slice(-3).map(v=>v[0]),[4,330,651]);
    transformed=true;transformProof={old:499,new:952,cut:cut.length,kon:cut[0].kon.frame,buff:[cut[0].kon.buff.remaining,cut.at(-1).kon.buff.remaining],fx:[ages[0],ages.at(-1)],fz:[cut[0].p1.fzqi,cut.at(-1).p1.fzqi],voice:art.voices.slice(-3).map(v=>v[0])};
  }
  await wait(r=>r.kon?.frame===101,"authored F101 removal");
  const restored=await wait(r=>r.p1.fzqi===100,"authentic Mode40 FZ refill");
  assert(restored.kon.buff.remaining>0);
  // Actual source combo: warmed ordinary J, either original form. After
  // transforming, all new defineAction registrations have rate 1 until
  // the next owner.attackRate setter; directly selected forms retain 1.3.
  async function closeJ(expected){
    await p.keyboard.down("KeyD");await wait(r=>r.p2.x-r.p1.x<=40,"walk into original J range",{step:5});
    await p.keyboard.up("KeyD");
    const at=await wait(r=>r.p1.frame===1&&r.p2.frame===1,"neutral after approach");
    const shikai=directShikai||transformed;
    await p.keyboard.down("KeyJ");await wait(r=>r.p1.frame===(shikai?151:149)||r.p1.frame===(shikai?152:150),"original J begins",{step:5});await p.keyboard.up("KeyJ");
    await wait(r=>r.p1.frame>=(shikai?164:162),"complete original J hit window",{step:5});
    const hit=await p.evaluate(w=>bvnStockTrainingFightEvidence.rows.find(r=>r.world>w&&r.contact?.attackerSeat===1&&r.contact?.targetSeat===2),at.world);
    assert(hit,"actual source owner J damage");
    assert.deepEqual([hit.contact.hitVO.power,hit.contact.hpBefore-hit.contact.hpAfter,hit.p2.hp],[30,expected,hit.contact.hpAfter]);
    return hit;
  }
  const firstJ=await closeJ(transformed?30:39);
  const media=await p.evaluate(()=>window.__rukiaKon);assert(media.draws>=10);
  assert.deepEqual(media.voice.map(x=>x.id),[20,8,19,44,20]);
  assert(media.voice.every(x=>x.state==="running"));
  let renewed=null;
  if(transformed){
    assert.equal(firstJ.p1.hitPowerRate,1);
    assert.equal(firstJ.kon.buff.attackRate,1.3);assert(firstJ.kon.buff.remaining>0);
    await wait(r=>r.p1.frame===1&&r.p2.frame===1&&!r.freeze,"both actors recover while source owner buff exists");
    const opponentBefore=await read();assert(opponentBefore.kon.buff.remaining>0);
    await p.keyboard.down("Numpad1");await wait(r=>r.p2.frame>=128&&r.p2.frame<132,"real P2 Naruto J");await p.keyboard.up("Numpad1");
    await wait(r=>r.p1.hp===980&&r.p1.phase==="hurt","new form receives original cross-seat hit",{step:5});
    const incoming=await p.evaluate(w=>bvnStockTrainingFightEvidence.rows.find(r=>r.world>w&&r.contact?.targetActor===952),opponentBefore.world);
    assert(incoming&&incoming.contact.hpBefore-incoming.contact.hpAfter===20,"P2 never inherits P1 power buff");
    await wait(r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.fzqi===100,"new form recovers its original owner gauge");
    await p.keyboard.down("KeyA");await wait(r=>r.p2.x-r.p1.x>=95,"walk out to real source Kon range",{step:5});await p.keyboard.up("KeyA");
    await wait(r=>r.p1.frame===1&&r.p1.facing===1&&r.p1.y===570&&r.p2.frame===1,"new form settles facing real target");
    const secondAt=await read(),stop=await activate();await p.clock.runFor(90);await stop();
    const summonedAgain=await p.evaluate(w=>bvnStockTrainingFightEvidence.rows.find(r=>r.world>w&&r.kon?.events?.some(e=>e.type==="kon-summon")),secondAt.world);
    assert(summonedAgain&&summonedAgain.p1.actorSymbol===952&&summonedAgain.p1.fzqi<1);
    const secondGrant=await wait(r=>r.kon?.frame>=69&&r.p1.hitPowerRate===1.3&&r.kon.buff?.remaining>0,"second original F69 rewrites new form hit table");
    assert.equal(secondGrant.kon.buff.resumeValue,1);assert.equal(secondGrant.kon.buff.attackRate,1.3);
    await wait(r=>r.kon?.frame===101&&r.p1.fzqi===100,"second source Kon completes and the gauge refills");
    const secondJ=await closeJ(39);assert.equal(secondJ.p1.hitPowerRate,1.3);
    const secondMedia=await p.evaluate(()=>window.__rukiaKon);
    assert.deepEqual(secondMedia.voice.map(v=>v.id),[20,8,19,44,20,20,8,19,44,20]);
    assert(secondMedia.voice.every(v=>v.state==="running"));
    // Actual render duration expires, including the new hit-model rate.
    await wait(r=>r.kon.buff?.finished&&r.p1.hitPowerRate===1&&r.p1.frame===1&&r.p2.frame===1&&!r.freeze,"actual refreshed owner buff expires");
    const expired=await closeJ(30);assert.equal(expired.kon.buff.attackRate,1);
    await wait(r=>r.p1.frame===1&&r.p2.frame===1&&!r.freeze&&r.p1.fzqi===100,"settled for controlled exit with an actual new assist");
    const thirdAt=await read(),thirdRelease=await activate();
    await wait(r=>r.world>thirdAt.world&&r.kon?.visible&&r.kon.frame<15,"third genuine new-form recall");
    await thirdRelease();
    renewed={oldFormRate:1.3,rebound:1,newJ:30,received:20,newOwner:952,refreshedRate:1.3,refreshedJ:39,expiredJ:30,actualSecondAudio:secondMedia.voice.map(v=>v.id),owner:"p1"};
  }
  console.log(JSON.stringify({selected:directShikai?952:499,touch:touchCombat,sourceContact:hit.kon.hit.sourceFrame,hp:hit.p2.hp,canvas:media.draws,pcm:media.voice,fzqi:summoned.p1.fzqi,ownerBuff:buff.kon.buff.attackRate,boostedJ:transformed?renewed?.refreshedJ:39,airRejected:true,restoredFz:restored.p1.fzqi,contactImpact,transformProof,renewed}));
}
