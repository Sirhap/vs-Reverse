import assert from "node:assert/strict";
export async function practiceOpponentGuard({p,rows,wait,read,route}){
 const idle=z=>z.f.p1.pose==="idle"&&z.f.p2.pose==="idle"&&!z.f.freeze;
 await p.keyboard.down("KeyS");
 let first=(await wait(z=>z.f.toushirouOpponentGuard?.defending&&z.f.p1.frame===756,"original Ichigo guard",4)).f;
 if(route==="opponent-rear"){
  await p.keyboard.down("KeyA");await wait(z=>z.f.p1.active==="guard"&&z.f.p1.facing===-1,"real rear-facing",4);await p.keyboard.up("KeyA");
  first=(await wait(z=>z.f.toushirouOpponentGuard?.defending&&z.f.p1.frame===756,"rear held",4)).f;
 }
 assert(first.p1.x<first.p2.x-5&&first.p2.facing===-1&&first.p1.facing===(route==="opponent-rear"?-1:1));
 const media0=await p.evaluate(()=>({...toushirouObserved,n:toushirouObserved.formats.length,formats:null,sounds:null})),t=first.tick;
 if(route==="opponent-super"){
  await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");
  await wait(z=>z.f.p2.frame===653,"signed super entry",4);
  await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
  await wait(z=>z.f.contacts.some(c=>c.attacker==="p2"&&c.id==="cbs"),"real final child overlap",4);
 }else{
  await p.keyboard.down("Numpad1");await wait(z=>z.f.contacts.some(c=>c.attacker==="p2"&&c.id==="k1"),"real first slash",4);await p.keyboard.up("Numpad1");
 }
 await p.keyboard.up("KeyS");await wait(idle,"guard and caster recovered");
 const h=await rows(t),hits=h.flatMap(z=>z.contacts).filter(c=>c.attacker==="p2"),fx=[...new Set(h.flatMap(z=>z.toushirouHeavy.effects.map(e=>e.source)))];
 const media=await p.evaluate(m=>({guard:toushirouObserved.opponentGuard-m.opponentGuard,sounds:toushirouObserved.formats.slice(m.n)}),media0);
 console.log(JSON.stringify({route,first:[first.p1.x,first.p2.x,first.p1.facing,first.p2.facing],hits:hits.map(c=>[c.kind,c.id,c.sourceFrame,c.hpBefore,c.hpAfter,c.energyBefore,c.energyAfter,c.effectType,c.detachedSymbol]),fx,media}));
 assert(media.guard>0);
 if(route==="opponent-super"){
  const last=hits.at(-1),normal=hits.slice(0,-1);
  assert.equal(normal.length,16);assert(normal.every(c=>c.kind==="block"&&c.effectType===4&&c.detachedSymbol===471&&c.sourceFrame===704&&Math.abs(c.hpBefore-c.hpAfter-.5)<1e-8&&c.energyBefore-c.energyAfter===2));
  assert.deepEqual([last.kind,last.id,last.effectType,last.detachedSymbol,last.energyCost,last.hpBefore-last.hpAfter,last.extraChip,last.energyAfter],["break","cbs",5,471,90,45,30,0]);
  assert(fx.includes(678)&&fx.includes(663)&&fx.includes(679));
  for(const [n,format] of [[16,"13824,22050,1"],[1,"14842,22050,1"],[1,"9216,11025,1"]])assert.equal(media.sounds.filter(x=>x.join()===format).length,n);
  const i=h.findIndex(z=>z.contacts.some(c=>c.kind==="break"));assert(i>=0&&h.slice(i+1,i+30).every(r=>!r.worldRan)&&h[i+30]?.worldRan);
 }else{
  assert.equal(hits.length,1);const q=hits[0];
  if(route==="opponent-rear"){assert.deepEqual([q.kind,q.sourceFrame,q.hpAfter],["hit",151,970]);assert(!fx.includes(603));assert.equal(media.sounds.filter(x=>x.join()==="7423,22050,1").length,1);}
  else{assert.deepEqual([q.kind,q.sourceFrame,q.hpAfter,q.energyBefore,q.energyAfter,q.effectType],["block",151,998.5,100,94,1]);assert(fx.includes(603));assert.equal(media.sounds.filter(x=>x.join()==="13750,22050,1").length,1);}
 }
}
