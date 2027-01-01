import assert from "node:assert/strict";

export async function verifyJuggoAirU({p,read,wait,ready,rows,mirror,touch}){
 const hold=k=>p.keyboard.down(k),free=k=>p.keyboard.up(k),k="Numpad2",j="Numpad1",u="Numpad4";
 const at=f=>wait(w=>w.f.p2.frame===f,"Juggo F"+f,12);
 const skillOn=()=>mirror?touch(true,u):hold(u),skillOff=()=>mirror?touch(false,u):free(u);
 for(const route of mirror?["link-far","near"]:["early","far","link-near"]){
  const near=route.includes("near"),link=route.startsWith("link"),early=route==="early";
  await wait(ready,"Juggo ready");
  if(near){const inward=mirror?"ArrowRight":"ArrowLeft";await hold(inward);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=30,"near walk",12);await free(inward);await wait(ready,"near ready");}
  else if(mirror){await hold("ArrowLeft");await wait(w=>w.f.p1.x-w.f.p2.x>=200,"mirror far distance",12);await free("ArrowLeft");await hold("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","mirror face target",12);await free("ArrowRight");await wait(ready,"mirror far ready");}
  const pre=(await read()).f,old=await p.evaluate(()=>({air:juggoObserved.air,n:juggoObserved.formats.length}));
  await hold(k);await at(49);await free(k);await wait(w=>w.f.p2.y<pre.p2.y&&w.f.p2.frame===49,"actual lift",12);
  if(link||early){
   await hold(j);await wait(w=>w.f.p2.active==="juggo-air-j","air J",12);await free(j);
   if(early){await at(82);await skillOn();await at(84);await skillOff();}
   else await at(87);
  }
  if(!early){await skillOn();await wait(w=>w.f.p2.active==="juggo-air-u","U entry",12);await skillOff();await at(109);await skillOn();await wait(w=>[64,65].includes(w.f.p2.frame),"exhausted U through landing",12);await skillOff();}
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze,"air recovery",12);
  const h=await rows(pre.tick),a=h.filter(z=>z.p2.active==="juggo-air-u"),hits=h.flatMap(z=>z.contacts),obs=await p.evaluate(()=>juggoObserved),audio=obs.formats.slice(old.n);
  console.log(JSON.stringify({route,mirror,frames:[...new Set(h.map(z=>z.p2.frame))],air:a.map(z=>[z.p2.frame,z.p2.y,z.p2.juggoAirU]),hits,draws:obs.air-old.air,audio,freeze:h.filter(z=>z.contacts.some(q=>q.id==="tz")).map(z=>{let n=0;while(h.some(r=>r.tick===z.tick+n+1&&!r.worldRan))n++;return n;})}));
  if(early){assert.equal(a.length,0);assert(h.some(z=>z.p2.frame===87&&z.p2.juggoAirJ?.grant));continue;}
  const face=mirror?1:-1;
  assert.equal(h.filter((z,i)=>z.p2.active==="juggo-air-u"&&h[i-1]?.p2.active!=="juggo-air-u").length,1);
  assert(a.length>10&&a.every(z=>z.p2.actionState===11&&z.p2.frame>=97&&z.p2.frame<=110&&z.p2.juggoAirU?.jumps===0&&z.p2.juggoAirU?.airHits===0&&z.p2.juggoAirU?.from===(link?"跳砍":"jump")));
  assert(a.some(z=>[97,98].includes(z.p2.frame)&&z.p2.juggoAirU.vecX===2*face&&z.p2.juggoAirU.vecY===-2));
  assert(a.some(z=>z.p2.frame===100&&z.p2.juggoAirU.vecX===6*face&&z.p2.juggoAirU.vecY===4&&z.p2.juggoAirU.dampingX===.3&&z.p2.juggoAirU.dampingY===.2));
  if(link){const i=h.findIndex(z=>z.p2.active==="juggo-air-u");assert(h[i-1].p2.juggoAirJ?.grant&&h[i-1].p2.frame>=87);}
  assert.equal(audio.filter(q=>q.join()==="5787,11025,1").length,1);assert.equal(audio.filter(q=>q.join()==="4130,11025,1").length,1);assert(obs.air-old.air>12);
  const tz=hits.filter(q=>q.id==="tz");const effects=[...new Set(h.flatMap(z=>z.juggoChainFx?.effects?.map(e=>e.source)??[]))];
  assert.deepEqual(tz.map(q=>[q.hitType,q.hpBefore-q.hpAfter]),near?[[3,100]]:[]);
  if(near){assert.deepEqual(tz[0].hurtVelocity,{x:5*face,y:15});assert(tz[0].sourceFrame>=101&&tz[0].sourceFrame<=103);
   const at=h.find(z=>z.contacts.some(q=>q.id==="tz"));let n=0;while(h.some(r=>r.tick===at.tick+n+1&&!r.worldRan))n++;assert.equal(n,23);assert(effects.includes(651));assert(h.some(z=>z.p1.actionState===22));}else assert(!effects.includes(651));
 }
}
