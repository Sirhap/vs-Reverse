import assert from "node:assert/strict";
export async function practiceDownU({p,rows,wait,read,mirror,near}){
 const stand=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze;
 if(!near){
  let a=(await read()).f.p2;
  const away=a.facing===1?"ArrowRight":"ArrowLeft",start=a.x;
  await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-start)>4,"true walk",4);
  // Walking's source setMoveAction never grants 招2. The down+U chord is
  // physically sampled while the actor remains moving, then released.
  await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad4");
  await p.clock.runFor(23);const walked=(await read()).f;assert.notEqual(walked.p2.actionLabel,"招2");assert(![375,376].includes(walked.p2.frame));
  await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");await p.keyboard.up(away);await wait(stand,"late original stand");
 }
 const t=(await read()).f.tick,media0=await p.evaluate(()=>({...toushirouObserved,formats:toushirouObserved.formats.length,sounds:null}));
 await p.keyboard.down("ArrowDown");
 if(mirror){
  const button=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox(),cdp=await p.context().newCDPSession(p);assert(button?.width);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:9,x:button.x+button.width/2,y:button.y+button.height/2}]});
  await wait(w=>[375,376].includes(w.f.p2.frame),"S+U physical touch",4);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 }else{
  await p.keyboard.down("Numpad4");await wait(w=>[375,376].includes(w.f.p2.frame),"S+U grounded physical key",4);await p.keyboard.up("Numpad4");
 }
 await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.p2.frame===395,"original first ice flash",4);
 await wait(w=>w.f.p2.frame===399,"original second ice flash",4);
 await wait(w=>w.f.p2.frame===409,"original endAct",4);
 await wait(stand,"ordinary ice recoil/end");
 const h=await rows(t),hits=h.flatMap(z=>z.contacts).filter(q=>q.attacker==="p2"&&q.kind==="hit");
 const media=await p.evaluate(m=>({actor:toushirouObserved.downU-m.downU,ice:toushirouObserved.ice-m.ice,loop:toushirouObserved.loop-m.loop,tint:toushirouObserved.iceTint-m.iceTint,sounds:toushirouObserved.formats.slice(m.formats)}),media0);
 const fx=[...new Set(h.flatMap(z=>z.toushirouHeavy.effects.map(e=>e.source)))],qi=h.filter(z=>z.worldRan&&z.p2.qiDelta).map(z=>[z.p2.frame,z.p2.qiDelta]);
 const flashes=h.filter(z=>z.p2.frame===395||z.p2.frame===399).map(z=>[z.p2.frame,z.toushirouHeavy.flashes]);
 console.log(JSON.stringify({near,mirror,hits,media,fx,qi,flashes,attached:h.some(z=>z.toushirouHeavy.attached&&!z.toushirouHeavy.attached.finished),victim:[...new Set(h.map(z=>z.p1.frame))]}));
 assert(media.actor>30&&h.every(q=>q.p2.qi===300&&q.p2.energy===100));
 assert.deepEqual(qi,[[376,10]]);
 for(const len of [6765,16231])assert.equal(media.sounds.filter(x=>x.join()===[len,11025,1].join()).length,1);
 assert(flashes.some(([f,a])=>f===395&&a.some(q=>q.color===16777215&&q.alpha>=30)&&a.some(q=>q.color===4312815&&q.alpha>=20)));
 assert(flashes.some(([f,a])=>f===399&&a.some(q=>q.color===16777215&&q.alpha>=30)));
 if(near){
  assert.equal(hits.length,1);const q=hits[0];assert.equal(q.id,"zh2");assert.equal(q.sourceFrame,397);assert.equal(q.hpAfter,950);
  assert.deepEqual(q.hurtVelocity,{x:mirror?2:-2,y:0});assert.equal(q.hitVO.isBreakDef,true);assert.equal(q.hitVO.hurtType,0);
  const impact=h.findIndex(z=>z.contacts.some(c=>c.id==="zh2"));const thaw=h.findIndex((z,i)=>i>impact&&z.worldRan);assert.equal(thaw-impact,24);
  assert(q.hitRect.width>0&&q.hitRect.height>0);
  assert(fx.includes(765)&&media.ice>0&&media.loop>0&&media.tint>0);
  assert.equal(media.sounds.filter(a=>a[0]===32128).length,1);
  assert(h.some(z=>z.p1.active==="hurt"&&z.p1.frame>=777&&z.p1.frame<785));
  assert(!h.some(z=>z.p1.frame===790));assert(h.some(z=>z.toushirouHeavy.attached?.finished));
 }else{assert(!hits.length&&!fx.length&&media.ice===0&&media.loop===0&&media.tint===0&&h.at(-1).p1.hp===1000);}
}
