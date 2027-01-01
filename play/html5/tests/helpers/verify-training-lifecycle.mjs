import assert from "node:assert/strict";
const landscape={width:844,height:390},portrait={width:390,height:844};
const send=(cdp,type,points=[])=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
async function resize(page,viewport){
  await page.setViewportSize(viewport);
  await page.clock.runFor(120);
  assert.equal(await page.evaluate(()=>matchMedia("(orientation:portrait)").matches),viewport.height>viewport.width);
}
async function point(page,locator,id){
  const r=await locator.boundingBox();assert(r);
  return {id,x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)};
}
async function canvasPoint(page,row,id){
  const rect=await page.locator("#duel").boundingBox();assert(rect&&row);
  return {id,x:Math.round(rect.x+(row.x+row.width/2)*rect.width/800),
    y:Math.round(rect.y+(row.y+row.height/2)*rect.height/600)};
}
export async function verifyTitleLifecycle(page,cdp,read){
  const w=await read();assert(w.title.menuInput);
  const row=w.title.rows.find(r=>r.key==="training");
  const old=await canvasPoint(page,row,10);
  await send(cdp,"touchStart",[old]);await resize(page,portrait);await send(cdp,"touchEnd",[old]);
  await page.clock.runFor(150);
  const after=await read();assert.equal(after.title.phase,"ready");assert.equal(after.title.focus,w.title.focus);assert(!after.select);
  await resize(page,landscape);
}
export async function verifySelectorLifecycle(page,cdp,read){
  const before=await read();assert(before.select.inputReady);
  const old=await canvasPoint(page,{x:30,y:115,width:20,height:20},15);
  await send(cdp,"touchStart",[old]);await resize(page,portrait);await send(cdp,"touchEnd",[old]);
  await page.clock.runFor(200);
  const after=await read();assert(after.select.inputReady);assert.equal(after.select.stage,"fighter");
  assert.deepEqual(after.select.seats,before.select.seats,"Rotated touch confirmed a stale selection");
  await resize(page,landscape);
}
export async function verifyFightLifecycle(page,cdp,waitFight,born){
  const button=code=>page.locator(`#local-duel-controls [data-key="${code}"]`);
  const down=await point(page,button("KeyD"),11);
  await send(cdp,"touchStart",[down]);await waitFight(r=>r?.p1.right&&r.p1.x>born.p1.x,"P1 touch did not move");
  await resize(page,portrait);
  await waitFight(r=>r&&!r.p1.right,"Rotation did not release the held direction");
  assert.equal(await button("KeyD").getAttribute("aria-pressed"),"false");
  await send(cdp,"touchEnd",[down]);await page.clock.runFor(80);
  await page.keyboard.down("d");await waitFight(r=>r?.p1.right,"Keyboard input not active");
  // Headless Chromium does not emit OS focus/visibility when switching tabs;
  // emulate those browser lifecycle events, not player input or battle state.
  await page.evaluate(()=>window.dispatchEvent(new Event("blur")));
  await waitFight(r=>r&&!r.p1.right,"Blur left keyboard input held");await page.keyboard.up("d");
  const attack=await point(page,button("KeyJ"),12);
  await send(cdp,"touchStart",[attack]);await send(cdp,"touchCancel",[]);
  await waitFight(r=>r&&!r.p1.j,"Cancelled attack replayed");
  const live=await point(page,button("KeyA"),13);await send(cdp,"touchStart",[live]);
  await page.keyboard.down("ArrowLeft");
  await waitFight(r=>r?.p1.left&&r.p2.left,"Physical touch and P2 keyboard not active before hide");
  const hiddenAt=await page.evaluate(()=>{
    Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});
    document.dispatchEvent(new Event("visibilitychange"));
    return window.bvnStockTrainingFightEvidence.rows.at(-1).tick;
  });
  await page.clock.runFor(450);
  assert.equal(await page.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.at(-1).tick),hiddenAt,"Hidden world advanced");
  await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event("visibilitychange"));});
  const resumed=await waitFight(r=>r?.tick>hiddenAt,"Hidden world did not resume");
  assert(!resumed.last.p1.left&&!resumed.last.p2.left,"Resume did not clear hidden touch and keyboard");
  await page.keyboard.up("ArrowLeft");await send(cdp,"touchEnd",[live]);
  await page.keyboard.down("d");
  await waitFight(r=>r?.p1.right,"New keyboard press was disarmed after visibility");
  const pagehideAt=await page.evaluate(()=>{
    window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true}));
    window.dispatchEvent(new PageTransitionEvent("pageshow",{persisted:true}));
    return window.bvnStockTrainingFightEvidence.rows.at(-1).tick;
  });
  const restored=await waitFight(r=>r?.tick>pagehideAt,"Persisted page did not resume");
  assert(!restored.last.p1.right,"Persisted page restored a stale key");
  await page.keyboard.up("d");
  await page.keyboard.down("d");
  await waitFight(r=>r?.p1.right,"Page return disarmed a new key");
  await page.keyboard.up("d");
  await waitFight(r=>r&&!r.p1.right,"New key release did not clear direction");
  await page.keyboard.down("Escape");const paused=await waitFight((r,e)=>e.pause?.open&&e.pause?.paint?.rows?.length,"Real Escape did not open pause");await page.keyboard.up("Escape");
  const row=paused.pause.paint.rows.find(r=>r.key==="continue");assert(row);
  const press=await canvasPoint(page,row,14);
  await send(cdp,"touchStart",[press]);await resize(page,landscape);await send(cdp,"touchEnd",[press]);await page.clock.runFor(160);
  assert(await page.evaluate(()=>window.bvnStockTrainingFightEvidence.pause.open),"Old gesture resumed pause after rotation");
  await page.keyboard.down("Escape");await waitFight((r,e)=>!e.pause?.open,"Pause did not intentionally resume");await page.keyboard.up("Escape");
  const clean=await waitFight(r=>r&&!r.p1.left&&!r.p1.right&&!r.p1.j&&!r.p1.k,"Pause carried stale movement/attack/jump");
  await page.clock.runFor(330);
  const rows=await page.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),clean.last.tick);
  assert(rows.length>3&&rows.every(r=>!r.p1.left&&!r.p1.right&&!r.p1.j&&!r.p1.k));
  console.log(JSON.stringify({menuRotation:true,selectorRotation:true,realRotation:true,simulatedBlur:true,simulatedVisibility:true,simulatedPersistedPagehide:true,keyboardAndTouchRelease:true,
    realTouchCancel:true,pausedRotation:true,resumedWithoutGhostInput:true,hardwarePhone:false}));
}
