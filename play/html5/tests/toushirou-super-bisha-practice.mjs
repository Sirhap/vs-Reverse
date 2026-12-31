import assert from "node:assert/strict";
export async function practiceSuperBisha({p,rows,wait,read,cdp,route,near,mirror}){
 const idle=z=>z.f.p1.pose==="idle"&&z.f.p2.pose==="idle"&&!z.f.freeze&&!z.f.toushirouSuperAttackers.length;
 const down=async()=>{await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");};
 const release=async()=>{await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");};
 if(route.endsWith("-low")){
  const before=(await read()).f;assert.equal(before.p2.qi,300);
  await p.keyboard.down("KeyJ");const j=(await wait(z=>z.f.p1.active==="attack"&&z.f.p1.frame===130,"P1 real J",4)).f;
  await p.keyboard.up("KeyJ");await wait(z=>z.f.p1.frame===130&&z.f.world===j.world+1,"between native callbacks",4);
  await down();await p.clock.runFor(48);await release();
  const h=await rows(before.tick),hurt=h.find(z=>z.p2.active==="candidate-hurt");
  assert(hurt&&Math.abs(hurt.p2.qi-3.2)<1e-7&&h.every(z=>!z.toushirouHeavy.cut&&!z.toushirouSuperAttackers.length));
  assert.deepEqual(h.flatMap(r=>r.contacts).map(c=>[c.id,c.sourceFrame,c.hpAfter]),[["k1",131,before.p2.hp-40]]);
  const low=(await wait(idle,"actual low recovery")).f;assert(low.p2.qi<300);
  await down();await p.clock.runFor(55);await release();
  const refused=(await rows(low.tick)).filter(z=>z.p2.super&&z.p2.down);
  assert(refused.length&&refused.every(z=>!z.toushirouBisha&&z.p2.qi===low.p2.qi&&!z.contacts.length));
  console.log(JSON.stringify({lowQi:low.p2.qi,refused:refused.length}));return;
 }
 if(route.endsWith("-grant")){
  await p.keyboard.down("Numpad1");await wait(z=>z.f.p2.frame===151,"J1",4);await p.keyboard.up("Numpad1");
  await wait(z=>z.f.p2.frame===156,"J2 permission",4);
  await p.keyboard.down("Numpad1");await wait(z=>z.f.p2.frame===174,"J2 pregrant",4);await p.keyboard.up("Numpad1");
  await wait(z=>z.f.p2.frame===175,"one early",4);
  await down();await p.clock.runFor(14);await release();
  await wait(z=>z.f.p2.frame===176,"original super grant",4);
 }
 const start=(await read()).f,t=start.tick,media0=await p.evaluate(()=>({...toushirouObserved,n:toushirouObserved.formats.length,formats:null,sounds:null}));
 if(mirror){
  const points=[];
  for(const [id,key] of [[8,"ArrowDown"],[9,"Numpad5"]]){
   const q=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(q?.width);
   points.push({id,x:q.x+q.width/2,y:q.y+q.height/2});
  }
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
 }else await down();
 await p.clock.runFor(46);
 if(mirror)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await release();
 await wait(z=>z.f.toushirouBisha?.frame>=656,"actual super cut");
 await wait(idle,"actual finish");
 const h=await rows(t),live=h.filter(z=>z.toushirouBisha?.superCast),contacts=h.flatMap(z=>z.contacts.map(c=>[z.tick,z.toushirouSuperAttackers[0]?.frame,c.id,c.hpAfter,c.hurtVelocity,c.detachedSymbol,c.sourceQi]));
 const child=h.flatMap(z=>z.toushirouSuperAttackers),frames=[...new Set(live.map(z=>z.p2.frame))],freeze=h.flatMap((z,i)=>z.contacts.length?[h.findIndex((r,k)=>k>i&&r.worldRan)-i]:[]);
 const media=await p.evaluate(m=>({superActor:toushirouObserved.superBisha-m.superBisha,attacker:toushirouObserved.superAttacker-m.superAttacker,face:toushirouObserved.face-m.face,strip:toushirouObserved.strip-m.strip,sounds:toushirouObserved.formats.slice(m.n)}),media0);
 console.log(JSON.stringify({route,mirror,near,startQi:start.p2.qi,contacts,freeze,childFrames:[...new Set(child.map(q=>q.frame))],slow:h.filter(z=>z.toushirouSlow?.left>0).map(z=>[z.p2.frame,z.toushirouSlow.left,z.toushirouSlow.animateGap]),zoom:live[4]?.toushirouZoom,media,rows:h.length}));
 assert.deepEqual(frames,Array.from({length:181},(_,i)=>653+i));assert.equal(live[0].p2.qi,start.p2.qi-300);
 assert.equal(live[0].toushirouBisha.from,route.endsWith("-grant")?"砍2":"idle");
 assert.deepEqual([...new Set(child.map(q=>q.frame))],Array.from({length:88},(_,i)=>2+i));
 const first=child[0],spawn=h.find(z=>z.toushirouSuperAttackers.length);assert(child.every(q=>q.x===first.x&&q.y===first.y&&q.facing===first.facing&&q.symbol===471));
 const [targetAtFire,ownerAtFire]=spawn.toushirouRender;
 assert.equal(first.x,ownerAtFire.x+first.facing*Math.min(400,Math.max(0,(targetAtFire.x-ownerAtFire.x)*first.facing+10)));
 assert.equal(first.y,targetAtFire.y-30);
 const slow=h.filter(z=>z.toushirouSlow?.left>0);assert.deepEqual(slow.map(z=>z.toushirouSlow.left),Array.from({length:30},(_,i)=>30-i));assert(slow.every(z=>z.toushirouSlow.animateGap===2));
 const cut=live.filter(z=>z.toushirouBisha.casterOnly);assert(cut.length>=80&&cut.slice(1).every(z=>!z.worldRan&&z.world===cut[0].world)&&cut.every(z=>z.toushirouZoom===3.5));
 assert(media.attacker>100&&media.superActor>media.attacker+100&&media.face>40&&media.strip>80);
 for(const format of [[29952,22050,1],[14203,11025,1],[13894,11025,1],[20120,11025,1]])assert.equal(media.sounds.filter(v=>v.join()===format.join()).length,1);
 if(!near){assert.deepEqual(contacts,[]);return;}
 assert.deepEqual(contacts.map(c=>c.slice(1,6)),[...Array.from({length:16},(_,i)=>[5+4*i,"cbs1",990-10*i,{x:0*first.facing,y:0},471]),[85,"cbs",540,{x:0*first.facing,y:-16},471]]);
 for(const c of contacts){const q=c[6],raw=c[2]==="cbs"?39:1.3;assert(Math.abs(q.gain-Math.min(raw,300-q.before))<1e-8&&Math.abs(q.after-q.before-q.gain)<1e-8);}
 assert.deepEqual(freeze,[...Array(16).fill(3),24]);
 for(const [len,n] of [[16128,16],[9216,1],[26262,1],[15296,1]])assert.equal(media.sounds.filter(v=>v[0]===len&&v[2]===1).length,n);
 assert(h.some(z=>z.p1.active==="zhao3-fly"));
}
