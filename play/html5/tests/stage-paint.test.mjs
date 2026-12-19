import test from "node:test";
import assert from "node:assert/strict";
import { createBattleCamera } from "../core/game-camera.mjs";
import { paintStagePlanes, planStagePlanes, stageAreasIntersect } from "../core/stage-paint.mjs";

const box = (x, y, width, height) => ({ x, y, width, height });
const camera = { rect: box(100, 80, 401, 301), scale: 2, applied: true,
  targetRect: box(500, 300, 200, 150), zoom: 4 };
const art = (id, plane = id, options = {}) => Object.freeze({
  id, plane, image: Object.freeze({ name: id }), ...box(0, 0, 40, 20), ...options,
});

class RecordingCanvas {
  constructor() {
    this.events = [];
    this.state = { transform: [3, 0, 0, 3, 8, 9], globalAlpha: 0.8, smoothing: false, clips: [] };
    this.stack = [];
  }
  save() { this.stack.push({ ...this.state, clips: [...this.state.clips] }); }
  restore() { this.state = this.stack.pop(); }
  get globalAlpha() { return this.state.globalAlpha; }
  set globalAlpha(value) { this.state.globalAlpha = value; }
  get imageSmoothingEnabled() { return this.state.smoothing; }
  set imageSmoothingEnabled(value) { this.state.smoothing = value; }
  beginPath() { this.path = null; }
  rect(...args) { this.path = args; }
  clip() { this.state.clips.push([this.path, this.state.transform]); }
  transform(a, b, c, d, e, f) {
    assert.equal(b, 0);
    assert.equal(c, 0);
    const [sa, , , sd, se, sf] = this.state.transform;
    this.state.transform = [sa * a, 0, 0, sd * d, sa * e + se, sd * f + sf];
  }
  mark(name, args = []) {
    this.events.push({ name, args, ...this.state, clips: [...this.state.clips] });
  }
  drawImage(image, ...args) { this.mark(image.name, args); }
}

test("source planes paint bg in root coordinates then map, actors, front_fix and front in world coordinates", () => {
  const context = new RecordingCanvas();
  const originalState = { ...context.state, clips: [] };
  const world = [6, 0, 0, 6, -592, -471];
  const plan = paintStagePlanes(context, {
    camera,
    // Preserve exact child ordering within a plane while enforcing the source plane order.
    layers: [art("map"), art("bg"), art("front-b", "front"), { id: "actors" },
      art("fixed", "front_fix", { smoothing: true }), art("front-a", "front")],
    drawActors(ctx) {
      ctx.mark("actors");
      ctx.transform(7, 0, 0, 7, 10, 11);
      ctx.globalAlpha = 0.1;
    },
  });
  assert.deepEqual(context.events.map(event => event.name), ["bg", "map", "actors", "fixed", "front-b", "front-a"]);
  assert.deepEqual(context.events[0].transform, originalState.transform);
  assert.equal(context.events[0].clips.length, 1);
  for (const event of context.events.slice(1)) {
    assert.deepEqual(event.transform, world);
    assert.deepEqual(event.clips, [
      [[0, 0, 800, 600], originalState.transform],
      [[100, 80, 401, 301], world],
    ]);
    assert.equal(event.globalAlpha, 0.8);
  }
  assert.deepEqual(context.events.map(event => event.smoothing), [false, false, false, true, false, false]);
  assert.deepEqual(context.events[3].args, [0, 0, 40, 20]);
  assert.deepEqual(context.events[4].args, [-10, 52, 40, 20]);
  assert.equal(plan.shiftX, -10);
  assert.equal(plan.shiftY, 52);
  assert.deepEqual(context.state, originalState);
});

test("foreground opacity uses moved MovieClip areas, fixed areas stay fixed, edges and empty areas do not intersect", () => {
  const layers = [art("map"), art("front-a", "front", { ...box(105, 18, 15, 24), opticalBounds: box(100, 20, 20, 20) }),
    art("front-b", "front", { opticalBounds: box(120, 20, 20, 20), alpha: 0.25 }),
    art("fixed", "front_fix", { opticalBounds: box(97, 75, 13, 25) }),
    art("decoration", "front", { ...box(104, 26, 40, 20), alpha: 0.75 })];
  const actual = planStagePlanes({ camera, layers, actorAreas: [null, box(105, 77, 5, 2), box(110, 80, 0, 1)] });
  const front = actual.planes.front;
  assert.deepEqual([front[0].x, front[0].y, front[0].alpha], [95, 70, 0.5]);
  assert.equal(front[1].alpha, 1); // actor right exactly equals this clip's shifted left
  assert.equal(front[2].alpha, 0.75); // non-MovieClip descriptor
  assert.equal(actual.planes.front_fix[0].alpha, 0.5);
  assert.equal(stageAreasIntersect(box(0, 0, 5, 5), box(5, 0, 1, 1)), false);
  assert.equal(stageAreasIntersect(box(0, 0, 5, 5), box(4, 5, 1, 1)), false);
  assert.equal(stageAreasIntersect(box(0, 0, 5, 5), box(4, 4, 1, 1)), true);
  assert.equal(stageAreasIntersect(box(0, 0, 5, 5), box(4, 4, 0, 1)), false);
  assert.equal(layers[1].x, 105);
});

test("atlas crop, original alpha, and no original frame fallback", () => {
  const context = new RecordingCanvas();
  const originalState = { ...context.state, clips: [] };
  const map = art("map", "map", { ...box(8, 10, 90, 25), sourceRect: box(7, 6, 20, 30), alpha: 0.5 });
  paintStagePlanes(context, { camera, layers: [map] });
  assert.deepEqual(context.events[0].args, [7, 6, 20, 30, 8, 10, 90, 25]);
  assert.equal(context.events[0].globalAlpha, 0.4);
  assert.deepEqual(context.state, originalState);
  assert.throws(() => paintStagePlanes(context, { camera, layers: [art("bg")] }), /requires a host-provided map frame/);
  assert.throws(() => paintStagePlanes(context, { camera, layers: [{ id: "map", ...box(0, 0, 40, 20) }] }), /image must be supplied/);
  assert.equal(context.events.length, 1);
});

test("before the first applied camera step the stage has no scroll, parallax or optical update", () => {
  const context = new RecordingCanvas();
  const preRender = createBattleCamera({ stageWidth: 999.85, playerBottom: 570 });
  const front = art("front", "front", { opticalBounds: box(0, 0, 40, 40), alpha: 0.75 });
  paintStagePlanes(context, { camera: preRender, layers: [art("map"), front], actorAreas: [box(0, 0, 20, 20)] });
  assert.deepEqual(context.events.map(r => r.transform), [[3, 0, 0, 3, 8, 9], [3, 0, 0, 3, 8, 9]]);
  assert.deepEqual(context.events[1].args, [0, 0, 40, 20]);
  assert.ok(Math.abs(context.events[1].globalAlpha - 0.6) < 1e-12);
  assert.equal(planStagePlanes({ camera, layers: [art("map"), front] }).planes.front[0].alpha, 0.75);
  assert.equal(planStagePlanes({ camera, layers: [art("map"), front], actorAreas: [null] }).planes.front[0].alpha, 1);
});

test("source map blackout leaves only actors in camera space, and restorations survive callback errors", () => {
  const context = new RecordingCanvas();
  const originalState = { ...context.state, clips: [] };
  paintStagePlanes(context, {
    camera, layers: [art("bg"), art("map"), art("front_fix"), art("front")], mapVisible: false,
    drawActors(ctx) { ctx.mark("actors"); },
  });
  assert.deepEqual(context.events.map(event => event.name), ["actors"]);
  assert.deepEqual(context.events[0].transform, [6, 0, 0, 6, -592, -471]);

  assert.throws(() => paintStagePlanes(context, {
    camera, layers: [art("map")], drawActors() { throw new Error("actor draw failed"); },
  }), /actor draw failed/);
  assert.deepEqual(context.state, originalState);
  assert.equal(context.stack.length, 0);
});

test("manifest asset IDs look up decoded images without deriving network URLs or prototype values", () => {
  const map = { id: "main", layer: "map", assetId: "stage-xianshi-map", ...box(0, 0, 1000, 600) };
  const image = Object.freeze({ name: "source-map-image" });
  const options = { camera, layers: [map] };
  assert.equal(planStagePlanes({ ...options, images: new Map([[map.assetId, image]]) }).planes.map[0].image, image);
  assert.equal(planStagePlanes({ ...options, images: { [map.assetId]: image } }).planes.map[0].image, image);
  assert.throws(() => planStagePlanes({ ...options, images: Object.create({ [map.assetId]: image }) }),
    /image must be supplied by host/);
  assert.throws(() => planStagePlanes({ ...options, layers: [{ ...map, assetId: undefined, url: "/stage.png" }],
    images: { "/stage.png": image } }), /image must be supplied by host/);
});
