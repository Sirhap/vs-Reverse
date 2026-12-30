import assert from "node:assert/strict";
import {setTimeout as sleep} from "node:timers/promises";
export async function exerciseDidalaDashEnergyBrake(p){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const span=(a,b)=>p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[a,b]);
 const advance=async(ms=8)=>{await p.clock.runFor(ms);await sleep(1);};
 const wait=async(fn,label,max=2200)=>{for(let i=0;i<max;i++){const r=await read();if(fn(r))return r;await advance();}throw Error(label+" "+JSON.stringify(await read()));};
 const ready=()=>wait(r=>r.p2.active==="move"&&r.p2.pose==="idle"&&r.p2.frame===1&&r.p1.pose==="idle","native recovered idle");
 const press=async(keys,fn,label)=>{for(const k of keys)await p.keyboard.down(k);const r=await wait(fn,label);for(const k of [...keys].reverse())await p.keyboard.up(k);return r;};
 const observed=()=>p.evaluate(()=>didalaObserved.pcm.length);
 const sounds=async(n)=>p.evaluate(n=>didalaObserved.pcm.slice(n).filter(a=>a.join()==="11025,1,7933").length,n);
 const approx=(a,b)=>Math.abs(a-b)<1e-7;
 const entries=[];
 await ready();await press(["ArrowRight"],r=>r.p2.x>=990,"real right wall");await ready();
 async function dash({delay=false,brake=false}={}){
  let pre=await ready();if(delay){const t=pre.tick;pre=await wait(r=>r.tick>t&&r.p2.pose==="idle","extra real idle callback");}
  const sound=await observed(),a=await press(["ArrowRight","Numpad3"],r=>r.p2.active==="candidate-dash"&&r.p2.sourceTeleport,"source F29/30 ground dash");
  if(brake){
   await wait(r=>r.p2.frame===38,"source stopped after F36");
   await press(["KeyJ"],r=>r.p1.active==="attack"&&r.p1.frame===129,"real P1 J before warmed brake");
   const swing=await wait(r=>r.p1.active==="attack"&&r.p1.frame===131,"real P1 attack overlaps restored body");
   assert(swing.p2.frame>=39&&swing.p2.frame<=43&&swing.p2.sourceTeleport.body&&!swing.p2.sourceTeleport.allowBeHit&&swing.contacts.length===0,"F39 BDMN is not a hittability grant");console.log(JSON.stringify({brakeCounter:[swing.tick,swing.p1.frame,swing.p2.frame,swing.p2.sourceTeleport.body,swing.p2.sourceTeleport.allowBeHit],contacts:swing.contacts.length}));
  }
  const end=await ready(),rows=await span(pre.tick,end.tick),live=rows.filter(r=>r.p2.sourceTeleport),first=live[0],last=live.at(-1);
  assert(first.tick===a.tick&&[29,30].includes(first.p2.frame)&&last.p2.frame===43&&rows.at(-1).p2.frame===1);
  assert(live.every(r=>r.p2.sourceTeleport.body===(r.p2.frame>=39)&&!r.p2.sourceTeleport.allowBeHit&&!r.p2.sourceTeleport.cross&&!r.p2.sourceTeleport.applyG&&r.p2.y===570));
  assert(live.some(r=>r.p2.frame===33&&r.p2.vecX===60)&&live.some(r=>r.p2.frame===36&&r.p2.vecX===0)&&live.flatMap(r=>r.contacts).length===0);
  assert.equal(await sounds(sound),1,"one original F30 #32 PCM");
  assert(approx(first.p2.energy,Math.max(0,pre.p2.energy-20))&&first.p2.energyOverLoad===(pre.p2.energyOverLoad||pre.p2.energy<20));
  const rec={pre:[pre.p2.energy,pre.p2.energyOverLoad],entry:[first.p2.frame,first.p2.energy,first.p2.energyOverLoad,first.p2.energyCooldown],last:[last.p2.frame,last.p2.energyCooldown],end:[end.p2.frame,end.p2.energy,end.p2.energyOverLoad],brake};entries.push(rec);console.log(JSON.stringify(rec));return rec;
 }
 for(let i=0;i<6;i++)await dash({delay:i%2===1});
 assert.deepEqual(entries.map(x=>x.entry.slice(1,3)),[[80,false],[60,false],[40,false],[20,false],[0,false],[0,true]]);
 const before=await ready(),n=await observed();await p.keyboard.down("Numpad3");await wait(r=>r.tick>=before.tick+6,"real low overloaded dash held");await p.keyboard.up("Numpad3");let after=await read();const denied=await span(before.tick+1,after.tick);assert(denied.every(r=>r.p2.dashHeld&&r.p2.energy<20&&r.p2.energyOverLoad&&!r.p2.sourceTeleport&&r.p2.frame===1));assert.equal(await sounds(n),0);
 const retry=await wait(r=>r.p2.energy>=20&&r.p2.energy<21&&r.p2.energyOverLoad,"overloaded but native twenty-energy permission");const seven=await dash();assert(seven.pre[1]&&seven.pre[0]>=20&&seven.entry[1]<1&&seven.entry[2]);
 const recoveryStart=(await read()).tick,clear=await wait(r=>!r.p2.energyOverLoad&&r.p2.energy>30,"natural strictly greater than thirty recovery"),hist=await span(recoveryStart,clear.tick);assert(hist.at(-2).p2.energy<=30&&hist.at(-2).p2.energyOverLoad&&hist.at(-1).p2.energy>30&&!hist.at(-1).p2.energyOverLoad);
 console.log(JSON.stringify({deniedRows:denied.length,retry:[retry.p2.energy,retry.p2.energyOverLoad],clear:[hist.at(-2).p2.energy,hist.at(-1).p2.energy]}));
 await wait(r=>r.p2.energy>=100,"full natural recovery");await press(["KeyD"],r=>r.p2.x-r.p1.x<=29&&r.p2.x-r.p1.x>5&&r.p1.facing===1,"P1 real approach at right wall");await ready();
 const inv=await dash({brake:true});assert(inv.brake);const unguarded=await press(["KeyJ"],r=>r.p1.active==="attack"&&r.p1.frame===129,"post-F44 real normal J");const hit=await wait(r=>r.contacts.some(h=>h.attacker==="p1"&&h.sourceFrame===131),"restored hittability after F44");assert.equal(hit.p2.hp,960);await ready();console.log(JSON.stringify({afterIdleHit:[unguarded.tick,hit.tick,hit.p2.hp],entries:entries.length}));
 assert(entries.some(x=>x.entry[0]===29)&&entries.some(x=>x.entry[0]===30),"both real entry phases exercised");
 for(const x of entries)assert.equal(x.entry[3],x.entry[0]===30?23:24,"source renderEnergy consumes exact same animation wall");
}
