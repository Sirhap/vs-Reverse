import assert from "node:assert/strict";
export async function verifyJuggoAirJ({p,read,wait,ready,rows,mirror,touch}){
 const hold=k=>p.keyboard.down(k),free=k=>p.keyboard.up(k),k="Numpad2",j="Numpad1";
 const at=f=>wait(w=>w.f.p2.frame===f,"Juggo F"+f,12);
 const attackOn=()=>mirror?touch(true):hold(j),attackOff=()=>mirror?touch(false):free(j);
 for(const route of mirror?["near"]:["early","far","near"]){
  await wait(ready,"ready");const near=route==="near",early=route==="early";
  if(near){const inward=mirror?"ArrowRight":"ArrowLeft";await hold(inward);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=30,"near walk",12);await free(inward);await wait(ready,"near ready");}
  const pre=(await read()).f,old=await p.evaluate(()=>({air:juggoObserved.air,n:juggoObserved.formats.length}));
  await hold(k);
  if(early){await at(44);await attackOn();await p.clock.runFor(15);await attackOff();await free(k);}
  else {await at(49);await free(k);await wait(w=>w.f.p2.y<pre.p2.y&&w.f.p2.frame===49,"actual lift",12);await attackOn();await wait(w=>w.f.p2.active==="juggo-air-j","air J",12);await attackOff();}
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze,"air recovery",12);
  const h=await rows(pre.tick),a=h.filter(z=>z.p2.active==="juggo-air-j"),hits=h.flatMap(z=>z.contacts),obs=await p.evaluate(()=>juggoObserved),audio=obs.formats.slice(old.n);
  console.log(JSON.stringify({route,mirror,frames:[...new Set(h.map(z=>z.p2.frame))],air:a.map(z=>[z.p2.frame,z.p2.y,z.p2.actionState]),hits,draws:obs.air-old.air,audio}));
  if(early){assert.equal(a.length,0);continue;}
  assert(a.length>0&&a.every(z=>z.p2.actionState===10&&z.p2.frame>=79&&z.p2.frame<=91));
  assert(a.some(z=>z.p2.frame===87));assert(a.every(z=>z.p2.juggoAirJ?.grant===(z.p2.frame>=87)&&z.p2.juggoAirJ.jumps===0&&z.p2.juggoAirJ.airHits===0));assert.equal(audio.filter(q=>q.join()==="5286,44100,1").length,2);assert(obs.air-old.air>10);
  assert.deepEqual(hits.map(q=>[q.id,q.hitType,q.hpAfter]),near?[["tk",2,970],["tk",2,940]]:[]);
  if(near){assert(hits.every(q=>q.hurtVelocity.x===(mirror?2:-2)));assert(hits.every(q=>q.sourceFrame>=80&&q.sourceFrame<=85));assert.equal(hits[1].sourceFrame-hits[0].sourceFrame,4);}
 }
}
