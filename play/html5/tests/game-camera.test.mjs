import test from "node:test";
import assert from "node:assert/strict";
import { BATTLE_CAMERA_VIEWPORT, createBattleCamera, stepBattleCamera } from "../core/game-camera.mjs";

const point = (x, y) => ({ x, y });
const create = (overrides = {}) => createBattleCamera({ stageWidth: 1000, playerBottom: 570, ...overrides });
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} ~= ${expected}`);

test("GameState initCamera: setZoom and initial drift precede the first focus render", () => {
  const camera = create();
  assert.deepEqual(BATTLE_CAMERA_VIEWPORT, { width: 800, height: 600 });
  assert.equal(camera.tweenDivisor, 5);
  assert.equal(camera.offsetY, 30);
  assert.equal(camera.zoom, 2);
  assert.equal(camera.scale, 1);
  assert.equal(camera.applied, false);
  assert.deepEqual(camera.targetRect, { x: 0, y: -400, width: 400, height: 300 });
  assert.deepEqual(camera.rect, { x: 0, y: -80, width: 800, height: 600 });
});

test("dual midpoint applies target zoom and vertical marker offset before the 60 Hz tween", () => {
  const initial = create();
  const a = Object.freeze(point(300, 200));
  const b = Object.freeze(point(500, 240));
  const first = stepBattleCamera(Object.freeze(initial), a, b);
  assert.deepEqual(first, stepBattleCamera(initial, b, a));
  assert.equal(first.applied, true);
  assert.equal(first.zoom, 2.5);
  near(first.scale, 1.3);
  assert.deepEqual(first.targetRect, { x: 240, y: 70, width: 320, height: 240 });
  assert.deepEqual(first.rect, { x: 48, y: -50, width: 616, height: 462 });
  const second = stepBattleCamera(first, a, b);
  near(second.scale, 1.54);
  near(second.rect.x, 86.4);
  near(second.rect.y, -26);
  assert.equal(second.rect.width, 520);
  assert.equal(second.rect.height, 390);
});

test("both axes constrain zoom: vertical split wins; a shared axis does not block zoom", () => {
  const camera = create();
  const vertical = stepBattleCamera(camera, point(400, 10), point(400, 330));
  assert.equal(vertical.zoom, 1.5);
  near(vertical.targetRect.x, 400 - 400 / 1.5);
  assert.equal(vertical.targetRect.y, -60);
  const horizontal = stepBattleCamera(camera, point(100, 560), point(420, 560));
  assert.equal(horizontal.zoom, 2);
  const coincident = stepBattleCamera(camera, point(500, 500), point(500, 500));
  assert.equal(coincident.zoom, 2.5);
});

test("authored bound checks are on the raw target, including the unusual negative Y limit", () => {
  const camera = create();
  let next = stepBattleCamera(camera, point(850, 500), point(990, 570));
  assert.equal(next.zoom, 2.5);
  assert.deepEqual(next.targetRect, { x: 680, y: 360, width: 320, height: 240 });
  assert.equal(next.rect.x, 136);
  assert.equal(next.rect.y, 8);

  next = stepBattleCamera(camera, point(0, -4000), point(5, -3910));
  assert.equal(next.targetRect.x, 0);
  assert.equal(next.targetRect.y, -2500);
  assert.equal(next.rect.y, -564);
});

test("zoom floor leaves initial rect dimensions alone and original sequential clamps stay intact", () => {
  const narrow = create({ stageWidth: 760 });
  const next = stepBattleCamera(narrow, point(0, 570), point(755, 570));
  assert.equal(next.zoom, 1);
  assert.equal(next.scale, 1);
  assert.equal(next.targetRect.x, -40);
  assert.equal(next.targetRect.y, 0);
  assert.equal(next.rect.width, 800);
  assert.equal(next.rect.height, 600);
});

test("source tweenSpd is the truncated AS3 int when configured at 30 FPS", () => {
  const camera = create({ fps: 30 });
  assert.equal(camera.tweenDivisor, 2);
  assert.equal(camera.rect.y, -200);
  const next = stepBattleCamera(camera, point(300, 200), point(500, 240));
  assert.equal(next.scale, 1.75);
  assert.equal(next.rect.x, 120);
  assert.equal(next.rect.y, -65);
  assert.equal(next.rect.width, 458);
  assert.equal(next.rect.height, 343);
});
