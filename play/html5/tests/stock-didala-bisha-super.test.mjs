import test, {after} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";

// --- Minimal browser host mocks backed by the real on-disk assets (pins still verified). ---
const savedGlobals = new Map();
function setGlobal(name, value) {
  if (!savedGlobals.has(name)) savedGlobals.set(name, Object.getOwnPropertyDescriptor(globalThis, name));
  Object.defineProperty(globalThis, name, {value, writable: true, configurable: true});
}

function wavLength(arrayBuffer) {
  const v = new DataView(arrayBuffer), u8 = new Uint8Array(arrayBuffer);
  const tag = (o, s) => String.fromCharCode(...u8.subarray(o, o + s));
  let o = 12, blockAlign = 2, dataSize = 0;
  while (o + 8 <= v.byteLength) {
    const id = tag(o, 4), size = v.getUint32(o + 4, true);
    if (id === "fmt ") blockAlign = v.getUint16(o + 20, true);
    if (id === "data") { dataSize = size; break; }
    o += 8 + size + (size & 1);
  }
  return Math.floor(dataSize / blockAlign);
}

class MockAudioBuffer {
  constructor({length, sampleRate, numberOfChannels}) {
    this.length = length; this.sampleRate = sampleRate; this.numberOfChannels = numberOfChannels;
    this.channels = Array.from({length: numberOfChannels}, () => new Float32Array(length));
  }
  getChannelData(c) { return this.channels[c]; }
  copyToChannel(src, c) { this.channels[c].set(src.subarray(0, this.length)); }
}

class MockOfflineAudioContext {
  constructor(channels, length, sampleRate) { this.channels = channels; this.length = length; this.sampleRate = sampleRate; }
  async decodeAudioData(arrayBuffer) {
    const sampleCount = wavLength(arrayBuffer);
    const channels = this.channels, sampleRate = this.sampleRate;
    return {
      numberOfChannels: channels, sampleRate, length: sampleCount, duration: sampleCount / sampleRate,
      getChannelData() { return new Float32Array(sampleCount); }
    };
  }
}

function makeContext2D(canvas = null) {
  const log = {draws: [], fills: [], composites: new Set()};
  return {
    canvas, log, globalAlpha: 1, globalCompositeOperation: "source-over", fillStyle: "#000",
    imageSmoothingEnabled: false, filter: "none",
    save() {}, restore() {}, translate() {}, scale() {}, transform() {},
    fillRect(...a) { log.fills.push(a); },
    drawImage(...a) { log.draws.push(a); log.composites.add(this.globalCompositeOperation); },
    getImageData(x, y, w, h) { return {data: new Uint8ClampedArray(w * h * 4), width: w, height: h}; },
    createImageData(w, h) { return {data: new Uint8ClampedArray(w * h * 4), width: w, height: h}; },
    putImageData() {}
  };
}

class MockOffscreenCanvas {
  constructor(w, h) { this.width = w; this.height = h; this.ctx = makeContext2D(this); }
  getContext() { return this.ctx; }
}

const audioContexts = [];
class MockAudioContext {
  constructor() {
    this.state = "running"; this.destination = {}; this.sampleRate = 44100; this.started = [];
    audioContexts.push(this);
  }
  async resume() { this.state = "running"; }
  async close() { this.state = "closed"; }
  createBufferSource() {
    const ctx = this;
    const src = {
      buffer: null, onended: null, loop: false,
      connect(dest) { return dest; }, disconnect() {},
      start(...args) { ctx.started.push({buffer: src.buffer, args}); }
    };
    return src;
  }
  createGain() { return {gain: {value: 1}, connect(dest) { return dest; }, disconnect() {}}; }
}

function readerBody(bytes) {
  return {
    getReader() {
      let sent = false;
      return {
        async read() { if (sent) return {done: true, value: undefined}; sent = true; return {done: false, value: bytes}; },
        async cancel() { sent = true; }, releaseLock() {}
      };
    }
  };
}

async function mockFetch(input) {
  const href = String(input instanceof URL ? input.href : input?.url ?? input), u = new URL(href);
  if (u.protocol !== "file:") return {status: 404, url: href, headers: {get: () => null}, body: readerBody(new Uint8Array())};
  const mime = u.pathname.endsWith(".json") ? "application/json" : u.pathname.endsWith(".png") ? "image/png" : "audio/wav";
  try {
    const data = new Uint8Array(await readFile(fileURLToPath(u)));
    return {status: 200, url: href, headers: {get: k => (k.toLowerCase() === "content-type" ? mime : null)}, body: readerBody(data)};
  } catch {
    return {status: 404, url: href, headers: {get: () => null}, body: readerBody(new Uint8Array())};
  }
}

setGlobal("location", {origin: new URL("../assets/", import.meta.url).origin});
setGlobal("fetch", mockFetch);
setGlobal("createImageBitmap", async blob => {
  const ab = await blob.arrayBuffer(), v = new DataView(ab);
  const width = v.getUint32(16, false), height = v.getUint32(20, false);
  return {width, height, close() { this.closed = true; }};
});
setGlobal("OfflineAudioContext", MockOfflineAudioContext);
setGlobal("AudioBuffer", MockAudioBuffer);
setGlobal("OffscreenCanvas", MockOffscreenCanvas);
setGlobal("AudioContext", MockAudioContext);

after(() => {
  for (const [name, desc] of savedGlobals) {
    if (desc) Object.defineProperty(globalThis, name, desc);
    else delete globalThis[name];
  }
});

const loader = await import("../core/original-stock-didala.mjs");
const logic = await import("../core/stock-didala-bisha-super.mjs");
const mediaMod = await import("../core/stock-didala-bisha-super-media.mjs");
const chainMod = await import("../core/stock-didala-first-j.mjs");
const {loadOriginalStockSuperBishaFlash, isOriginalStockSuperBishaFlash} = await import("../core/original-stock-super-bisha-flash.mjs");
const {loadOriginalStockFireImpact} = await import("../core/original-stock-fire-impact.mjs");

const {
  enterDidalaBishaSuper, stepDidalaBishaSuper, sampleDidalaBishaSuper, recordDidalaBishaSuperHit,
  readDidalaBishaSuperHitVO, isDidalaBishaSuperClock
} = logic;

const pack = await loader.loadOriginalDidalaBishaSuper();
assert.ok(pack && loader.isOriginalDidalaBishaSuper(pack), "pinned loadOriginalDidalaBishaSuper() must load");

after(() => {
  for (const p of [pack, chainPack, dirPack, flashPack, firePack]) p?.dispose?.();
});

let chainPack = null, dirPack = null, flashPack = null, firePack = null;
const CUE_FRAMES = [716, 730, 749, 774, 778, 800, 804, 808];
const CUE_LIST = CUE_FRAMES.map(f => [[f, 0]]);

const mkActor = (over = {}) => ({
  id: "didala", actorSymbol: 524, slot: "p2", alive: true, grounded: true, inAir: false,
  active: "move", actionState: 0, pose: "idle", frame: 1, x: 500, y: 570, facing: 1,
  vecX: 0, vecY: 0, qi: 300, ...over
});
const SUP = {super: true, down: true};
const TARGET_BODY = {x: 420, y: 480, width: 100, height: 60}; // overlaps all 12 attack boxes at (500,570,facing 1)

test("loader labels, attack boxes, null bodyArea on F709–843, native cue PCM", () => {
  const marked = new Set();
  for (const f of [778, 779, 780, 800, 801, 802, 804, 805, 806]) marked.add(f);
  for (const f of [808, 809, 810]) marked.add(f);
  let blendSeen = false;
  for (let f = 709; f <= 843; f++) {
    const label = pack.attackLabel(f);
    assert.equal(pack.bodyArea(f, 500, 570, 1), null, `F${f} bodyArea must be null (no bdmn)`);
    assert.equal(pack.bodyArea(f, 500, 570, -1), null);
    if (marked.has(f)) {
      const expected = f >= 808 ? "cbsatm" : "cbs1atm";
      assert.equal(label, expected, `F${f} attackLabel`);
      assert.ok(pack.attackArea(f, 500, 570, 1), `F${f} attackArea`);
      assert.ok(pack.attackArea(f, 500, 570, -1), `F${f} mirrored attackArea`);
    } else {
      assert.equal(label, null, `F${f} must be unlabeled`);
      assert.equal(pack.attackArea(f, 500, 570, 1), null, `F${f} must have no attackArea`);
    }
    const ctx = makeContext2D();
    assert.equal(pack.draw(ctx, f, 500, 570, 1, f % 3), true);
    if (ctx.log.composites.has("screen") || ctx.log.composites.has("lighten")) blendSeen = true;
  }
  assert.ok(blendSeen, "cut-in nested layers carry screen/lighten blends");
  assert.ok(pack.face("bisha") && pack.face("bisha").width === 169 && pack.face("bisha").height === 120);
  for (const [f, len] of [[716, 12844], [730, 4496], [749, 8064], [774, 9523], [778, 16288], [800, 16288], [804, 16288], [808, 16288]]) {
    assert.equal(pack.sound(f)?.length, len, `cue at F${f}`);
    assert.equal(pack.sound(f, 1), null);
  }
  assert.equal(pack.attackArea(844, 500, 570, 1), null);
  assert.equal(pack.bodyArea(844, 500, 570, 1), null);
});

test("entry Qi gate, single -300 deduction, input and idle/walk/chain grants", async () => {
  assert.equal(enterDidalaBishaSuper(pack, mkActor({qi: 299}), SUP, {alive: true, grounded: true}), null);
  assert.equal(enterDidalaBishaSuper(pack, mkActor({qi: 300}), {super: true, down: false}, {alive: true, grounded: true}), null);
  assert.equal(enterDidalaBishaSuper(pack, mkActor({qi: 300}), {super: false, down: true}, {alive: true, grounded: true}), null);
  assert.equal(enterDidalaBishaSuper(pack, mkActor({qi: 300}), {super: true, down: true, up: true}, {alive: true, grounded: true}), null);
  assert.equal(enterDidalaBishaSuper(pack, mkActor({pose: "walk", frame: 12, qi: 300}), SUP, {alive: true, grounded: true}), null, "walk cannot directly super");
  assert.equal(enterDidalaBishaSuper(pack, mkActor({actionState: 10, pose: "attack", frame: 162}), SUP, {alive: true, grounded: true}), null, "chain attack without grant rejected");
  assert.equal(enterDidalaBishaSuper(pack, mkActor({inAir: true, grounded: false}), SUP, {alive: true, grounded: false}), null);

  const s = enterDidalaBishaSuper(pack, mkActor({qi: 300}), SUP, {alive: true, grounded: true});
  assert.ok(s);
  assert.equal(s.qi, 0); assert.equal(s.qiDelta, -300);
  assert.equal(s.frame, 709); assert.equal(s.actionState, 13); assert.equal(s.pose, "attack"); assert.equal(s.actionLabel, "超必杀");
  assert.equal(isDidalaBishaSuperClock(s), true);
  assert.equal(isDidalaBishaSuperClock(pack, s), true);
  assert.equal(isDidalaBishaSuperClock({...s}), false, "WeakMap clock cannot be forged by spread");
  assert.equal(isDidalaBishaSuperClock({...s}), false);
  assert.equal(isDidalaBishaSuperClock(pack, {...s}), false);
  let cur = s;
  for (let i = 0; i < 5; i++) {
    cur = stepDidalaBishaSuper(pack, cur, {animation: true, worldRan: true});
    assert.equal(cur.qiDelta, 0); assert.equal(cur.qi, 0);
  }
  const explicitGrant = enterDidalaBishaSuper(pack, mkActor({qi: 310, pose: "attack", actionState: 10}), SUP, {alive: true, grounded: true, chainGrant: true});
  assert.ok(explicitGrant && explicitGrant.qi === 10 && explicitGrant.qiDelta === -300);

  chainPack = await loader.loadOriginalDidalaChain();
  dirPack = await loader.loadOriginalDidalaDirectionJ();
  assert.ok(chainPack && dirPack);

  // Real 砍3 chain state through 砍1 -> 砍2 -> 砍3 (F168–173 grants super-bisha, F174 does not).
  let j = chainMod.enterDidalaFirstJ(mkActor(), {attack: true}, {alive: true, grounded: true});
  const jStep = (state, input) => chainMod.stepDidalaFirstJ(state, {worldRan: true, animation: true, constrainedX: state.x, input, chainPack, directionPack: dirPack});
  while (j.frame < 130) j = jStep(j, {});
  j = jStep(j, {attack: true});
  assert.equal(j.actionLabel, "砍2");
  while (j.frame < 148) j = jStep(j, {});
  j = jStep(j, {attack: true});
  assert.equal(j.actionLabel, "砍3");
  while (j.frame < 167) j = jStep(j, {});
  assert.equal(j.frame, 167);
  assert.equal(chainMod.hasDidalaGroundChainGrant(j, "super-bisha"), false);
  const fromJ = jf => mkActor({active: "candidate-j", pose: "attack", actionState: 10, frame: jf.frame, candidateJ: jf});
  assert.equal(enterDidalaBishaSuper(pack, fromJ(j), SUP, {alive: true, grounded: true}), null);
  for (const want of [168, 169, 170, 171, 172, 173]) {
    j = jStep(j, {});
    assert.equal(j.frame, want);
    assert.equal(chainMod.hasDidalaGroundChainGrant(j, "super-bisha"), true);
    const ok = enterDidalaBishaSuper(pack, fromJ(j), SUP, {alive: true, grounded: true});
    assert.ok(ok && ok.from === "chain" && ok.qiDelta === -300 && ok.qi === 0, `砍3 F${want} chain super`);
  }
  j = jStep(j, {});
  assert.equal(j.frame, 174);
  assert.equal(chainMod.hasDidalaGroundChainGrant(j, "super-bisha"), false);
  assert.equal(enterDidalaBishaSuper(pack, fromJ(j), SUP, {alive: true, grounded: true}), null);

  // Real 砍技2 state grants only F260–265.
  let kj = chainMod.enterDidalaDirectionJ(dirPack, mkActor(), {attack: true, up: true}, {alive: true, grounded: true});
  assert.equal(kj.actionLabel, "砍技2"); assert.equal(kj.frame, 250);
  const fromKj = jf => mkActor({active: "candidate-j", pose: "attack", actionState: 11, frame: jf.frame, candidateJ: jf});
  while (kj.frame < 259) kj = chainMod.stepDidalaFirstJ(kj, {worldRan: true, animation: true, constrainedX: kj.x, input: {}, directionPack: dirPack, chainPack});
  assert.equal(chainMod.hasDidalaGroundChainGrant(kj, "super-bisha"), false);
  assert.equal(enterDidalaBishaSuper(pack, fromKj(kj), SUP, {alive: true, grounded: true}), null);
  for (const want of [260, 261, 262, 263, 264, 265]) {
    kj = chainMod.stepDidalaFirstJ(kj, {worldRan: true, animation: true, constrainedX: kj.x, input: {}, directionPack: dirPack, chainPack});
    assert.equal(kj.frame, want);
    assert.equal(chainMod.hasDidalaGroundChainGrant(kj, "super-bisha"), true);
    assert.ok(enterDidalaBishaSuper(pack, fromKj(kj), SUP, {alive: true, grounded: true}), `砍技2 F${want}`);
  }
  kj = chainMod.stepDidalaFirstJ(kj, {worldRan: true, animation: true, constrainedX: kj.x, input: {}, directionPack: dirPack, chainPack});
  assert.equal(kj.frame, 266);
  assert.equal(chainMod.hasDidalaGroundChainGrant(kj, "super-bisha"), false);
  assert.equal(enterDidalaBishaSuper(pack, fromKj(kj), SUP, {alive: true, grounded: true}), null);
});

test("F711–772 casterOnly/cutInActive/focus window, F773 endBisha, exact soundCues", () => {
  let s = enterDidalaBishaSuper(pack, mkActor(), SUP, {alive: true, grounded: true});
  const seen = new Map(), sounds = [];
  let prev = s.frame;
  while (s.pose === "attack") {
    s = stepDidalaBishaSuper(pack, s, {animation: true, worldRan: true});
    if (s.pose !== "attack") {
      assert.equal(s.frame, 60); assert.equal(s.pose, "jump");
      break;
    }
    assert.equal(s.frame, prev + 1); prev = s.frame;
    assert.ok(s.frame <= 835, "never reaches F844/F849 or F836–843");
    assert.equal(s.bodyWarm, false);
    assert.equal(pack.bodyArea(s.frame, s.x, s.y, s.facing), null);
    assert.equal(s.actionState, 13, "no endAct before F836 idle");
    seen.set(s.frame, {casterOnly: s.casterOnly, cutInActive: s.cutInActive, focus: s.focus});
    if (s.soundCues.length) sounds.push(s.soundCues);
    assert.equal(s.cutInStart, s.focusStart); assert.equal(s.cutInEnd, s.focusEnd);
    assert.equal(s.cutInStart && s.cutInEnd, false);
  }
  assert.equal(seen.get(710).casterOnly, false);
  for (let f = 711; f <= 772; f++) {
    assert.deepEqual(seen.get(f), {casterOnly: true, cutInActive: true, focus: true}, `cut-in at F${f}`);
  }
  for (const f of [709, 710, 773, 774, 800, 830, 835]) assert.equal(seen.get(f)?.casterOnly ?? false, false, `not casterOnly at F${f}`);
  assert.deepEqual(sounds, CUE_LIST);

  // During cut-in worldRan=false still advances caster on animation ticks; non-advancing ticks never repeat cues.
  let c = enterDidalaBishaSuper(pack, mkActor(), SUP, {alive: true, grounded: true});
  while (c.frame < 710) c = stepDidalaBishaSuper(pack, c, {animation: true, worldRan: true});
  c = stepDidalaBishaSuper(pack, c, {animation: true, worldRan: false});
  assert.equal(c.frame, 710); assert.equal(c.casterOnly, false, "F710 尚未执行 bisha() 暂停脚本");
  c = stepDidalaBishaSuper(pack, c, {animation: true, worldRan: true});
  assert.equal(c.frame, 711); assert.equal(c.casterOnly, true); assert.equal(c.cutInStart, true); assert.equal(c.focus, true);
  while (c.frame < 715) c = stepDidalaBishaSuper(pack, c, {animation: true, worldRan: false});
  const hold = stepDidalaBishaSuper(pack, c, {animation: false, worldRan: true});
  assert.equal(hold.frame, 715); assert.deepEqual(hold.soundCues, []);
  const f716 = stepDidalaBishaSuper(pack, c, {animation: true, worldRan: false});
  assert.equal(f716.frame, 716); assert.deepEqual(f716.soundCues, [[716, 0]]); assert.deepEqual(f716.cues, [384]); assert.equal(f716.soundFrame, 716);
  assert.deepEqual(stepDidalaBishaSuper(pack, f716, {animation: false, worldRan: true}).soundCues, []);
});

function simulateFullSuper({fourArg = false, hitstopTicks = 0} = {}) {
  let s = enterDidalaBishaSuper(pack, mkActor({qi: 300}), SUP, {alive: true, grounded: true});
  const events = [], cues = [], target = {alive: true, hitGap: 0, isAllowBeHit: true, canBeHit: true};
  let hp = 1000, tick = 0, hitstop = 0, qi = 0, maxMoveFrame = 709;
  while (s.pose === "attack" && tick < 3000) {
    const animation = tick % 2 === 0;
    const worldRan = hitstop === 0 && !s.casterOnly;
    if (worldRan && animation && target.hitGap > 0) {
      target.hitGap--;
      target.isAllowBeHit = target.hitGap === 0;
      target.canBeHit = target.hitGap === 0;
    }
    s = stepDidalaBishaSuper(pack, s, {animation, worldRan, constrainedX: s.x});
    if (s.pose === "attack") maxMoveFrame = Math.max(maxMoveFrame, s.frame);
    for (const pair of s.soundCues) cues.push(pair[0]);
    const hit = fourArg
      ? sampleDidalaBishaSuper(pack, {didalaBishaSuper: s, slot: "p2", frame: s.frame, x: s.x}, target, TARGET_BODY)
      : sampleDidalaBishaSuper(pack, s, TARGET_BODY);
    if (hit) {
      hp = Math.max(0, hp - hit.damage);
      events.push({frame: s.frame, power: hit.hitVO.power, damage: hit.damage, hp, id: hit.hitVO.id, hurtType: hit.hitVO.hurtType, ownerQiGain: hit.ownerQiGain});
      assert.equal(hit.hitVO.isBisha, true); assert.equal(hit.ownerQiGain, 0);
      assert.ok(Math.abs(hit.victimQiGain - Math.min(20, hit.hitVO.power * 0.08)) < 1e-9);
      assert.equal(s.beHitGap, 4); assert.equal(s.hitGap, 4);
      target.hitGap = 4; target.isAllowBeHit = false; target.canBeHit = false;
      // Re-polling sample on the same state or non-world ticks must never double-charge HP.
      const again = fourArg
        ? sampleDidalaBishaSuper(pack, {didalaBishaSuper: s, slot: "p2", frame: s.frame, x: s.x}, target, TARGET_BODY)
        : sampleDidalaBishaSuper(pack, s, TARGET_BODY);
      assert.equal(again, null);
      if (hitstopTicks > 0) hitstop = hitstopTicks;
    } else {
      assert.equal(sampleDidalaBishaSuper(pack, stepDidalaBishaSuper(pack, s, {animation: false, worldRan: false}), TARGET_BODY), null);
    }
    if (hitstop > 0) {
      // Extra explicit frozen steps on top of the outer cadence check never move or hit.
      const frozen = stepDidalaBishaSuper(pack, s, {animation: true, worldRan: false});
      assert.equal(frozen.frame, s.frame);
      assert.equal(frozen.y, s.y);
      assert.equal(sampleDidalaBishaSuper(pack, frozen, TARGET_BODY), null);
      hitstop--;
    }
    qi += s.qiDelta;
    tick++;
  }
  assert.equal(s.pose, "jump");
  assert.equal(maxMoveFrame, 835, "last bisha frame is F835, never F836–849 root continuation");
  assert.equal(qi, 0);
  return {events, cues};
}

test("cbs1/cbs attack windows, original _beHitGap=4 dedup, exact HP sequence and hitstop immunity", () => {
  // Sanity: stationary TARGET_BODY intersects every marked frame's attackArea at (500,570,1).
  for (const f of [778, 779, 780, 800, 801, 802, 804, 805, 806, 808, 809, 810]) {
    const a = pack.attackArea(f, 500, 570, 1);
    assert.ok(Math.max(a.x, TARGET_BODY.x) < Math.min(a.x + a.width, TARGET_BODY.x + TARGET_BODY.width)
      && Math.max(a.y, TARGET_BODY.y) < Math.min(a.y + a.height, TARGET_BODY.y + TARGET_BODY.height), `overlap at F${f}`);
  }
  for (const opts of [{fourArg: false, hitstopTicks: 0}, {fourArg: true, hitstopTicks: 0}, {fourArg: false, hitstopTicks: 24}, {fourArg: true, hitstopTicks: 24}]) {
    const {events, cues} = simulateFullSuper(opts);
    assert.deepEqual(events.map(e => e.frame), [778, 800, 804, 808], JSON.stringify(opts));
    assert.deepEqual(events.map(e => e.power), [120, 120, 120, 140]);
    assert.deepEqual(events.map(e => e.hp), [880, 760, 640, 500], "exact HP after each non-duplicated hit");
    assert.deepEqual(events.map(e => e.id), ["cbs1", "cbs1", "cbs1", "cbs"]);
    assert.deepEqual(events.map(e => e.hurtType), [0, 0, 0, 1]);
    assert.deepEqual(cues, [716, 730, 749, 774, 778, 800, 804, 808]);
  }

  // Non-overlapping target never takes damage; hurtHoldFrame metadata for cbs1 is 33.
  let s = enterDidalaBishaSuper(pack, mkActor(), SUP, {alive: true, grounded: true});
  const far = {x: 1200, y: 480, width: 40, height: 60};
  while (s.pose === "attack") {
    s = stepDidalaBishaSuper(pack, s, {animation: true, worldRan: true});
    assert.equal(sampleDidalaBishaSuper(pack, s, far), null);
  }
  assert.equal(readDidalaBishaSuperHitVO(pack, s), null);
});

test("lane hitSet + recordDidalaBishaSuperHit receipt commit matches parallel bisha-up pattern", () => {
  const hitSet = new Set();
  let s = enterDidalaBishaSuper(pack, mkActor(), SUP, {alive: true, grounded: true});
  let hp = 1000, prev = s.frame, prevTickAdvanced = true;
  const hits = [];
  while (s.pose === "attack") {
    const next = stepDidalaBishaSuper(pack, s, {animation: true, worldRan: true, constrainedX: s.x});
    s = next;
    if (s.pose !== "attack") break;
    assert.equal(s.qiDelta, 0); assert.equal(s.qiCost, 0);
    const hit = sampleDidalaBishaSuper(pack, s, TARGET_BODY, {hitSet, targetKey: "p1"});
    if (hit) {
      assert.equal(hit.dedupeKey, `${s.frame}:${hit.hitVO.id}:p1`);
      assert.equal(hit.attackerQiGain, 0); assert.equal(hit.hurtHold, hit.hitVO.hurtType === 0 ? 33 : null);
      hp = Math.max(0, hp - hit.hitVO.power);
      hits.push([s.frame, hp]);
      const before = s;
      s = recordDidalaBishaSuperHit(pack, s, hit, {hitSet});
      assert.equal(recordDidalaBishaSuperHit(pack, s, hit, {hitSet}), s, "record is idempotent per receipt");
      assert.equal(s.hitCount, before.hitCount + 1);
      assert.equal(s.lastHitFrame, hit.sourceFrame);
      assert.equal(s.hitFrames.p1, hit.sourceFrame);
      assert.equal(isDidalaBishaSuperClock(pack, s), true);
    }
    prev = s.frame;
  }
  assert.deepEqual(hits, [[778, 880], [800, 760], [804, 640], [808, 500]]);
  assert.equal(hitSet.size, 4);
});

test("F830 moveOnce(0,-250) once, hitstop safe, real gravity and F836 fall handoff", () => {
  let s = enterDidalaBishaSuper(pack, mkActor({y: 570}), SUP, {alive: true, grounded: true});
  while (s.frame < 829) s = stepDidalaBishaSuper(pack, s, {animation: true, worldRan: true});
  assert.equal(s.y, 570); assert.equal(s.x, 500);
  for (let i = 0; i < 4; i++) {
    s = stepDidalaBishaSuper(pack, s, {animation: true, worldRan: false});
    assert.equal(s.frame, 829); assert.equal(s.y, 570); assert.equal(s.x, 500); assert.equal(s.movedOnce, false);
  }
  s = stepDidalaBishaSuper(pack, s, {animation: false, worldRan: true});
  assert.equal(s.frame, 829); assert.equal(s.y, 570);

  const s830 = stepDidalaBishaSuper(pack, s, {animation: true, worldRan: true});
  assert.equal(s830.frame, 830); assert.equal(s830.y, 320); assert.equal(s830.x, 500);
  assert.equal(s830.movedOnce, true); assert.equal(s830.moveOnceY, -250);
  assert.equal(s830.grounded, true); assert.equal(s830.actionState, 13); assert.equal(s830.pose, "attack");

  const frozen830 = stepDidalaBishaSuper(pack, s830, {animation: true, worldRan: false});
  assert.equal(frozen830.frame, 830); assert.equal(frozen830.y, 320); assert.equal(frozen830.movedOnce, false);

  s = stepDidalaBishaSuper(pack, frozen830, {animation: true, worldRan: true, constrainedX: 512});
  assert.equal(s.frame, 831); assert(Math.abs(s.y-322.3)<1e-8); assert.equal(s.x, 512, "x only follows constrainedX (no vecX)");
  assert(s.inAir&&!s.grounded);
  // A non-animation world callback still obeys gravity; an explicit freeze does not.
  s = stepDidalaBishaSuper(pack,s,{animation:false,worldRan:true});
  assert.equal(s.frame,831);assert(Math.abs(s.y-324.9)<1e-8);
  while (s.frame < 835) {
    const old=s;s = stepDidalaBishaSuper(pack, s, {animation: true, worldRan: true});
    assert(s.y>old.y&&s.y<350, `F${s.frame} true falling motion, no extra -250`);
    assert.equal(s.pose, "attack"); assert.equal(s.actionState, 13);
  }
  const fall = stepDidalaBishaSuper(pack, s, {animation: true, worldRan: true});
  assert.equal(fall.frame, 60); assert.equal(fall.pose, "jump"); assert.equal(fall.actionLabel, "落"); assert.equal(fall.actionState, 0);
  assert(fall.inAir&&!fall.grounded&&fall.y>s.y&&fall.y<350,"F836 idle calls fall at physical Y, not a floor teleport"); assert.equal(fall.x, s.x);
  assert.equal(fall.done, true); assert.equal(fall.phase, "fall-request");
  const ended=stepDidalaBishaSuper(pack,fall,{animation:true,worldRan:true});
  assert.equal(ended.frame,60);assert.equal(ended.y,fall.y); // common jump host owns the remainder.
});

test("media: real #841 super flash + #4, #926 cut-in face trace, pack cues, #825/#15 hits, dispose", async () => {
  flashPack = await loadOriginalStockSuperBishaFlash();
  firePack = await loadOriginalStockFireImpact();
  assert.ok(flashPack && firePack, "pinned #841 flash and #825 fire impact packs load");

  const {createDidalaBishaSuperMedia, loadDidalaBishaSuperMedia} = mediaMod;
  assert.equal(createDidalaBishaSuperMedia({didalaBishaSuper: pack}, {}), null);
  assert.equal(createDidalaBishaSuperMedia({superBishaFlash: flashPack}, {}), null);
  assert.equal(createDidalaBishaSuperMedia({didalaBishaSuper: {...pack}, superBishaFlash: flashPack}, {}), null);

  const entry = {didalaBishaSuper: pack, superBishaFlash: flashPack, didalaFire: firePack};
  const media = createDidalaBishaSuperMedia(entry, {getSfxGain: () => 0.5});
  assert.ok(media);
  assert.equal(typeof media.ready?.then, "function");
  assert.equal(await media.ready, true, "#926 trace pin and strip load");
  media.unlock();
  await new Promise(r => setTimeout(r, 0));

  // Also verify async convenience factory resolves ready media.
  const media2 = await loadDidalaBishaSuperMedia({didalaBishaSuper: pack, didalaBishaSuperFlash: flashPack}, {});
  assert.ok(media2 && (await media2.witness().traceReady) === true);
  media2.dispose();

  let s = enterDidalaBishaSuper(pack, mkActor({qi: 300}), SUP, {alive: true, grounded: true});
  const screen = makeContext2D(), world = makeContext2D();
  let tick = 0, hitstop = 0, sawFace71 = false, sawFaceBitmap = false, sawBlackFill = false, sawFire825 = false;
  let at711 = null, at772 = null, after773 = null;
  while (s.pose === "attack" && tick < 3000) {
    const animation = tick % 2 === 0, wasCasterOnly = s.casterOnly, worldRan = hitstop === 0 && !wasCasterOnly;
    s = stepDidalaBishaSuper(pack, s, {animation, worldRan, constrainedX: s.x});
    const hit = sampleDidalaBishaSuper(pack, s, TARGET_BODY);
    const contacts = [];
    if (hit && hitstop === 0) {
      contacts.push({
        kind: "hit", attacker: "p2", target: "p1", id: hit.hitVO.id, hitType: hit.hitType,
        hitVO: hit.hitVO, hitRect: hit.rect, hitCenter: {x: hit.rect.x + hit.rect.width / 2, y: hit.rect.y + hit.rect.height / 2},
        hitGap: hit.hitGap
      });
      hitstop = 24;
    } else if (hitstop > 0) hitstop--;

    const battle = {
      p2: {...s, didalaBishaSuper: s, slot: "p2"},
      p1: {x: 470, y: 570, facing: -1},
      camera: {zoom: 1}
    };
    media.step(animation, contacts, battle, null, worldRan);
    if (media.hidden()) {
      assert.equal(media.drawBack(screen), true);
      assert.equal(media.drawCutIn(screen), true);
    }
    media.draw(world); media.shine(screen); media.drawShadows(world);

    const w = media.witness();
    if (w.face === 71) sawFace71 = true;
    if (w.cutInActive && screen.log.draws.some(a => a[3] === 254 && a[4] === 180)) sawFaceBitmap = true;
    if (screen.log.fills.some(a => a[0] === 0 && a[1] === 0 && a[2] === 800 && a[3] === 600)) sawBlackFill = true;
    if (w.effects.some(e => e.source === 825)) sawFire825 = true;
    if (s.frame === 711 && !at711) at711 = {...w, focusFlag: media.focus};
    if (s.frame === 772) at772 = {...w, focusFlag: media.focus};
    if (s.frame === 773 && !after773) after773 = {...w, focusFlag: media.focus};
    tick++;
  }
  assert.ok(sawFace71, "#926 reaches terminal frame 71 before F773 endBisha");
  assert.ok(sawFaceBitmap, "#926 drew face scaled to 254x180 inside slots");
  assert.ok(sawBlackFill, "#926 drew opaque 800x600 black back");
  assert.ok(sawFire825, "hitType 7 contacts draw #825 XG_fire");

  assert.ok(at711 && at711.face === 2 && at711.cutInActive && at711.focusFlag && at711.starts.includes(4));
  assert.equal(at711.flash?.x, 500); assert.equal(at711.flash?.y, 570 - 50);
  assert.ok(at772 && at772.cutInActive && at772.focusFlag);
  assert.ok(after773 && !after773.cutInActive && !after773.focusFlag && after773.cutIn === null);

  const finalW = media.witness();
  assert.deepEqual(finalW.packCues, [716, 730, 749, 774, 778, 800, 804, 808]);
  assert.equal(finalW.starts.filter(x => x === 4).length, 1, "#4 snd_cbs plays once per cast");
  assert.equal(finalW.starts.filter(x => x === 15).length, 4, "snd_hit_fire #15 once per landed hit");
  for (const id of [384, 358, 402, 347]) assert.equal(finalW.starts.filter(x => x === id).length, 1);
  assert.equal(finalW.starts.filter(x => x === 279).length, 4);
  assert.equal(finalW.hitCount, 4);

  const startedBuffers = audioContexts.flatMap(c => c.started.map(s => s.buffer));
  assert.ok(startedBuffers.includes(flashPack.audio), "WebAudio path plays real #4 buffer");
  for (const f of [716, 730, 749, 774, 778]) assert.ok(startedBuffers.includes(pack.sound(f)), `WebAudio path plays F${f} buffer`);
  assert.ok(startedBuffers.includes(firePack.voice), "WebAudio path plays #15 snd_hit_fire");

  media.dispose();
  media.dispose();
  assert.equal(media.witness().disposed, true);
  assert.equal(loader.isOriginalDidalaBishaSuper(pack), true, "media dispose must not dispose entry actor pack");
  assert.equal(isOriginalStockSuperBishaFlash(flashPack), true, "media dispose must not dispose entry flash pack");
});
