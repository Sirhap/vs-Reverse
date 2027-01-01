import assert from "node:assert/strict";

// Real jump and floor polling, no actor writes. Touch and keyboard share the
// same classic held-input gate. Release as soon as the intended poll has run.
export async function verifyByakuyaLandingJ({p,wait,read,ready,rows,touch,near,mirror}){
 const J="Numpad1",K="Numpad2",press=k=>p.keyboard.down(k),release=k=>p.keyboard.up(k);
 const attack=on=>mirror?(on?press(J):release(J)):touch(on);
 const at=f=>wait(w=>w.f.p2.frame===f,"Byakuya F"+f,4);
 for(const route of near?["held"]:["early","up","held","late","air-u"]){
  await wait(ready,"ready "+route);
  const before=(await read()).f;
  const mark=await p.evaluate(()=>[byakuyaObserved.motionCells.length,byakuyaObserved.formats.length,byakuyaObserved.directionTouches.length]);
  await press(K);await at(46);await release(K);await at(56);
  if(route==="air-u"){
   await press("Numpad4");await wait(w=>w.f.p2.active==="byakuya-air","air U",4);await release("Numpad4");await at(61);
  }
  await at(67);
  if(route==="up")await press("ArrowUp");
  if(route==="late")await at(70);
  await attack(true);
  const deny=route==="early"||route==="up";
  if(deny)await at(route==="early"?68:70);
  else await wait(w=>w.f.p2.active==="candidate-j"||w.f.p2.pose==="idle","J or missed landing window",4);
  await attack(false);if(route==="up")await release("ArrowUp");
  if(!deny&&(await read()).f.p2.active==="candidate-j"){
   await at(133);
   if(near&&process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE});
  }
  await wait(ready,"natural recovery "+route,8);
  const h=await rows(before.tick),i=h.findIndex(r=>r.p2.active==="candidate-j");
  const hits=h.flatMap(r=>r.contacts.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter,q.hurtVelocity.x]));
  const media=await p.evaluate(([cell,s,t])=>({
   cells:[...new Set(byakuyaObserved.motionCells.slice(cell).map(c=>c.join("/")))],
   pcm:byakuyaObserved.formats.slice(s),touch:byakuyaObserved.directionTouches.slice(t)
  }),mark);
  const roots=h.map(r=>r.p2.frame).filter((f,i,a)=>i===0||a[i-1]!==f);
  console.log(JSON.stringify({route,near,mirror,roots,hits,media}));
  assert(h.every(r=>r.p2.qi===300&&r.p2.energy===100));
  if(!mirror)assert(media.touch.includes(J));
  assert(media.cells.includes("59/782")&&media.cells.includes("59/837")&&media.cells.includes("59/898"));
  assert.equal(media.pcm.filter(x=>x.join()==="8064,11025,1").length,1);
  assert.equal(media.pcm.filter(x=>x.join()==="3990,22050,1").length,1);
  assert.equal(media.pcm.filter(x=>x.join()==="8064,44100,1").length,Number(!deny));
  assert.equal(media.pcm.filter(x=>x.join()==="7423,22050,1").length,Number(near));
  assert.deepEqual(hits,near?[["k1",133,1,970,mirror?3:-3]]:[]);
  if(deny){
   assert.equal(i,-1);assert.deepEqual(roots.slice(-5),[67,68,69,70,1]);
   assert(!h.some(r=>r.p2.pose==="attack"));continue;
  }
  assert(i>0,"landing J must start before F71 idle");
  assert.equal(h[i-1].p2.frame,route==="late"?70:68);
  assert([131,132].includes(h[i].p2.frame));
  assert(media.cells.includes("93/128")&&media.cells.includes("93/298"));
  assert.deepEqual(roots.slice(-3),[143,144,1]);
 }
}
