import assert from "node:assert/strict";
import {setTimeout as sleep} from "node:timers/promises";

// #524 has a dead-end 招换 label, but none of the original checkFrame labels
// 万解/万解W/万解S/空中必杀. Exercise their actual input without fabricating a call to F844.
export async function exerciseDidalaAbsentSpecialLabels(p){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 const span=(a,b)=>p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[a,b]);
 const advance=async(ms=8)=>{await p.clock.runFor(ms);await sleep(1);};
 const wait=async(fn,label)=>{for(let i=0;i<1400;i++){const r=await read();if(fn(r))return r;await advance();}throw Error(label+" "+JSON.stringify(await read()));};
 const ready=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p2.frame===1&&r.p2.qi===300&&r.p1.hp===1000,"real restored idle");
 const obs=()=>p.evaluate(()=>({...didalaObserved,pcm:[...didalaObserved.pcm]}));
 let start=await ready();const away=start.p2.x>start.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(r=>Math.abs(r.p2.x-r.p1.x)>410&&r.p2.pose==="walk","separated actual actors");await p.keyboard.up(away);await ready();
 async function pulse(pre,keys){
  for(const k of keys)await p.keyboard.down(k);
  let r=await read();for(let i=0;i<30&&r.tick===pre.tick;i++){await advance(4);r=await read();}
  for(const k of [...keys].reverse())await p.keyboard.up(k);
  assert.equal(r.tick,pre.tick+1,"exact one true input sample");return r;
 }
 for(const [route,dir] of [["neutral-transform",null],["upper-transform","ArrowUp"],["lower-transform","ArrowDown"],["air-special",null]]){
  let pre=await ready();
  if(route==="air-special"){
   const floor=pre.p2.y;await p.keyboard.down("Numpad2");pre=await wait(r=>r.p2.pose==="jump"&&r.p2.y<floor-65,"authentic rise");await p.keyboard.up("Numpad2");
  }
  const before=await obs(),keys=route==="air-special"?["Numpad5"]:[...(dir?[dir]:[]),"Numpad1","Numpad2"];
  const pressed=await pulse(pre,keys);
  if(route==="air-special")assert(pressed.p2.super&&pressed.p2.pose==="jump","true I sampled while airborne");
  else assert(pressed.p2.j&&pressed.p2.k&&pressed.p2.up===(dir==="ArrowUp")&&pressed.p2.down===(dir==="ArrowDown"),"both actual J/K with original direction sampled");
  const end=await ready(),rows=await span(pre.tick+1,end.tick),after=await obs(),pcm=after.pcm.slice(before.pcm.length);
  assert(rows.length>0&&rows.every(r=>r.p2.id==="didala"&&r.p2.qi===300&&r.p2.actionState!==50&&!(r.p2.frame>=844&&r.p2.frame<=882)&&!["didala-bisha","didala-bisha-up","didala-bisha-super"].includes(r.p2.active)&&!r.p2.narutoReplacement));
  assert(rows.every(r=>!r.contacts.some(x=>x.attacker==="p2")));
  assert.deepEqual([after.bishaAtlas,after.upperAtlas,after.superAtlas,after.replacementPaint],[before.bishaAtlas,before.upperAtlas,before.superAtlas,before.replacementPaint]);
  assert(!pcm.some(x=>["11025,1,13248","22050,1,29952","22050,1,8992"].includes(x.join())));
  console.log(JSON.stringify({route,inputTick:pressed.tick,keys,from:pre.p2.frame,first:pressed.p2.frame,frames:[...new Set(rows.map(r=>r.p2.frame))],qi:end.p2.qi,denied:true,returned:true}));
 }
}
