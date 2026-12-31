import assert from "node:assert/strict";
export async function practiceItachiDash(p,route){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1)),media=()=>p.evaluate(()=>itachiGroundObserved);
 async function wait(fn,label){for(let i=0;i<330;i++){const r=await read();if(fn(r))return r;await p.clock.runFor(13);}throw Error(label+" "+JSON.stringify(await read()));}
 const idle=()=>wait(r=>r.p2.pose==="idle"&&r.p1.pose==="idle","floor idle");
 if(route==="mirror"){
  await p.keyboard.down("d");await wait(r=>r.p1.x>=505,"center");await p.keyboard.up("d");await idle();
  await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad2");await wait(r=>r.p2.y<540,"cross jump");
  await p.keyboard.up("Numpad2");await wait(r=>r.p1.x-r.p2.x>=110,"cross");await p.keyboard.up("ArrowLeft");await idle();
  // Crossing does not itself turn this fighter. Establish the mirrored
  // orientation by actually walking toward P1 before the second jump.
  await p.keyboard.down("ArrowRight");await wait(r=>r.p2.facing===1&&r.p1.x-r.p2.x<104&&r.p1.x>r.p2.x,"face back toward P1");await p.keyboard.up("ArrowRight");await idle();
 }
 const initial=await read(),m0=await media();assert.equal(initial.p2.facing,route==="mirror"?1:-1);await p.keyboard.down("Numpad2");await wait(r=>r.p2.frame===46&&r.p2.y<526,"jump");await p.keyboard.up("Numpad2");
 if(route==="spent"){
  await wait(r=>r.p2.frame===51&&r.p2.vecY>=0,"apex");await p.keyboard.down("Numpad2");await wait(r=>r.narutoJump?.event==="air-launch","second jump");await p.keyboard.up("Numpad2");
  await p.keyboard.down("Numpad3");await p.clock.runFor(34);await p.keyboard.up("Numpad3");
 }else{
  if(route==="mirror"){
   const button=await p.locator('#local-duel-controls [data-key="Numpad3"]').boundingBox(),cdp=await p.context().newCDPSession(p);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:3,x:button.x+button.width/2,y:button.y+button.height/2}]});
   await wait(r=>r.p2.active==="dash","touch dash");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();
  }else{await p.keyboard.down("Numpad3");await wait(r=>r.p2.active==="dash","key dash");await p.keyboard.up("Numpad3");}
  await wait(r=>r.p2.itachiDash?.phase==="idle"&&r.p2.frame===56,"native air idle to fall");
  await p.keyboard.down("Numpad3");await p.clock.runFor(34);await p.keyboard.up("Numpad3");
 }
 await idle();const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),initial.tick),m=await media();
 const dash=rows.filter(r=>r.p2.active==="dash"),events=rows.flatMap(r=>(r.p2.itachiDash?.events??[]).filter(h=>r.p2.active==="dash").map(h=>h.type)),pcm=m.pcm.slice(m0.pcm.length),draws=m.dashArt-m0.dashArt;
 const cue=pcm.filter(a=>a.join()==="22050,1,17952").length;assert.equal(cue,route==="spent"?0:1);
 if(route==="spent"){assert.equal(dash.length,0);assert.equal(draws,0);assert(rows.every(r=>r.p2.energy===100));}
 else{
  const q=f=>dash.find(r=>r.p2.frame===f)?.p2,dir=route==="mirror"?1:-1;assert.equal(q(27).itachiDash.raw,dir*30);assert(q(27).itachiDash.cross&&!q(27).itachiDash.hurt);
  assert.equal(q(34).itachiDash.raw,0);assert.equal(q(34).itachiDash.damper,0);assert(!q(34).itachiDash.cross&&q(34).itachiDash.hurt);
  assert(dash.every(r=>r.p2.itachiDash.jumps===0));assert.equal(dash[0].p2.energy,70);assert(draws>0);assert(events.filter(e=>e==="dash-launch").length===1);if(route==="mirror")assert(m.dashTouch>m0.dashTouch);
 }
 assert(rows.every(r=>r.p1.hp===1000&&r.p2.hp===1000));console.log(JSON.stringify({route,draws,pcm,events:[...new Set(events)],roots:[...new Set(dash.map(r=>r.p2.frame))]}));
}
