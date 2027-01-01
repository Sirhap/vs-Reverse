import assert from "node:assert/strict";
export async function verifyJuggoThrows({p,wait,read,rows,ready,mirror,touch}){
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),to=async(fn,label)=>(await wait(w=>fn(w.f),label,4)).f;
 const face=mirror?1:-1,dir=mirror?"ArrowRight":"ArrowLeft";
 const press=async(keys,pred,label)=>{for(const k of keys)await down(k);try{return await to(pred,label);}finally{for(const k of [...keys].reverse())await up(k);}};
 if(!mirror){
  const start=(await wait(ready,"far stand")).f;
  await press([dir,"Numpad1"],f=>f.p2.active==="candidate-j","distant ordinary J");await wait(ready,"distant recover");
  const h=await rows(start.tick);assert(!h.some(r=>r.p2.juggoThrow||r.contacts.some(q=>q.attacker==="p2")));console.log(JSON.stringify({farJ:true,throw:false}));
 }
 for(const kind of [1,2]){
  await wait(ready,"throw ready");
  if(Math.abs((await read()).f.p2.x-(await read()).f.p1.x)>22.5)await press([dir],f=>Math.abs(f.p2.x-f.p1.x)<=22.5,"throw body-edge walk");
  await wait(ready,"warm body");await p.clock.runFor(100);
  const before=(await read()).f,old=await p.evaluate(()=>({draw:juggoObserved.throws,n:juggoObserved.formats.length})),key=kind===1?"Numpad1":"Numpad4",start=kind===1?495:521,stop=kind===1?508:540;
  if(mirror){await down(dir);await touch(true,key);try{await to(f=>f.p2.active==="juggo-throw"&&f.p2.frame<=start+1,"trusted throw");}finally{await touch(false,key);await up(dir);}}
  else await press([dir,key],f=>f.p2.active==="juggo-throw"&&f.p2.frame<=start+1,"native throw");
  await wait(ready,"actual throw and victim recover");
  const h=await rows(before.tick),a=h.filter(r=>r.p2.active==="juggo-throw"),hits=h.flatMap(r=>r.contacts).filter(q=>q.attacker==="p2"),frames=[...new Set(a.map(r=>r.p2.frame))],fx=[...new Set(h.flatMap(r=>r.juggoChainFx?.effects?.map(q=>q.source)??[]))],media=await p.evaluate(()=>juggoObserved),audio=media.formats.slice(old.n);
  const freeze=h.filter(r=>r.contacts.some(q=>q.attacker==="p2")).map(r=>{let n=0;while(h.some(s=>s.tick===r.tick+n+1&&!s.worldRan))n++;return n;});
  console.log(JSON.stringify({kind,mirror,gap:before.p2.x-before.p1.x,frames,qi:a.filter(r=>r.p2.juggoThrow.qiDelta).map(r=>[r.p2.frame,r.p2.juggoThrow.qiDelta]),cues:a.filter(r=>r.p2.juggoThrow.cues.length).map(r=>[r.p2.frame,r.p2.juggoThrow.cues]),contacts:hits,freeze,fx,draw:media.throws-old.draw,audio,hold:h.filter(r=>r.p1.frame===777&&r.worldRan).length}));
  assert([start,start+1].includes(frames[0]));assert.deepEqual(frames,Array.from({length:stop-frames[0]},(_,i)=>frames[0]+i));
  assert.equal(a.filter(r=>r.worldRan&&r.p2.frame===start+1&&r.p2.juggoThrow.qiDelta===(kind===1?10:20)).length,1);assert(a.every(r=>r.p2.qi===300&&r.p2.energy===100));if(kind===1)assert(a.some(r=>r.p2.frame===500&&r.p2.juggoThrow.raw===7*face&&r.p2.juggoThrow.damper===1.4));else assert(a.every(r=>r.p2.juggoThrow.raw===0));
  const expected=kind===1?[["sh1",496,11,1000],["sh12",501,3,950]]:[["sh2",522,11,1000],["sh22",528,3,840]];
  assert.deepEqual(hits.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter]),expected);assert.deepEqual(freeze,[23,23]);
  assert(hits[0].hurtVelocity.x===0&&hits[0].hurtVelocity.y===0);assert.deepEqual(hits[1].hurtVelocity,{x:(kind===1?5:15)*face,y:0});assert(fx.includes(397)&&fx.includes(651));assert(media.throws-old.draw>10);
  const cue=kind===1?[[500,[66,67]]]:[[526,[66]],[528,[172]]];
  assert.deepEqual([...new Map(a.filter(r=>r.p2.juggoThrow.cues.length).map(r=>[r.p2.frame,r.p2.juggoThrow.cues])).entries()],cue);
  assert.equal(audio.filter(q=>q.join()==="5787,11025,1").length,1);
  assert.equal(audio.filter(q=>q.join()===(kind===1?"4130,11025,1":"6345,11025,1")).length,1);
  assert(h.some(r=>r.p1.frame===777&&r.p1.juggoThrowHold!=null));if(kind===2)assert(h.some(r=>r.p1.actionState===22));
 }
}
