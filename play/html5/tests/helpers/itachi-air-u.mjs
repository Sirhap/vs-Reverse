import assert from "node:assert/strict";
import {assertItachiFreeze} from "./itachi-freeze-proof.mjs";
export async function exerciseItachiAirU({p,route}){
 const last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),media=()=>p.evaluate(()=>itachiGroundObserved);
 async function wait(fn,n){for(let i=0;i<330;i++){const r=await last();if(fn(r))return r;await p.clock.runFor(16);}throw Error(n+" "+JSON.stringify(await last()));}
 const idle=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle","idle");
 if(route==="mirror"){
  await p.keyboard.down("d");await wait(r=>r.p1.x>=505,"P1 crosses center");await p.keyboard.up("d");await idle();
  await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad2");await wait(r=>r.p2.y<540,"cross jump");await p.keyboard.up("Numpad2");
  await wait(r=>r.p1.x-r.p2.x>=125,"crossed");await p.keyboard.up("ArrowLeft");await idle();
 }
 if(route!=="far"){
  await p.keyboard.down(route==="mirror"?"ArrowRight":"ArrowLeft");await wait(r=>Math.abs(r.p1.x-r.p2.x)<=103,"approach");await p.keyboard.up(route==="mirror"?"ArrowRight":"ArrowLeft");await idle();
 }
 const start=await last(),base=await media();await p.keyboard.down("Numpad2");await wait(r=>r.p2.y<538&&r.p2.vecY<0,"real jump");await p.keyboard.up("Numpad2");
 if(route==="chain"){
  await p.keyboard.down("Numpad1");await wait(r=>r.p2.active==="itachi-air-j","start J");await p.keyboard.up("Numpad1");
  await wait(r=>r.p2.frame===91&&r.p2.active==="itachi-air-j","F91 grant");
 }
 if(route==="mirror"){
  const t=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox(),cdp=await p.context().newCDPSession(p);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:8,x:t.x+t.width/2,y:t.y+t.height/2}]});
  await wait(r=>r.p2.active==="itachi-air-u","trusted U");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 }else{await p.keyboard.down("Numpad4");await wait(r=>r.p2.active==="itachi-air-u","accept U");await p.keyboard.up("Numpad4");}
 await idle();
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),start.tick),seq=rows.filter(r=>r.itachiDive);
 const frames=[...new Set(seq.map(r=>r.p2.frame))],contacts=rows.flatMap(r=>r.contacts),hits=contacts.filter(h=>h.id==="tz"),m=await media();
 const art=m.diveArt.slice(base.diveArt.length),pcm=m.pcm.slice(base.pcm.length).map(q=>q[2]),shadow=rows.map(r=>r.itachiDiveShadow);
 console.log(JSON.stringify({route,gap:start.p2.x-start.p1.x,frames,tz:hits,all:contacts.map(h=>[h.id,h.hpAfter]),art:[...new Set(art.map(a=>a[0]))],shadow:shadow.at(-1),slow:[...new Set(rows.map(r=>r.itachiSlow?.left))],pcm}));
 assert(frames[0]>=98&&frames[0]<=99&&frames.includes(103)&&frames.includes(104)&&frames.includes(118));
 assert(seq.some(r=>r.itachiDive.land&&r.p2.frame>=116&&r.p2.frame<=117));
 assert(rows.some(r=>r.itachiSlow?.left===30)&&rows.some(r=>r.itachiSlow?.left===0));
 assert(shadow.some(s=>s.active)&&shadow.at(-1).starts>=1&&shadow.at(-1).captures>=1);
 assert(art.some(a=>a[1]<.8)&&[283,404,525,646,811,1,52,93].every(y=>art.some(a=>a[0]===y)));
 assert.equal(pcm.filter(n=>n===3990).length,1);assert.equal(pcm.filter(n=>n===8064).length,1);
 assert(seq.some(r=>r.narutoJump?.fx?.some(e=>e.key==="land"&&e.seat===2)));
 assert.equal(pcm.filter(n=>n===6086).length,1);assert.equal(rows.at(-1).p2.energy,100);
 if(route==="mirror")assert(m.touch>base.touch);
 if(route==="far")assert.equal(hits.length,0);
 else if(route!=="chain"){
  assert.equal(hits.length,1);const h=hits[0];assert.deepEqual([h.hitType,h.hitVO.power,h.hitVO.hurtType,h.hpAfter],[6,120,1,880]);
  assert.deepEqual(h.hurtVelocity,{x:route==="mirror"?5:-5,y:0});assert.equal(pcm.filter(n=>n===9024).length,1);
  assert(rows.some(r=>r.p1.active==="zhao3-fly")&&rows.some(r=>r.p1.frame===814)&&rows.some(r=>r.p1.frame===823));
  assert(h.sourceFrame>=104&&h.sourceFrame<=114);assertItachiFreeze(rows,[["tz",6,24]]);
 }else{
  assert(rows.some(r=>r.p2.active==="itachi-air-j"&&r.p2.frame===91));
  assert.deepEqual(contacts.map(h=>[h.id,h.hitType,h.hpAfter]),[["tk",1,970],["tk2",1,940],["tz",6,820]]);
  assert.equal(pcm.filter(n=>n===9024).length,1);
 }
}
