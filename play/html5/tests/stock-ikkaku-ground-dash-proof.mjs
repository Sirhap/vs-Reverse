import assert from "node:assert/strict";
export async function proveIkkakuGroundDash(p,c,read,wait){
 const L="Numpad3",I="Numpad5",J="Numpad1";
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze&&w.f.p2.qi===300,
 rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t),cdp=await c.newCDPSession(p);
 async function pressL(touch){
  if(touch){const r=await p.locator('#local-duel-controls [data-key="Numpad3"]').boundingBox();assert(r?.width);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:8,x:r.x+r.width/2,y:r.y+r.height/2}]});}
  else await p.keyboard.down(L);
 }
 async function releaseL(touch){
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up(L);
 }
 const launch=()=>wait(w=>w.f.p2.active==="dash"&&w.f.p2.frame===28,"native ground F28");
 for(const face of [-1,1]){
  await wait(ready,"ready floor dash");
  let w=await read();
  // Reposition away from edges for the authored raw velocity. Use opponent's
  // original position so this also tests true cross-body motion.
  const gap=face*(w.f.p1.x-w.f.p2.x),toward0=face===-1?"ArrowLeft":"ArrowRight",away0=face===-1?"ArrowRight":"ArrowLeft";
  if(gap<80){await p.keyboard.down(away0);await wait(z=>face*(z.f.p1.x-z.f.p2.x)>=85,"actual dash opposite-side start");await p.keyboard.up(away0);await wait(ready,"away rest");}
  else if(gap>105){await p.keyboard.down(toward0);await wait(z=>face*(z.f.p1.x-z.f.p2.x)<=105,"actual dash near target");await p.keyboard.up(toward0);await wait(ready,"approach rest");}
  w=await read();const t=w.f.tick,energy=w.f.p2.energy,a0=await p.evaluate(()=>chadObserved.formats.length);
  const toward=face===-1?"ArrowLeft":"ArrowRight";await p.keyboard.down(toward);await pressL(face===1);
  w=await launch();await releaseL(face===1);await p.keyboard.up(toward);
  assert.equal(w.f.p2.vecX,27.5*face);assert.equal(w.f.p2.energy,energy-20);assert.equal(w.f.p2.ikkakuDash.airborne,false);
  assert.deepEqual([w.f.p2.ikkakuDash.cross,w.f.p2.ikkakuDash.hittable,w.f.p2.ikkakuDash.gravity],[true,false,false]);
  const brake=(await wait(z=>z.f.p2.ikkakuDash?.frame===38,"ground F38 brake")).f;
  assert.deepEqual([brake.p2.ikkakuDash.cross,brake.p2.ikkakuDash.hittable],[false,true]);
  if(face===-1){
   await p.keyboard.down(I);await wait(z=>z.f.p2.super&&z.f.p2.frame>=38&&z.f.p2.frame<41,"real I on brake",4);await p.keyboard.up(I);
  }
  await wait(ready,"ground F41 idle");
  const h=await rows(t),dust=h.flatMap(r=>r.ikkakuGround.dashDust),shadow=h.flatMap(r=>r.ikkakuGround.dashShadows),audio=await p.evaluate(i=>chadObserved.formats.slice(i),a0);
  assert(!h.some(r=>r.ikkakuBishaClock));assert(dust.length&&dust.every(x=>x.source===386));assert(shadow.length);assert.equal(audio.filter(f=>f.join()==="17952,22050,1").length,1);
  console.log(JSON.stringify({groundDash:face,raw:w.f.p2.vecX,energy:[energy,w.f.p2.energy],start:w.f.p2.x,end:(await read()).f.p2.x,opponent:w.f.p1.x,range:[Math.min(...h.map(r=>r.p2.x)),Math.max(...h.map(r=>r.p2.x))],dust:386,shadows:shadow.length}));
  assert(h.some(r=>r.p2.active==="dash"&&(face===-1?r.p2.x<r.p1.x:r.p2.x>r.p1.x)));
 }
 // The three source grants all start at F28, not at the first appearance
 // of the dash pose. Trigger one cast by each genuine directional input.
 for(const [key,start,end] of [[null,571,597],["ArrowUp",631,658],["ArrowDown",727,771]]){
  await wait(ready,"full Qi before cancel");await wait(z=>z.f.p2.energy>=20,"energy for dash");
  let w=await read();const away=w.f.p2.x>w.f.p1.x?"ArrowRight":"ArrowLeft";
  if(Math.abs(w.f.p2.x-w.f.p1.x)<300||w.f.p2.facing!==(away==="ArrowRight"?1:-1)){
   await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>300&&z.f.p2.facing===(away==="ArrowRight"?1:-1),"remote dash");await p.keyboard.up(away);await wait(ready,"remote stand");
  }
  const t=(await read()).f.tick;
  await p.keyboard.down(L);w=await launch();const before=w.f.p2.energy;
  // Native super permission precedes another dash poll, even if L held.
  if(key)await p.keyboard.down(key);await p.keyboard.down(I);
  w=await wait(z=>z.f.ikkakuBishaClock?.frame>=start&&z.f.ikkakuBishaClock?.frame<=start+2,"F28 direct "+start);
  await p.keyboard.up(I);if(key)await p.keyboard.up(key);await p.keyboard.up(L);
  assert.equal(w.f.ikkakuBishaClock.from,"瞬步");assert.equal(w.f.p2.qi,start===727?0:200);assert.equal(w.f.p2.energy,before);
  await wait(z=>z.f.ikkakuBishaClock?.frame===end,"native cut-in release");await wait(ready,"cancel return idle");
  const h=await rows(t),i=h.findIndex(r=>r.ikkakuBishaClock?.frame>=start&&r.ikkakuBishaClock.frame<=start+2);
  assert(i>0&&h[i-1].p2.active==="dash"&&h[i-1].p2.frame>=28&&h[i-1].p2.frame<38);
  assert(!h.some(r=>r.contacts?.some(q=>q.attacker==="p2")));assert(h.some(r=>r.ikkakuGround.dashShadowEvents?.some(e=>e.type==="shadow-stop"&&e.frame>=28&&e.frame<38)));
  console.log(JSON.stringify({dashCancel:[h[i-1].p2.frame,h[i].p2.frame],energy:before,whiff:true}));
 }
 // Source J3 F205 authorizes another ground dash, not a fabricated stand.
 await wait(ready,"remote J3 ready");await wait(z=>z.f.p2.energy>=20,"dash energy");
 await p.keyboard.down(J);await wait(z=>[153,154].includes(z.f.p2.frame),"J1 start");await p.keyboard.up(J);
 await wait(z=>z.f.p2.frame===161,"J1 grant");await p.keyboard.down(J);await wait(z=>[171,172,173].includes(z.f.p2.frame),"J2 start");await p.keyboard.up(J);
 await wait(z=>z.f.p2.frame===182,"J2 grant");await p.keyboard.down(J);await wait(z=>[192,193].includes(z.f.p2.frame),"J3 start");await p.keyboard.up(J);
 const w=await wait(z=>z.f.p2.frame===205,"J3 native dash authority"),t=w.f.tick;
 await pressL(true);await launch();await releaseL(true);await wait(ready,"J3 dash recovered");
 const h=await rows(t),i=h.findIndex(r=>r.p2.active==="dash");assert(i>0&&h[i-1].p2.frame>=205&&h[i-1].p2.frame<210);
 console.log(JSON.stringify({J3Dash:[h[i-1].p2.frame,h[i].p2.frame]}));
}
