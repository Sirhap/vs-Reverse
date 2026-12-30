import assert from "node:assert/strict";
import {setTimeout as sleep} from "node:timers/promises";
export async function exerciseDidalaReplacementBounds(p,variant){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const advance=async(ms=8)=>{await p.clock.runFor(ms);await sleep(1);};
 const wait=async(fn,label,ms=8,max=1600)=>{for(let i=0;i<max;i++){const r=await read();if(fn(r))return r;await advance(ms);}throw Error(label+" "+JSON.stringify(await read()));};
 const idle=r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p2.frame===1;
 const ready=()=>wait(idle,"real idle");
 const obs=()=>p.evaluate(()=>({...didalaObserved,pcm:[...didalaObserved.pcm]}));
 const all=(a,b)=>p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[a,b]);
 async function faceAndNear(){
  let r=await ready(),dir=r.p1.x<r.p2.x?"KeyD":"KeyA",face=dir==="KeyD"?1:-1;
  if(Math.abs(r.p1.x-r.p2.x)>29||r.p1.facing!==face){await p.keyboard.down(dir);await wait(q=>q.p1.facing===face&&Math.abs(q.p1.x-q.p2.x)<=29,"physical P1 facing/near");await p.keyboard.up(dir);r=await ready();}
  return r;
 }
 let hurt,trace=[];
 if(variant==="energy"||variant==="overdraw"){
  await p.keyboard.down("ArrowRight");await wait(r=>r.p2.x>=990,"right wall",17);await p.keyboard.up("ArrowRight");await ready();await faceAndNear();
  for(let i=0;i<(variant==="overdraw"?2:4);i++){
   await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad3");const t=await wait(r=>r.p2.active==="candidate-dash"&&r.p2.sourceTeleport,"real Didala floor dash debit",4);
   trace.push(t.p2.energy);await p.keyboard.up("Numpad3");await p.keyboard.up("ArrowRight");await ready();
  }
  assert.deepEqual(trace,variant==="overdraw"?[80,60]:[80,60,40,20]);await p.keyboard.down("KeyJ");hurt=await wait(r=>r.p2.active==="candidate-hurt"&&r.p2.hp===960,"real low-energy hurt",4);await p.keyboard.up("KeyJ");
  assert((variant==="overdraw"?hurt.p2.energy>=50&&hurt.p2.energy<100:hurt.p2.energy<50)&&hurt.p2.qi>=100);
 }else{
  for(let i=0;i<3;i++){
   let pre=await ready();const toward=pre.p2.x>pre.p1.x?"ArrowLeft":"ArrowRight";
   if(Math.abs(pre.p1.x-pre.p2.x)>31){await p.keyboard.down(toward);await wait(r=>Math.abs(r.p1.x-r.p2.x)<=31,"native approach");await p.keyboard.up(toward);pre=await ready();}
   if(pre.p1.facing!==(pre.p2.x>pre.p1.x?1:-1))pre=await faceAndNear();
   await p.keyboard.down("KeyJ");await wait(r=>r.p1.active==="attack"&&r.p1.frame===129,"real F129 before contact",8);await p.keyboard.up("KeyJ");
   // The known original neutral interrupt must enter before F131; never hold the super across a missed contact.
   await p.keyboard.down("Numpad5");await advance(22);await p.keyboard.up("Numpad5");
   hurt=await wait(r=>r.p2.active==="candidate-hurt","real neutral interruption",4,350);
   const rs=await all(pre.tick+1,hurt.tick),cast=rs.find(r=>r.p2.active==="didala-bisha"),hits=rs.flatMap(r=>r.contacts);
   assert(cast?.p2.frame===478&&hits.length===1&&hits[0].attacker==="p1"&&hits[0].sourceFrame===131,"actual F478 before original F131 only");
   assert(Math.abs(hurt.p2.qi-(pre.p2.qi-100+3.2))<1e-7);trace.push(hurt.p2.qi);console.log(JSON.stringify({interruption:i,frame:cast.p2.frame,pre:[pre.p2.x,pre.p2.qi],after:[hurt.p2.hp,hurt.p2.qi],hit:hits[0].sourceFrame}));
  }
  assert(hurt.p2.qi<100&&hurt.p2.energy>=50);assert(trace.every((v,i)=>Math.abs(v-[203.2,106.4,9.6][i])<1e-7));
 }
 if(variant==="overdraw"){
  const before=await obs();await p.keyboard.down("Numpad6");await wait(r=>r.p2.narutoReplacement?.hold>0,"native overdraft replacement",4);await p.keyboard.up("Numpad6");
  const rows=await all(hurt.tick,(await read()).tick),start=rows.find(r=>r.p2.narutoReplacement),mark=start.p2.narutoReplacement;
  assert(start.p2.energy===0&&start.p2.energyOverLoad&&start.p2.qi===200&&start.p2.fzqi===100&&mark.hold===61&&mark.energyCooldown===23);
  const expectedX=Math.max(10,Math.min(990,mark.x+125*hurt.p2.facing));assert(Math.abs(start.p2.x-expectedX)<1e-8,"original signed raw250 replacement at stage wall");
  const recovered=await wait(r=>!r.p2.narutoReplacement&&r.p2.energy>30&&!r.p2.energyOverLoad,"natural >30 overload recovery",8,2400),allRows=await all(start.tick,recovered.tick),after=await obs();
  assert(allRows.filter(r=>r.p2.narutoReplacement?.hold>0).length===61);
  const cleared=allRows.findIndex(r=>!r.p2.energyOverLoad);assert(cleared>0&&allRows[cleared-1].p2.energy<=30&&allRows[cleared].p2.energy>30);
  assert(!allRows.some(r=>r.garra?.events?.some(e=>e.type==="garra-summon")||r.p2.burst));assert.equal(after.pcm.slice(before.pcm.length).filter(x=>x.join()==="22050,1,8992").length,1);assert(after.replacementPaint>before.replacementPaint);
  console.log(JSON.stringify({variant,trace,before:[hurt.p2.x,hurt.p2.facing,hurt.p2.qi,hurt.p2.energy],entry:[mark.x,start.p2.x,start.p2.qi,start.p2.energy,start.p2.energyOverLoad],hold:61,clear:[allRows[cleared-1].p2.energy,allRows[cleared].p2.energy],recovered:recovered.p2.energy,paint:after.replacementPaint-before.replacementPaint}));return;
 }
 const start=hurt.tick,before=await obs();await p.keyboard.down("Numpad6");await wait(r=>r.tick>=start+12&&r.p2.active==="candidate-hurt","real held O denied",4);await p.keyboard.up("Numpad6");const end=await ready(),after=await obs(),rows=await all(start,end.tick),pcm=after.pcm.slice(before.pcm.length);
 assert(rows.every(r=>!r.p2.narutoReplacement&&!r.p2.burst&&!r.garra?.events?.some(e=>e.type==="garra-summon")));
 assert(!pcm.some(x=>x.join()==="22050,1,8992")&&after.replacementPaint===before.replacementPaint);
 console.log(JSON.stringify({variant,trace,qi:hurt.p2.qi,energy:hurt.p2.energy,hp:hurt.p2.hp,deniedRows:rows.length,denied:true}));
}
