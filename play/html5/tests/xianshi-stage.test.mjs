import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_STAGE_SPEED_PLUS, XIANSHI_STAGE as map,
  constrainStagePosition, findStageFloor, isOutOfStageRange,
  isPastStagePlayerBottom, resolveStageFloor, resolveXianshiStage, stageFloorHitTest,
} from "../core/xianshi-stage.mjs";

const [west, east] = map.floors;
const fighter = (x, y, extra = {}) => ({ x, y, vecX: 0, vecY: 0, isFighter: true, ...extra });

test("Xianshi original map has distinct authored wall and display width, two asymmetric platforms and recorded births", () => {
  assert.equal(DEFAULT_STAGE_SPEED_PLUS, 0.5);
  assert.deepEqual([map.left, map.right, map.bottom, map.playerBottom], [0, 1000, 600, 570]);
  assert.deepEqual([map.stageWidth, map.stageHeight], [999.85, 600]);
  assert.equal(map.placedStageWidthEstimate, 999.8957695007324);
  assert.deepEqual(map.p1pos, { x: 374.1, y: 569.85 });
  assert.deepEqual(map.p2pos, { x: 637.1, y: 569.85 });
  assert.deepEqual(west, { xFrom: 0.25, xTo: 297.4393310546875, y: 493.20000000000005 });
  assert.deepEqual(east, { xFrom: 712.5, xTo: 1009.6893310546875, y: 492.20000000000005 });
  for (const p of [map.p1pos, map.p2pos]) {
    const result = resolveXianshiStage(fighter(p.x, p.y));
    assert.equal(result.y, 570);
    assert.equal(result.inAir, false);
    assert.equal(result.isTouchBottom, true);
  }
});

test("FloorVO excludes x and y tangency; the central gap is not a platform", () => {
  for (const p of [west, east]) {
    const mid = (p.xFrom + p.xTo) / 2;
    for (const x of [p.xFrom, p.xTo]) assert.equal(stageFloorHitTest(p, x, p.y, 5), false);
    for (const y of [p.y - 5, p.y + 5]) assert.equal(stageFloorHitTest(p, mid, y, 5), false);
    assert.equal(stageFloorHitTest(p, p.xFrom + 1e-7, p.y - 5 + 1e-7, 5), true);
    assert.equal(stageFloorHitTest(p, p.xTo - 1e-7, p.y + 5 - 1e-7, 5), true);
  }
  assert.equal(findStageFloor(map, 500, west.y, 5), null);
  const first = { xFrom: 0, xTo: 30, y: 490 };
  const nearer = { xFrom: 0, xTo: 30, y: 492 };
  assert.equal(findStageFloor({ floors: [first, nearer] }, 10, 492, 5), first);
});

test("isInAir checks upward velocity before ground, and ground tolerance uses a strict > boundary", () => {
  assert.equal(resolveXianshiStage(fighter(400, 558)).inAir, true);
  const ground = resolveXianshiStage(fighter(400, 558.0000001, { vecY: 12 }));
  assert.equal(ground.y, 570);
  assert.equal(ground.inAir, false);
  assert.equal(ground.isTouchBottom, true);
  const rise = resolveXianshiStage(fighter(400, 569, { vecY: -0.01 }));
  assert.equal(rise.y, 569);
  assert.equal(rise.inAir, true);
  assert.equal(rise.isTouchBottom, false);
});

test("descent gate uses live speed, vertical hit box uses default speed", () => {
  const y = west.y - 4.9;
  const base = fighter(100, y, { vecY: 2.4999999 });
  const hit = resolveXianshiStage(base);
  assert.equal(hit.y, west.y);
  assert.equal(hit.platformContact, west);
  assert.equal(hit.inAir, false);
  assert.equal(hit.isTouchBottom, false);
  assert.equal(resolveXianshiStage({ ...base, vecY: 2.5 }).inAir, true);
  assert.equal(resolveXianshiStage({ ...base, vecY: 1.25 }, { speedPlus: 0.25 }).inAir, true);
  assert.equal(resolveXianshiStage({ ...base, vecY: 1.24 }, { speedPlus: 0.25 }).y, west.y);
  assert.equal(resolveXianshiStage({ ...base, vecY: 0 }, { speedPlusDefault: 0.25 }).inAir, true);
  assert.equal(base.y, y);
  assert.equal(hit.vecY, base.vecY);
});

test("platform cache keeps standing contact, clears at a strict edge, and excludes a new platform for one callback", () => {
  const settled = resolveXianshiStage(fighter(200, west.y));
  assert.equal(settled.platformContact, west);
  assert.equal(resolveXianshiStage({ ...settled, y: west.y + 3 }).y, west.y);
  const edge = resolveXianshiStage({ ...settled, x: west.xTo });
  assert.equal(edge.inAir, true);
  assert.equal(edge.platformContact, null);
  const crossed = resolveXianshiStage({ ...settled, x: 800, y: east.y });
  assert.equal(crossed.inAir, true);
  assert.equal(crossed.platformContact, null);
  const next = resolveXianshiStage(crossed);
  assert.equal(next.inAir, false);
  assert.equal(next.platformContact, east);
});

test("source preserves cached platform while rising, falling fast, or constrained to main floor", () => {
  for (const a of [
    fighter(800, east.y, { vecY: -1 }),
    fighter(800, east.y, { vecY: 2.5 }),
    fighter(800, 570),
  ]) {
    const result = resolveStageFloor(map, { ...a, platformContact: west });
    assert.equal(result.platformContact, west);
  }
});

test("left/right walls are inset ten, inclusive, and tested before platform contact", () => {
  for (const [x, expectedX] of [[-20, 10], [10, 10], [990, 990], [1020, 990]]) {
    const result = resolveXianshiStage(fighter(x, x < 500 ? west.y : east.y));
    assert.equal(result.x, expectedX);
    assert.equal(result.isTouchSide, true);
    assert.equal(result.inAir, false);
  }
  const inside = resolveXianshiStage(fighter(989.99, 400, { isTouchSide: true }));
  assert.equal(inside.x, 989.99);
  assert.equal(inside.isTouchSide, false);
});

test("only moving fighters at target minimum zoom use the tighter untweened camera walls", () => {
  const camera = { zoom: 1, autoZoomMin: 1, screenRect: { x: 180, width: 800 } };
  const actor = fighter(80, 400, { vecX: -1 });
  assert.equal(constrainStagePosition(map, actor, camera).x, 190);
  assert.equal(constrainStagePosition(map, { ...actor, x: 985, vecX: 1 }, camera).x, 980);
  assert.equal(constrainStagePosition(map, { ...actor, vecX: 0 }, camera).x, 80);
  assert.equal(constrainStagePosition(map, { ...actor, isFighter: false }, camera).x, 80);
  assert.equal(constrainStagePosition(map, actor, { ...camera, zoom: 1.001 }).x, 80);
});

test("cross-map opt-outs are independent of ground resolution and preserve side contact when X is not checked", () => {
  const raw = fighter(-12, 610, {
    allowCrossMapXY: true, allowCrossMapBottom: false, isTouchSide: true,
  });
  const fixed = constrainStagePosition(map, raw);
  assert.deepEqual([fixed.x, fixed.y, fixed.isTouchSide], [-12, 600, true]);
  assert.equal(constrainStagePosition(map, { ...raw, allowCrossMapBottom: true }).y, 610);
  assert.equal(resolveXianshiStage(raw).y, 570);
  assert.equal(resolveXianshiStage({ ...raw, vecY: -1 }).y, 600);
  assert.equal(resolveXianshiStage({ ...raw, vecY: -1, allowCrossMapBottom: true }).y, 610);
});

test("bullet/ghost-step checks have their own strict authored bounds; no upper Y limit", () => {
  assert.equal(isPastStagePlayerBottom(map, 570), false);
  assert.equal(isPastStagePlayerBottom(map, 570.001), true);
  assert.equal(isOutOfStageRange(map, -20, 620), false);
  assert.equal(isOutOfStageRange(map, 1020, 620), false);
  assert.equal(isOutOfStageRange(map, 500, -5000), false);
  assert.equal(isOutOfStageRange(map, -20.001, 500), true);
  assert.equal(isOutOfStageRange(map, 1020.001, 500), true);
  assert.equal(isOutOfStageRange(map, 500, 620.001), true);
});
