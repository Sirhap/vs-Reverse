// Integration oracle for original BVN 3.3 Xianshi source geometry, not a
// raster/real browser comparison. Canonical ZIP222 first-form CWS FrameLabel
// tags from #642 and #737 agree: F54 起跳, F59 跳, F64 跳中, F69 落, F74 落地.
// Both first-form frame79 scripts invoke idle (F1) on landing recovery.
//
// Independently calculated below using the source's rational recurrences:
//   ascent(n) = launchY - 7.5*n + (n*(n-1))/8, for 0 <= n <= 30;
//   descent(n) = apexY + sum(0.3*min(k,20), k=1..n).
// Source order: GameCtrl.as:517–527 renders camera at the previous display
// anchor before world physics; FighterMcCtrler.as:1408–1421,1440–1497 applies
// jump gates on actual animation callbacks. Camera divisor 5; shift +1/int
// used only for rendered scroll sizes when renderZoom runs.
import test from "node:test";
import assert from "node:assert/strict";
import { createBattleCamera, stepBattleCamera } from "../core/game-camera.mjs";
import { createStockJump, stepStockJumpWorld } from "../core/stock-jump.mjs";
import { planStagePlanes } from "../core/stage-paint.mjs";
import { XIANSHI_STAGE } from "../core/xianshi-stage.mjs";

const near = (actual, expected, tolerance = 1e-8) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);
const ground = 570;
const restingZoom = 640 / 263;
const restingScrollX = 341.225;
const restingScrollY = 353.4375;

function trace(heldThrough, end) {
  const left = XIANSHI_STAGE.p1pos.x;
  const right = XIANSHI_STAGE.p2pos.x;
  assert.equal(left, 374.1);
  assert.equal(right, 637.1);
  assert.equal(XIANSHI_STAGE.playerBottom, ground);

  let attacker = createStockJump("ichigo", { x: left, y: ground });
  let rival = createStockJump("naruto", { x: right, y: ground });
  let camera = createBattleCamera({ stageWidth: XIANSHI_STAGE.stageWidth,
    stageHeight: XIANSHI_STAGE.stageHeight, mapBottom: XIANSHI_STAGE.bottom, playerBottom: ground });
  for (let i = 0; i < 150; i++) camera = stepBattleCamera(camera, attacker, rival);
  const rows = [null];
  for (let wall = 1; wall <= end; wall++) {
    const priorY = attacker.y;
    camera = stepBattleCamera(camera, attacker, rival);
    const opts = { animate: wall % 2 === 0,
      camera: { zoom: camera.zoom, screenRect: camera.targetRect, autoZoomMin: 1 } };
    attacker = stepStockJumpWorld(attacker, { jump: wall >= 2 && wall <= heldThrough }, opts);
    rival = stepStockJumpWorld(rival, {}, opts);
    assert.equal(attacker.x, left);
    assert.equal(rival.x, right);
    assert.equal(rival.y, ground);
    assert.equal(rival.frame, 1);
    rows.push({ wall, priorY, attacker, camera });
  }
  return rows;
}

test("single original jump takes off and lands while the Xianshi camera stays bottom-clamped", () => {
  const rows = trace(2, 71);
  // [world callback, physical root frame, world y, available flight count].
  for (const [wall, frame, y, jumps] of [
    [1, 1, 570, 2], [2, 54, 570, 2], [4, 59, 570, 1], [5, 59, 562.5, 1],
    [24, 64, 467.5, 1], [34, 64, 453.75, 1], [35, 64, 454.05, 1],
    [61, 64, 558.75, 1], [62, 75, 570, 2], [64, 76, 570, 2], [70, 1, 570, 2],
  ]) {
    const { attacker } = rows[wall];
    assert.equal(attacker.frame, frame, `W${wall}`);
    near(attacker.y, y);
    assert.equal(attacker.jumpTimes, jumps);
  }
  // At the apex the unsnapped top ~=358.59375 is still below the legal
  // bottom-clamped top (larger Y in screen coordinates). No fake zoom bob.
  assert.equal(rows[34].attacker.jumpGranted, true);
  for (const { camera } of rows.slice(1)) {
    near(camera.zoom, restingZoom);
    near(camera.targetRect.x, restingScrollX);
    near(camera.targetRect.y, restingScrollY);
    near(camera.scale, restingZoom);
    near(camera.rect.x, restingScrollX);
    near(camera.rect.y, restingScrollY);
    assert.deepEqual([camera.rect.width, camera.rect.height], [329, 247]);
  }
});

test("second K is allowed only after the original F64 gate; render reacts to previous anchor, not current y", () => {
  const rows = trace(35, 124);
  assert.equal(rows[33].attacker.jumpGranted, false);
  assert.equal(rows[34].attacker.jumpGranted, true);
  assert.equal(rows[35].attacker.jumpDelay, 1);
  assert.equal(rows[35].attacker.jumpTimes, 1);
  assert.equal(rows[36].attacker.jumpTimes, 0);
  assert.equal(rows[36].attacker.frame, 59);
  near(rows[36].attacker.y, 454.65);
  near(rows[37].attacker.y, 447.15);
  near(rows[38].attacker.y, 439.90); // crosses camera lower bound during W38
  near(rows[38].camera.rect.y, restingScrollY);
  near(rows[39].priorY, 439.90);
  near(rows[39].camera.targetRect.y, 351.66875);
  near(rows[39].camera.rect.y, 353.08375);
  assert.equal(rows[50].camera.zoom, restingZoom);
  near(rows[50].attacker.y, 372.4); // crosses vertical-zoom threshold during W50
  near(rows[51].priorY, 372.4);
  near(rows[51].camera.zoom, 480 / (570 - 372.4));

  // [wall, root frame, y, target x, target y, rendered x, rendered y, rendered scale, size].
  // Generated from the rational signed displacement and 1/5 tween above,
  // not by recording the implementation being tested.
  for (const [wall, frame, y, tx, ty, sx, sy, scale, width, height] of [
    [50, 59, 372.4, 341.225, 320.04375, 341.225, 329.7479583668, 2.4334600760, 329, 247],
    [51, 59, 368.4, 340.9333333333, 317.7, 341.1666666667, 327.3383666934, 2.4325980204, 329, 247],
    [52, 59, 364.65, 337.6, 313.2, 340.4533333333, 324.5106933547, 2.4222688925, 331, 248],
    [56, 64, 352.15, 326.35, 298.0125, 334.025392, 311.4293599981, 2.3340983578, 343, 258],
    [66, 64, 338.4, 312.8083333333, 279.73125, 317.2008165086, 285.9891390895, 2.1261019890, 377, 283],
    [67, 64, 338.7, 312.6, 279.45, 316.2806532069, 284.6813112716, 2.1153893632, 379, 284],
    [114, 75, 570, 341.225, 353.4375, 341.2171475098, 353.2988486972, 2.4333550204, 329, 247],
    [120, 78, 570, 341.225, 353.4375, 341.2229415168, 353.4011533929, 2.4334325363, 329, 247],
  ]) {
    const { attacker, camera } = rows[wall];
    assert.equal(attacker.frame, frame, `W${wall}`);
    for (const [actual, expected] of [[attacker.y, y], [camera.targetRect.x, tx], [camera.targetRect.y, ty],
      [camera.rect.x, sx], [camera.rect.y, sy], [camera.scale, scale]]) near(actual, expected);
    assert.deepEqual([camera.rect.width, camera.rect.height], [width, height]);
  }
  assert.equal(rows[122].attacker.frame, 1);
  assert.equal(rows[122].attacker.jumpTimes, 2);
});

test("the stage renderer consumes the eased jump camera for parallax, not the untweened target", () => {
  const { camera } = trace(35, 67)[67];
  const img = Object.freeze({});
  const map = { id: "map", image: img, x: 0, y: 0, width: 1000, height: 600 };
  const fence = { id: "front", image: img, x: 101, y: 499, width: 79, height: 48 };
  const plan = planStagePlanes({ camera, layers: [map, fence], mapBottom: XIANSHI_STAGE.bottom });
  near(plan.shiftX, -31.6280653207);
  near(plan.shiftY, 31.5318688728);
  near(plan.planes.front[0].x, 69.3719346793);
  near(plan.planes.front[0].y, 530.5318688728);
  near(plan.scale, 2.1153893632);
  assert.notEqual(plan.shiftX, -camera.targetRect.x / 10);
  assert.notEqual(plan.shiftY, (600 - camera.targetRect.y) / 10);
});
