import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

// Minimal browser media shims so Node loads the real pinned #524 bisha pack and decodes real WAV headers.
globalThis.location = {origin: "null"};
const mimeFor = p => p.endsWith(".json") ? "application/json" : p.endsWith(".png") ? "image/png" : "audio/wav";
globalThis.fetch = async url => {
  const data = readFileSync(fileURLToPath(String(url)));
  const res = new Response(data, {status: 200, headers: {"content-type": mimeFor(String(url))}});
  Object.defineProperty(res, "url", {value: String(url)});
  return res;
};
globalThis.createImageBitmap = async blob => {
  const v = new DataView(await blob.arrayBuffer());
  return {width: v.getUint32(16), height: v.getUint32(20), close() {}};
};
class TestAudioBuffer {
  constructor({length, sampleRate, numberOfChannels}) {
    this.length = length; this.sampleRate = sampleRate; this.numberOfChannels = numberOfChannels;
    this._data = Array.from({length: numberOfChannels}, () => new Float32Array(length));
  }
  getChannelData(c) { return this._data[c]; }
  copyToChannel(src, c) { this._data[c].set(src.subarray(0, this.length)); }
}
globalThis.AudioBuffer = TestAudioBuffer;
globalThis.OfflineAudioContext = class {
  constructor(channels, length, sampleRate) { this.channels = channels; this.sampleRate = sampleRate; }
  async decodeAudioData(buf) {
    const v = new DataView(buf);
    let off = 12, channels = this.channels, hz = this.sampleRate, bits = 16, dataBytes = 0;
    while (off + 8 <= buf.byteLength) {
      const id = String.fromCharCode(...new Uint8Array(buf, off, 4)), sz = v.getUint32(off + 4, true);
      if (id === "fmt ") { channels = v.getUint16(off + 10, true); hz = v.getUint32(off + 12, true); bits = v.getUint16(off + 22, true); }
      if (id === "data") { dataBytes = sz; break; }
      off += 8 + sz + (sz & 1);
    }
    return new TestAudioBuffer({length: Math.floor(dataBytes / (channels * (bits / 8))), sampleRate: hz, numberOfChannels: channels});
  }
};

const {loadOriginalDidalaBisha, loadOriginalDidalaChain, loadOriginalDidalaDirectionJ, loadOriginalDidalaGroundU, isOriginalDidalaBisha} = await import("../core/original-stock-didala.mjs");
const {enterDidalaBisha, stepDidalaBisha, isDidalaBishaClock, readDidalaBishaHitVO, sampleDidalaBishaContact, DIDALA_GROUND_BISHA_HIT} = await import("../core/stock-didala-bisha.mjs");
const {enterDidalaFirstJ, stepDidalaFirstJ, enterDidalaDirectionJ, hasDidalaGroundChainGrant} = await import("../core/stock-didala-first-j.mjs");
const {createLocalStockActor, makeLocalStockStep, applyLocalStockHurt} = await import("../core/local-duel-actors.mjs");
const {beginNarutoZhao3Victim, stepNarutoZhao3Victim, releaseNarutoZhao3HurtResume} = await import("../core/stock-naruto-zhao3-victim.mjs");
const {createStockTrainingRestoreState, stepStockTrainingRestore} = await import("../core/stock-training-restore.mjs");
const {XIANSHI_STAGE, resolveStagePosition} = await import("../core/xianshi-stage.mjs");
const {stockSecondJWorldRect} = await import("../core/stock-second-j.mjs");
const {readStockFirstJFrame} = await import("../core/stock-first-j.mjs");
const {readIchigoNarutoJ1TargetBody} = await import("../core/stock-naruto-j.mjs");

const pack = await loadOriginalDidalaBisha();
const chainPack = await loadOriginalDidalaChain();
const directionPack = await loadOriginalDidalaDirectionJ();
const skillPack = await loadOriginalDidalaGroundU();
assert(pack && isOriginalDidalaBisha(pack) && chainPack && directionPack && skillPack, "signed Didala packs load");

const actor = (over = {}) => ({
  id: "didala", actorSymbol: 524, slot: "p2", alive: true, grounded: true, inAir: false,
  active: "move", pose: "idle", frame: 1, actionState: 0, x: 400, y: 570, facing: -1, qi: 300, ...over,
});

test("Didala ground bisha pack identity, face, channel cues, body and attack windows", () => {
  assert.equal(pack.face("bisha").width, 169);
  assert.equal(pack.face("bisha").height, 120);
  assert.deepEqual([...pack.soundCues(501)], [338, 339]);
  assert.deepEqual([...pack.soundCues(533)], [347]);
  assert.deepEqual([...pack.soundCues(539)], [279]);
  assert.deepEqual([...pack.soundCues(480)], []);
  for (const [f, ch, len] of [[501, 0, 6557], [501, 1, 14112], [533, 0, 9523], [539, 0, 16288]]) {
    const s = pack.sound(f, ch);
    assert(s && s.length === len && s.sampleRate === 11025 && s.numberOfChannels === 1, `sound ${f}/${ch}`);
  }
  assert.notEqual(pack.sound(501, 0), pack.sound(501, 1), "F501 dual channels are distinct buffers");
  for (let f = 478; f <= 569; f++) {
    const body = pack.bodyArea(f, 400, 570, 1);
    if (f <= 480 || f >= 546) assert(body && body.width > 0 && body.height > 0, `body present F${f}`);
    else assert.equal(body, null, `body null F${f}`);
    const label = pack.attackLabel(f), area = pack.attackArea(f, 400, 570, 1);
    if (f >= 501 && f <= 538) {
      assert.equal(label, "bsatm");
      assert(area && area.x < 400 && area.x + area.width > 400);
    } else if (f >= 539 && f <= 545) {
      assert.equal(label, "bs2atm");
      assert(area && area.width > 100);
    } else {
      assert.equal(label, null, `no attack label F${f}`);
      assert.equal(area, null);
    }
  }
  // F501 forward extent for facing -1 reaches caster.x - 58.8 (mirrored asymmetric box).
  const leftFacing = pack.attackArea(501, 400, 570, -1);
  assert(Math.abs(leftFacing.x - (400 - 58.80)) < 0.05, `forward bs reach ${leftFacing.x}`);
  const ctx = {calls: 0, globalAlpha: 1, save() {}, restore() {}, translate() {}, scale() {}, transform() {}, drawImage() { this.calls++; }};
  assert(pack.draw(ctx, 501, 400, 570, -1, 0) && ctx.calls >= 2, "bisha pack draws authored layers");
  assert.equal(pack.draw(ctx, 999, 400, 570, -1, 0), false);
});

test("enterDidalaBisha enforces Qi>=100, pure super without up/down, P2 ground and chain grants", () => {
  for (const qi of [0, 50, 99, 99.99, NaN]) {
    const a = actor({qi});
    assert.equal(enterDidalaBisha(pack, a, {super: true}), null, `reject qi=${qi}`);
    assert.equal(a.qi, qi, "enter never mutates actor qi");
  }
  const exact = enterDidalaBisha(pack, actor({qi: 100}), {super: true});
  assert(exact && exact.frame === 478 && exact.qi === 0 && exact.qiDelta === -100 && exact.actionState === 12);
  assert(isDidalaBishaClock(pack, exact));
  assert.equal(enterDidalaBisha(pack, actor({qi: 99}), {super: false}), null);
  assert.equal(enterDidalaBisha(pack, actor(), {super: true, up: true}), null);
  assert.equal(enterDidalaBisha(pack, actor(), {super: true, down: true}), null);
  assert.equal(enterDidalaBisha(pack, actor({slot: "p1"}), {super: true}), null);
  assert.equal(enterDidalaBisha(pack, actor({inAir: true, grounded: false}), {super: true}), null);
  assert.equal(enterDidalaBisha(pack, actor(), {super: true}, {enabled: false}), null);
  assert(enterDidalaBisha(pack, actor({pose: "walk", active: "move", actionState: 0, vecX: -10}), {super: true}), "walk raw cast allowed");
  // Mid-bisha / after endAct cannot self-cancel via super or attack.
  assert.equal(enterDidalaBisha(pack, actor({active: "didala-bisha", pose: "bisha", frame: 505, actionState: 12}), {super: true}), null);
  assert.equal(enterDidalaBisha(pack, actor({active: "didala-bisha", pose: "bisha", frame: 550, actionState: 40}), {super: true, attack: true}), null);

  // 砍3 F160-179 grants ground-bisha only F168-173; 砍技2 F250-269 grants only F260-265.
  const jBase = {id: "didala", actorSymbol: 524, pose: "idle", frame: 1, x: 400, y: 570, facing: -1, vecX: 0, vecY: 0};
  let j = enterDidalaFirstJ(jBase, {attack: true}, {alive: true, grounded: true, enabled: true});
  assert(j, "J1 start");
  const chainStates = [];
  let guard = 0;
  while (j && guard++ < 200) {
    if (j.actionLabel === "砍3") chainStates.push(j);
    const input = j.actionLabel === "砍1" && j.frame >= 130 && j.frame < 136 ? {attack: true} :
      j.actionLabel === "砍2" && j.frame >= 148 && j.frame < 154 ? {attack: true} : {};
    const next = stepDidalaFirstJ(j, {animation: true, input, chainPack, directionPack, skillPack});
    if (j.actionLabel === "砍3" && next.actionLabel !== "砍3") break;
    j = next;
  }
  assert(chainStates.some(s => s.frame === 167) && chainStates.some(s => s.frame === 168) && chainStates.some(s => s.frame === 173), `collected 砍3 grant boundary frames: ${chainStates.map(s => s.frame).join(",")}`);
  for (const s of chainStates) {
    const a = actor({active: "candidate-j", pose: "attack", frame: s.frame, candidateJ: s});
    const entered = enterDidalaBisha(pack, a, {super: true});
    const granted = hasDidalaGroundChainGrant(s, "ground-bisha");
    assert.equal(!!entered, granted, `砍3 F${s.frame} grant agreement`);
    assert.equal(!!entered, s.frame >= 168 && s.frame <= 173, `砍3 F${s.frame} exact ground-bisha window`);
    if (entered) assert.equal(entered.from, "砍3");
  }
  let d = enterDidalaDirectionJ(directionPack, {...jBase, active: "move", actionState: 0}, {attack: true, up: true}, {alive: true, grounded: true, enabled: true});
  assert(d && d.actionLabel === "砍技2", "direction up-J enters 砍技2");
  const dirStates = [];
  for (let i = 0; i < 30 && d.actionLabel === "砍技2"; i++) {
    dirStates.push(d);
    d = stepDidalaFirstJ(d, {animation: true, input: {}, chainPack, directionPack, skillPack});
  }
  for (const s of dirStates) {
    const entered = enterDidalaBisha(pack, actor({active: "candidate-j", pose: "attack", frame: s.frame, candidateJ: s}), {super: true});
    assert.equal(!!entered, s.frame >= 260 && s.frame <= 265, `砍技2 F${s.frame} exact ground-bisha window`);
  }
});

test("stepDidalaBisha runs F478-F570 with cut-in pause, F546 endAct, F570 idle, shadow and cues", () => {
  let s = enterDidalaBisha(pack, actor(), {super: true});
  const seen = new Map([[s.frame, {...s}]]);
  let guard = 0;
  while (s.pose === "bisha" && guard++ < 400) {
    if (!s.casterOnly) assert.equal(stepDidalaBisha(pack, s, {worldRan: false, animation: true, constrainedX: s.x}), s, "non-casterOnly worldRan=false identity");
    const prior = s;
    s = stepDidalaBisha(pack, prior, {
      animation: true, worldRan: prior.casterOnly ? false : true, constrainedX: prior.x, speedPlus: .5,
    });
    assert.notEqual(s, prior, `progress on F${prior.frame}`);
    assert.equal(s.x, prior.casterOnly ? prior.x : prior.x + prior.vecX * .5, `velocity integration before F${s.frame}`);
    seen.set(s.frame, {...s});
    if (s.pose === "bisha") {
      assert.equal(stepDidalaBisha(pack, s, {paused: true}), s, "paused step is identity");
      assert.equal(stepDidalaBisha(pack, s, {worldRan: false}).frame, s.frame, "hitstop frame hold");
    }
  }
  assert.equal(seen.get(1)?.pose, "idle", "F570 idle callback reached F1");
  assert.deepEqual([...seen.keys()].filter(f => f !== 1).sort((a, b) => a - b), Array.from({length: 92}, (_, i) => 478 + i), "distinct bisha frames 478..569");
  for (let f = 478; f <= 569; f++) {
    const r = seen.get(f);
    assert(r, `frame ${f} visited`);
    assert.equal(r.casterOnly, f >= 481 && f <= 499, `casterOnly at F${f}`);
    assert.equal(r.cutInStart, f === 481, `cutInStart at F${f}`);
    assert.equal(r.cutInEnd, f === 500, `cutInEnd at F${f}`);
    assert.equal(r.shadow, f >= 501 && f <= 538, `shadow active F${f}`);
    assert.equal(r.actionState, f >= 546 ? 40 : 12, `actionState at F${f}`);
    assert.deepEqual([...r.cues], f === 501 ? [338, 339] : f === 533 ? [347] : f === 539 ? [279] : []);
    if (f >= 501 && f <= 538) assert.equal(r.vecX, -14, `dash vecX at F${f}`);
    else assert.equal(r.vecX, 0, `non-dash vecX at F${f}`);
  }
  assert.deepEqual([s.frame, s.pose, s.actionLabel, s.actionState, s.vecX], [1, "idle", "站立", 0, 0]);
});

test("readDidalaBishaHitVO and sampleDidalaBishaContact expose exact bs/bs2 HitVOs", () => {
  let s = enterDidalaBisha(pack, actor(), {super: true});
  while (s.frame < 501) s = stepDidalaBisha(pack, s, {animation: true, worldRan: true});
  assert.equal(readDidalaBishaHitVO(pack, s), DIDALA_GROUND_BISHA_HIT.bs);
  assert.deepEqual({...DIDALA_GROUND_BISHA_HIT.bs}, {id: "bs", power: 20, hitType: 2, hitx: 12, hity: 0, hurtTime: 500, hurtType: 0, isBreakDef: false, isBisha: true});
  assert.deepEqual({...DIDALA_GROUND_BISHA_HIT.bs2}, {id: "bs2", power: 100, hitType: 7, hitx: 12, hity: 0, hurtTime: 0, hurtType: 1, isBreakDef: false, isBisha: true});
  const a = {...actor(), frame: s.frame, cachedBodyFrame: s.frame};
  const hit = sampleDidalaBishaContact(pack, s, a, {x: a.x - 30, y: a.y - 45, width: 20, height: 45});
  assert(hit && hit.didalaBisha && hit.hitVO.id === "bs" && hit.rect.width > 0);
  assert.equal(sampleDidalaBishaContact(pack, s, a, {x: a.x - 500, y: a.y - 45, width: 20, height: 45}), null);
  const forged = {...s, frame: 539};
  while (s.frame < 539) s = stepDidalaBisha(pack, s, {animation: true, worldRan: true});
  assert.equal(readDidalaBishaHitVO(pack, s), DIDALA_GROUND_BISHA_HIT.bs2);
  assert(!isDidalaBishaClock(pack, forged), "spread copy is not an owned clock");
});

// Deterministic lane-equivalent simulation (same base hurt branch, hold, gap and restore as lane/world).
function simulateLane({gap = 40, phase = 0, x0 = 450, side = 1}) {
  const baseStep = makeLocalStockStep({capabilities: {p1: ["walk", "jump", "ground-j1"], p2: ["walk", "jump"]}});
  const camera = {zoom: 1, autoZoomMin: 1, screenRect: {x: 0, y: 0, width: 800, height: 600}, targetRect: {x: 0, y: 0, width: 800, height: 600}};
  const p1Body = a => {
    if (a.cachedBodyFrame !== a.frame) return null;
    const local = a.active === "hurt" || a.active === "zhao3-fly" ? readIchigoNarutoJ1TargetBody(a.frame) :
      (readStockFirstJFrame("ichigo", a.frame)?.body ?? (a.pose === "walk" ? readStockFirstJFrame("ichigo", 1).body : null));
    const r = local && stockSecondJWorldRect(local, a);
    return r ? {x: r.left, y: r.top, width: r.right - r.left, height: r.bottom - r.top} : null;
  };
  let p1 = {...createLocalStockActor("ichigo", {slot: "p1", x: x0 - side * gap / 2, y: 570, facing: side}), qi: 300, hpMax: 1000};
  let p2 = {...createLocalStockActor("didala", {slot: "p2", x: x0 + side * gap / 2, y: 570, facing: -side}), qi: 300, hpMax: 1000};
  let restore = createStockTrainingRestoreState({p1: {hp: 1000, hpMax: 1000, actionState: 0, qi: 0, fzqi: 100}, p2: {hp: 1000, hpMax: 1000, actionState: 0, qi: 0, fzqi: 100}}).state;
  let clockTicks = 0, tick = 0, freeze = 0, castPressed = false;
  const rows = [];
  for (let outer = 1; outer <= 900; outer++) {
    clockTicks++;
    const animation = clockTicks % 2 === 0, before = {p1, p2};
    let nextP1 = p1, nextP2 = p2, nextTick = tick, nextFreeze = freeze, nextAnim = animation, contacts = [], worldRan = false;
    const db = p2.didalaBisha;
    if (db?.casterOnly && isDidalaBishaClock(pack, db)) {
      const n = stepDidalaBisha(pack, db, {animation, worldRan: false, constrainedX: p2.x});
      nextP2 = {...p2, ...n, qi: p2.qi, didalaBisha: n, active: "didala-bisha", cachedBodyFrame: n.bodyWarm ? n.frame : null};
      nextAnim = false;
    } else if (freeze > 0) {
      nextFreeze = freeze - 1; nextAnim = false;
    } else {
      worldRan = true; nextTick = tick + 1;
      const c = {camera, stage: XIANSHI_STAGE, tick: nextTick, outerTick: outer, mode: 40, animation, actionEnabled: true};
      let p1Next = null;
      if (p1.zhao3Victim) {
        const n = stepNarutoZhao3Victim(p1, c);
        if (n) p1Next = n.active === "move" ? {...n, childFrame: 0} : n;
      }
      nextP1 = p1Next ?? baseStep(releaseNarutoZhao3HurtResume(p1, animation), p2, {}, c);
      const fixed = resolveStagePosition({...p2, isFighter: true}, {stage: XIANSHI_STAGE, camera});
      const prior = p2.active === "didala-bisha" ? p2.didalaBisha : null;
      const inputP2 = !castPressed ? {super: true} : {};
      const src = prior ?? enterDidalaBisha(pack, {...p2, actorSymbol: 524}, inputP2, {enabled: true, x: fixed.x});
      let b = p2;
      if (src) {
        const n = prior ? stepDidalaBisha(pack, src, {animation, constrainedX: fixed.x, speedPlus: .5}) : src;
        b = {...p2, ...n, qi: prior ? p2.qi : src.qi, didalaBisha: n, active: "didala-bisha", cachedBodyFrame: n.bodyWarm ? n.frame : null};
        if (n.pose === "idle") {
          const {didalaBisha, ...rest} = b;
          b = {...createLocalStockActor("didala", {slot: "p2", x: b.x, y: b.y, facing: b.facing}), ...rest, hp: b.hp, qi: b.qi, active: "move", frame: 1, pose: "idle", cachedBodyFrame: 1};
        }
      } else b = baseStep(b, nextP1, inputP2, c);
      nextP2 = b;
      if (animation && nextP2.active === "didala-bisha" && nextP1.hp > 0 && nextP1.cachedBodyFrame === nextP1.frame &&
          !(nextP1.hitGap > 0) && nextP1.canBeHit !== false && nextP1.isAllowBeHit !== false) {
        const h = sampleDidalaBishaContact(pack, nextP2.didalaBisha, nextP2, p1Body(nextP1));
        if (h) {
          const hit = {id: h.hitVO.id, kind: "hit", attacker: "p2", target: "p1", sourceFrame: nextP2.frame, hitVO: h.hitVO, hitType: h.hitVO.hitType,
            hpBefore: nextP1.hp, hpAfter: Math.max(0, nextP1.hp - h.hitVO.power), didalaBisha: true,
            hurtVelocity: {x: h.hitVO.hitx * nextP2.facing, y: nextP1.inAir && h.hitVO.hity <= 0 ? h.hitVO.hity - 3 : h.hitVO.hity}};
          contacts.push(hit);
          const qi = Math.min(300, nextP1.qi + Math.min(20, h.hitVO.power * .08));
          nextP1 = h.hitVO.hurtType === 1 ? {...beginNarutoZhao3Victim({...nextP1, xzAirHurt: false}, hit), qi} :
            {...applyLocalStockHurt({...nextP1, zhao3Victim: null}, hit), qi};
          nextFreeze = h.hitVO.hitType === 7 ? 24 : 3;
        }
      }
    }
    const statsNow = {p1: {hp: nextP1.hp, hpMax: 1000, actionState: nextP1.actionState, qi: nextP1.qi, fzqi: 100}, p2: {hp: nextP2.hp, hpMax: 1000, actionState: nextP2.actionState, qi: nextP2.qi, fzqi: 100}};
    const rec = stepStockTrainingRestore(restore, statsNow, {worldRan});
    restore = rec.state;
    for (const chg of rec.receipt.patches) {
      if (chg.seat === "p1") nextP1 = {...nextP1, [chg.key]: chg.after}; else nextP2 = {...nextP2, [chg.key]: chg.after};
    }
    p1 = nextP1; p2 = nextP2; tick = nextTick; freeze = nextFreeze;
    if (p2.active === "didala-bisha") castPressed = true;
    rows.push({outer, world: tick, worldRan, nextAnim, f2: p2.frame, active2: p2.active, pose2: p2.pose, q2: p2.qi, hp1: p1.hp, f1: p1.frame, x1: p1.x, x2: p2.x, contacts, patches: rec.receipt.patches});
    if (castPressed && p2.active === "move" && p2.pose === "idle" && p2.frame === 1 && outer > 30) break;
  }
  return rows;
}

test("lane-equivalent close contact produces exact 10 bs + 1 bs2 hits, Qi and cut-in freeze", () => {
  for (const phase of [0, 1]) for (const gap of [25, 40, 55]) {
    const rows = simulateLane({gap, phase, x0: 450, side: 1});
    const bRows = rows.filter(r => r.active2 === "didala-bisha");
    const endRow = rows[rows.indexOf(bRows.at(-1)) + 1];
    assert.equal(bRows[0].f2, 478);
    assert.equal(bRows[0].q2, 200);
    assert.deepEqual([...new Set(bRows.map(r => r.f2))], Array.from({length: 92}, (_, i) => 478 + i), "continuous F478-F569");
    assert(endRow && endRow.active2 === "move" && endRow.pose2 === "idle" && endRow.f2 === 1, "F570 idle returns F1");
    const contacts = rows.flatMap(r => r.contacts.map(h => [h.id, h.sourceFrame, h.hpBefore, h.hpAfter]));
    const expectedFrames = [501, 505, 509, 513, 517, 521, 525, 529, 533, 537];
    assert.deepEqual(contacts, [
      ...expectedFrames.map((f, i) => ["bs", f, 1000 - i * 20, 980 - i * 20]),
      ["bs2", 541, 800, 700],
    ]);
    for (const r of rows) for (const h of r.contacts) {
      assert.equal(r.q2, 200, "attacker bisha qi unchanged on hit (isBisha)");
      assert.equal(h.attacker ?? "p2", "p2");
    }
    assert.equal(rows.at(-1).hp1, 700, "total damage 10*20+100=300 (after all contact HP assertions)");
    // Cut-in world freeze: strictly after first F481 row up to first F500 endBisha row.
    const firstCut = bRows.find(r => r.f2 === 481), firstEnd = bRows.find(r => r.f2 === 500);
    const frozen = bRows.filter(r => r.outer > firstCut.outer && r.outer <= firstEnd.outer);
    assert(frozen.length >= 30, `cut-in frozen outer rows ${frozen.length}`);
    for (const r of frozen) {
      assert.equal(r.worldRan, false, `world held at F${r.f2}`);
      assert.equal(r.world, firstCut.world, "world clock frozen during cut-in");
      assert.deepEqual([r.x1, r.f1, r.hp1], [firstCut.x1, firstCut.f1, firstCut.hp1], `P1 frozen during cut-in F${r.f2}`);
    }
    const qiPatches = rows.flatMap(r => r.patches.filter(p => p.key === "qi").map(p => ({...p, f2: r.f2})));
    assert.deepEqual(qiPatches.map(p => [p.before, p.after, p.reason]), [[200, 300, "training-restore"]]);
    assert(qiPatches[0].f2 > 541, `training Qi recharge only after bs2 (${qiPatches[0].f2})`);
  }
});

test("lane-equivalent remote whiff pays 100 Qi with zero hits and full recovery", () => {
  for (const side of [1, -1]) {
    const rows = simulateLane({gap: 700, phase: 0, x0: 500, side});
    assert.equal(rows.filter(r => r.active2 === "didala-bisha")[0].q2, 200);
    assert.equal(rows.flatMap(r => r.contacts).length, 0, "remote whiff has zero contacts");
    assert(rows.every(r => r.hp1 === 1000), "P1 HP unchanged on remote whiff");
    assert.equal(rows.at(-1).q2, 300, "training recovery restores Qi to 300");
  }
});
