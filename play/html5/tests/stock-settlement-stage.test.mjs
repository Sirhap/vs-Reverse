import test from "node:test";
import assert from "node:assert/strict";
import { createBattleCamera, stepBattleCamera } from "../core/game-camera.mjs";
import {
  applyStockResultTransitionCue, applyStockSettlementCameraCue, advanceStockResultTransition,
  createStockResultTransition, createStockSettlementCamera, stepStockSettlementCamera,
  STOCK_SETTLEMENT_TRANSITION,
} from "../core/stock-settlement-stage.mjs";
import {
  advanceStockResultUI, advanceStockResultWorld, createStockSeriesResult, openStockSeriesRound,
  receiveStockResultSignal, settleStockTimeout,
} from "../core/stock-series-result.mjs";
import { XIANSHI_STAGE as stage } from "../core/xianshi-stage.mjs";

const types = response => response.events.map(e => e.type);
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`);
const spawn = { p1: { x: 374.1, y: 570 }, p2: { x: 637.1, y: 570 } };
const warmedCamera = () => {
  let camera = createBattleCamera({ stageWidth: stage.stageWidth, stageHeight: stage.stageHeight, playerBottom: 570 });
  for (let i = 0; i < 150; i++) camera = stepBattleCamera(camera, spawn.p1, spawn.p2);
  return camera;
};

test("winner focus cue changes raw zoom and dimensions during UI, but never snaps the already computed paint camera", () => {
  const camera = warmedCamera();
  let settlement = createStockSettlementCamera(camera);
  const cue = { type: "camera-focus-winner", seat: 2 };
  settlement = applyStockSettlementCameraCue(settlement, cue);
  assert.equal(settlement.focusSeat, 2);
  assert.equal(settlement.camera.zoom, 3.5);
  near(settlement.camera.scale, 640 / 263);
  assert.equal(settlement.camera.rect, camera.rect);
  near(settlement.camera.targetRect.x, 341.225);
  near(settlement.camera.targetRect.y, 353.4375);
  assert.equal(settlement.camera.targetRect.width, 800 / 3.5);
  assert.equal(settlement.camera.targetRect.height, 600 / 3.5);
  assert.equal(stepStockSettlementCamera(settlement, { ...spawn, paused: true }), settlement);

  // Independently derived from StageX637.1, exact fixed zoom 7/2, and 1/5
  // tween from two-fighter rest, then the source integer scroll extents.
  const next = stepStockSettlementCamera(settlement, { ...spawn, renderGame: false });
  near(next.camera.targetRect.x, 36597 / 70);
  near(next.camera.targetRect.y, 3000 / 7);
  near(next.camera.rect.x, 13214 / 35);
  near(next.camera.rect.y, 10317 / 28);
  near(next.camera.scale, 6961 / 2630);
  assert.deepEqual([next.camera.rect.width, next.camera.rect.height], [303, 227]);
});

test("winner tracks the chosen actual live display anchor and honors fixed zoom at both stage boundaries", () => {
  let ctx = createStockSettlementCamera(warmedCamera());
  ctx = applyStockSettlementCameraCue(ctx, { type: "camera-focus-winner", seat: 1 });
  const left = stepStockSettlementCamera(ctx, { p1: { x: 60, y: -3600 } });
  assert.equal(left.camera.targetRect.x, 0);
  assert.equal(left.camera.targetRect.y, -3500);
  const right = stepStockSettlementCamera(left, { p1: { x: 995, y: 800 } });
  near(right.camera.targetRect.x, stage.stageWidth - 800 / 3.5);
  near(right.camera.targetRect.y, 600 - 600 / 3.5);
  assert.equal(right.camera.zoom, 3.5);
  assert.throws(() => stepStockSettlementCamera(ctx, { p2: spawn.p2 }), /actual display anchor/);
  assert.equal(applyStockSettlementCameraCue(ctx, { type: "camera-focus-winner", seat: 3 }), ctx);
});

test("next round resumes dual tracking without resetting zoom or scroll; final return preserves scene until select build", () => {
  let state = applyStockSettlementCameraCue(createStockSettlementCamera(warmedCamera()),
    { type: "camera-focus-winner", seat: 1 });
  for (let i = 0; i < 20; i++) state = stepStockSettlementCamera(state, spawn);
  const prev = state.camera;
  const next = applyStockSettlementCameraCue(state, { type: "start-next-round", round: 2 });
  assert.equal(next.focusSeat, null);
  assert.equal(next.camera.rect, prev.rect);
  assert.equal(next.camera.scale, prev.scale);
  assert.equal(next.camera.zoom, 3.5); // cameraResume does not call setZoom
  const dual = stepStockSettlementCamera(next, spawn);
  near(dual.camera.targetRect.x, 341.225);
  near(dual.camera.targetRect.y, 353.4375);
  near(dual.camera.zoom, 640 / 263);
  near(dual.camera.scale, prev.scale + (640 / 263 - prev.scale) / 5);
  const finished = applyStockSettlementCameraCue(state, { type: "return-select" });
  assert.equal(finished.scene, "awaiting-select-build");
  assert.equal(finished.camera, prev);
  assert.equal(finished.focusSeat, 1);
  assert.equal(stepStockSettlementCamera(finished, spawn), finished);
  assert.equal(applyStockSettlementCameraCue(finished, { type: "select-built" }).scene, "select-built");
});

function repetitions(s, count, step = advanceStockResultTransition) {
  const events = [];
  for (let i = 0; i < count; i++) {
    const next = step(s);
    s = next.state;
    events.push(...next.events);
  }
  return { state: s, events };
}

test("authenticated common_ui #5 waits one extra clip tick AFTER F26 before source transfer cue", () => {
  assert.deepEqual(STOCK_SETTLEMENT_TRANSITION.incoming, { label: "fadin", start: 10, stop: 26 });
  const on = applyStockResultTransitionCue(createStockResultTransition(), { type: "transition-in" });
  assert.equal(on.state.frame, 10);
  assert.deepEqual(types(on), ["attach-transition"]);
  const first = advanceStockResultTransition(on.state);
  assert.equal(first.state.frame, 10);
  assert.equal(advanceStockResultTransition(first.state).state.frame, 11);
  assert.equal(advanceStockResultTransition(first.state, { renderEnabled: false }).state, first.state);
  const arrived = repetitions(on.state, 32);
  assert.deepEqual(types(arrived), []);
  assert.equal(arrived.state.frame, 26);
  assert.equal(arrived.state.callbackPending, true);
  assert.equal(applyStockResultTransitionCue(arrived.state, { type: "return-select" }).state, arrived.state);
  const complete = repetitions(arrived.state, 2);
  assert.deepEqual(types(complete), ["transition-complete"]);
  assert.equal(complete.state.frame, 26);
  assert.equal(complete.state.attached, true);
  assert.equal(complete.state.callbackPending, false);
  const stopped = repetitions(complete.state, 6);
  assert.deepEqual(types(stopped), []);
  assert.equal(stopped.state.running, false);
  assert.equal(stopped.state.attached, true);
});

test("next-round fadeout removes only after its terminal callback; select build clears held fade-in without fadeout", () => {
  assert.deepEqual(STOCK_SETTLEMENT_TRANSITION.outgoing, { label: "fadout", start: 45, stop: 61 });
  const inStart = applyStockResultTransitionCue(createStockResultTransition(), { type: "transition-in" }).state;
  const retained = repetitions(inStart, 34).state;
  const out = applyStockResultTransitionCue(retained, { type: "start-next-round" });
  assert.equal(out.state.frame, 45);
  assert.equal(out.state.attached, true);
  const last = repetitions(out.state, 32);
  assert.deepEqual(types(last), []);
  assert.equal(last.state.frame, 61);
  assert.equal(last.state.attached, true);
  const detached = repetitions(last.state, 2);
  assert.deepEqual(types(detached), ["detach-transition"]);
  assert.equal(detached.state.attached, false);
  assert.equal(repetitions(detached.state, 2).state.running, false);

  const requested = applyStockResultTransitionCue(retained, { type: "return-select" });
  assert.equal(requested.state.scene, "awaiting-select-build");
  assert.equal(requested.state.frame, 26);
  assert.equal(requested.state.attached, true);
  assert.equal(applyStockResultTransitionCue(requested.state, { type: "start-next-round" }).state, requested.state);
  const selected = applyStockResultTransitionCue(requested.state, { type: "select-built" });
  assert.deepEqual(types(selected), ["detach-transition"]);
  assert.equal(selected.state.scene, "select-built");
  assert.equal(selected.state.frame, 26);
  assert.equal(selected.state.attached, false);
});

test("GameCtrl holds three seconds, receives real transition stop phase after world, then advances on next eligible world", () => {
  let series = openStockSeriesRound(createStockSeriesResult()).state;
  series = settleStockTimeout(series, { cause: "time-over", round: 1, outcome: { winner: 1, loser: 2, draw: false } }).state;
  series = advanceStockResultWorld(series).state;
  series = receiveStockResultSignal(series, "time-over-complete").state;
  series = repetitions(series, 60, advanceStockResultUI).state;
  const pose = advanceStockResultWorld(series, { winnerActionState: 0 });
  assert.deepEqual(types(pose), ["winner-pose"]);
  const held = repetitions(pose.state, 180, advanceStockResultWorld);
  assert.equal(held.state.round, 1);
  assert.deepEqual(types(held), []);
  const fade = advanceStockResultWorld(held.state);
  assert.deepEqual(types(fade), ["transition-in"]);
  assert.equal(fade.state.endStep, 22);

  series = fade.state;
  let trans = applyStockResultTransitionCue(createStockResultTransition(), fade.events[0]).state;
  for (let wall = 1; wall <= 34; wall++) {
    const world = advanceStockResultWorld(series);
    assert.deepEqual(types(world), []); // GameCtrl render is earlier in default callback vector.
    series = world.state;
    const overlay = advanceStockResultTransition(trans);
    trans = overlay.state;
    if (wall === 34) {
      assert.deepEqual(types(overlay), ["transition-complete"]);
      series = receiveStockResultSignal(series, overlay.events[0].type).state;
    } else assert.deepEqual(types(overlay), []);
  }
  assert.equal(series.round, 1);
  assert.equal(advanceStockResultWorld(series, { renderGame: false }).state, series);
  const route = advanceStockResultWorld(series);
  assert.deepEqual(types(route).slice(-2), ["start-next-round", "round-start"]);
  assert.equal(route.state.phase, "round-intro");
  assert.equal(route.state.round, 2);
});

test("30 FPS requires 17 TransUI callbacks; externally disabled transitions acknowledge inline without art", () => {
  const transition = applyStockResultTransitionCue(createStockResultTransition({ fps: 30 }),
    { type: "transition-in" });
  const arrived = repetitions(transition.state, 16);
  assert.equal(arrived.state.frame, 26);
  assert.deepEqual(types(arrived), []);
  assert.deepEqual(types(advanceStockResultTransition(arrived.state)), ["transition-complete"]);
  const disabled = createStockResultTransition({ enabled: false });
  const passthrough = applyStockResultTransitionCue(disabled, { type: "transition-in" });
  assert.equal(passthrough.state, disabled);
  assert.equal(passthrough.state.attached, false);
  assert.deepEqual(types(passthrough), ["transition-complete"]);
});
