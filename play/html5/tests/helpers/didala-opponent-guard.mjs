import assert from "node:assert/strict";
import {setTimeout as sleep} from "node:timers/promises";
export async function exerciseDidalaOpponentGuard(p,route){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const advance=async(ms=8)=>{await p.clock.runFor(ms);await sleep(1);};
 const wait=async(fn,label)=>{for(let i=0;i<1800;i++){const r=await read();if(fn(r))return r;await advance();}throw Error(label+" "+JSON.stringify(await read()));};
 const ready=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p2.frame===1,"native idle");
 const press=async(keys,fn,label)=>{for(const k of keys)await p.keyboard.down(k);const r=await wait(fn,label);for(const k of [...keys].reverse())await p.keyboard.up(k);return r;};
 const rear=route.endsWith("rear"),si=route.endsWith("si"),bomb=route.endsWith("bomb");
 await ready();await press(["ArrowLeft"],r=>r.p2.x>r.p1.x+5&&r.p2.x-r.p1.x<=(bomb?150:29)&&r.p2.facing===-1,"native P2 approach");await ready();
 await p.keyboard.down("KeyS");let first=await wait(r=>r.p1.active==="guard"&&r.p1.guarding&&r.p1.frame===756,"source #642 held guard");
 if(rear){await press(["KeyA"],r=>r.p1.active==="guard"&&r.p1.facing===-1,"true rear guard");first=await wait(r=>r.p1.guarding&&r.p1.frame===756,"turned guard");}
 assert(first.p1.x<first.p2.x-5&&first.p1.facing===(rear?-1:1)&&first.p2.facing===-1);
 const start=first.tick,base=await p.evaluate(()=>({...didalaObserved,pcm:[...didalaObserved.pcm]}));
 if(si){
  await press(["Numpad1"],r=>r.p2.frame===125||r.p2.frame===126,"first J entry");
  await wait(r=>r.p2.frame===130,"original J2 grant");await press(["Numpad1"],r=>r.p2.frame===141||r.p2.frame===142,"second J entry");
  await wait(r=>r.p2.frame===148,"original J3 grant");await press(["Numpad1"],r=>r.p2.frame===160||r.p2.frame===161,"third J entry");
  await wait(r=>r.p2.frame===168,"original SI grant");await press(["ArrowDown","Numpad5"],r=>r.p2.frame===709,"three J to SI");
  await wait(r=>r.p2.frame>=808&&r.p2.frame<836,"actual SI final window");
 }else if(bomb){await press(["Numpad4"],r=>r.p2.frame===301||r.p2.frame===302,"original neutral bomb");await wait(r=>r.contacts.some(h=>h.attacker==="p2"&&h.detachedSymbol===198),"actual projectile contact");}
 else {await press(["Numpad1"],r=>[125,126].includes(r.p2.frame),"original J entry");await wait(r=>r.contacts.some(h=>h.attacker==="p2"&&h.id==="k1"),"actual J hit");}
 // Do not let a held guard begin a new defensive pose after a break. Collect all original contact rows and recovery.
 await p.keyboard.up("KeyS");await ready();
 const rs=await rows(start),hits=rs.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),effects=[...new Set(rs.flatMap(r=>(r.xzJ4?.effects??[]).map(e=>e.source)))],after=await p.evaluate(()=>({...didalaObserved,pcm:[...didalaObserved.pcm]})),pcm=after.pcm.slice(base.pcm.length),count=(x)=>pcm.filter(a=>a.join()===x).length;
 console.log(JSON.stringify({route,first:[first.p1.x,first.p2.x,first.p1.facing,first.p1.energy],hits:hits.map(h=>[h.kind,h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.energyBefore,h.energyAfter,h.effectType,h.holdAnimation,h.hitGap,h.detachedSymbol]),effects,guardPaint:after.ichigoGuard-base.ichigoGuard,fireGuardPaint:after.fireGuard-base.fireGuard,pcm,hold:[...new Set(rs.map(r=>r.p1.guardBreakHold).filter(x=>x!=null))]}));
 assert(after.ichigoGuard>base.ichigoGuard,"original #642 guarded actor rendered");
 if(si){
  const chain=hits.filter(h=>h.id.startsWith("k")),sup=hits.filter(h=>h.id.startsWith("cbs"));
  assert.deepEqual(chain.map(h=>h.id),["k1","k2","k3"]);assert(chain.every(h=>h.kind==="block"));
  assert.deepEqual(sup.map(h=>h.sourceFrame),[778,800,804,808]);assert(sup.slice(0,3).every(h=>h.kind==="block"&&h.effectType===7&&h.energyCost===24&&h.hpBefore-h.hpAfter===6));
  const last=sup.at(-1);assert(last.kind==="break"&&last.effectType===7&&last.energyCost===28&&last.energyAfter===0&&last.hpBefore-last.hpAfter===21&&last.holdAnimation===42&&last.hitGap===10);assert(effects.includes(802)&&effects.includes(679)&&after.fireGuard>base.fireGuard);
  assert(rs.some(r=>r.p1.guardBreakHold===42)&&rs.some(r=>r.p1.guardBreakHold===0));const i=rs.findIndex(r=>r.contacts.some(h=>h===last||h.id==="cbs"&&h.kind==="break"));assert(rs.slice(i+1,i+30).every(r=>!r.worldRan)&&rs[i+30].worldRan);
  assert.equal(count("22050,1,14842"),5);assert.equal(count("11025,1,9216"),1);assert.equal(count("22050,1,51350"),0);
 }else if(bomb){const h=hits[0];assert.equal(hits.length,1);assert.deepEqual([h.kind,h.id,h.detachedSymbol,h.effectType,h.hpBefore-h.hpAfter,h.energyCost],["block","zh1",198,7,5,20]);assert(effects.includes(802)&&after.fireGuard>base.fireGuard);assert.equal(count("22050,1,14842"),1);assert.equal(count("22050,1,51350"),0);}
 else{
  assert.equal(hits.length,1);const h=hits[0];assert.deepEqual([h.id,h.sourceFrame,h.hitVO.power],["k1",127,20]);
  if(rear){assert.deepEqual([h.kind,h.hpBefore,h.hpAfter],["hit",1000,980]);assert(!effects.includes(571));assert.equal(count("22050,1,13824"),0);}
  else{assert.deepEqual([h.kind,h.hpBefore,h.hpAfter,h.energyBefore,h.energyAfter,h.effectType,h.holdAnimation],["block",1000,999,100,96,2,5]);assert(effects.includes(571));assert.equal(count("22050,1,13824"),1);}
 }
}
