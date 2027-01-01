import test from "node:test";
import assert from "node:assert/strict";
import { createJumpPreviewState as make, jumpPreviewDrawable as draw, stepJumpPreview as step, hasJuggoAirDashGrant, resumeJumpAfterDash } from "../core/jump-preview-state.mjs";
import { createStockWalk, advanceStockWalkPosition, stepStockWalk } from "../core/stock-walk.mjs";
import { resolveXianshiStage, XIANSHI_STAGE } from "../core/xianshi-stage.mjs";

const initial = (id = "ichigo", x = 400, y = 570, facing = 1) => createStockWalk(id, { x, y, facing });
const tick = (s, world, sample, opts) => step(s, sample, { world, animation: world % 2 === 0, ...opts });
const pick = ({ x, y, vecX, vecY, facing, frame, pose, idleFacingTicks }) =>
  ({ x, y, vecX, vecY, facing, frame, pose, idleFacingTicks });
function trace(id, controls, last, actor = initial(id)) {
  const rows = [make(actor)];
  for (let t = 1; t <= last; t++) rows.push(tick(rows[t - 1], t, controls(t)));
  return rows;
}

test("idle and normal walking preserve old host behavior before any admitted jump", () => {
  const inputs = [
    { right: true }, { right: true }, { left: true }, { left: true, right: true },
    {}, { jump: true, down: true }, { jump: true, attack: true }, { right: true },
  ];
  for (const id of ["ichigo", "naruto"]) {
    let expected = initial(id, 988, 570);
    let state = make(expected);
    for (let i = 0; i < inputs.length; i++) {
      const world = i + 1;
      const camera = { zoom: 1, autoZoomMin: 1, screenRect: { x: 100, width: 800 } };
      expected = stepStockWalk(advanceStockWalkPosition(resolveXianshiStage({
        ...expected, isFighter: true,
      }, { camera })), { ...inputs[i], animate: world % 2 === 0 });
      state = tick(state, world, inputs[i], { camera });
      assert.deepEqual(pick(state.actor), pick(expected));
      assert.equal(state.jumpState, null);
      assert.equal(state.evidence.childFrame, 0);
      assert.equal(draw(state, 8).visualFrame, expected.pose === "walk" ? expected.frame : 8);
    }
  }
});

test("same-wall reverse direction with accepted K neither rewrites facing nor changes paid velocity", () => {
  for (const [id, speed] of [["ichigo", 6], ["naruto", 8]]) {
    const rows = trace(id, t => t === 1 ? { right: true } :
      t === 2 ? { left: true, jump: true } : t === 5 ? { left: true } : {}, 5);
    assert.equal(rows[1].actor.pose, "walk");
    assert.deepEqual(rows.slice(2, 5).map(s => [s.actor.x, s.actor.vecX, s.actor.facing, s.actor.frame]), [
      [400 + speed * 0.5, speed, 1, 54],
      [400 + speed * 1, speed, 1, 54],
      [400 + speed * 1.5, 0, 1, 59],
    ]);
    assert.equal(rows[5].actor.x, 400 + speed);
    assert.equal(rows[5].actor.y, 562.5);
    assert.equal(rows[5].actor.facing, 1); // air move doesn't set direction
    assert.equal(rows[2].evidence.event, "admit");
    assert.equal(rows[4].evidence.event, "launch");
    assert.equal(rows[4].evidence.action, 14);
    assert.equal(rows[4].evidence.inAir, false);
  }
});

test("camera wall clamps before consuming old walk velocity, not after request", () => {
  const a = stepStockWalk(initial("ichigo", 909), { right: true });
  const camera = { zoom: 1, targetRect: { x: 100, width: 800 } };
  const r = tick(make(a), 1, { jump: true }, { camera });
  assert.equal(r.actor.x, 903);
  assert.equal(r.actor.isTouchSide, true);
  assert.equal(r.actor.vecX, 6);
  assert.equal(r.actor.frame, 54);
});

test("jump-preview bridge shows only source root frames then returns to stand with old facing", () => {
  const rows = trace("ichigo", t => ({ jump: t === 2 }), 71, initial("ichigo", 400, 570, -1));
  assert.deepEqual([...new Set(rows.filter(s => s.actor.pose === "jump").map(s => s.actor.frame))],
    [54, 59, 64, 75, 76, 77, 78]);
  assert.equal(rows[24].actor.y, 467.5);
  assert.equal(rows[34].actor.y, 453.75);
  assert.equal(rows[61].evidence.phase, "descent");
  assert.equal(rows[62].evidence.event, "land");
  assert.equal(rows[62].actor.y, 570);
  assert.equal(rows[70].evidence.event, "idle");
  assert.equal(rows[70].actor.idleFacingTicks, 1);
  assert.equal(draw(rows[70], 3).timeline, "stand");
  assert.equal(draw(rows[70], 3).visualFrame, 3);
  assert.equal(rows[70].actor.facing, -1);
  assert.equal(rows[70].actor.vecX, 0);
  assert.equal(rows[70].jumpState, null);
});

test("no second K in flight, no input buffering or repeat when K held into idle; later intentional press works", () => {
  const rows = trace("ichigo", t => ({ jump: t >= 2 && t <= 73 || t === 75 }), 77);
  assert.equal(rows[34].jumpState.jumpGranted, true); // source grant retained but preview deliberately excludes it
  assert.equal(rows[35].jumpState.jumpDelay, 0);
  assert.equal(rows[35].evidence.jump, true);
  assert.deepEqual(rows.filter(s => s.evidence.event === "launch").map(s => s.evidence.tick), [4]);
  for (const t of [70, 71, 72, 73]) {
    assert.equal(rows[t].releaseRequired, true);
    assert.equal(rows[t].actor.frame, 1);
  }
  assert.equal(rows[74].releaseRequired, false);
  assert.equal(rows[75].evidence.event, "admit");
  assert.equal(rows[75].actor.frame, 54);
});

test("jump asset/gate loss does not start a jump and does not suppress normal movement", () => {
  const a = make(initial("ichigo"));
  const b = tick(a, 1, { jump: true, right: true }, { jumpEnabled: false });
  assert.equal(b.actor.pose, "walk");
  assert.equal(b.actor.vecX, 6);
  const c = tick(b, 2, { jump: true, right: true }, { enabled: false });
  assert.equal(c.actor.pose, "idle");
  assert.equal(c.actor.x, 403);
  assert.equal(c.evidence.event, null);
});

test("nested launch child starts at F2 on the same wall and advances only on 30 Hz callbacks", () => {
  for (const id of ["ichigo", "naruto"]) {
    const r = trace(id, t => ({ jump: t === 2 }), 15);
    assert.deepEqual(r.slice(2, 13).map(s => draw(s).childFrame), [0, 0, 2, 2, 3, 3, 4, 4, 1, 1, 2]);
    assert(r.slice(4, 13).every(s => draw(s).visualFrame === 59 && draw(s).timeline === "jump"));
  }
});

test("Naruto F64 places a new nested child once; Ichigo F64 is static", () => {
  const r = trace("naruto", t => ({ jump: t === 2 }), 34);
  assert.equal(draw(r[23]).visualFrame, 59);
  assert.equal(draw(r[24]).visualFrame, 64);
  assert.equal(draw(r[24]).childFrame, 2);
  assert.equal(draw(r[25]).childFrame, 2);
  assert.equal(draw(r[26]).childFrame, 3);
  assert.equal(draw(r[28]).childFrame, 4);
  assert.equal(draw(r[30]).childFrame, 1);
  assert.equal(draw(r[34]).childFrame, 3);
  assert.equal(draw(trace("ichigo", t => ({ jump: t === 2 }), 24)[24]).childFrame, 0);
});

test("passive F69 fall starts in world poll before any same-wall animator", () => {
  const west = XIANSHI_STAGE.floors[0];
  for (const id of ["ichigo", "naruto"]) {
    const nearEdge = stepStockWalk(initial(id, west.xTo - 1, west.y), { right: true });
    const r = trace(id, () => ({ right: true }), 4, nearEdge);
    assert.equal(r[1].actor.pose, "walk");
    assert.equal(r[2].actor.frame, 69);
    assert.equal(draw(r[2]).childFrame, 3); // goFrame + same-wall renderAnimate
    assert.equal(draw(r[3]).childFrame, 3);
    assert.equal(draw(r[4]).childFrame, 4);
    const fallingOnOddWall = trace(id, () => ({}), 2, initial(id, 400, 400));
    assert.equal(draw(fallingOnOddWall[1]).childFrame, 2);
    assert.equal(draw(fallingOnOddWall[2]).childFrame, 3);
  }
});

test("evidence is frozen and monotonically matches the real callback used by the draw state", () => {
  const a = make(initial());
  const b = tick(a, 1, {});
  assert.equal(a.evidence.tick, 0);
  assert.equal(b.evidence.tick, 1);
  assert.equal(b.evidence.frame, draw(b).frame);
  assert(Object.isFrozen(b.evidence));
  assert.throws(() => { b.evidence.y = 0; }, TypeError);
  assert.throws(() => tick(b, 1, {}), RangeError);
  assert.throws(() => make(initial("ichigo", 400, 570, 1).x), TypeError);
});

test("authenticated Naruto held K uses second F59 after fifth regrant, no third airborne, and may start again after idle",()=>{
 let s=make(initial("naruto",400,570,-1));const rows=[];
 for(let i=1;i<180;i++){
  s=tick(s,i,{jump:true},{airJumpEnabled:true});rows.push(s.evidence);
  if(s.evidence.event==="idle")break;
 }
 assert.deepEqual(rows.filter(r=>["launch","air-launch","land"].includes(r.event)).map(r=>[r.event,r.frame]),[["launch",59],["air-launch",59],["land",75]]);
 assert.equal(rows.find(r=>r.event==="air-launch").jumpTimes,0);
 assert(Math.abs(570-Math.min(...rows.map(r=>r.y))-231.6)<.01);
 assert.equal(s.releaseRequired,false);
 const next=tick(s,rows.at(-1).tick+1,{jump:true},{airJumpEnabled:true});
 assert.equal(next.evidence.event,"admit");assert.equal(next.actor.frame,54);assert.equal(next.evidence.jumpTimes,2);
});

test("signed Naruto air K still obeys attack veto and disabled callback",()=>{
  for(const reason of ["attack","disabled"]){
    let s=make(initial("naruto",400,570,-1));const events=[];
    for(let i=1;i<100;i++){
      s=tick(s,i,{jump:true,attack:reason==="attack"&&i>=8},{airJumpEnabled:true,enabled:reason!=="disabled"||i<8});
      events.push(s.evidence.event);
      if(s.evidence.event==="idle")break;
    }
    assert.deepEqual(events.filter(e=>["launch","air-launch","land"].includes(e)),["launch","land"]);
  }
});

test("authorized Naruto stationary roof S+K goes through original F69 and only lands, no takeoff",()=>{
 const roof=XIANSHI_STAGE.floors[0];
 let s=make(initial("naruto",100,roof.y,-1));const events=[];
 for(let i=1;i<100;i++){
  s=tick(s,i,{jump:i===1,down:i===1},{airJumpEnabled:true});events.push(s.evidence);
  if(s.evidence.event==="idle")break;
 }
 assert.equal(events[0].event,"drop");assert.equal(events[0].frame,69);assert.equal(events[0].jumpTimes,0);assert(events.some(r=>r.childFrame===4));
 assert.deepEqual(events.filter(r=>["air-launch","launch","land"].includes(r.event)).map(r=>r.event),["land"]);
 assert.equal(s.actor.y,570);
});


test("normal Juggo air L uses a live spare jump, never a copied or exhausted move",()=>{
  const rows=trace("juggo",t=>t===1?{jump:true}:{},50);
  const a=rows.find(x=>hasJuggoAirDashGrant(x));
  assert(a&&a.jumpState.inAir&&a.jumpState.jumpTimes===1&&a.jumpState.horizontalAirGrant);
  assert.equal(hasJuggoAirDashGrant(rows[0]),false);
  assert.equal(hasJuggoAirDashGrant({...a}),false);
  const exhausted=resumeJumpAfterDash(a,a.jumpState,90,40,true);
  assert.equal(exhausted.jumpState.jumpTimes,0);
  assert.equal(exhausted.jumpState.airHitTimes,1);
  assert.equal(hasJuggoAirDashGrant(exhausted),false);
});
