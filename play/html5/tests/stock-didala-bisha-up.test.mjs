import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

// ---- Node host mocks (installed before loading any original loader modules) ----
const ASSETS_ROOT = fileURLToPath(new URL("../assets/", import.meta.url));
Object.defineProperty(globalThis, "location", { value: new URL("file:///"), configurable: true });

const mimeFor = p => p.endsWith(".json") ? "application/json" : p.endsWith(".png") ? "image/png" : p.endsWith(".wav") ? "audio/wav" : "application/octet-stream";
const localPathFor = url => {
  const u = new URL(url?.href ?? String(url));
  if (u.protocol === "file:") return fileURLToPath(u);
  const marker = u.pathname.indexOf("/assets/");
  if (marker >= 0) return path.join(ASSETS_ROOT, decodeURIComponent(u.pathname.slice(marker + 8)));
  return fileURLToPath(u);
};

globalThis.fetch = async input => {
  const u = new URL(input?.href ?? String(input));
  let bytes;
  try { bytes = new Uint8Array(readFileSync(localPathFor(u))); }
  catch {
    return { status: 404, ok: false, redirected: false, url: u.href, headers: { get: () => null },
      arrayBuffer: async () => new ArrayBuffer(0),
      body: { getReader: () => ({ read: async () => ({ done: true, value: undefined }), cancel: async () => {}, releaseLock() {} }) } };
  }
  const mime = mimeFor(u.pathname);
  return {
    status: 200, ok: true, redirected: false, url: u.href,
    headers: { get(name) {
      const k = String(name).toLowerCase();
      if (k === "content-type") return mime;
      if (k === "content-length") return String(bytes.byteLength);
      return null;
    } },
    arrayBuffer: async () => bytes.slice().buffer,
    body: { getReader() {
      let sent = false;
      return {
        async read() { if (sent) return { done: true, value: undefined }; sent = true; return { done: false, value: bytes }; },
        async cancel() {}, releaseLock() {},
      };
    } },
  };
};

const createdBitmaps = [];
globalThis.createImageBitmap = async blob => {
  const ab = await blob.arrayBuffer(), dv = new DataView(ab);
  const img = { width: dv.getUint32(16), height: dv.getUint32(20), closed: false, close() { this.closed = true; } };
  createdBitmaps.push(img);
  return img;
};

class MockOfflineAudioContext {
  constructor(channels, length, sampleRate) { this.channels = channels; this.length = length; this.sampleRate = sampleRate; }
  async decodeAudioData(input) {
    const ab = input instanceof ArrayBuffer ? input : input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength);
    const dv = new DataView(ab);
    let off = 12, channels = 1, sampleRate = this.sampleRate, format = 1, start = -1, size = 0;
    while (off + 8 <= ab.byteLength) {
      const id = String.fromCharCode(dv.getUint8(off), dv.getUint8(off + 1), dv.getUint8(off + 2), dv.getUint8(off + 3));
      const chunkSize = dv.getUint32(off + 4, true);
      if (id === "fmt ") {
        format = dv.getUint16(off + 8, true); channels = dv.getUint16(off + 10, true);
        sampleRate = dv.getUint32(off + 12, true);
      } else if (id === "data") { start = off + 8; size = Math.min(chunkSize, ab.byteLength - start); break; }
      off += 8 + chunkSize + (chunkSize & 1);
    }
    const bytesPer = format === 3 ? 4 : 2, frames = Math.floor(size / (bytesPer * channels));
    const data = Array.from({ length: channels }, () => new Float32Array(frames));
    for (let i = 0; i < frames; i++) for (let c = 0; c < channels; c++) {
      const p = start + (i * channels + c) * bytesPer;
      data[c][i] = format === 3 ? dv.getFloat32(p, true) : dv.getInt16(p, true) / 32768;
    }
    return {
      numberOfChannels: channels, sampleRate, length: frames, duration: frames / sampleRate,
      getChannelData: c => data[c],
      copyToChannel(src, c, offset = 0) { data[c].set(src.subarray(0, data[c].length - offset), offset); },
    };
  }
}
globalThis.OfflineAudioContext = MockOfflineAudioContext;
globalThis.AudioBuffer = class AudioBuffer {
  constructor({ length, sampleRate, numberOfChannels }) {
    this.length = length; this.sampleRate = sampleRate; this.numberOfChannels = numberOfChannels;
    this.duration = length / sampleRate;
    this._data = Array.from({ length: numberOfChannels }, () => new Float32Array(length));
  }
  getChannelData(c) { return this._data[c]; }
  copyToChannel(src, c, offset = 0) { this._data[c].set(src.subarray(0, this.length - offset), offset); }
};

const allMockContexts = [], putImages2D = [];
function makeMock2D(canvas) {
  const state = { globalAlpha: 1, globalCompositeOperation: "source-over", fillStyle: "#000", imageSmoothingEnabled: true, filter: "none" };
  return {
    canvas, ...state, calls: [],
    save() {}, restore() {}, translate() {}, scale() {}, transform() {}, rotate() {},
    drawImage(...args) { this.calls.push({ op: "drawImage", args }); },
    fillRect(...args) { this.calls.push({ op: "fillRect", args, fillStyle: this.fillStyle, alpha: this.globalAlpha, blend: this.globalCompositeOperation }); },
    getImageData(x, y, w, h) {
      const data = new Uint8ClampedArray(w * h * 4);
      for (let i = 0; i < data.length; i += 4) { data[i] = 100; data[i + 1] = 120; data[i + 2] = 140; data[i + 3] = 255; }
      return { data, width: w, height: h };
    },
    putImageData(img, x, y) { this.calls.push({ op: "putImageData", x, y }); putImages2D.push({ canvas, data: new Uint8ClampedArray(img.data), w: img.width, h: img.height }); },
    createImageData(w, h) { return { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }; },
  };
}
globalThis.OffscreenCanvas = class OffscreenCanvas {
  constructor(w, h) { this.width = w; this.height = h; this._ctx = makeMock2D(this); allMockContexts.push(this._ctx); }
  getContext() { return this._ctx; }
};

const liveAudioContexts = [];
globalThis.AudioContext = class AudioContext {
  constructor() { this.state = "suspended"; this.destination = { name: "destination" }; this.sources = []; this.gains = []; liveAudioContexts.push(this); }
  async resume() { this.state = "running"; }
  async close() { this.state = "closed"; }
  createBufferSource() {
    const node = { buffer: null, onended: null, started: false, connect(target) { return target; }, start() { node.started = true; startedBuffers.push(node.buffer); }, disconnect() {} };
    this.sources.push(node);
    return node;
  }
  createGain() {
    const g = { gain: { value: 1 }, connect(target) { return target; }, disconnect() {} };
    this.gains.push(g);
    return g;
  }
};
const startedBuffers = [];

function mockCtx() {
  return makeMock2D({ mock: true });
}

const { loadOriginalDidalaBishaUp, isOriginalDidalaBishaUp, loadOriginalDidalaChain, loadOriginalDidalaDirectionJ } =
  await import("../core/original-stock-didala.mjs");
const { loadOriginalStockBishaCutIn } = await import("../core/original-stock-bisha-cut-in.mjs");
const { loadOriginalKonAudio, getOriginalKonAudioBuffers } = await import("../core/original-kon-audio.mjs");
const { loadOriginalKonEffects } = await import("../core/original-kon-effects.mjs");
const { loadOriginalStockFireImpact } = await import("../core/original-stock-fire-impact.mjs");
const { loadOriginalNarutoJ1Fx, isVerifiedOriginalNarutoJ1Fx } = await import("../core/original-naruto-j1-fx.mjs");
const { enterDidalaFirstJ, stepDidalaFirstJ, enterDidalaDirectionJ } = await import("../core/stock-didala-first-j.mjs");
const { stockSecondJIntersection } = await import("../core/stock-second-j.mjs");
const {
  isDidalaBishaUpClock, enterDidalaBishaUp, stepDidalaBishaUp, readDidalaBishaUpHitVO,
  sampleDidalaBishaUp, recordDidalaBishaUpHit,
} = await import("../core/stock-didala-bisha-up.mjs");
const { createDidalaBishaUpMedia } = await import("../core/stock-didala-bisha-up-media.mjs");

// Real pin-verified original packs decoded through the mocks above.
const pack = await loadOriginalDidalaBishaUp();
const cutInPack = await loadOriginalStockBishaCutIn();
const konAudio = await loadOriginalKonAudio();
const konFx = await loadOriginalKonEffects();
const fire = await loadOriginalStockFireImpact();
const chainPack = await loadOriginalDidalaChain();
const directionPack = await loadOriginalDidalaDirectionJ();
// loadOriginalNarutoJ1Fx pins baseURL protocol to http(s) and compares against location.origin;
// borrow an http location just for that loader, then restore file:// origin ("null") for the other packs.
const fileLocation = globalThis.location;
Object.defineProperty(globalThis, "location", { value: new URL("http://localhost/"), configurable: true });
const qdj = await loadOriginalNarutoJ1Fx({
  expectedManifestSha256: "feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946",
  baseURL: "http://localhost/assets/", pageURL: "http://localhost/", fetchImpl: globalThis.fetch,
}).finally(() => {
  Object.defineProperty(globalThis, "location", { value: fileLocation, configurable: true });
});
assert.ok(isOriginalDidalaBishaUp(pack), "signed Didala bisha-up pack must load");
assert.ok(cutInPack && konAudio.state === "verified" && konFx.state === "verified" && fire, "shared signed packs must load");
assert.ok(isVerifiedOriginalNarutoJ1Fx(qdj), "signed XG_qdj pack must load");

const base = {
  id: "didala", actorSymbol: 524, slot: "p2", active: "move", pose: "idle", frame: 1, actionState: 0,
  x: 300, y: 570, facing: 1, vecX: 0, vecY: 0, grounded: true, inAir: false, alive: true, qi: 100,
};
const input = { super: true, up: true };
const opts = { alive: true, grounded: true };
const closeTo = (actual, expected, eps = 1e-3) => assert.ok(Math.abs(actual - expected) < eps, `${actual} !~ ${expected}`);

function clockAt(frame, overrides = {}, enterOpts = opts) {
  let s = enterDidalaBishaUp(pack, { ...base, ...overrides }, input, enterOpts);
  assert.ok(s, "entry clock must exist");
  while (s.pose === "attack" && s.frame < frame) s = stepDidalaBishaUp(pack, s, { animation: true, constrainedX: s.x });
  assert.equal(s.frame, frame);
  return s;
}

function boxEdges(b) { return { left: b.x, top: b.y, right: b.x + b.width, bottom: b.y + b.height }; }

test("signed bisha-up pack labels, body/attack world boxes, face and PCM buffers", () => {
  assert.deepEqual([pack.face("bisha").width, pack.face("bisha").height], [169, 120]);
  assert.equal(pack.attackLabel(621), null);
  assert.equal(pack.attackLabel(622), "sbs1atm");
  assert.equal(pack.attackLabel(649), "sbs1atm");
  assert.equal(pack.attackLabel(650), null);
  assert.equal(pack.attackLabel(654), null);
  assert.equal(pack.attackLabel(655), "sbsatm");
  assert.equal(pack.attackLabel(662), "sbsatm");
  assert.equal(pack.attackLabel(663), null);
  assert.equal(pack.bodyArea(621, 300, 570, 1), null);
  assert.ok(pack.bodyArea(622, 300, 570, 1));

  const a = pack.attackArea(622, 300, 570, 1);
  closeTo(a.x, 300 - 29.302); closeTo(a.y, 570 - 99.618); closeTo(a.width, 104.902); closeTo(a.height, 51.953);
  const mirrored = pack.attackArea(622, 300, 570, -1);
  closeTo(mirrored.x + mirrored.width, 600 - a.x);
  assert.equal(pack.attackArea(650, 300, 570, 1), null);
  assert.ok(pack.attackArea(655, 300, 570, 1));

  for (const [f, ch, len, hz] of [[593, 0, 4496, 11025], [622, 0, 6557, 11025], [622, 1, 27264, 22050], [649, 0, 9523, 11025], [656, 0, 16288, 11025]]) {
    const buf = pack.sound(f, ch);
    assert.ok(buf, `pack.sound(${f},${ch})`);
    assert.deepEqual([buf.length, buf.sampleRate, buf.numberOfChannels], [len, hz, 1]);
  }
  assert.notEqual(pack.sound(622, 0), pack.sound(622, 1));
});

test("enterDidalaBishaUp entry gates, Qi>=100 check and qiDelta=-100 contract", () => {
  assert.equal(enterDidalaBishaUp(pack, { ...base, qi: 99 }, input, opts), null);
  assert.equal(enterDidalaBishaUp(pack, { ...base, qi: 99.9 }, input, opts), null);
  const a100 = { ...base, qi: 100 };
  const s = enterDidalaBishaUp(pack, a100, input, opts);
  assert.ok(s);
  assert.equal(a100.qi, 100, "enter does not mutate a.qi");
  assert.equal(a100.qi + s.qiDelta, 0);
  assert.deepEqual([s.id, s.actorSymbol, s.pose, s.actionLabel, s.actionState, s.frame], ["didala", 524, "attack", "上必杀", 12, 583]);
  assert.deepEqual([s.x, s.y, s.facing, s.vecX, s.vecY, s.qiCost], [300, 570, 1, 0, 0, 100]);
  assert.deepEqual([s.phase, s.casterOnly, s.cutInActive, s.shadow], ["start", false, false, false]);
  assert.equal(s.shine, 16777215);
  assert.equal(isDidalaBishaUpClock(s), true);
  assert.equal(isDidalaBishaUpClock({ ...s }), false);
  assert.equal(isDidalaBishaUpClock(null), false);
  assert.ok(Object.isFrozen(s));

  for (const badInput of [{}, { super: false, up: true }, { super: true, up: false }, { super: true, up: true, down: true },
    { super: true, up: true, attack: true }, { super: true, up: true, skill: true }])
    assert.equal(enterDidalaBishaUp(pack, base, badInput, opts), null);
  assert.equal(enterDidalaBishaUp(pack, base, input, { ...opts, enabled: false }), null);
  assert.equal(enterDidalaBishaUp(pack, base, input, { ...opts, alive: false }), null);
  assert.equal(enterDidalaBishaUp(pack, base, input, { ...opts, grounded: false }), null);
  assert.equal(enterDidalaBishaUp(pack, { ...base, inAir: true }, input, opts), null);
  assert.equal(enterDidalaBishaUp(pack, { ...base, actorSymbol: 638 }, input, opts), null);
  assert.equal(enterDidalaBishaUp(pack, { ...base, id: "ichigo" }, input, opts), null);
  assert.equal(enterDidalaBishaUp(pack, { ...base, facing: 0 }, input, opts), null);
  assert.equal(enterDidalaBishaUp(pack, { ...base, pose: "walk", active: "move", actionState: 20 }, input, opts), null);
  assert.equal(enterDidalaBishaUp(pack, { ...base, actionState: 10 }, input, opts), null);
  assert.equal(enterDidalaBishaUp({ ...pack }, base, input, opts), null);
  assert.equal(enterDidalaBishaUp(pack, base, input, { ...opts, x: 222 }).x, 222);

  const walk = { ...base, pose: "walk", frame: 14, vecX: 10, actionState: 0 };
  assert.ok(enterDidalaBishaUp(pack, walk, input, opts));
  assert.ok(enterDidalaBishaUp(pack, walk, input, { ...opts, fromWalk: true }));
});

test("ground chain grants: 砍4 F195–200 and 砍技1 F229–234 only, plus lane chainGrant flag", () => {
  let j = enterDidalaFirstJ({ ...base }, { attack: true }, { alive: true, grounded: true });
  const advanceChain = (state, wantedLabel, extraInput = {}) => {
    let guard = 0;
    while (state.actionLabel !== wantedLabel && guard++ < 80)
      state = stepDidalaFirstJ(state, { animation: true, input: extraInput, chainPack, directionPack });
    return state;
  };
  j = advanceChain(j, "砍2", { attack: true });
  j = advanceChain(j, "砍3", { attack: true });
  j = advanceChain(j, "砍4", { attack: true });
  while (j.frame < 194) j = stepDidalaFirstJ(j, { animation: true, chainPack });
  assert.equal(j.actionLabel, "砍4");
  const chainActor = jState => ({ ...base, active: "candidate-j", pose: "attack", actionState: 10, frame: jState.frame, candidateJ: jState, qi: 100 });
  const at194 = enterDidalaBishaUp(pack, chainActor(j), input, opts);
  assert.equal(at194, null, "no up-bisha grant before F195");

  let j195 = stepDidalaFirstJ(j, { animation: true, chainPack });
  assert.equal(j195.frame, 195);
  assert.ok(enterDidalaBishaUp(pack, chainActor(j195), input, opts), "砍4 F195 grants up-bisha");
  let j200 = j195;
  while (j200.frame < 200) j200 = stepDidalaFirstJ(j200, { animation: true, chainPack });
  assert.ok(enterDidalaBishaUp(pack, chainActor(j200), input, opts), "砍4 F200 still grants up-bisha");
  const j201 = stepDidalaFirstJ(j200, { animation: true, chainPack });
  assert.equal(j201.frame, 201);
  assert.equal(enterDidalaBishaUp(pack, chainActor(j201), input, opts), null, "F201 endAct clears grant");

  let kj = enterDidalaDirectionJ(directionPack, { ...base }, { attack: true, down: true }, { alive: true, grounded: true });
  assert.equal(kj.actionLabel, "砍技1");
  while (kj.frame < 229) kj = stepDidalaFirstJ(kj, { animation: true, chainPack, directionPack });
  assert.ok(enterDidalaBishaUp(pack, chainActor(kj), input, opts), "砍技1 F229 grants up-bisha");
  while (kj.frame < 234) kj = stepDidalaFirstJ(kj, { animation: true, chainPack, directionPack });
  assert.ok(enterDidalaBishaUp(pack, chainActor(kj), input, opts), "砍技1 F234 grants up-bisha");
  const kj235 = stepDidalaFirstJ(kj, { animation: true, chainPack, directionPack });
  assert.equal(enterDidalaBishaUp(pack, chainActor(kj235), input, opts), null);

  assert.ok(enterDidalaBishaUp(pack, { ...base, active: "candidate-j", pose: "attack", actionState: 10, candidateJ: null }, input, { ...opts, chainGrant: true }));
});

test("F583–680 step timeline, cut-in casterOnly F585–620, soundCues, shadow and F666/F680 endings", () => {
  let s = enterDidalaBishaUp(pack, base, input, opts), qi = base.qi + s.qiDelta;
  assert.equal(qi, 0);
  // Even on an early worldRan:false return of the entry state, step never re-emits qiDelta -100.
  const heldEntry = stepDidalaBishaUp(pack, s, { worldRan: false });
  assert.equal(heldEntry.frame, 583);
  assert.equal(heldEntry.qiDelta, 0);
  qi = Math.min(300, qi + heldEntry.qiDelta);
  assert.equal(qi, 0);
  s = heldEntry;

  const soundLog = [];
  const seen = new Map();
  let guard = 0;
  while (s.pose === "attack" && guard++ < 300) {
    const f = s.frame;
    seen.set(f, s);
    qi = Math.min(300, qi + s.qiDelta);
    assert.equal(qi, 0, "caster Qi stays 0 after entry spend");
    assert.equal(s.qiDelta, 0);
    assert.deepEqual([s.vecX, s.vecY], [0, 0]);
    if (s.soundCues.length) soundLog.push({ frame: f, soundCues: s.soundCues, ids: s.cues, soundFrame: s.soundFrame, casterOnly: s.casterOnly });

    if (f >= 585 && f < 621) {
      assert.equal(s.casterOnly, true);
      assert.equal(s.cutInActive, true);
      assert.equal(s.phase, "cutin");
      // Lane advanceCasterOnly pattern: worldRan=false still advances caster animation without moving x.
      const beforeX = s.x;
      const nonAnim = stepDidalaBishaUp(pack, s, { animation: false, worldRan: false });
      assert.equal(nonAnim.frame, f);
      assert.equal(nonAnim.x, beforeX);
      assert.equal(nonAnim.soundCues.length, 0);
    } else {
      assert.equal(s.casterOnly, false);
      assert.equal(s.cutInActive, false);
      assert.equal(stepDidalaBishaUp(pack, s, { animation: true, worldRan: false }), s);
      assert.equal(stepDidalaBishaUp(pack, s, { animation: true, worldRan: false }).frame, f);
    }

    s = stepDidalaBishaUp(pack, s, { animation: true, worldRan: f < 585 || f >= 621, constrainedX: 312 });
  }
  assert.equal(s.pose, "idle");
  assert.equal(s.frame, 1);
  assert.equal(s.actionState, 0);
  assert.equal(s.phase, "idle");
  assert.equal(s.actionLabel, "站立");
  assert.equal(s.ended, true);
  assert.equal(s.qiDelta, 0);
  assert.equal(stepDidalaBishaUp(pack, s, { animation: true }), s);
  assert.equal(seen.size, 97, "all root frames 583..679 visited once");

  assert.equal(seen.get(583).phase, "start");
  assert.equal(seen.get(584).phase, "start");
  assert.equal(seen.get(621).phase, "attack");
  assert.equal(seen.get(621).casterOnly, false);
  assert.equal(seen.get(621).cutInActive, false);
  assert.equal(seen.get(666).actionState, 40);
  assert.equal(seen.get(666).phase, "recover");
  assert.equal(seen.get(679).actionState, 40);
  assert.equal(seen.get(583).bodyWarm, false);
  assert.equal(seen.get(621).bodyWarm, false);
  assert.equal(seen.get(622).bodyWarm, true);
  for (let f = 583; f <= 679; f++) {
    assert.equal(seen.get(f).shadow, f >= 622 && f < 654, `shadow flag at ${f}`);
    if (f > 583) assert.equal(seen.get(f).shine, null);
  }

  assert.deepEqual(soundLog, [
    { frame: 593, soundCues: [[593, 0]], ids: [358], soundFrame: 593, casterOnly: true },
    { frame: 622, soundCues: [[622, 0], [622, 1]], ids: [338, 379], soundFrame: 622, casterOnly: false },
    { frame: 649, soundCues: [[649, 0]], ids: [347], soundFrame: 649, casterOnly: false },
    { frame: 656, soundCues: [[656, 0]], ids: [279], soundFrame: 656, casterOnly: false },
  ]);
  for (const row of soundLog) for (const pair of row.soundCues) assert.ok(pack.sound(pair[0], pair[1]));
});

test("attack HitVOs, world attackArea intersection and non-marker frames", () => {
  assert.deepEqual(readDidalaBishaUpHitVO(pack, clockAt(622)), {
    id: "sbs1", power: 10, hitType: 2, hitx: 8, hity: -3, hurtTime: 800, hurtType: 0, isBreakDef: false, isBisha: true,
  });
  assert.deepEqual(readDidalaBishaUpHitVO(pack, clockAt(655)), {
    id: "sbs", power: 200, hitType: 7, hitx: 15, hity: -15, hurtTime: 0, hurtType: 1, isBreakDef: false, isBisha: true,
  });
  for (const f of [583, 600, 621, 650, 654, 663, 666]) {
    const s = clockAt(f);
    assert.equal(readDidalaBishaUpHitVO(pack, s), null, `no VO at F${f}`);
    assert.equal(sampleDidalaBishaUp(pack, s, { x: s.x - 400, y: s.y - 400, width: 800, height: 600 }), null);
  }
  assert.equal(readDidalaBishaUpHitVO({ ...pack }, clockAt(622)), null);
  assert.equal(readDidalaBishaUpHitVO(pack, { ...clockAt(622) }), null);

  const s = clockAt(622), area = pack.attackArea(s.frame, s.x, s.y, s.facing);
  const body = { x: area.x + 10, y: area.y + 8, width: 22, height: 16 };
  const hit = sampleDidalaBishaUp(pack, s, body);
  assert.ok(hit);
  assert.deepEqual(hit.rect, { x: body.x, y: body.y, width: body.width, height: body.height });
  assert.equal(hit.hitVO.id, "sbs1");
  assert.equal(hit.hurtHold, 27);
  assert.equal(hit.hitGap, 4);
  assert.equal(hit.attackerQiGain, 0);
  assert.equal(hit.sourceFrame, 622);
  const hitEdges = sampleDidalaBishaUp(pack, s, boxEdges(body));
  assert.deepEqual(hitEdges.rect, hit.rect);

  assert.equal(sampleDidalaBishaUp(pack, s, { x: s.x + 2000, y: s.y, width: 50, height: 50 }), null);
  assert.equal(sampleDidalaBishaUp(pack, s, { x: area.x + area.width, y: area.y + 5, width: 10, height: 10 }), null, "touching edge has zero intersection area");

  // Actor wrapper form (pack, actor, victim, targetBody, opts) and frame sync guard.
  const actor = { ...base, ...s, didalaBishaUp: s, frame: s.frame, x: s.x };
  const victim = { slot: "p1", id: "ichigo", alive: true, isAllowBeHit: true, canBeHit: true, hitGap: 0 };
  const viaActor = sampleDidalaBishaUp(pack, actor, victim, body);
  assert.ok(viaActor);
  assert.equal(viaActor.targetKey, "p1");
  assert.equal(sampleDidalaBishaUp(pack, { ...actor, frame: s.frame + 1 }, victim, body), null);
  assert.equal(sampleDidalaBishaUp(pack, actor, { ...victim, alive: false }, body), null);
  assert.equal(sampleDidalaBishaUp(pack, actor, { ...victim, isAllowBeHit: false }, body), null);
  assert.equal(sampleDidalaBishaUp(pack, actor, { ...victim, hitGap: 2 }, body), null);

  const sNeg = clockAt(622, { facing: -1 }), negArea = pack.attackArea(622, sNeg.x, sNeg.y, -1);
  closeTo(negArea.x, 2 * sNeg.x - (area.x + area.width));
  closeTo(negArea.width, area.width);
  const negBody = { x: negArea.x + 5, y: negArea.y + 5, width: 15, height: 15 };
  assert.ok(sampleDidalaBishaUp(pack, sNeg, negBody));
  assert.equal(sampleDidalaBishaUp(pack, sNeg, { x: sNeg.x + 200, y: sNeg.y - 90, width: 20, height: 20 }), null);
});

test("sbs1 anti-repeat: 4 consecutive overlap frames (622–625) land once for exactly 10 HP, never per-frame", () => {
  const s0 = clockAt(622);
  // Local x 0..4, y -90..-80 overlaps F622–F625 only (4 consecutive frames).
  const body = { x: s0.x, y: s0.y - 90, width: 4, height: 10 };
  const overlapFrames = [];
  for (let f = 622; f <= 649; f++) {
    const b = pack.attackArea(f, s0.x, s0.y, s0.facing);
    if (stockSecondJIntersection(boxEdges(b), boxEdges(body))) overlapFrames.push(f);
  }
  assert.deepEqual(overlapFrames, [622, 623, 624, 625], "target stays inside sbs1 marker for 4 consecutive frames");

  let s = s0, hp = 1000;
  const hitFrames = [];
  for (let f = 622; f <= 649; f++) {
    assert.equal(s.frame, f);
    const hit = sampleDidalaBishaUp(pack, s, body);
    if (hit) {
      hp = Math.max(0, hp - hit.hitVO.power);
      hitFrames.push(s.frame);
      s = recordDidalaBishaUpHit(pack, s, hit);
    }
    s = stepDidalaBishaUp(pack, s, { animation: true, constrainedX: s.x });
  }
  assert.deepEqual(hitFrames, [622], "beHitGap=4 blocks F623–625; F626 marker has already moved past target");
  assert.equal(hp, 990, "exactly one 10-power hit, not 4 hits and not per-frame drain");
});

test("beHitGap=4 multi-hit derivation on full overlap: sbs1 7 hits (70 HP) and sbs 2 hits (400 HP), both lanes of dedupe", () => {
  const s0 = clockAt(622);
  const body = { x: s0.x - 60, y: s0.y - 300, width: 430, height: 290 };
  for (const f of [...Array.from({ length: 28 }, (_, i) => 622 + i), ...Array.from({ length: 8 }, (_, i) => 655 + i)]) {
    const b = pack.attackArea(f, s0.x, s0.y, s0.facing);
    assert.ok(stockSecondJIntersection(boxEdges(b), boxEdges(body)), `envelope overlaps F${f}`);
  }
  const expectedFrames = [622, 626, 630, 634, 638, 642, 646, 655, 659];

  // Path 1: module-owned cooldown via recordDidalaBishaUpHit.
  let s = s0, hp = 1000;
  const moduleFrames = [], ids = [];
  for (let f = 622; f <= 665; f++) {
    assert.equal(s.frame, f);
    const hit = sampleDidalaBishaUp(pack, s, body);
    if (hit) {
      hp -= hit.hitVO.power;
      moduleFrames.push(s.frame); ids.push(hit.hitVO.id);
      s = recordDidalaBishaUpHit(pack, s, hit);
    }
    s = stepDidalaBishaUp(pack, s, { animation: true, constrainedX: s.x });
  }
  assert.deepEqual(moduleFrames, expectedFrames);
  assert.equal(ids.filter(id => id === "sbs1").length, 7);
  assert.equal(ids.filter(id => id === "sbs").length, 2);
  assert.equal(1000 - hp, 70 + 400);
  assert.equal(hp, 530);
  assert.equal(s.hitCount, 9);
  assert.equal(s.qiDelta, 0);

  // Path 2: lane-maintained victim hitGap / isAllowBeHit without calling recordDidalaBishaUpHit.
  let s2 = s0, hp2 = 1000;
  const v = { slot: "p1", alive: true, hitGap: 0, canBeHit: true, isAllowBeHit: true };
  const laneFrames = [];
  for (let f = 622; f <= 665; f++) {
    assert.equal(s2.frame, f);
    v.hitGap = Math.max(0, v.hitGap - 1); // renderBeHitGap before checkHit
    v.canBeHit = v.hitGap === 0; v.isAllowBeHit = v.canBeHit;
    const hit = sampleDidalaBishaUp(pack, s2, v, body);
    if (hit) {
      hp2 -= hit.hitVO.power;
      laneFrames.push(s2.frame);
      v.hitGap = hit.hitGap; v.canBeHit = false; v.isAllowBeHit = false; // doHurt sets _beHitGap=4
    }
    s2 = stepDidalaBishaUp(pack, s2, { animation: true, constrainedX: s2.x });
  }
  assert.deepEqual(laneFrames, expectedFrames);
  assert.equal(hp2, 530);

  // Sample receipts, hitSet dedupe, idempotent recording and actor-form record.
  const sample = sampleDidalaBishaUp(pack, clockAt(622), body);
  assert.ok(sample);
  const hitSet = new Set([sample.dedupeKey]);
  assert.equal(sampleDidalaBishaUp(pack, clockAt(622), body, { hitSet }), null);
  const c0 = clockAt(622);
  const r1 = recordDidalaBishaUpHit(pack, c0, sample);
  assert.equal(r1.hitCount, 1);
  assert.equal(recordDidalaBishaUpHit(pack, r1, sample), r1, "duplicate record of same receipt is a no-op");
  assert.throws(() => recordDidalaBishaUpHit(pack, c0, {}), /Unowned/);

  const recActor = recordDidalaBishaUpHit(pack, { ...base, ...c0, didalaBishaUp: c0 }, sampleDidalaBishaUp(pack, c0, body));
  assert.equal(recActor.didalaBishaUp.hitCount, 1);
  assert.equal(sampleDidalaBishaUp(pack, recActor, body), null);
});

test("media: factory admission, cut-in/flash/sounds/shadow/idle lifecycle with real signed packs", async () => {
  const kon8 = getOriginalKonAudioBuffers(konAudio)[8];
  const goodEntry = { didalaBishaUp: pack, didalaBishaCutIn: cutInPack, didalaBishaAudio: konAudio, didalaBishaFx: konFx, didalaBishaFire: fire, didalaBishaQdj: qdj };
  assert.equal(createDidalaBishaUpMedia({ ...goodEntry, didalaBishaUp: { ...pack } }), null);
  assert.equal(createDidalaBishaUpMedia({ ...goodEntry, didalaBishaCutIn: null }), null);
  assert.equal(createDidalaBishaUpMedia({ ...goodEntry, didalaBishaAudio: null }), null);
  assert.equal(createDidalaBishaUpMedia({ ...goodEntry, didalaBishaFx: { ...konFx } }), null);
  assert.equal(createDidalaBishaUpMedia({ ...goodEntry, didalaBishaFire: {} }), null);
  assert.equal(createDidalaBishaUpMedia({ ...goodEntry, didalaBishaQdj: {} }), null);

  const media = createDidalaBishaUpMedia(goodEntry, { getSfxGain: () => 0.75, random: () => 0.5 });
  assert.ok(media);
  assert.equal(await media.ready, true);
  assert.deepEqual([media.witness().stripReady, media.witness().fireReady, media.witness().qdjReady], [true, true, true]);

  liveAudioContexts.length = 0; startedBuffers.length = 0;
  media.unlock();
  await new Promise(r => setImmediate(r));

  const screenCtx = mockCtx(), worldCtx = mockCtx(), cutCtx = mockCtx();
  const victim = { slot: "p1", x: 440, y: 570, actionState: 0, alive: true };
  const battle = { p1: victim, p2: base, camera: { zoom: 1 } };
  let s = enterDidalaBishaUp(pack, base, input, opts);
  let shineChecked = false, cutChecked = false, closedAt621 = false, shadowFadeAfter654 = false, shineFillsOnce = 0;

  let guard = 0;
  while (s.pose === "attack" && guard++ < 400) {
    for (const anim of [true, false]) {
      const cur = anim ? s : stepDidalaBishaUp(pack, s, { animation: false, worldRan: !s.casterOnly });
      const actor = { ...base, ...cur, frame: cur.frame, didalaBishaUp: cur, cachedBodyFrame: cur.bodyWarm ? cur.frame : null };
      // The original signed F656 actor cue can arrive between effect pulses after a real F655 hit.
      media.step(anim && cur.frame !== 656, actor, battle, { worldRan: anim ? !s.casterOnly : false, target: victim, camera: battle.camera });

      if (cur.frame === 583 && anim) {
        assert.ok(Math.abs(media.witness().shine - 0.3) < 1e-9);
        if (!shineChecked) {
          shineFillsOnce = 0;
          const before = screenCtx.calls.length;
          media.shine(screenCtx);
          shineFillsOnce = screenCtx.calls.slice(before).filter(c => c.op === "fillRect" && c.fillStyle === "#fff").length;
          assert.equal(shineFillsOnce, 1, "F583 white shine drawn once, not stacked per outer tick");
          shineChecked = true;
        }
      }
      if (cur.frame === 585 && anim) {
        assert.equal(media.hidden(), true);
        assert.equal(media.cutInActive(), true);
        assert.equal(media.witness().cut, 2, "cut-in starts at #926 frame 2 on F585");
        assert.equal(media.witness().flash, 0, "#842 flash starts at F585");
        assert.equal(media.drawBack(cutCtx), true);
        assert.equal(media.drawCutIn(cutCtx), true);
        const blackFills = cutCtx.calls.filter(c => c.op === "fillRect" && c.args[0] === 0 && c.args[2] === 800 && c.args[3] === 600);
        assert.ok(blackFills.length >= 2, "cut-in fills 800x600 black background");
        const faces = cutCtx.calls.filter(c => c.op === "drawImage" && c.args.slice(-4).join(",") === "0,0,254,180");
        assert.ok(faces.length >= 2, "cut-in draws Didala bisha face at 254x180");
        const strips = cutCtx.calls.filter(c => c.op === "drawImage" && c.args[0]?.width === 800 && c.args[0]?.height === 669);
        assert.ok(strips.length >= 4, "cut-in draws #922 bg strip and #925 edge strip when ready");
        cutChecked = true;
      }
      if (cur.frame === 593) assert.equal(media.hidden(), true, "F593 is inside cut-in pause");
      if (cur.frame === 620) assert.equal(media.hidden(), true, "F620 still in cut-in pause");
      if (cur.frame === 621) {
        assert.equal(media.hidden(), false, "F621 endBisha closes cut-in immediately");
        assert.equal(media.drawBack(cutCtx), false);
        closedAt621 = true;
      }
      if (cur.frame === 654 && anim) {
        assert.equal(media.witness().shadowActive, false, "F654 endShadow stops new captures");
        assert.ok(media.witness().shadow.length > 0, "existing shadow bitmaps keep fading after endShadow");
        const wCtx = mockCtx();
        media.drawShadows(wCtx);
        assert.ok(wCtx.calls.some(c => c.op === "drawImage"), "drawShadows paints retained stamps");
        shadowFadeAfter654 = true;
      }
      if (s.shadow && anim) {
        const wCtx = mockCtx();
        media.drawShadows(wCtx);
      }
      if (cur.frame === 585 || (cur.frame > 585 && cur.frame < 610)) {
        media.draw(worldCtx);
      }
    }
    s = stepDidalaBishaUp(pack, s, { animation: true, worldRan: !s.casterOnly, constrainedX: 300 });
  }

  media.step(true, { ...base, ...s, didalaBishaUp: s }, battle, { worldRan: true });
  assert.equal(media.hidden(), false);
  assert.ok(shineChecked && cutChecked && closedAt621 && shadowFadeAfter654);

  const countBuffer = buf => startedBuffers.filter(b => b === buf).length;
  assert.equal(countBuffer(kon8), 1, "cut-in sound #8 plays once at F585");
  assert.equal(countBuffer(pack.sound(593, 0)), 1, "F593 #358 plays once inside cut-in");
  assert.equal(countBuffer(pack.sound(622, 0)), 1, "F622 first cue #338 plays once");
  assert.equal(countBuffer(pack.sound(622, 1)), 1, "F622 second cue #379 plays once independently");
  assert.equal(countBuffer(pack.sound(649, 0)), 1, "F649 #347 plays once");
  assert.equal(countBuffer(pack.sound(656, 0)), 1, "F656 #279 plays once");

  const w = media.witness();
  assert.ok(w.starts.includes(8) && w.starts.includes(358) && w.starts.includes(338) && w.starts.includes(379) && w.starts.includes(347) && w.starts.includes(279));
  assert.ok(w.shadowCaptures > 0, "shadow poses captured during F622–653");
  const tintedShadow = putImages2D.find(p => p.w === 768 && p.h === 512 && p.data[3] === 255);
  assert.ok(tintedShadow, "shadow OffscreenCanvas putImageData executed");
  assert.deepEqual([...tintedShadow.data.slice(0, 4)], [200, 220, 240, 255], "ColorTransform RGB offsets +100,+100,+100 applied (100+100,120+100,140+100)");

  // #842 flash ages out on 16 animation ticks (long before F621) and is drawn in world draw(ctx).
  const fresh = createDidalaBishaUpMedia(goodEntry, { getSfxGain: () => 0.5, random: () => 0.25 });
  await fresh.ready;
  const s585 = clockAt(585), a585 = { ...base, ...s585, didalaBishaUp: s585 };
  fresh.step(true, a585, battle, { target: victim });
  assert.equal(fresh.witness().flash, 0);
  const wDraw = mockCtx();
  fresh.draw(wDraw);
  assert.ok(wDraw.calls.some(c => c.op === "drawImage" && c.args[0] === konFx.images.flash), "draw(ctx) paints #842 XG_bs cell");
  for (let i = 0; i < 16; i++) fresh.step(true, { ...a585, frame: 586 }, battle, { target: victim });
  assert.equal(fresh.witness().flash, null, "#842 flash expires at animation age 16");
  fresh.dispose();

  // Lane that calls step() on the entry animation tick first shows F584: F583 shine still fires once per cast.
  const lateMedia = createDidalaBishaUpMedia(goodEntry, { getSfxGain: () => 0.5 });
  await lateMedia.ready;
  const s584 = clockAt(584), a584 = { ...base, ...s584, didalaBishaUp: s584 };
  startedBuffers.length = 0;
  lateMedia.step(true, a584, battle, { target: victim, playSounds: false });
  assert.ok(Math.abs(lateMedia.witness().shine - 0.3) < 1e-9);
  const s585b = clockAt(585), a585b = { ...base, ...s585b, didalaBishaUp: s585b };
  lateMedia.step(true, a585b, battle, { target: victim, playSounds: false });
  assert.equal(startedBuffers.length, 0, "playSounds:false leaves sound playback to lane");
  assert.equal(lateMedia.hidden(), true);
  lateMedia.dispose();

  // Contact hit FX: sbs1 -> #662 + sound #3 (once per contact receipt); sbs -> #825/#73 + sound #15 + yellow shine + shake.
  startedBuffers.length = 0;
  const hitMedia = createDidalaBishaUpMedia(goodEntry, { getSfxGain: () => 0.6, random: () => 0.25 });
  await hitMedia.ready;
  hitMedia.unlock();
  await new Promise(r => setImmediate(r));
  const s622 = clockAt(622), a622 = { ...base, ...s622, didalaBishaUp: s622 };
  const envBody = { x: s622.x - 60, y: s622.y - 300, width: 430, height: 290 };
  const sample1 = sampleDidalaBishaUp(pack, s622, envBody);
  const c1 = { attacker: "p2", target: "p1", kind: "hit", id: sample1.hitVO.id, hitType: sample1.hitVO.hitType, hitCenter: { x: sample1.rect.x + sample1.rect.width / 2, y: sample1.rect.y + sample1.rect.height / 2 }, rect: sample1.rect };
  hitMedia.step(true, a622, battle, { contacts: [c1], target: victim });
  const effectsAfter1 = hitMedia.witness().effects.filter(e => e.source === 662).length;
  assert.equal(effectsAfter1, 1);
  assert.ok(hitMedia.witness().starts.includes(3));
  assert.equal(startedBuffers.filter(b => b === qdj.audio.hit).length, 1);
  hitMedia.step(false, a622, battle, { contacts: [c1], target: victim });
  assert.equal(hitMedia.witness().effects.filter(e => e.source === 662).length, 1, "same contact receipt never duplicated");
  assert.equal(startedBuffers.filter(b => b === qdj.audio.hit).length, 1);
  const qdjDraw = mockCtx();
  hitMedia.draw(qdjDraw);
  assert.ok(qdjDraw.calls.some(c => c.op === "drawImage" && c.args[0] === qdj.atlas));

  const c2 = { attacker: "p2", target: "p1", kind: "hit", id: "sbs", hitType: 7, hitCenter: { x: 450, y: 490 } };
  hitMedia.step(true, a622, battle, { contacts: [c2], target: victim });
  assert.ok(hitMedia.witness().effects.some(e => e.source === 825));
  assert.ok(hitMedia.witness().starts.includes(15));
  assert.equal(startedBuffers.filter(b => b === fire.voice).length, 1);
  assert.equal(hitMedia.witness().fireShine, 20);
  const yellowCtx = mockCtx();
  hitMedia.shine(yellowCtx);
  assert.ok(yellowCtx.calls.some(c => c.op === "fillRect" && c.fillStyle === "#ffff67" && Math.abs(c.alpha - 0.2) < 1e-9));
  assert.ok(hitMedia.witness().attached);
  const fireDraw = mockCtx();
  hitMedia.draw(fireDraw);
  assert.ok(fireDraw.calls.filter(c => c.op === "drawImage").length >= 2, "draws #825 impact and #73 attached fire");
  assert.ok(Number.isFinite(hitMedia.shiftY()));
  hitMedia.dispose();
  assert.equal(hitMedia.hidden(), false);
  hitMedia.step(true, a622, battle, {}); hitMedia.draw(fireDraw); hitMedia.shine(fireDraw); hitMedia.drawShadows(fireDraw);
  media.dispose();
});

test("media: self-loads signed #926 strip + #825 fire from 4 core entry fields; ref-counted strip disposal is safe", async () => {
  const coreOnly = { didalaBishaUp: pack, didalaBishaCutIn: cutInPack, didalaBishaAudio: konAudio, didalaBishaFx: konFx };
  const beforeCount = createdBitmaps.filter(b => b.width === 800 && b.height === 669).length;
  const m1 = createDidalaBishaUpMedia(coreOnly, { getSfxGain: () => 0.5 });
  const m2 = createDidalaBishaUpMedia(coreOnly, { getSfxGain: () => 0.5 });
  assert.ok(m1 && m2);
  assert.deepEqual(await Promise.all([m1.ready, m2.ready]), [true, true]);
  assert.equal(m1.witness().fireReady, true, "sbs #825 fire self-loaded via signed loader");
  assert.ok(createdBitmaps.filter(b => b.width === 800 && b.height === 669).length >= beforeCount, "strip bitmap cached or loaded");
  const sharedStripImg = createdBitmaps.filter(b => b.width === 800 && b.height === 669).at(-1);
  assert.equal(sharedStripImg.closed, false);

  m1.dispose();
  assert.equal(sharedStripImg.closed, false, "disposing one media instance must not close shared #926 strip still used by another");

  let s = enterDidalaBishaUp(pack, base, input, opts);
  while (s.frame < 585) s = stepDidalaBishaUp(pack, s, { animation: true, constrainedX: s.x });
  m2.step(true, { ...base, ...s, didalaBishaUp: s }, { p1: { x: 440, y: 570 }, p2: base, camera: { zoom: 1 } }, {});
  assert.equal(m2.hidden(), true);
  const ctx = mockCtx();
  assert.equal(m2.drawCutIn(ctx), true);
  assert.ok(ctx.calls.some(c => c.op === "drawImage" && c.args[0] === sharedStripImg && c.args[5] !== undefined), "live instance still draws shared strip bitmap");
  m2.dispose();
  assert.equal(sharedStripImg.closed, true, "shared strip bitmap closes after last owner disposes");
});
