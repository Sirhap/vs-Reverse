import test from "node:test";
import assert from "node:assert/strict";
import { resolveStockBodyPush, STOCK_BODY_ACTORS } from "../core/stock-body-push.mjs";
import { readStockFirstJFrame } from "../core/stock-first-j.mjs";

const normal = Object.freeze({ renderHit: true, gameSpeedPlus: 0.5 });
const body = (x, y = 510, width = 24, height = 40) => ({ x, y, width, height });
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

function sourceBody(id, x, y, facing) {
  const local = readStockFirstJFrame(id, 1).body;
  return { ...local, x: x + local.x * facing - (facing < 0 ? local.width : 0), y: y + local.y };
}

function actor(id, x, facing, override = {}) {
  return {
    fighterId: id, actorSymbol: STOCK_BODY_ACTORS[id], x, y: 570, vecX: 0,
    heavy: 3, speedPlus: 0.5, destroyed: false, isCross: false, isTouchSide: false,
    body: sourceBody(id, x, 570, facing), ...override,
  };
}

const pair = () => [actor("ichigo", 400, 1), actor("naruto", 412, -1)];
const run = (a, b, options = normal) => resolveStockBodyPush(a, b, options);
const delta = (a, b, options) => {
  const { dxA, dxB } = run(a, b, options);
  return [dxA, dxB];
};

test("authored idle bdmn overlap separates equal weights by .625 each without mutating displays or input bodies", () => {
  const [a, b] = pair();
  Object.freeze(a.body);
  Object.freeze(b.body);
  Object.freeze(a);
  Object.freeze(b);
  const result = run(a, b);
  assert.deepEqual([result.xA, result.xB, result.dxA, result.dxB], [399.375, 412.625, -0.625, 0.625]);
  assert(result.overlap.width > 2);
  assert(result.overlap.height > 0);
  assert.equal(a.x, 400);
  assert.equal(b.x, 412);
  assert.equal(a.body.x, sourceBody("ichigo", 400, 570, 1).x);
});

test("exact width 2 suppresses fixed separation only; horizontal and vertical tangency suppress all pushes", () => {
  const [a, b] = pair();
  const p1 = { ...a, body: body(0, 0, 4, 4) };
  const p2 = { ...b, body: body(2, 0, 4, 4) };
  assert.equal(run(p1, p2), null);
  const thin = run({ ...p1, vecX: 1 }, p2);
  assert.deepEqual([thin.overlap.width, thin.dxA, thin.dxB], [2, -0.25, 0.25]);
  assert.deepEqual(delta(p1, { ...p2, body: body(2 - 1 / 1024, 0, 4, 4) }), [-0.625, 0.625]);
  assert.equal(run({ ...p1, vecX: 1 }, { ...p2, body: body(4, 0, 4, 4) }), null);
  assert.equal(run({ ...p1, vecX: 1 }, { ...p2, body: body(1, 4, 4, 4) }), null);
});

test("captures both primary vectors after actor updates and applies each split in source sequence", () => {
  const [a, b] = pair();
  assert.deepEqual(delta({ ...a, vecX: 6, stepDx: 3 }, { ...b, vecX: -8, stepDx: -4 }), [-4.125, 4.125]);
  // Away-moving branches use both signs/strict ordering, not the mere input
  // directions. Equal forward velocities keep the fixed part, as the
  // two signed velocity transfers then cancel.
  assert.equal(run({ ...a, vecX: -6 }, { ...b, vecX: -1 }), null);
  assert.equal(run({ ...a, vecX: 2 }, { ...b, vecX: 8 }), null);
  assert.deepEqual(delta({ ...a, vecX: 6 }, { ...b, vecX: 6 }), [-0.625, 0.625]);
});

test("actor anchors, not body-left order, select the branch; equality is the right-hand branch", () => {
  let [a, b] = pair();
  a = { ...a, x: 412, body: body(100) };
  b = { ...b, x: 400, body: body(108) };
  assert.deepEqual(delta({ ...a, vecX: -6 }, { ...b, vecX: 8 }), [4.125, -4.125]);
  assert.equal(run({ ...a, vecX: 3 }, { ...b, vecX: 2 }), null);
  assert.equal(run({ ...a, vecX: -1 }, { ...b, vecX: -3 }), null);
  assert.deepEqual(delta({ ...a, x: b.x }, b), [0.625, -0.625]);
});

test("one tight wall takes no share, and two flags grant each its full own vector, without same-phase reclamping", () => {
  const [rawA, rawB] = pair();
  const a = { ...rawA, vecX: 6 };
  const b = { ...rawB, vecX: -8 };
  assert.deepEqual(delta({ ...a, isTouchSide: true }, b), [0, 8.25]);
  assert.deepEqual(delta(a, { ...b, isTouchSide: true }), [-8.25, 0]);
  assert.deepEqual(delta({ ...a, isTouchSide: true }, { ...b, isTouchSide: true }), [-8.25, 8.25]);
  // Source wall flags are authoritative even if post-movement X is already
  // different from the prior stage clamp, and the physics X is not re-clamped here.
  assert.deepEqual(delta({ ...a, x: 10, isTouchSide: true }, { ...b, x: 13, isTouchSide: false }), [0, 8.25]);
});

test("retains original .1/.9 heavy-ratio clamps and each actor's own movement scale", () => {
  const [a, b] = pair();
  let [da, db] = delta({ ...a, heavy: 10 }, { ...b, heavy: 1 });
  near(da, -0.125);
  near(db, 1.125);
  [da, db] = delta({ ...a, heavy: 1 }, { ...b, heavy: 10 });
  near(da, -1.125);
  near(db, 0.125);
  assert.deepEqual(delta({ ...a, speedPlus: 0.25 }, { ...b, speedPlus: 0.75 },
    { ...normal, gameSpeedPlus: 0.25 }), [-0.15625, 0.46875]);
});

test("disabled body phase, crossing actors, no cache and missing live state never fall back", () => {
  const [a, b] = pair();
  assert.equal(resolveStockBodyPush(a, b), null);
  assert.equal(run(a, b, { ...normal, renderHit: false }), null);
  assert.equal(run(a, b, { renderHit: true }), null);
  assert.equal(run(a, a), null);
  for (const patch of [{ actorSymbol: 0 }, { fighterId: "other" }, { destroyed: true }, { destroyed: undefined },
    { isCross: true }, { isCross: undefined }, { isTouchSide: undefined }, { heavy: undefined },
    { vecX: undefined }, { speedPlus: undefined }, { body: undefined }, { body: null },
    { body: body(397, 525, 0, 35) }, { body: body(397, NaN) }, { body: body(Infinity) }]) {
    assert.equal(run({ ...a, ...patch }, b), null);
    assert.equal(run(a, { ...b, ...patch }), null);
  }
  // checkBodyHit itself gates destroyed/crossing but not HP or isAllowBeHit.
  assert.deepEqual(delta({ ...a, alive: false, canBeHit: false }, b), [-0.625, 0.625]);
});
