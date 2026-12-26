import assert from "node:assert/strict";
// Real no-parameter title → training selection (caller), no teleports or injected key state.
export async function proveSasukeAirDash(p,c,read,wait){
 const dash=p.locator('#local-duel-controls [data-key="Numpad3"]'),cdp=await c.newCDPSession(p);
 const first=(await read()).f.tick;
 await p.keyboard.down("Numpad3");await p.clock.runFor(135);await p.keyboard.up("Numpad3");
 assert.equal((await read()).f.p2.energy,100);assert.equal((await read()).f.p2.active,"move");
 for(const dir of [-1,1]){
  if(dir===1){await p.keyboard.down("d");await p.keyboard.down("k");await wait(w=>w.f.p1.x>w.f.p2.x+65,"P1 actually crosses P2");await p.keyboard.up("k");await p.keyboard.up("d");
   await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.facing===1,"physically mirrored");}
  await wait(w=>w.f.p2.energy>=100&&w.f.p2.pose==="idle","original stamina restore");
  const t=(await read()).f.tick;
  await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<474&&w.f.narutoJump?.jumpTimes===1,"single natural airborne grant");
  await p.keyboard.up("Numpad2");assert(await dash.isVisible());
  // Opposite horizontal held at the instant of dash must not change its direction (air vs ground doDash).
  const opposite=dir===1?"ArrowLeft":"ArrowRight";await p.keyboard.down(opposite);
  if(dir===1){const box=await dash.boundingBox();await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,x:box.x+box.width/2,y:box.y+box.height/2}]});}
  else await p.keyboard.down("Numpad3");
  const d=await wait(w=>w.f.p2.active==="dash","source dash entered");assert.equal(d.f.p2.facing,dir);
  if(dir===1)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad3");
  await p.keyboard.up(opposite);await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"restores air fall, lands, original idle");
  const r=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),actor=r.filter(x=>x.p2.active==="dash");
  const launch=actor.find(x=>x.p2.frame===33),brake=actor.find(x=>x.p2.frame===44),released=r.find(x=>x.p2.sasukeDash?.frame===47);
  assert(launch&&brake&&released);assert.equal(launch.p2.vecX,dir*8*2.3);assert.equal(launch.p2.energy,70);
  assert(launch.p2.sasukeDash.cross&&launch.p2.sasukeDash.invulnerable);assert(!launch.p2.sasukeDash.gravity);
  assert(!brake.p2.sasukeDash.cross&&!brake.p2.sasukeDash.invulnerable);assert.equal(released.p2.frame,67);
  assert(actor.every(x=>x.p2.y===launch.p2.y&&x.p2.sasukeDash.jumps===0));
  assert(Math.abs((brake.p2.x-launch.p2.x)*dir-22*.5*8*2.3)<1e-6);
  assert(r.some(x=>x.sasukeDownJ.airDash.shadows.length>0));assert(r.some(x=>x.sasukeDownJ.airDash.dust.includes(20)));
  assert(!r.some(x=>x.contacts?.length));console.log(JSON.stringify({dir,dx:brake.p2.x-launch.p2.x,altitude:launch.p2.y,launch:launch.p2,release:released.p2.frame}));
 }
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<500&&w.f.narutoJump?.jumpTimes===0,"consumed double jump");await p.keyboard.up("Numpad2");
 const tick=(await read()).f.tick;await p.keyboard.down("Numpad3");await p.clock.runFor(210);await p.keyboard.up("Numpad3");
 assert(!await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.some(r=>r.tick>t&&r.p2.active==="dash"),tick));
 await wait(w=>w.f.p2.pose==="idle","natural ground recovery");
 const x=await p.evaluate(t=>({sounds:sasukeObserved.sounds,air:sasukeObserved.airDust,actor:sasukeObserved.dashBody,last:bvnStockTrainingFightEvidence.rows.at(-1).sasukeDownJ.airDash}),first);
 assert.equal(x.sounds.filter(s=>s===17952).length,2);assert(x.actor>0&&x.air>0);assert.equal(x.last.launches,2);
 console.log(JSON.stringify({dashFx:x}));
}
