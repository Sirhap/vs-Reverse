import test from "node:test";
import assert from "node:assert/strict";
import { createFirstJFx } from "../core/first-j-fx-playback.mjs";

test("normal type-1 FX starts at strict overlap, advances on effect animation and expires after eight frames", () => {
  const frames = Array.from({ length: 8 }, (_, i) => ({ sx: i, sy: 0, sw: 1, sh: 1, x: -2, y: -3, width: 1, height: 1 }));
  const audio = [];
  const atlas = {};
  const fx = createFirstJFx({ frames, atlas, play: id => audio.push(id), random: () => 0.5 });
  const calls = [];
  const ctx = { save: () => calls.push("save"), restore: () => calls.push("restore"),
    translate: (...args) => calls.push(args), rotate: radians => calls.push(radians),
    drawImage: (...args) => calls.push(args) };
  fx.advance({ animation: true, swing: true, contact: { hitType: 2, hitCenter: { x: 20, y: 30 } } });
  assert.deepEqual(audio, ["swing"]);
  assert.equal(fx.witness(), null);
  fx.advance({ animation: true, contact: { hitType: 1, hitCenter: { x: 10, y: 15 } } });
  assert.deepEqual(fx.witness(), { source: 519, frame: 1, rotation: 180 });
  assert.deepEqual(audio, ["swing", "hit"]);
  fx.draw(ctx);
  assert.equal(ctx.globalCompositeOperation, "lighter");
  assert.deepEqual(calls, ["save", [10, 15], Math.PI, [atlas, 0, 0, 1, 1, -2, -3, 1, 1], "restore"]);
  fx.advance({ animation: false });
  assert.equal(fx.witness().frame, 1);
  fx.advance({ animation: true });
  assert.equal(fx.witness().frame, 1); // Source cache cursor is cold on birth.
  for (let i = 2; i <= 8; i++) {
    fx.advance({ animation: true });
    assert.equal(fx.witness().frame, i);
  }
  fx.advance({ animation: true });
  assert.equal(fx.witness(), null);
  assert.deepEqual(audio, ["swing", "hit"]);
});

test("guard selects original block channel and facing, never normal-hit audio or rotation", () => {
  const frames = Array.from({ length: 8 }, (_, i) => ({ sx: i, sy: 0, sw: 1, sh: 1, x: 0, y: 0, width: 1, height: 1 }));
  const audio = [], calls = [];
  const atlas = {}, guardAtlas = {};
  const fx = createFirstJFx({ frames, atlas, guardFrames: frames, guardAtlas, play: id => audio.push(id),
    random: () => { throw new Error("A guarded attack does not consume effect RNG"); } });
  fx.advance({ animation: true, swing: true, contact: {
    kind: "block", hitType: 1, hitCenter: { x: 10, y: 15 }, effectFacing: -1,
  } });
  assert.deepEqual(fx.witness(), { source: 571, frame: 1, rotation: 0 });
  assert.deepEqual(audio, ["swing", "contact"]);
  fx.draw({ save() {}, restore() {}, translate() {}, scale: (...args) => calls.push(args),
    drawImage: image => calls.push(image) });
  assert.deepEqual(calls, [[-1, 1], guardAtlas]);
});

test("type-2 incoming uses the guard strip's own eight-frame lifespan", () => {
  const fx=createFirstJFx({frames:Array.from({length:10},()=>({})),atlas:{},hitType:2,
    guardFrames:Array.from({length:8},()=>({})),guardAtlas:{},play(){}});
  fx.advance({animation:false,contact:{kind:"block",hitType:2,hitCenter:{x:1,y:2},effectFacing:-1}});
  for(let i=1;i<=8;i++){fx.advance({animation:true});assert.equal(fx.witness()?.frame,i);}
  fx.advance({animation:true});assert.equal(fx.witness(),null);
});
