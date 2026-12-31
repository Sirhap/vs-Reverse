import assert from "node:assert/strict";
export async function practiceGuard({p,rows,wait,read,route}){
 const idle=z=>z.f.p1.pose==="idle"&&z.f.p2.pose==="idle"&&!z.f.freeze;
 if(route==="guard-roof"){
  await p.keyboard.down("ArrowLeft");await wait(z=>z.f.p2.x<235,"under original roof",4);await p.keyboard.up("ArrowLeft");await wait(idle,"roof approach");
  await p.keyboard.down("Numpad2");await wait(z=>z.f.p2.pose==="jump"&&z.f.p2.y<525,"real jump over roof",4);await p.keyboard.up("Numpad2");
  await wait(z=>idle(z)&&Math.abs(z.f.p2.y-493.2)<.01,"original roof landing");
 }
 await p.keyboard.down("ArrowDown");
 const start=(await wait(z=>z.f.toushirouGuard?.defending&&z.f.p2.frame===852,"native held F852",4)).f;
 const media0=await p.evaluate(()=>({...toushirouObserved,n:toushirouObserved.formats.length,formats:null,sounds:null}));
 if(route==="guard-break"){
  const hits=[],marks=[];let broken=false;
  for(let i=0;i<20;i++){
   let n=(await wait(z=>z.f.p1.pose==="idle"&&z.f.toushirouGuard?.defending&&!z.f.toushirouGuard.hiting&&!z.f.freeze,"repeat guard")).f;
   if(n.p2.x-n.p1.x>29){await p.keyboard.down("KeyD");await wait(z=>z.f.p2.x-z.f.p1.x<=29,"approach after contact",4);await p.keyboard.up("KeyD");n=(await wait(z=>z.f.p1.pose==="idle","actual approach idle")).f;}
   const pcm0=await p.evaluate(()=>({n:toushirouObserved.formats.length,guardFx:toushirouObserved.guardFx}));
   await p.keyboard.down("KeyJ");const contact=(await wait(z=>z.f.contacts.some(h=>h.attacker==="p1"&&h.sourceFrame===131),"actual repeated first J",4)).f;await p.keyboard.up("KeyJ");
   const h=contact.contacts.find(x=>x.attacker==="p1");assert(h.id==="k1"&&h.effectType===1&&h.energyAfter===Math.max(0,h.energyBefore-8));
   if(h.kind==="break"){assert(h.energyBefore<8&&h.hpAfter===h.hpBefore-6);broken=true;await p.keyboard.up("ArrowDown");await wait(idle,"real break recovery");}
   else{assert(h.kind==="block"&&h.hpAfter===h.hpBefore-2);await wait(z=>z.f.p1.pose==="idle"&&z.f.toushirouGuard?.defending&&!z.f.toushirouGuard.hiting,"actual post block");}
   const trace=await rows(n.tick),impact=trace.findIndex(z=>z.tick===contact.tick),freeze=h.kind==="break"?30:3;assert(impact>=0&&trace.slice(impact+1,impact+freeze).every(z=>!z.worldRan)&&trace[impact+freeze]?.worldRan);
   const media=await p.evaluate(m=>({guardFx:toushirouObserved.guardFx-m.guardFx,sounds:toushirouObserved.formats.slice(m.n)}),pcm0);
   const effects=[...new Set(trace.flatMap(z=>z.toushirouHeavy.effects.map(e=>e.source)))];
   hits.push([h.kind,h.energyBefore,h.energyAfter,h.hpBefore,h.hpAfter,freeze]);marks.push({media,effects});
   if(broken){assert(trace.some(z=>z.p2.frame===873&&z.p2.active==="toushirou-guard-break")&&trace.some(z=>z.p2.frame===880));break;}
  }
  console.log(JSON.stringify({route,hits,marks}));assert(broken&&hits.filter(z=>z[0]==="break").length===1);assert(marks.every(m=>m.effects.includes(603)&&m.media.sounds.some(v=>v.join()==="13750,22050,1")));assert(marks.at(-1).effects.includes(679)&&marks.at(-1).media.sounds.some(v=>v.join()==="9216,11025,1"));return;
 }
 if(route==="guard-roof"||route==="guard-floor"){
  await p.keyboard.down("Numpad2");await p.clock.runFor(80);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
  if(route==="guard-roof")await wait(z=>z.f.p2.y>start.p2.y+10,"real roof fall");else await wait(idle,"floor drop refused");
  const h=await rows(start.tick);if(route==="guard-roof"){assert(start.p2.y<500&&h.some(z=>z.p2.active==="move"&&z.p2.pose==="jump"));}
  else assert(h.every(z=>z.p2.y===start.p2.y&&z.p2.pose!=="jump"));
  console.log(JSON.stringify({route,y:start.p2.y,after:h.at(-1).p2.y}));await wait(idle,"landed");return;
 }
 if(route==="guard-j"||route==="guard-u"||route==="guard-super"){
  const key=route==="guard-super"?"Numpad5":route==="guard-j"?"Numpad1":"Numpad4",frame=route==="guard-super"?653:route==="guard-j"?215:375;
  await p.keyboard.down(key);
  await wait(z=>[frame,frame+1].includes(z.f.p2.frame),"original guard cancel",4);
  await p.keyboard.up(key);await p.keyboard.up("ArrowDown");await wait(idle,"guard cancel recovery");
  const h=await rows(start.tick);assert(h.some(z=>[frame,frame+1].includes(z.p2.frame)&&!z.toushirouGuard));
  if(route==="guard-super")assert(h.some(z=>z.toushirouBisha?.superCast&&z.toushirouBisha.from==="防御"));
  console.log(JSON.stringify({route,guardFrame:start.p2.frame,cancelFrame:frame,contacts:h.flatMap(z=>z.contacts).map(q=>[q.id,q.hpAfter])}));return;
 }
 if(route==="guard-rear"){
  await p.keyboard.down("ArrowRight");await wait(z=>z.f.p2.facing===1&&z.f.p2.pose==="guard","turned guard",4);await p.keyboard.up("ArrowRight");
  await wait(z=>z.f.toushirouGuard?.defending&&z.f.p2.frame===852,"rear held",4);
 }
 await p.keyboard.down("KeyJ");await wait(z=>z.f.contacts?.some(c=>c.attacker==="p1"&&c.sourceFrame===131),"real first contact",4);await p.keyboard.up("KeyJ");
 if(route==="guard-block")await wait(z=>z.f.toushirouGuard?.defending&&!z.f.toushirouGuard.hiting,"held recovery",4);
 await p.keyboard.up("ArrowDown");if(route==="guard-block")await wait(z=>z.f.p2.frame===855,"guard recovery",4);await wait(idle,"actual stand");
 const h=await rows(start.tick),hits=h.flatMap(z=>z.contacts).filter(q=>q.attacker==="p1"),q=hits[0],fx=[...new Set(h.flatMap(z=>z.toushirouHeavy.effects.map(e=>e.source)))];
 const media=await p.evaluate(m=>({guardFx:toushirouObserved.guardFx-m.guardFx,sounds:toushirouObserved.formats.slice(m.n)}),media0);
 console.log(JSON.stringify({route,start:[start.p1.x,start.p2.x,start.p1.facing,start.p2.facing],hits,fx,media,frames:[...new Set(h.map(z=>z.p2.frame))]}));
 assert.equal(hits.length,1);
 if(route==="guard-rear"){assert.deepEqual([q.kind,q.id,q.hpAfter],["hit","k1",960]);assert(!fx.includes(603)&&media.guardFx===0);}
 else{assert.deepEqual([q.kind,q.id,q.hpBefore,q.hpAfter,q.energyBefore,q.energyAfter,q.effectType],["block","k1",1000,998,100,92,1]);assert(fx.includes(603)&&media.guardFx>0&&media.sounds.filter(x=>x.join()==="13750,22050,1").length===1);}
}
