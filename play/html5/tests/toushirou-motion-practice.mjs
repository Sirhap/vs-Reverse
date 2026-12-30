import assert from "node:assert/strict";

export async function practiceMotion({p,rows,wait,read,route}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze;
 const t=(await read()).f.tick,media0=await p.evaluate(()=>({ground:toushirouObserved.jumpGround,air:toushirouObserved.jumpAir,land:toushirouObserved.jumpLand,sounds:toushirouObserved.formats.length}));
 const key="Numpad2";
 const jump=async()=>{await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.frame===58,"native first K",4);await p.keyboard.up(key);};
 if(route==="motion-double"){
  const floor=(await read()).f.tick;
  await p.keyboard.down("ArrowDown");await p.keyboard.down(key);await p.clock.runFor(42);await p.keyboard.up(key);await p.keyboard.up("ArrowDown");await wait(idle,"main-floor S+K refusal");
  assert(!(await rows(floor)).some(q=>q.p2.frame===53||q.p2.toushirouJump?.phase==="drop"));
  await jump();
  assert.equal((await read()).f.p2.toushirouJump.jumpTimes,1);
  const early=(await read()).f.tick;
  await p.keyboard.down(key);await p.clock.runFor(22);await p.keyboard.up(key);
  assert((await rows(early)).every(q=>q.p2.toushirouJump?.jumpTimes===1));
  await wait(w=>w.f.p2.toushirouJump?.jumpGranted&&w.f.p2.toushirouJump.inAir,"original late air K grant",4);
  await p.keyboard.down(key);await wait(w=>w.f.narutoJump?.event==="air-launch"&&w.f.p2.frame===58&&w.f.p2.toushirouJump?.jumpTimes===0,"true second jump",4);await p.keyboard.up(key);
  await wait(w=>w.f.p2.toushirouJump?.jumpGranted&&w.f.p2.toushirouJump.inAir,"exhausted later K grant",4);
  const spent=(await read()).f.tick;await p.keyboard.down(key);await p.clock.runFor(22);await p.keyboard.up(key);
  assert(!(await rows(spent)).some(q=>q.f?.narutoJump?.event==="air-launch"||q.narutoJump?.event==="air-launch"));
  await wait(w=>w.f.p2.toushirouJump?.phase==="landing"&&!w.f.p2.toushirouJump.landingJ&&w.f.p2.frame<=74,"before native land J",4);
  const before=(await read()).f.tick;await p.keyboard.down("Numpad1");await p.clock.runFor(16);await p.keyboard.up("Numpad1");
  assert(!(await rows(before)).some(q=>[148,149].includes(q.p2.frame)));
  await wait(w=>w.f.p2.toushirouJump?.landingJ&&w.f.p2.frame>=75&&w.f.p2.frame<78,"native deferred land J",4);
  assert.equal((await read()).f.p2.toushirouJump.airHitTimes,1);
  await p.keyboard.down("Numpad1");await wait(w=>[148,149].includes(w.f.p2.frame)&&w.f.p2.active==="candidate-j","native landing directly J1",4);await p.keyboard.up("Numpad1");
 }else if(route==="motion-roof"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>750,"real below right roof",4);await p.keyboard.up("ArrowRight");await wait(idle,"below roof stand");
  await jump();await wait(w=>idle(w)&&Math.abs(w.f.p2.y-492.2)<.001,"true right roof standing",4);
  const before=(await read()).f.tick;
  await p.keyboard.down("ArrowDown");await p.keyboard.down(key);await wait(w=>w.f.p2.toushirouJump?.phase==="drop"&&w.f.p2.frame===68,"real roof S+K",4);await p.keyboard.up(key);await p.keyboard.up("ArrowDown");
  const v=(await read()).f.p2;assert.equal(v.vecY,5);assert.equal(v.toushirouJump.jumpTimes,0);assert(Math.abs(v.y-493.2)<.001);
  await p.keyboard.down(key);await p.clock.runFor(30);await p.keyboard.up(key);
  assert(!(await rows(before)).some(q=>q.narutoJump?.event==="air-launch"));
 }else{
  await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");await wait(w=>[432,433].includes(w.f.p2.frame),"native ground W+U",4);await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");
  await wait(w=>w.f.p2.frame===68&&w.f.p2.toushirouJump?.inAir&&w.f.p2.toushirouJump.jumpTimes===2&&w.f.p2.toushirouJump.airHitTimes===1,"native W+U return grants air action",4);
  await p.keyboard.down("Numpad1");await wait(w=>[87,88].includes(w.f.p2.frame)&&w.f.p2.toushirouAir?.phase==="air-j","native W+U fall to air J",4);await p.keyboard.up("Numpad1");
  const a=(await read()).f.p2.toushirouAir;assert(a.jumpTimes===0&&a.airHitTimes===0);
 }
 await wait(idle,"native final stand");
 const h=await rows(t),media=await p.evaluate(m=>({ground:toushirouObserved.jumpGround-m.ground,air:toushirouObserved.jumpAir-m.air,land:toushirouObserved.jumpLand-m.land,sounds:toushirouObserved.formats.slice(m.sounds)}),media0);
 const events=h.filter(q=>q.narutoJump?.event).map(q=>[q.narutoJump.event,q.p2.frame,q.p2.y,q.p2.toushirouJump?.jumpTimes??null,q.p2.toushirouJump?.airHitTimes??null]);
 const airFx=h.flatMap(q=>q.narutoJump?.fx??[]).filter(q=>q.key==="air");
 const frames=h.filter((q,i)=>i===0||h[i-1].p2.frame!==q.p2.frame).map(q=>[q.p2.frame,q.p2.y,q.p2.toushirouJump?.phase,q.p2.toushirouJump?.jumpTimes,q.p2.toushirouJump?.landingJ]);
 console.log(JSON.stringify({route,media,events,airFx,frames}));
 assert(h.every(q=>q.p2.hp===1000&&q.p1.hp===1000&&q.p2.qi===300&&q.p2.energy===100)&&!h.some(q=>q.contacts.length));
 const cue=a=>media.sounds.filter(v=>v.join()===a.join()).length;
 if(route==="motion-double"){
  assert.equal(events.filter(e=>e[0]==="launch").length,1);assert.equal(events.filter(e=>e[0]==="air-launch").length,1);
  assert(media.air>0&&airFx.some(e=>e.sourceFrame===1)&&media.ground>0&&media.land>0);
  assert.equal(cue([8064,11025,1]),2);assert.equal(cue([3990,22050,1]),1);assert.equal(cue([8064,44100,1]),1);
  const i=h.findIndex(q=>[148,149].includes(q.p2.frame));assert(i>0&&h[i-1].p2.toushirouJump?.landingJ&&h[i-1].p2.toushirouJump.phase==="landing");
 }else if(route==="motion-roof"){
  assert.equal(events.filter(e=>e[0]==="drop").length,1);assert(media.ground>0&&media.air===0&&media.land>0);
  assert.equal(cue([8064,11025,1]),1);assert.equal(cue([3990,22050,1]),2);
  assert.equal(events.filter(e=>e[0]==="land").length,2);assert(events.some(e=>e[0]==="land"&&e[2]===570&&e[4]===1));
 }else{
  assert(!events.some(e=>e[0]==="launch"||e[0]==="air-launch"));
  for(const spec of [[13248,22050,2],[16222,11025,1],[2778,44100,1]])assert.equal(cue(spec),1);
  const i=h.findIndex(q=>[87,88].includes(q.p2.frame));assert(i>0&&h[i-1].p2.frame===68&&h[i-1].p2.toushirouJump?.jumpTimes===2);
 }
}
