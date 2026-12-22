import assert from "node:assert/strict";

export async function verifyTrainingMultitouch(page,cdp,waitFight,born,viewport){
  const canvas=await page.locator("#duel").boundingBox();assert(canvas);
  assert(Math.abs(canvas.width/canvas.height-4/3)<.015,"Native aspect ratio must remain 4:3");
  const controls=page.locator('#local-duel-controls button:visible');
  const overlap=(a,b)=>Math.max(0,Math.min(a.x+a.width,b.x+b.width)-Math.max(a.x,b.x))*
    Math.max(0,Math.min(a.y+a.height,b.y+b.height)-Math.max(a.y,b.y));
  for(const b of await controls.all()){
    const r=await b.boundingBox();assert(r&&r.x>=0&&r.y>=0&&r.x+r.width<=viewport.width+.1&&r.y+r.height<=viewport.height+.1);
    assert.equal(overlap(r,canvas),0,"Touch controls must not hide the canvas");
  }
  const button=code=>page.locator(`#local-duel-controls [data-key="${code}"]`);
  const point=async(code,id)=>{const r=await button(code).boundingBox();assert(r);return {id,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};};
  const send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
  const right=await point("KeyD",11),attack=await point("KeyJ",12),jump=await point("KeyK",13);
  await send("touchStart",[right]);
  await waitFight(r=>r?.p1.right&&r.p1.x>born.p1.x,"P1 physical move did not enter");
  await send("touchStart",[right,attack]);
  const together=await waitFight(r=>r?.p1.right&&r.p1.j&&r.p1.admitted===127,"Second P1 touch erased the held direction or did not enter attack");
  await send("touchEnd",[attack]); // CDP lists the contact being released.
  await waitFight(r=>r?.p1.right&&!r.p1.j,"Releasing attack also released direction");
  assert.equal(await button("KeyD").getAttribute("aria-pressed"),"true");
  assert.equal(await button("KeyJ").getAttribute("aria-pressed"),"false");
  const resumed=await waitFight(r=>r?.p1.right&&r.p1.x>together.last.p1.x,"Held direction did not resume after attack");
  // P2 remains independently keyboard-controlled while P1 has multiple touch points.
  await page.keyboard.down("ArrowLeft");
  await send("touchStart",[right,jump]);
  await waitFight(r=>r?.p1.right&&r.p1.k&&r.p2.left&&r.p1.y<570,"Movement, jump and other-seat keyboard must be independently sampled");
  await send("touchCancel",[]);
  await waitFight(r=>r&&!r.p1.right&&!r.p1.k&&!r.p1.j&&r.p2.left,"Cancelling P1 touch changed P2 physical input or left a held input");
  await page.keyboard.up("ArrowLeft");
  const settled=await waitFight(r=>r&&!r.p1.right&&!r.p1.k&&!r.p2.left&&r.p1.y===570,"Both players must return to neutral input");
  await page.clock.runFor(350);
  const trace=await page.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),settled.last.tick);
  assert(trace.length>3&&trace.every(r=>!r.p1.right&&!r.p1.j&&!r.p1.k&&!r.p2.left),"Cancelled inputs replayed after release");
  assert.equal(await button("KeyD").getAttribute("aria-pressed"),"false");
  assert.equal(await button("KeyK").getAttribute("aria-pressed"),"false");
  console.log(JSON.stringify({viewport,aspect:canvas.width/canvas.height,controlsClear:true,twoSameSeatTouches:true,
    partialRelease:true,keyboardIndependent:true,cancellation:true,moved:resumed.last.p1.x-born.p1.x}));
}
