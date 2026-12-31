import assert from "node:assert/strict";

export async function practiceBisha({p,rows,wait,read,cdp,route,near,mirror,away}){
 const up=route.startsWith("bisha-up"),entry=up?581:517;
 async function down(){if(up)await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");}
 async function release(){await p.keyboard.up("Numpad5");if(up)await p.keyboard.up("ArrowUp");}
 const idle=z=>z.f.p1.pose==="idle"&&z.f.p2.pose==="idle"&&!z.f.freeze;
 async function press(key,predicate){
  await p.keyboard.down(key);const w=await wait(predicate,key,4);await p.keyboard.up(key);return w.f;
 }
 if(route.endsWith("-low")){
  for(let n=0;n<3;n++){
   let w=await wait(idle,"actual recovery");
   const dir=w.f.p1.x<w.f.p2.x?"KeyD":"KeyA";
   await press(dir,z=>z.f.p1.facing===(dir==="KeyD"?1:-1)&&Math.abs(z.f.p2.x-z.f.p1.x)<=29);
   const f=(await wait(idle,"close")).f;
   const j=await press("KeyJ",z=>z.f.p1.active==="attack"&&z.f.p1.frame===130);
   await wait(z=>z.f.p1.frame===130&&z.f.world===j.world+1,"between native callbacks",4);
   await down();await p.clock.runFor(48);await release();
   const h=await rows(f.tick),hurt=h.find(z=>z.p2.active==="candidate-hurt");
   console.log(JSON.stringify({interrupt:n,before:f.p2.qi,after:hurt?.p2.qi,states:h.slice(-5).map(r=>[r.p1.frame,r.p2.frame,r.p2.super,r.p2.qi,r.p2.active])}));
   assert(hurt&&hurt.p2.up===up&&Math.abs(hurt.p2.qi-(f.p2.qi-100+3.2))<1e-7&&h.every(z=>!z.toushirouHeavy.cut));
   assert.deepEqual(h.flatMap(r=>r.contacts).map(c=>[c.id,c.sourceFrame,c.hpAfter]),[["k1",131,f.p2.hp-40]]);
  }
  const before=(await wait(idle,"actual low qi")).f;assert(before.p2.qi<100);
  await down();await p.clock.runFor(55);await release();
  const refused=(await rows(before.tick)).filter(z=>z.p2.super&&z.p2.up===up);
  assert(refused.length&&refused.every(z=>!z.toushirouBisha&&z.p2.qi===before.p2.qi&&!z.contacts.length));
  console.log(JSON.stringify({lowQi:before.p2.qi,refused:refused.length}));return;
 }
 const walk=route.endsWith("-walk");
 if(walk)for(const arrow of ["ArrowDown"]){
  const before=(await read()).f;
  await p.keyboard.down(arrow);await p.keyboard.down("Numpad5");await p.clock.runFor(51);
  await p.keyboard.up("Numpad5");await p.keyboard.up(arrow);await p.clock.runFor(90);
  const held=(await rows(before.tick)).filter(r=>r.p2.super&&r.p2[arrow==="ArrowUp"?"up":"down"]);
  assert(held.length>0&&held.every(r=>!r.toushirouBisha&&r.p2.qi===before.p2.qi));
  console.log(JSON.stringify({direction:arrow,neutralDenied:held.length}));
 }
 const t=(await read()).f.tick;
 const media0=await p.evaluate(()=>({...toushirouObserved,n:toushirouObserved.formats.length,formats:null,sounds:null}));
 if(!near&&!walk){
  await press("Numpad1",z=>z.f.p2.frame===154);
  if(up){
   await wait(z=>z.f.p2.frame===156,"J2 grant",4);
   await press("Numpad1",z=>z.f.p2.frame===176);
   await press("Numpad1",z=>z.f.p2.frame===199);
  }
  await down();await wait(z=>z.f.p2.frame===(up?200:155),"adjacent early I",4);await release();
  await wait(z=>z.f.p2.frame===(up?201:156),"signed J grant",4);
 }else if(walk){
  await p.keyboard.down(away);await wait(z=>z.f.p2.pose==="walk","walking",4);
 }
 const q=await p.locator('#local-duel-controls [data-key="Numpad5"]').boundingBox();assert(q?.width);
 if(mirror){
  const points=[];
  if(up){
   const arrow=await p.locator('#local-duel-controls [data-key="ArrowUp"]').boundingBox();assert(arrow?.width);
   points.push({id:8,x:arrow.x+arrow.width/2,y:arrow.y+arrow.height/2});
  }
  points.push({id:9,x:q.x+q.width/2,y:q.y+q.height/2});
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
 }else await down();
 await p.clock.runFor(46);
 if(mirror)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await release();
 if(walk)await p.keyboard.up(away);
 const start=await rows(t);
 console.log(JSON.stringify({route,mirror,near,start:start.slice(-6).map(r=>[r.p2.frame,r.p2.toushirouSymbol,r.p2.super,r.p2.active,r.p2.qi,r.p2.x,r.p1.x])}));
 assert(start.some(z=>z.toushirouBisha?.frame===entry&&z.p2.super&&z.p2.up===up));
 await wait(idle,"original Bisha recovery");
 const h=await rows(t),first=h.findIndex(r=>r.toushirouBisha),live=h.filter(r=>r.toushirouBisha),held=live.filter(r=>r.toushirouBisha.casterOnly);
 const contacts=h.flatMap(r=>r.contacts).map(c=>[c.id,c.sourceFrame,c.hitType,c.hpAfter,c.hurtVelocity]);
 const effects=[...new Set(h.flatMap(r=>r.toushirouHeavy.effects.map(e=>e.source)))];
 const freeze=h.flatMap((z,i)=>z.contacts.length?[h.findIndex((r,k)=>k>i&&r.worldRan)-i]:[]);
 const media=await p.evaluate(m=>({actor:toushirouObserved.bisha-m.bisha,upper:toushirouObserved.upperBisha-m.upperBisha,pillars:toushirouObserved.pillars-m.pillars,slash:toushirouObserved.slash-m.slash,face:toushirouObserved.face-m.face,strip:toushirouObserved.strip-m.strip,sounds:toushirouObserved.formats.slice(m.n)}),media0);
 console.log(JSON.stringify({near,mirror,contacts,effects,freeze,media,held:held.length,stopped:held.filter(r=>!r.worldRan).length,frames:[...new Set(live.map(r=>r.p2.frame))],from:live[0].toushirouBisha.from}));
 assert(live.every(z=>z.p2.toushirouSymbol===612));
 assert(first>0&&h[first].p2.qi===h[first-1].p2.qi-100);
 assert.equal(live[0].toushirouBisha.from,walk?"walk":near?"idle":up?"砍3":"砍1");
 if(!walk&&!near)assert.equal(h[first-1].p2.frame,up?201:156);
 let qi=h[first].p2.qi;
 for(const r of h.slice(first+1)){
  const restore=r.restore?.patches?.find(v=>v.seat==="p2"&&v.key==="qi"&&v.reason==="training-restore");
  if(restore){assert.equal(restore.before,qi);qi=restore.after;}
  assert.equal(r.p2.qi,qi);
 }
 assert.deepEqual([...new Set(live.map(r=>r.p2.frame))],Array.from({length:up?65:57},(_,i)=>entry+i));
 assert.deepEqual([...new Set(live.filter(r=>r.p2.cachedBodyFrame==null).map(r=>r.p2.frame))],Array.from({length:up?19:15},(_,i)=>(up?582:520)+i));
 assert(held.length>20&&held.slice(1).every(r=>!r.worldRan&&r.world===held[0].world)&&held.every(r=>r.toushirouHeavy.cut!=null));
 assert(live.some(r=>r.p2.frame===(up?599:534)&&r.toushirouHeavy.cut==null)&&live.some(r=>r.p2.frame===(up?600:537)&&r.toushirouHeavy.flashes.some(f=>f.color===6867176)));
 const cues=f=>live.find(r=>r.p2.frame===f).toushirouHeavy.cues;
 if(up){
  assert.deepEqual(cues(583),[...cues(582),8]);assert.deepEqual(cues(597),[...cues(596),597]);
  assert.deepEqual(cues(601),[...cues(600),601]);
  assert(media.upper>100&&media.actor===0&&media.pillars>=5&&media.face>20&&media.strip>40);
  for(const format of [[13248,11025,1],[13894,11025,1],[16231,11025,1]])assert.equal(media.sounds.filter(v=>v.join()===format.join()).length,1);
  if(!near){assert(!contacts.length);return;}
  console.log(JSON.stringify({geometry:live.filter(z=>z.worldRan&&[604,608,612,616,620].includes(z.p2.frame)).map(z=>[z.p2.frame,z.p1.x,z.p2.x,z.p1.y,z.p1.frame,z.p1.toushirouHitGap])}));
  assert.deepEqual(contacts,Array.from({length:5},(_,i)=>[i===0?"sbs1":i===4?"sbs":"sbs2",604+4*i,i===0?6:1,950-i*50,{x:mirror?10:-10,y:i===0?-9:-6}]));
  assert.equal(media.sounds.filter(s=>s.join()==="7423,22050,1").length,4);
  for(const len of [9024,26262,15296])assert.equal(media.sounds.filter(s=>s.join()===[len,22050,1].join()).length,1);
  assert(media.sounds.some(s=>s.join()==="11635,22050,1")&&effects.includes(543)&&effects.includes(261));
  assert.deepEqual(freeze,[24,3,3,3,3]);assert(effects.includes(507)&&media.slash>0&&h.some(z=>z.p1.active==="zhao3-fly"));
  return;
 }
 assert.deepEqual(cues(521),[...cues(520),8]);assert.deepEqual(cues(535),cues(521));
 assert.deepEqual(cues(536),[...cues(535),536,5361]);
 assert(media.actor>50&&media.face>20&&media.strip>40);
 for(const format of [[13248,11025,1],[25920,22050,2],[24522,11025,1]])assert.equal(media.sounds.filter(v=>v.join()===format.join()).length,1);
 if(!near){assert(!contacts.length);return;}
 const d=mirror?1:-1;
 assert.deepEqual(contacts,[...Array.from({length:4},(_,i)=>["bs",537+4*i,4,950-50*i,{x:d*15,y:0}]),["bs2",553,5,700,{x:d*20,y:0}]]);
 assert.equal(media.sounds.filter(s=>s.join()==="16128,22050,1").length,4);
 for(const format of [[9216,11025,1],[11635,22050,1],[26262,22050,1],[15296,22050,1]])assert.equal(media.sounds.filter(s=>s.join()===format.join()).length,1);
 assert.deepEqual(freeze,[3,3,3,3,24]);assert(effects.includes(690)&&effects.includes(679)&&h.some(z=>z.p1.active==="zhao3-fly"));
}
