import test from "node:test";
import assert from "node:assert/strict";
import { createNativeLoop } from "../core/native-loop.mjs";

function rig() {
  let callback = null;
  const world = [];
  const paint = [];
  let resets = 0;
  const loop = createNativeLoop({
    onWorldStep: value => world.push(value),
    onPaint: value => paint.push(value),
    onResetInput: () => resets++,
    requestFrame(fn) { assert.equal(callback, null); callback = fn; return 1; },
    cancelFrame() { callback = null; },
  });
  return { loop, world, paint, get resets() { return resets; }, frame(time) {
    assert.ok(callback);
    const fn = callback;
    callback = null;
    fn(time);
  } };
}

test("60 Hz world and 30 Hz animation do not depend on display refresh", () => {
  for (const refresh of [30, 60, 120, 144]) {
    const { loop, world, paint, frame } = rig();
    loop.resume();
    for (let i = 0; i <= refresh; i++) frame(i * 1000 / refresh);
    assert.equal(world.length, 60);
    assert.equal(world.filter(tick => tick.animation).length, 30);
    assert.equal(paint.length, refresh + 1);
    assert.equal(loop.getWorld(), 60);
  }
});

test("pause and a suspended tab do not replay missed input", () => {
  const run = rig();
  run.loop.resume();
  run.frame(10);
  run.frame(30);
  run.loop.pause();
  run.loop.resume();
  run.frame(2000);
  run.frame(2040);
  assert.equal(run.loop.getWorld(), 3);
  run.frame(9000);
  assert.equal(run.loop.getWorld(), 3);
  run.frame(9020);
  assert.equal(run.loop.getWorld(), 4);
  assert.equal(run.resets, 2);
});
