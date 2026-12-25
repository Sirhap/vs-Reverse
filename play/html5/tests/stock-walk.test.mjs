import test from "node:test";
import assert from "node:assert/strict";
import { createStockWalk, advanceStockWalkPosition, stepStockWalk, STOCK_WALK_PROFILES } from "../core/stock-walk.mjs";
import { constrainStagePosition, XIANSHI_STAGE } from "../core/xianshi-stage.mjs";

const actor = (id, x = 400, facing = 1) => createStockWalk(id, { x, y: 570, facing });
function worldTick(old, wall, keys, options) {
  return stepStockWalk(advanceStockWalkPosition(old, options), { ...keys, animate: wall % 2 === 0 });
}

for (const [id, speed] of [["ichigo", 6], ["naruto", 8]]) {
  test(`${id} classic ground walk integrates the old vector before reversal and release`, () => {
    const start = Object.freeze(actor(id));
    const delta = speed / 2;
    let next = worldTick(start, 1, { right: true });
    const positions = [next.x];
    assert.equal(next.frame, 10);
    assert.equal(next.vecX, speed);
    assert.equal(next.x, 400);
    for (let wall = 2; wall <= 5; wall++) {
      next = worldTick(next, wall, { right: true });
      positions.push(next.x);
    }
    assert.deepEqual(positions, [400, 400 + delta, 400 + 2 * delta, 400 + 3 * delta, 400 + 4 * delta]);
    assert.equal(next.frame, 12);

    next = worldTick(next, 6, { left: true });
    assert.equal(next.x, 400 + 5 * delta); // previous direction spent first
    assert.equal(next.vecX, -speed);
    assert.equal(next.facing, -1);
    assert.equal(next.frame, 13); // reversing does not restart the timeline
    next = worldTick(next, 7, { left: true, right: true });
    assert.equal(next.x, 400 + 4 * delta);
    assert.equal(next.vecX, 0);
    assert.equal(next.pose, "idle");
    assert.equal(next.frame, 1);
    assert.equal(next.facing, -1);
    assert.equal(worldTick(next, 8, {}).x, next.x);
    assert.equal(start.vecX, 0);
  });

  test(`${id} walk visits only authored root cels and emits the two source footstep frames`, () => {
    const profile = STOCK_WALK_PROFILES[id];
    let next = actor(id);
    const visible = [];
    const steps = [];
    const held = { right: true, up: true };
    for (let wall = 1; wall <= (profile.loopFrame - profile.walkStart) * 2 + 1; wall++) {
      next = worldTick(next, wall, held);
      if (wall === 1 || wall % 2 === 0) visible.push(next.frame);
      if (next.footstepFrame != null) steps.push([wall, next.footstepFrame]);
    }
    const oneLoop = Array.from({ length: profile.loopFrame - profile.walkStart }, (_, i) => profile.walkStart + i);
    assert.deepEqual(visible, [...oneLoop, 10]);
    assert.deepEqual(steps, profile.footstepFrames.map(frame => [(frame - 10) * 2, frame]));
    assert.equal(next.footstepFrame, null);
    assert.equal(next.frame, 10);
  });
}

test("30 Hz callback may advance the entry frame immediately; a locked input returns to idle without a new movement write", () => {
  const ready = actor("ichigo", 400, -1);
  const entered = worldTick(ready, 2, { right: true });
  assert.equal(entered.x, 400);
  assert.equal(entered.frame, 11);
  assert.equal(entered.facing, 1);
  const locked = worldTick(entered, 3, { right: true, actionEnabled: false });
  assert.equal(locked.x, 403);
  assert.equal(locked.frame, 1);
  assert.equal(locked.vecX, 0);
  assert.equal(worldTick(locked, 4, { right: true, actionEnabled: false }).x, 403);
});

test("idle auto-facing samples the 6th 30 Hz callback; equal X faces left; absent target preserves facing", () => {
  let next = actor("ichigo", 400, 1);
  for (let wall = 1; wall <= 11; wall++) {
    next = worldTick(next, wall, { targetX: 400 });
    assert.equal(next.facing, 1);
    assert.equal(next.idleFacingTicks, Math.floor(wall / 2));
  }
  next = worldTick(next, 12, { targetX: 400 });
  assert.equal(next.facing, -1);
  assert.equal(next.idleFacingTicks, 0);
  for (let wall = 13; wall <= 24; wall++) next = worldTick(next, wall, {});
  assert.equal(next.facing, -1);
  assert.equal(next.idleFacingTicks, 0);
  for (let wall = 25; wall <= 36; wall++) next = worldTick(next, wall, { targetX: 401 });
  assert.equal(next.facing, 1);
});

test("Xianshi clamps before prior movement; the walk module does not add an after-move wall clamp", () => {
  let next = worldTick(actor("ichigo", 989), 1, { right: true });
  assert.equal(next.x, 989);
  next = worldTick(constrainStagePosition(XIANSHI_STAGE, { ...next, isFighter: true }), 2, { right: true });
  assert.equal(next.x, 992);
  assert.equal(next.isTouchSide, false);
  next = worldTick(constrainStagePosition(XIANSHI_STAGE, next), 3, {});
  assert.equal(next.x, 993);
  assert.equal(next.isTouchSide, true);
  next = worldTick(constrainStagePosition(XIANSHI_STAGE, next), 4, {});
  assert.equal(next.x, 990);
});

test("movement speed multiplier does not alter raw written speed, convert a short tap, or select an unknown fighter", () => {
  let next = stepStockWalk(actor("naruto"), { right: true });
  assert.equal(advanceStockWalkPosition(next, { speedPlus: 1 }).x, 408);
  assert.equal(advanceStockWalkPosition(next, { speedPlus: 0.25 }).x, 402);
  next = stepStockWalk(actor("naruto"), { rightTapped: true });
  assert.equal(next.vecX, 0);
  assert.equal(next.pose, "idle");
  assert.throws(() => actor("__unsupported_stock_fighter__"), /Unsupported stock-walk fighter/);
  assert.throws(() => stepStockWalk({ ...next, pose: "hurt" }), /only supports idle or walk/);
});
