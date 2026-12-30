import assert from "node:assert/strict";
export async function practiceNeutralU({p,rows,wait,read,mirror,near}){
 const t=(await read()).f.tick,media0=await p.evaluate(()=>({...toushirouObserved,formats:toushirouObserved.formats.length,sounds:null}));
 const frame=f=>wait(w=>w.f.p2.frame===f,"neutral U native frame "+f,4);
 if(!near){
  // Original J1 early neutral U does not cancel; F156 grants 招1.
  await p.keyboard.down("Numpad1");await wait(w=>[148,149].includes(w.f.p2.frame),"real J1 entry",4);await p.keyboard.up("Numpad1");
  await frame(154);await p.keyboard.down("Numpad4");await frame(155);await p.keyboard.up("Numpad4");
  await frame(156);
 }
 assert(await p.locator('#local-duel-controls [data-key="Numpad4"]').isVisible());
 if(mirror){
  const q=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox(),cdp=await p.context().newCDPSession(p);assert(q?.width);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:8,x:q.x+q.width/2,y:q.y+q.height/2}]});
  await wait(w=>[315,316].includes(w.f.p2.frame),"neutral physical touch",4);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 }
 else{await p.keyboard.down("Numpad4");await wait(w=>[315,316].includes(w.f.p2.frame),"neutral input",4);await p.keyboard.up("Numpad4");}
 await frame(319);await frame(326);await frame(337);await frame(339);
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,"neutral complete");
 const h=await rows(t),hits=h.flatMap(z=>z.contacts).filter(q=>q.attacker==="p2"&&q.kind==="hit");
 const media=await p.evaluate(m=>({actor:toushirouObserved.neutralU-m.neutralU,shadow:toushirouObserved.shadowU-m.shadowU,magic:toushirouObserved.lightMagic-m.lightMagic,sounds:toushirouObserved.formats.slice(m.formats)}),media0);
 const effects=[...new Set(h.flatMap(z=>z.toushirouHeavy.effects.map(e=>e.source)))],flashes=[...new Set(h.flatMap(z=>z.toushirouHeavy.flashes.map(f=>f.color)))];
 const qi=h.filter(z=>z.worldRan&&z.p2.qiDelta).map(z=>[z.p2.frame,z.p2.qiDelta]);
 const u=h.filter(z=>z.p2.toushirouU);
 console.log(JSON.stringify({near,mirror,hits:hits.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpBefore,q.hpAfter,q.hurtVelocity]),effects,flashes,media,qi,
  captures:h.at(-1).toushirouHeavy.shadowCaptures,
  flags:u.filter(z=>[319,326,337,339].includes(z.p2.frame)&&z.worldRan).map(z=>[z.p2.frame,z.p2.x,z.p2.toushirouU]),
  victim:[...new Set(h.map(z=>z.p1.frame))]}));
 assert(media.actor>30&&media.shadow>0&&flashes.includes(11593976));assert(h.every(z=>z.p2.qi===300&&z.p2.energy===100));
 for(const len of [13894,11507])assert.equal(media.sounds.filter(x=>x.join()===[len,11025,1].join()).length,1);
 assert.deepEqual(qi,[[316,5]]);
 assert(u.some(z=>z.p2.frame===319&&z.p2.toushirouU.raw===16*z.p2.facing&&z.p2.toushirouU.cross&&z.p2.toushirouU.steel&&z.p2.toushirouU.shadow));
 assert(u.some(z=>z.p2.frame===326&&!z.p2.toushirouU.cross&&z.p2.toushirouU.damping===.8));
 assert(u.some(z=>z.p2.frame===337&&!z.p2.toushirouU.shadow&&z.p2.toushirouU.steel));
 assert(u.some(z=>z.p2.frame===339&&!z.p2.toushirouU.steel));
 if(!near){
  assert(!hits.length&&!effects.length&&media.magic===0&&h.at(-1).p1.hp===1000);
  const i=h.findIndex(z=>[315,316].includes(z.p2.frame));assert(i>0&&h[i-1].p2.frame===156);
 }else{
  assert.deepEqual(hits.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter]),[
   ["zh1",321,4,975],["zh1",325,4,950],["zh1",329,4,925],["zh1",333,4,900],["zh12",337,4,875]]);
  assert(hits.every(q=>q.hpBefore-q.hpAfter===25&&q.hitRect.width>0&&q.hitRect.height>0&&q.hurtVelocity.x===(mirror?5:-5)&&q.hurtVelocity.y===0));
  assert(effects.includes(690)&&effects.includes(543)&&effects.includes(261)&&media.magic>0);
  assert.equal(media.sounds.filter(q=>q[0]===16128).length,5);
  for(const len of [11635,26262,15296])assert.equal(media.sounds.filter(q=>q[0]===len).length,1);
  assert(h.some(q=>q.p1.frame===790)&&h.some(q=>q.p1.frame===814)); // final source hurtType1, not guessed ground recoil
 }
}

export async function practiceNeutralUSteel({p,rows,wait,read}){
 const stand=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze;
 let r=(await read()).f;const inward=r.p2.x>r.p1.x?"ArrowLeft":"ArrowRight",away=inward==="ArrowLeft"?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>=65,"steel separation",4);await p.keyboard.up(away);await wait(stand,"ready");
 await p.keyboard.down(inward);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=52,"steel facing",4);await p.keyboard.up(inward);r=(await wait(stand,"ready steel")).f;
 console.log(JSON.stringify({steelApproach:[r.p1.x,r.p2.x,r.p2.facing]}));
 const t=r.tick,media0=await p.evaluate(()=>({...toushirouObserved,formats:toushirouObserved.formats.length,sounds:null}));
 await p.keyboard.down("Numpad4");await wait(w=>[315,316].includes(w.f.p2.frame),"steel source U",4);await p.keyboard.up("Numpad4");
 await wait(w=>w.f.p2.frame===317,"time actual P1 J against original steel",4);
 await p.keyboard.down("j");await wait(w=>w.f.p1.active==="attack"||w.f.p1.active==="hurt","physical first-J",4);await p.keyboard.up("j");
 await wait(stand,"both recover after steel");
 const h=await rows(t),hits=h.flatMap(q=>q.contacts),media=await p.evaluate(m=>({actor:toushirouObserved.neutralU-m.neutralU,shadow:toushirouObserved.shadowU-m.shadowU,magic:toushirouObserved.lightMagic-m.lightMagic,sounds:toushirouObserved.formats.slice(m.formats)}),media0);
 const steel=hits.filter(q=>q.attacker==="p1"&&q.target==="p2");
 console.log(JSON.stringify({steel,media,phase:h.filter(q=>q.p2.toushirouU&&[319,320,321,322,323,326,339].includes(q.p2.frame)&&q.worldRan).map(q=>[q.p2.frame,q.p1.frame,q.p1.x,q.p2.x,q.p2.energy,q.p2.hp,q.p2.toushirouU])}));
 assert.equal(steel.length,1);assert.equal(steel[0].kind,"steel");assert.equal(steel[0].hpBefore,1000);assert.equal(steel[0].hpAfter,974);
 assert(h.some(q=>q.p2.hp===974&&q.p2.energy===84&&q.p2.toushirouU?.steel));
 assert(h.some(q=>q.p2.frame===339&&q.p2.toushirouU&&!q.p2.toushirouU.steel));
 assert(media.sounds.some(q=>q[0]===30848));assert(!media.sounds.some(q=>q[0]===7423));
}
