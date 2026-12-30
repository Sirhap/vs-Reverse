import assert from "node:assert/strict";
export async function practiceAir({p,rows,wait,read,route,near,mirror}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze;
 const airPairJ=route==="air-air-j",airPairU=route==="air-air-u";
 if(route.startsWith("air-projectiles")||airPairU){
  const desired=route==="air-projectiles-mid"?95:route==="air-projectiles-close"?37:187;
  const f=(await read()).f,inward=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight",away=inward==="ArrowRight"?"ArrowLeft":"ArrowRight";
  if(Math.abs(f.p2.x-f.p1.x)<desired+3){
   await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>desired+6,"spread real separation",4);await p.keyboard.up(away);
   await wait(idle,"separated stand");
  }
  await p.keyboard.down(inward);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=desired&&w.f.p2.facing===(inward==="ArrowLeft"?-1:1),"native projectile range",4);await p.keyboard.up(inward);await wait(idle,"spread real stand");
 }
 const t=(await read()).f.tick,baseline=await p.evaluate(()=>({actor:toushirouObserved.airActor,shot:toushirouObserved.airShot,blast:toushirouObserved.airHitShot,slash:toushirouObserved.slash,ice:toushirouObserved.ice,loop:toushirouObserved.loop,tint:toushirouObserved.iceTint,pcm:toushirouObserved.formats.length}));
 const isJ=route==="air-j"||route==="air-cancel"||airPairJ,isU=route!=="air-j"&&!airPairJ,spread=route.startsWith("air-projectiles")||airPairU;
 let initial=(await read()).f;
 if(airPairJ)await p.keyboard.down("KeyK");
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.frame===58,"native K launch",4);await p.keyboard.up("Numpad2");
 if(airPairJ){
  await p.keyboard.up("KeyK");
  await wait(w=>w.f.p1.pose==="jump"&&w.f.p2.pose==="jump"&&w.f.p1.vecY>=0&&w.f.p2.vecY>=0&&w.f.p1.y<520&&w.f.p2.y<520&&Math.abs(w.f.p1.y-w.f.p2.y)<30,"two native K apex actors",4);
 }else if(!airPairU&&((spread&&route!=="air-projectiles-close")||near&&route!=="air-projectiles-close")){
  const minimum=route==="air-j"?540:spread?500:535;
  await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.frame>=63&&w.f.p2.frame<=68&&w.f.p2.vecY>=0&&w.f.p2.y>=minimum&&w.f.p2.y<570,"native descending source",4);
 }else await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.frame>=58&&w.f.p2.frame<68&&w.f.p2.y<480,"native high source",4);
 const entryBefore=(await read()).f;
 if(route==="air-cancel"){
  await p.keyboard.down("Numpad5");await p.clock.runFor(24);await p.keyboard.up("Numpad5");
  assert(!(await read()).f.p2.toushirouAir);
 }
 const key=isJ?"Numpad1":"Numpad4",phase=isJ?"air-j":"air-u";
 if(mirror){
  const button=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox(),cdp=await p.context().newCDPSession(p);assert(button?.width);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:8,x:button.x+button.width/2,y:button.y+button.height/2}]});
  await wait(w=>w.f.p2.toushirouAir?.phase===phase,"native physical air touch",4);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 }else{
  await p.keyboard.down(key);await wait(w=>w.f.p2.toushirouAir?.phase===phase,"native physical air key",4);await p.keyboard.up(key);
 }
 if(airPairU){
  await wait(w=>w.f.p2.frame===114,"armed projectile before actual P1 K",4);await p.keyboard.down("KeyK");
  await wait(w=>w.f.p1.pose==="jump"&&w.f.p1.frame===59,"native target launch",4);await p.keyboard.up("KeyK");
 }
 if(route==="air-cancel"){
  await wait(w=>w.f.p2.frame===92,"native early F92",4);await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.frame===93,"early U stays J",4);await p.keyboard.up("Numpad4");
  await wait(w=>w.f.p2.frame===94&&w.f.p2.toushirouAir?.skillGrant,"native F94 grant",4);await p.keyboard.down("Numpad4");
  await wait(w=>[103,104].includes(w.f.p2.frame)&&w.f.p2.toushirouAir?.phase==="air-u","native direct F94→U",4);await p.keyboard.up("Numpad4");
 }
 await wait(w=>w.f.p2.frame===68&&w.f.p2.active==="move","native air action fall",4);
 if(isJ&&!isU&&!near){
  const before=(await read()).f;
  assert(before.p2.toushirouJump?.airHitTimes===0,"spent original air quota");
  await p.keyboard.down("Numpad1");await p.clock.runFor(23);await p.keyboard.up("Numpad1");
  assert(!(await read()).f.p2.toushirouAir,"no new air strike after spent quota");
 }
 await wait(w=>idle(w)&&!w.f.p2.toushirouShots?.length,"native air recovery and detached retirement");
 const h=await rows(t),air=h.filter(q=>q.p2.toushirouAir),hits=h.flatMap(q=>q.contacts).filter(q=>q.attacker==="p2"&&q.kind==="hit"),
   j=hits.filter(q=>q.id==="tk"),ice=hits.filter(q=>["tz","tz1","tz2"].includes(q.id));
 const media=await p.evaluate(m=>({actor:toushirouObserved.airActor-m.actor,shot:toushirouObserved.airShot-m.shot,blast:toushirouObserved.airHitShot-m.blast,slash:toushirouObserved.slash-m.slash,ice:toushirouObserved.ice-m.ice,loop:toushirouObserved.loop-m.loop,tint:toushirouObserved.iceTint-m.tint,pcm:toushirouObserved.formats.slice(m.pcm)}),baseline);
 const seen=new Map(),births=[],floor=new Map();
 for(const q of h)for(const b of q.p2.toushirouShots??[]){
  if(!seen.has(b.id)){births.push({source:b.sourceFrame,frame:b.frame,ttl:b.ttl,x:b.x,y:b.y,vx:b.vx,vy:b.vy,ownerX:q.p2.x,ownerY:q.p2.y,fire:q.p2.toushirouAir?.fireFrame,hitNow:q.contacts.some(h=>h.kind==="hit"&&h.detachedSymbol===101&&h.sourceFrame===b.sourceFrame),floorEvent:b.floorEvent});seen.set(b.id,b);}
  if(b.floorEvent!=null)floor.set(b.id,[b.sourceFrame,b.frame,b.floorEvent]);
 }
 const cue=spec=>media.pcm.filter(v=>v.join()===spec.join()).length;
 const gain=h.filter(q=>q.worldRan&&q.p2.qiDelta).map(q=>[q.p2.frame,q.p2.qiDelta]);
 console.log(JSON.stringify({route,near,mirror,initial:[initial.p1.x,initial.p2.x,initial.p2.facing],entry:[entryBefore.p2.frame,entryBefore.p2.y,entryBefore.p2.vecY],j,ice,births,floor:[...floor.values()],media,gain,
  attackWindows:air.filter(q=>[91,92,109,110].includes(q.p2.frame)).map(q=>[q.p2.frame,q.p2.x,q.p2.y,q.p2.toushirouBodyFrame,q.p1.x,q.p1.y,q.p1.toushirouBodyFrame,q.p1.toushirouHittable]),frames:[...new Set(h.map(q=>q.p2.frame))],victim:[...new Set(h.map(q=>q.p1.frame))],land:h.filter(q=>q.p2.toushirouJump?.phase==="landing").slice(0,1).map(q=>q.p2)}));
 assert(air.length>10&&media.actor>10&&h.every(q=>q.p2.qi===300&&q.p2.energy===100));
 assert(h.some(q=>q.p2.frame===68&&q.p2.toushirouJump?.jumpTimes===0&&q.p2.toushirouJump.airHitTimes===0));
 assert(h.some(q=>q.p2.toushirouJump?.phase==="landing"&&q.p2.frame>=73&&q.p2.frame<78));
 assert(air.every(q=>q.p2.toushirouAir.symbol===612&&q.p2.toushirouAir.jumpTimes===0&&q.p2.toushirouAir.airHitTimes===0));
 assert.equal(cue([7423,22050,1]),j.length);assert(j.length?media.slash>0:media.slash===0);
 assert.equal(cue([32128,22050,1]),ice.length);assert(ice.length?media.ice>0&&media.loop>0&&media.tint>0:media.ice===0);
 for(const hit of [...j,...ice]){
  const at=h.findIndex(r=>r.contacts.some(q=>q.id===hit.id&&q.sourceFrame===hit.sourceFrame&&q.hpAfter===hit.hpAfter));
  const thaw=h.findIndex((r,i)=>i>at&&r.worldRan);
  assert.equal(thaw-at,hit.hitType===1?3:24);
  assert.equal(hit.hurtVelocity.x,initial.p2.facing*5);
 }
 if(ice.length){assert(ice.every(q=>q.hurtVelocity.y===5));assert(h.some(q=>q.p1.frame===790)&&h.some(q=>q.p1.frame===814));}
 if(isJ){
  assert(air.some(q=>q.p2.frame===89&&q.p2.toushirouAir.rawX===q.p2.facing*12));
  assert.equal(cue([2778,44100,1]),1);assert(j.filter(q=>!isU||q.sourceFrame<100).every(q=>[91,92].includes(q.sourceFrame)&&q.hitType===1&&q.hpBefore-q.hpAfter===40));
 }
 if(isU){
  assert.deepEqual(gain,[[104,5]]);assert.equal(cue([20160,22050,2]),1);assert.equal(cue([16256,11025,1]),1);
  assert.deepEqual(births.map(q=>[q.source,q.fire,q.ttl,Math.abs(q.vx),q.vy]),[[116,116,119,13,7],[118,118,119,10,10],[120,120,119,7,13]]);
  for(const q of births)assert.equal(q.frame,q.hitNow?11:q.floorEvent!=null?12:2,"native same-world render then contact/floor");
  for(const q of births){
   const [tx,ty]={116:[122,238],118:[-325,433],120:[-674,159]}[q.source];
   assert(Math.abs(q.x-q.ownerX-tx/20*Math.sign(q.vx)+.5-q.vx*.5)<1e-8);
   assert(Math.abs(q.y-q.ownerY-ty/20+23.45-q.vy*.5)<1e-8);
  }
  assert([...floor.values()].every(q=>[11,12].includes(q[1])));
  assert(h.some(q=>q.p2.frame===116&&q.toushirouHeavy.flashes.some(f=>f.color===4312815)));
  assert(air.some(q=>q.p2.frame===127&&q.p2.toushirouAir.dampingX===.1&&q.p2.toushirouAir.dampingY===.1));
  assert(media.shot>0&&media.blast>0);
  assert(j.every(q=>[91,92,109,110].includes(q.sourceFrame)&&q.hitVO.power===40&&q.hitType===1));
  assert(ice.every(q=>q.detachedSymbol===101&&q.hitType===8&&q.hpBefore-q.hpAfter===100&&q.sourceQi.gain===10));
  if(route==="air-cancel"){const i=air.findIndex(q=>[103,104].includes(q.p2.frame));assert(i>0&&air[i-1].p2.frame===94&&air[i-1].p2.toushirouAir.skillGrant);}
  if(!near&&!spread)assert(!hits.length&&floor.size===3);
 }else{
  assert(!births.length&&!ice.length&&gain.length===0);
  if(near){assert.equal(j.length,1);assert.equal(j[0].sourceFrame,91);assert.equal(j[0].hpAfter,960);assert.equal(j[0].hurtVelocity.x,mirror?5:-5);}
  else assert(!j.length);
 }
 if(airPairJ||airPairU){
  const contact=airPairJ?j[0]:ice[0];assert(contact,"true air-to-air contact");
  const at=h.findIndex(w=>w.contacts.some(q=>q.id===contact.id&&q.sourceFrame===contact.sourceFrame&&q.hpAfter===contact.hpAfter));
  assert(at>0&&h[at-1].p1.pose==="jump"&&h[at-1].p1.y<570&&h[at].p1.y<570,"original airborne target, not ground stand");
  if(airPairJ){assert.equal(contact.hurtVelocity.y,-3);assert(!h.some(w=>w.p1.frame===790));}
  console.log(JSON.stringify({airPair:true,kind:contact.id,targetBefore:[h[at-1].p1.frame,h[at-1].p1.y],targetAfter:[h[at].p1.frame,h[at].p1.y]}));
 }
 if(spread){const wanted=route==="air-projectiles-mid"?"tz1":route==="air-projectiles-close"?"tz2":"tz";assert(ice.some(h=>h.id===wanted)&&media.ice>0&&media.loop>0&&media.tint>0);assert.equal(cue([32128,22050,1]),ice.length);}
 if(route==="air-u"&&near){assert.deepEqual(j.map(q=>[q.sourceFrame,q.hpAfter]),[[109,960]]);assert.deepEqual(ice.map(q=>[q.id,q.sourceFrame,q.hpAfter]),[["tz1",118,860]]);}
}
