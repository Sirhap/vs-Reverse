import assert from "node:assert/strict";
export async function checkJuggoNeutralU({p,read,wait,ready,rows,touch,mirror,route}){
 const controls=p.locator('#local-duel-controls [data-key="Numpad4"]');assert(await controls.isVisible());
 const capture=()=>p.evaluate(()=>({n:juggoObserved.neutral,pcm:juggoObserved.formats.length}));
 const realJ=async(label)=>{await p.keyboard.down("Numpad1");await wait(w=>({"砍1":[120,121],"砍2":[138,139],"砍技1":[195,196]}[label]).includes(w.f.p2.frame),"P2 real "+label,4);await p.keyboard.up("Numpad1");};
 for(const near of route==="stock"?[false,true]:[true]){
  await wait(ready,"two original fighters ready");
  const z=(await read()).f,dir=z.p2.x>z.p1.x?"ArrowLeft":"ArrowRight",out=dir==="ArrowLeft"?"ArrowRight":"ArrowLeft";
  const gap=w=>Math.abs(w.f.p2.x-w.f.p1.x),walk=near?dir:out,d=walk==="ArrowLeft"?-1:1;
  const target=route==="interrupt"?29:route==="follow"||route==="chain"?35:145;
  await p.keyboard.down(walk);await wait(w=>(near?gap(w)<=target:gap(w)>240)&&w.f.p2.facing===d,"real distance/direction",4);
  if(route!=="walk"){await p.keyboard.up(walk);await wait(ready,"real stand");}
  // The first shot must miss the P1 who is about to interrupt; don't press J
  // while P1 is already in hitstun. Turn P2 away with a real movement input.
  if(route==="interrupt"){await p.keyboard.down(out);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===-d,"caster faces away",4);await p.keyboard.up(out);await wait(ready,"caster stands backwards");}
  const pre=(await read()).f,base=await capture();
  if(route==="chain"){await realJ("砍1");await wait(w=>w.f.p2.frame===126,"real J2 grant",4);await realJ("砍2");await wait(w=>w.f.p2.frame===147,"real F147 U grant",4);}
  if(route==="follow"){await p.keyboard.down("ArrowDown");await realJ("砍技1");await p.keyboard.up("ArrowDown");await wait(w=>w.f.p2.frame===232,"real F232 U grant",4);}
  if(mirror)await touch(true,"Numpad4");else await p.keyboard.down("Numpad4");
  await wait(w=>w.f.p2.active==="juggo-u","signed U entered",4);
  if(mirror)await touch(false);else await p.keyboard.up("Numpad4");if(route==="walk")await p.keyboard.up(walk);
  if(route==="interrupt"){await wait(w=>w.f.p2.frame===314,"first shot before interruption",4);await p.keyboard.down("KeyJ");await wait(w=>w.f.p1.active==="attack","P1 real interruption attack",4);await p.keyboard.up("KeyJ");}
  await wait(w=>ready(w)&&!w.f.juggoShots?.length,"restore natural idle and projectile cleanup");
  const h=await rows(pre.tick),shots=h.flatMap(s=>s.juggoShots??[]),spawns=shots.filter((q,k)=>q.ttl===119&&shots.findIndex(other=>other.source===q.source)===k);
  const cast=h.filter(s=>s.juggoU),contacts=h.flatMap(s=>s.contacts).filter(q=>q.detachedSymbol===171),effects=[...new Set(h.flatMap(s=>s.juggoChainFx.effects.map(e=>e.source)))];
  const media=await p.evaluate(b=>({draw:juggoObserved.neutral-b.n,pcm:juggoObserved.formats.slice(b.pcm)}),base);
  assert(media.draw>10&&cast.length);const num=(n,hz)=>media.pcm.filter(q=>q.join()===[n,hz,1].join()).length;
  console.log(JSON.stringify({route,near,from:cast[0]?.juggoU.from,spawns,hit:contacts.map(q=>[q.id,q.sourceFrame,q.hpBefore,q.hpAfter,q.hitRect]),effects,media,remaining:h.at(-1).juggoShots}));
  if(route==="interrupt"){
   assert(h.some(s=>s.contacts.some(q=>q.attacker==="p1"&&q.target==="p2"&&q.kind==="hit")));assert.deepEqual(spawns.map(q=>q.source),[314]);
   assert(h.some(s=>s.p2.active==="candidate-hurt"&&s.juggoShots.some(q=>q.source===314)));assert.equal(num(6345,11025),1);continue;
  }
  assert.deepEqual(spawns.map(q=>[q.source,q.ttl,q.velocity]),[[314,119,20*d],[322,119,20*d]]);
  // Host snapshots follow collision. A newborn may be in original impact F6
  // on this same wall; its TTL then stays at 119 for the full impact clip.
  for(const q of spawns){const at=h.find(s=>s.juggoShots?.some(o=>o.source===q.source));
   assert.equal(q.frame,at.contacts.some(c=>c.detachedSymbol===171&&c.sourceFrame===q.source)?6:2);}
  assert(Math.abs(spawns[0].y-491.9)<1e-7&&Math.abs(spawns[1].y-486.9)<1e-7);
  assert.equal(cast[0].juggoU.from,route==="walk"?"walk":route==="chain"?"砍2":route==="follow"?"砍技12":"idle");assert.equal(num(6345,11025),2);
  if(!near){assert.deepEqual(contacts,[]);assert.equal(num(11520,11025),0);assert(!effects.some(i=>[690,825].includes(i)));continue;}
  assert.deepEqual(contacts.map(q=>[q.id,q.hitType,q.hpBefore-q.hpAfter,q.hurtVelocity]),[["zh1",4,50,{x:8*d,y:0}],["zh11",7,50,{x:8*d,y:0}]]);
  if(route==="stock"||route==="mirror"||route==="walk")assert.equal(contacts[1].hpAfter,900);
  const stop=h.filter(s=>s.contacts.some(q=>q.detachedSymbol===171)).map(z=>{let n=0;while(h.some(s=>s.tick===z.tick+n+1&&!s.worldRan))n++;return n;});assert.deepEqual(stop,[2,23]);
  for(const i of [690,825,543,261])assert(effects.includes(i),"missing effect "+i);
  for(const n of [16128,51350,11635,26262])assert(num(n,22050)>0,"missing shared PCM "+n);
  assert(h.some(s=>s.juggoChainFx.attached&&!s.juggoChainFx.attached.finished&&s.juggoChainFx.fireShine>0));
  assert.equal(num(11520,11025),2);
 }
}
