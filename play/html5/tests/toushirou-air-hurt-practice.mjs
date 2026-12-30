import assert from "node:assert/strict";
export async function practiceAirHurt({p,rows,read,wait,route}){
 const group=route.slice("motion-hurt-".length),K="Numpad2",L="Numpad3";
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze;
 const at=async(fn,label)=>(await wait(fn,label,4)).f,ready=()=>wait(idle,"both stand");
 if(group==="high"){
  await p.keyboard.down("ArrowRight");await at(w=>w.f.p2.x>880,"P2 room");await p.keyboard.up("ArrowRight");await ready();
  await p.keyboard.down("KeyD");await at(w=>w.f.p1.x>735,"P1 below roof");await p.keyboard.up("KeyD");await ready();
  await p.keyboard.down("KeyK");await at(w=>w.f.p1.y<530,"P1 native jump");await p.keyboard.up("KeyK");await at(w=>idle(w)&&w.f.p1.y<550,"P1 roof stand");
  await p.keyboard.down("KeyA");await at(w=>w.f.p1.x<=733&&w.f.p1.facing===-1,"P1 edge");await p.keyboard.up("KeyA");const w=(await ready()).f;assert(w.p1.x>712.5&&w.p1.y<550);
  await p.keyboard.down("ArrowLeft");await at(w=>w.f.p2.x<690,"P2 outside roof edge");await p.keyboard.up("ArrowLeft");await ready();
 }else if(group==="dash"){
  await p.keyboard.down("ArrowLeft");await at(w=>w.f.p2.x<=605&&w.f.p2.facing===-1,"P2 dash approach");await p.keyboard.up("ArrowLeft");await ready();
 }
 const init=(await ready()).f;const before=await p.evaluate(()=>({hurt:toushirouObserved.hurtActor,slash:toushirouObserved.slash,s:toushirouObserved.formats.length}));
 await p.keyboard.down(K);await at(w=>w.f.p2.frame===58&&w.f.p2.toushirouJump?.jumpTimes===1,"native first K");await p.keyboard.up(K);
 let r=group==="landing"?await at(w=>w.f.p2.frame===73&&w.f.p2.toushirouJump?.phase==="landing","physical landing"):await at(w=>w.f.p2.toushirouJump?.phase==="descent"&&w.f.p2.y>=(group==="dash"||group==="air-u"?545:group==="high"?440:500)&&w.f.p2.y<570,"native low descent");
 if(group==="dash"){
  await p.keyboard.down(L);await at(w=>w.f.p2.toushirouDash&&[36,37].includes(w.f.p2.frame),"native air L");await p.keyboard.up(L);r=await at(w=>w.f.p2.frame===43&&w.f.p2.toushirouDash?.phase==="motion","pre-brake");
 }else if(group==="air-u"){
  await p.keyboard.down("Numpad4");r=await at(w=>[103,104].includes(w.f.p2.frame)&&w.f.p2.toushirouAir,"native air U before fire");await p.keyboard.up("Numpad4");
 }
 const begin=r.tick;console.log(JSON.stringify({group,init:[init.p1.x,init.p1.y,init.p2.x,init.p2.y],beforeAttack:[r.tick,r.p2.x,r.p2.y,r.p2.frame]}));
 await p.keyboard.down("KeyJ");await at(w=>w.f.p1.frame===130&&w.f.p1.active==="attack","P1 original F130");await p.keyboard.up("KeyJ");
 const hurt=await at(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960,"P2 live ordinary hurt");console.log(JSON.stringify({hurt:hurt.p2}));
 let resumed=null,second=null;
 if(group==="high"){
  resumed=await at(w=>w.f.narutoJump?.event==="toushirou-air-hurt-end"&&w.f.p2.y<570&&w.f.p2.toushirouJump?.jumpTimes===1,"high original fall resume");
  assert.equal(resumed.p2.frame,68);assert.equal(resumed.p2.toushirouJump.airHitTimes,1);
  await p.keyboard.down(K);second=await at(w=>w.f.narutoJump?.event==="air-launch"&&w.f.p2.frame===58&&w.f.p2.toushirouJump?.jumpTimes===0,"preserved second jump after hurt");await p.keyboard.up(K);
 }
 await ready();
 // The first idle observation can itself be the source hurtResume callback.
 // Sample the following real animation, not an artificially extended hold.
 if(group!=="landing")await at(w=>idle(w)&&!w.f.p2.toushirouHurtResume&&w.f.p2.toushirouHittable,"next animation releases hurtResume");
 const h=await rows(begin),hits=h.flatMap(q=>q.contacts??[]).filter(q=>q.attacker==="p1"&&q.target==="p2"),media=await p.evaluate(m=>({hurt:toushirouObserved.hurtActor-m.hurt,slash:toushirouObserved.slash-m.slash,sounds:toushirouObserved.formats.slice(m.s)}),before),air=h.filter(q=>q.p2.toushirouHurt);
 console.log(JSON.stringify({group,hits,media,air:air.map(q=>[q.tick,q.p2.frame,q.p2.y,q.p2.vecY,q.p2.toushirouHurt.hitGap,q.p2.toushirouHurt.canBeHit]),resumed:resumed?.p2,second:second?.p2,final:h.at(-1).p2}));
 assert.equal(hits.length,1);const hit=hits[0];assert([131,132].includes(hit.sourceFrame)&&hit.hpBefore===1000&&hit.hpAfter===960&&hit.hitType===1&&hit.hitRect.width>0&&hit.hitRect.height>0);assert.equal(hurt.p2.frame,873);assert.equal(hit.hurtVelocity.x,group==="high"?-3:3);
 assert(h.some(q=>q.p2.frame>=873&&q.p2.frame<=880));assert.equal(h.at(-1).p2.y,570);assert.equal(h.at(-1).p2.pose,"idle");assert(media.hurt>0&&media.slash>0&&media.sounds.some(x=>x[0]===8064)&&media.sounds.some(x=>x[0]===7423));
 if(group==="landing"){assert.equal(hit.hurtVelocity.y,0);assert(!air.length);assert(hurt.p2.toushirouJump?.phase==="landing"&&!hurt.p2.toushirouJump.inAir);return;}
 assert.equal(hit.hurtVelocity.y,-3);assert(hurt.p2.toushirouHurt.inAir&&hurt.p2.toushirouHurt.hitGap===4&&!hurt.p2.toushirouHurt.canBeHit);assert(air.some(q=>q.p2.y<hurt.p2.y));assert(air.some(q=>q.p2.toushirouHurt.hitGap===0&&q.p2.toushirouHurt.canBeHit));
 assert.equal(hurt.p2.toushirouHurt.from,group==="dash"?"dash":group==="air-u"?"toushirou-air":"move");assert.equal(hurt.p2.toushirouHurt.jumpTimes,group==="dash"||group==="air-u"?0:1);assert.equal(hurt.p2.toushirouHurt.airHitTimes,group==="air-u"?0:1);
 assert(h.some(q=>q.p2.toushirouHurtResume&&!q.p2.toushirouHittable));assert(h.some(q=>!q.p2.toushirouHurtResume&&q.p2.toushirouHittable&&q.tick>air.at(-1).tick));
 if(group==="high")assert(resumed&&second&&air.at(-1).p2.y<570);
 else assert(air.some(q=>q.p2.y>=570));
 if(group==="dash"){assert([45,46,47].includes(hurt.p2.toushirouDashHurtFrame));assert(h.some(q=>q.tick<hurt.tick&&q.p2.toushirouDash?.phase==="brake"&&q.p2.toushirouHittable));
  const shadow=q=>q.toushirouHeavy?.airDash?.shadow??[],captures=new Set(h.filter(q=>q.tick<=hurt.tick).flatMap(shadow).map(c=>c.id));
  assert(captures.size>0&&h.filter(q=>q.tick>hurt.tick).flatMap(shadow).every(c=>captures.has(c.id)),"original doHurt ends new shadow capture");
 }
 if(group==="air-u")assert(h.every(q=>q.p2.toushirouShots.length===0));
}
