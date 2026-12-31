import assert from "node:assert/strict";
import {assertItachiFreeze} from "./itachi-freeze-proof.mjs";
export async function exerciseItachiAirJ({p,route}){
 const last=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),media=()=>p.evaluate(()=>itachiGroundObserved);
 async function wait(ok,label){for(let i=0;i<320;i++){const r=await last();if(ok(r))return r;await p.clock.runFor(18);}throw Error(label+" "+JSON.stringify(await last()));}
 const idle=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&!r.itachiAirShots.length,"idle");
 if(route==="mirror"){
  await p.keyboard.down("d");await wait(r=>r.p1.x>=505,"central P1");await p.keyboard.up("d");await idle();
  await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad2");await wait(r=>r.p2.y<540,"cross jump");
  await p.keyboard.up("Numpad2");await wait(r=>r.p1.x-r.p2.x>=110,"cross");await p.keyboard.up("ArrowLeft");await idle();
 }
 const dir=route==="mirror"?1:-1,toward=dir===1?"ArrowRight":"ArrowLeft";
 if(route!=="far"){
  await p.keyboard.down(toward);
  await wait(r=>r.p2.facing===dir&&Math.abs(r.p1.x-r.p2.x)<=105,"approach");await p.keyboard.up(toward);await idle();
 }
 const before=await last(),base=await media();
 await p.keyboard.down("Numpad2");
 await wait(r=>r.p2.vecY<0&&r.p2.y<514,"rise");await p.keyboard.up("Numpad2");
 if(route==="mirror"){
  const key=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox(),cdp=await p.context().newCDPSession(p);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:3,x:key.x+key.width/2,y:key.y+key.height/2}]});
  await wait(r=>r.p2.active==="itachi-air-j","touch strike");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 }
 else{await p.keyboard.down("Numpad1");await wait(r=>r.p2.active==="itachi-air-j","air attack");await p.keyboard.up("Numpad1");}
 await wait(r=>r.p2.active==="itachi-air-j","signed entry");await idle();
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick);
 const frames=[...new Set(rows.filter(r=>r.p2.active==="itachi-air-j").map(r=>r.p2.frame))];
 const hits=rows.flatMap(r=>r.contacts),m=await media(),art=m.airArt.slice(base.airArt.length),pcm=m.pcm.slice(base.pcm.length).map(q=>q[2]);
 const born=id=>rows.find(r=>r.itachiAirShots.some(q=>q.id===id)),first=born("tk"),second=born("tk2");
 console.log(JSON.stringify({route,gap:before.p2.x-before.p1.x,frames,shots:[first,second].map(r=>r?.itachiAirShots),hits,art:[...new Set(art)],pcm}));
 assert(frames[0]>=80&&frames[0]<=81&&frames.includes(83)&&frames.includes(93));
 assert.equal(first.p2.frame,84);assert.equal(second.p2.frame,87);assert.equal(first.p2.facing,dir);
 assert.equal(pcm.filter(n=>n===2911).length,1);assert.equal(pcm.filter(n=>n===2932).length,2);
 assert([1,82,163,405,486,244,295,336].every(y=>art.includes(y)));
 assert(rows.some(r=>r.p2.frame===56)&&rows.at(-1).p2.pose==="idle"&&rows.every(r=>r.p2.energy===100&&r.p2.qi===300));
 if(route==="mirror")assert(m.airTouch>base.airTouch);
 if(route==="far")assert.equal(hits.length,0);
 else{
  assert.deepEqual(hits.map(h=>[h.id,h.kind,h.hitType,h.hitVO.power,h.detachedSymbol,h.sourceQi.gain]),[["tk","hit",1,30,61,3],["tk2","hit",1,30,61,3]]);
  assert.deepEqual(hits.map(h=>h.hpAfter),[970,940]);assertItachiFreeze(rows,[["tk",1,3],["tk2",1,3]]);
  assert(hits.every(h=>h.hitVO.hurtType===0&&h.hurtVelocity.y===0)&&!rows.some(r=>r.p1.pose==="fly"));
 }
}
