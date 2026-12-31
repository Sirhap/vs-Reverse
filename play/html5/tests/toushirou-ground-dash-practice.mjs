import assert from "node:assert/strict";
export async function practiceGroundDash({p,cdp,read,wait,rows,route,mirror,inward,away}){
 const L="Numpad3",I="Numpad5",J="Numpad1",idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 if(route.endsWith("-hurt")){
  await p.keyboard.down(inward);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=207,"position for native brake strike",4);await p.keyboard.up(inward);await wait(idle,"native brake target stand");
 }
 const original=(await read()).f,media=await p.evaluate(()=>({a:toushirouObserved.dashActor,d:toushirouObserved.dashGround,s:toushirouObserved.dashShadow,n:toushirouObserved.formats.length}));
 const key=route.endsWith("-walk")?away:inward;
 if(route.endsWith("-walk")){await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.vecX)===8,"real walk before L",4);}
 if(route.endsWith("-j3")){
  await p.keyboard.down(J);await wait(w=>w.f.p2.frame===153,"J1",4);await p.keyboard.up(J);await wait(w=>w.f.p2.frame===156,"J2 native grant",4);
  await p.keyboard.down(J);await wait(w=>w.f.p2.frame===174,"J2",4);await p.keyboard.up(J);await wait(w=>w.f.p2.frame===176,"J3 native grant",4);
  await p.keyboard.down(J);await wait(w=>w.f.p2.frame===198,"J3",4);await p.keyboard.up(J);
  const early=(await read()).f.tick;await p.keyboard.down(L);await p.clock.runFor(18);await p.keyboard.up(L);
  assert((await rows(early)).some(w=>w.p2.dashHeld)&&!(await rows(early)).some(w=>w.p2.active==="dash"));
  await wait(w=>w.f.p2.frame===201,"native F201 L grant",4);
 }else if(!route.endsWith("-walk")) await p.keyboard.down(key);
 if(mirror){const r=await p.locator('#local-duel-controls [data-key="Numpad3"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:9,x:r.x+r.width/2,y:r.y+r.height/2}]});}
 else await p.keyboard.down(L);
 const d=(await wait(w=>w.f.p2.toushirouDash?.frame===37,"real ground L F37",4)).f;
 if(mirror)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up(L);
 if(!route.endsWith("-j3"))await p.keyboard.up(key);
 console.log(JSON.stringify({route,launch:d.p2.toushirouDash,receipt:d.p2.toushirouDashReceipt,energy:d.p2.energy}));
 assert.equal(d.p2.toushirouDashReceipt.air,false);assert.equal(Math.abs(d.p2.toushirouDash.raw),24);assert(!d.p2.toushirouDash.gravity&&!d.p2.toushirouHittable&&d.p2.toushirouDash.cross);assert(d.p2.energy===original.p2.energy-20);
 if(route.endsWith("-hurt")){
  await wait(w=>w.f.p2.frame===42,"pre-brake actual approach",4);await p.keyboard.down("KeyJ");
  await wait(w=>w.f.p1.frame===131||w.f.p2.active==="candidate-hurt","P1 actual strike",4);await p.keyboard.up("KeyJ");
  await p.clock.runFor(140);
  const h=await rows(original.tick),hit=h.find(w=>w.p2.active==="candidate-hurt"&&w.p2.hp===960),strike=h.flatMap(w=>w.contacts).filter(c=>c.target==="p2");
  console.log(JSON.stringify({route,start:original.p2.x,contact:strike,receipt:hit?.p2.toushirouDashReceipt,span:h.filter(w=>w.p1.active==="attack"||w.p2.active==="dash").map(w=>[w.tick,w.p1.frame,w.p1.x,w.p2.frame,w.p2.x,w.p2.toushirouHittable])}));
  assert(hit,"actual native brake hurt");assert.equal(strike.length,1);assert.equal(strike[0].hitType,1);assert.equal(hit.p2.toushirouDashReceipt.phase,"hurt");
  assert([45,46,47].includes(hit.p2.toushirouDashReceipt.frame));assert(hit.p2.toushirouDashReceipt.events.some(e=>e.type==="dash-hurt"));
  assert(h.filter(w=>w.p2.active==="dash"&&w.p2.frame<45).every(w=>!w.contacts.length));
  await wait(idle,"hurt recovery");return;
 }
 const cast=route.endsWith("-neutral")||route.endsWith("-upper")||route.endsWith("-super");
 if(cast||route.endsWith("-late")){
  const target=route.endsWith("-late")?45:40;
  await wait(w=>w.f.p2.frame===target,"native grant boundary",4);
  const dir=route.endsWith("-upper")?"ArrowUp":route.endsWith("-super")?"ArrowDown":null;
  if(dir)await p.keyboard.down(dir);await p.keyboard.down(I);await p.clock.runFor(18);await p.keyboard.up(I);if(dir)await p.keyboard.up(dir);
  if(cast){
   const a=(await wait(w=>w.f.toushirouBisha?.from==="瞬步","actual L to bisha",4)).f;
   assert.equal(a.p2.toushirouDashReceipt.phase,"cancel");assert.equal(a.p2.qi,route.endsWith("-super")?0:200);
   await wait(idle,"actual Bisha end");const h=await rows(original.tick),live=h.filter(w=>w.f?.toushirouBisha||w.toushirouBisha);
   assert(live.length&&live[0].toushirouBisha.from==="瞬步");assert(h.some(z=>z.p2.toushirouDashReceipt?.events?.some(e=>e.type==="dash-cancel")));
   console.log(JSON.stringify({route,from:a.toushirouBisha.from,frame:a.p2.frame,qi:a.p2.qi,receipt:a.p2.toushirouDashReceipt}));return;
  }
 }
 await wait(idle,"ground F48 idle");
 const h=await rows(original.tick),live=h.filter(w=>w.p2.active==="dash"&&w.p2.toushirouDash),finish=h.find(w=>w.p2.toushirouDashReceipt?.phase==="idle"),brake=live.find(w=>w.p2.frame===45);
 const m=await p.evaluate(o=>({actor:toushirouObserved.dashActor-o.a,dust:toushirouObserved.dashGround-o.d,shadow:toushirouObserved.dashShadow-o.s,pcm:toushirouObserved.formats.slice(o.n)}),media);
 assert.deepEqual([...new Set(live.map(w=>w.p2.frame))],Array.from({length:12},(_,i)=>36+i));
 assert(brake&&brake.p2.toushirouDash.damping===12&&brake.p2.toushirouHittable&&!brake.p2.toushirouDash.cross);
 assert(finish&&finish.p2.frame===1&&finish.p2.toushirouDashReceipt.frame===48);
 assert(live.every(w=>!w.p2.toushirouDashReceipt.air));assert(live.filter(w=>w.p2.frame>=37&&w.p2.frame<45).every(w=>Math.abs(w.p2.vecX)===24));
 assert(m.actor>0&&m.dust>0&&m.shadow>0&&m.pcm.filter(x=>x.join()==="17952,22050,1").length===1);
 assert(h.some(w=>w.toushirouHeavy.groundDash.effects.some(e=>e.source===386)));assert(!h.some(w=>w.toushirouBisha));
 assert(h.some(w=>w.toushirouHeavy.groundDash.shadow.some(e=>e.rgbOffset.join()==="0,100,255")));
 if(route==="ground-dash"){assert((d.p2.x-d.p1.x)*(finish.p2.x-finish.p1.x)<0);}
 console.log(JSON.stringify({route,mirror,energy:[original.p2.energy,d.p2.energy],brake:brake.p2.toushirouDash,finish:finish.p2.toushirouDashReceipt,draw:m}));
}
