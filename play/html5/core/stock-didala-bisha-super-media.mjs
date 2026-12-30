import {startStockAttachedFire,stepStockAttachedFire,drawStockAttachedFire} from "./stock-attached-fire.mjs";
// Didala 超必杀 F709–843 media: original #841 XG_cbs + snd_cbs #4, #926 bisha_face_mc black-back cut-in
// with Didala bsface2 face ("迪达拉2"), pack cues, and optional #825 XG_fire / #15 snd_hit_fire hitType 7 FX.
// createStockBishaCutInPainter rejects Didala packs/faces (private face-brand allowlist), so this module
// renders the same signed #926 trace (manifest pin below) using startStockBishaCutIn/advanceStockBishaCutIn.
import {isOriginalDidalaBishaSuper} from "./original-stock-didala.mjs";
import {isOriginalStockSuperBishaFlash} from "./original-stock-super-bisha-flash.mjs";
import {loadOriginalStockFireImpact, isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {startStockBishaCutIn, advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {readWinnerAssetBytes, winnerDigest} from "./original-winner-actors.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {isDidalaBishaSuperClock} from "./stock-didala-bisha-super.mjs";

const CUT_IN_DIR = new URL("../assets/stock-bisha-cut-in/", import.meta.url);
const CUT_IN_MANIFEST_PIN = "88175024c36a35c8346f2743e07202a090cade2b4a092253e5f0029c8bef1ace";
const CUE_MAP = Object.freeze({716: 384, 730: 358, 749: 402, 774: 347, 778: 279, 800: 279, 804: 279, 808: 279});
const CUE_FRAMES = Object.freeze(Object.keys(CUE_MAP).map(Number));
const CUE_KEY = f => `c${f}:0`;
const pushCapped = (list, value) => { list.push(value); if (list.length > 512) list.shift(); };
let tracePromise = null;

async function loadCutInTrace() {
  let image = null;
  try {
    if (CUT_IN_DIR.origin !== globalThis.location?.origin || !globalThis.crypto?.subtle || !globalThis.createImageBitmap) return null;
    const manifestBytes = await readWinnerAssetBytes(new URL("manifest.json", CUT_IN_DIR), "application/json", 6000);
    if (await winnerDigest(manifestBytes) !== CUT_IN_MANIFEST_PIN) return null;
    const m = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(manifestBytes));
    if (m.schema !== "bvn33-bisha-face/v1" || m.symbol !== 926 || m.first !== 2 || m.stop !== 71 || m.rows.length !== 70
      || !m.rows.every(r => r.length === 14 && r.every(Number.isSafeInteger)) || m.atlas.width !== 800 || m.atlas.height !== 669) return null;
    const png = await readWinnerAssetBytes(new URL("strip.png", CUT_IN_DIR), "image/png", 100000);
    if (await winnerDigest(png) !== m.atlas.sha256) return null;
    image = await createImageBitmap(new Blob([png], {type: "image/png"}));
    if (image.width !== 800 || image.height !== 669) throw Error("Didala #926 strip dimensions");
    return Object.freeze({image, rows: m.rows});
  } catch {
    image?.close?.();
    return null;
  }
}
function sharedTrace() {
  if (!tracePromise) tracePromise = loadCutInTrace();
  return tracePromise;
}

function surface(w, h) {
  if (typeof globalThis.OffscreenCanvas === "function") {
    const canvas = new globalThis.OffscreenCanvas(w, h);
    return {canvas, ctx: canvas.getContext("2d", {willReadFrequently: true})};
  }
  const canvas = globalThis.document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  return {canvas, ctx: canvas.getContext("2d")};
}

export function createDidalaBishaSuperMedia(entry, {getSfxGain} = {}) {
  const pack = entry?.didalaBishaSuper;
  const flashPack = entry?.didalaBishaSuperFlash ?? entry?.didalaSuperBishaFlash ?? entry?.superBishaFlash;
  if (!isOriginalDidalaBishaSuper(pack) || !isOriginalStockSuperBishaFlash(flashPack)) return null;
  const faceImage = pack.face("bisha");
  if (!faceImage) return null;
  const injectedStrip = entry.didalaBishaCutInStrip;
  if (injectedStrip !== undefined && (!injectedStrip?.image || !Array.isArray(injectedStrip.rows) || injectedStrip.rows.length !== 70)) return null;
  const entryFire = entry.didalaBishaFire ?? entry.didalaFire ?? null;
  if (entryFire && !isOriginalStockFireImpact(entryFire)) return null;

  const packBuffers = {}, packIds = CUE_FRAMES.map(CUE_KEY);
  for (const f of CUE_FRAMES) {
    const buf = pack.sound(f, 0);
    if (!buf) return null;
    packBuffers[CUE_KEY(f)] = buf;
  }
  const flashAudio = createLocalRoundAudio({4: flashPack.audio}, [4], {getSfxGain});
  const packAudio = createLocalRoundAudio(packBuffers, packIds, {getSfxGain});

  let fire = null, ownFire = false, fireAudio = null, fireAudioCurrent = null, attached=null;
  const track = createStockHitEffectTrack(e => e.source === 825 && fire ? fire.read(825, Math.max(0, e.age - 1)) : null);
  let trace = injectedStrip ?? null, cut = null, flash = null, lastState = null, lastFrame = null, lastSoundFrame = null;
  let lastX = 0, lastY = 0, disposed = false, hitCount = 0, rawSource = null, unlocked = false;
  const starts = [], packCues = [], tintCache = new Map(), seenContacts = new WeakSet();

  function ensureFireAudio() {
    const next = fire?.voice ?? null;
    if (next === fireAudioCurrent) return;
    fireAudio?.destroy(); fireAudio = null; fireAudioCurrent = null;
    if (next) {
      fireAudio = createLocalRoundAudio({15: next}, [15], {getSfxGain});
      fireAudioCurrent = next;
      if (unlocked) fireAudio.unlock();
    }
  }

  const ready = (async () => {
    if (!trace) {
      const t = await sharedTrace();
      if (!disposed && t) trace = t;
    }
    if (entryFire) fire = entryFire;
    else {
      const loaded = await loadOriginalStockFireImpact().catch(() => null);
      if (isOriginalStockFireImpact(loaded)) {
        if (disposed) loaded.dispose();
        else { fire = loaded; ownFire = true; }
      }
    }
    if (disposed) return false;
    ensureFireAudio();
    return !!trace;
  })().catch(() => false);

  function tintedFace(r, g, b) {
    if (!(r || g || b)) return faceImage;
    const key = (r << 16) | (g << 8) | b;
    if (tintCache.has(key)) return tintCache.get(key);
    const w = faceImage.width, h = faceImage.height;
    try {
      if (!rawSource) {
        const raw = surface(w, h);
        raw.ctx.drawImage(faceImage, 0, 0);
        rawSource = raw.ctx.getImageData(0, 0, w, h).data;
      }
      const tint = surface(w, h), scratch = tint.ctx.createImageData(w, h), src = rawSource, d = scratch.data;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = src[i] + r; d[i + 1] = src[i + 1] + g; d[i + 2] = src[i + 2] + b; d[i + 3] = src[i + 3];
      }
      tint.ctx.putImageData(scratch, 0, 0);
      if (tintCache.size >= 128) tintCache.clear();
      tintCache.set(key, tint.canvas);
      return tint.canvas;
    } catch {
      return faceImage;
    }
  }

  function drawCutInFrame(ctx, state) {
    if (disposed || !trace || !state) return false;
    const row = trace.rows[state.frame - 1];
    ctx.save();
    try {
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.fillStyle = "black"; ctx.fillRect(0, 0, 800, 600);
      if (state.frame === 71) return true;
      if (!row || !state.childFrame) return true;
      const [scale, bx, by, ex, ey, sy, lx, ly, rx, ry, alpha, r, g, b] = row;
      ctx.translate(0, state.y); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = alpha / 256;
      ctx.drawImage(trace.image, 0, (state.childFrame - 1) * 92, 400, 92, bx / 20, by / 20, 800, 184 * scale / 65536);
      ctx.save();
      try {
        ctx.translate((state.slot === 1 ? lx : rx) / 20, (state.slot === 1 ? ly : ry) / 20);
        ctx.scale(state.slot === 1 ? 1 : -1, sy / 65536);
        ctx.drawImage(tintedFace(r, g, b), 0, 0, 254, 180);
      } finally { ctx.restore(); }
      ctx.drawImage(trace.image, 0, 460, 800, 209, ex / 20, (ey - 241 * scale / 65536) / 20, 800, 209 * scale / 65536);
      return true;
    } finally { ctx.restore(); }
  }

  function findState(a) {
    if (!a || typeof a !== "object") return null;
    if (isDidalaBishaSuperClock(pack, a)) return a;
    return isDidalaBishaSuperClock(pack, a.didalaBishaSuper) ? a.didalaBishaSuper : null;
  }

  function syncAction(animation, a, b, camera, playSounds) {
    if (disposed) return;
    if (cut) cut = advanceStockBishaCutIn(cut);
    if (flash && animation && ++flash.age >= 16) flash = null;
    const s = findState(a);
    if (!s || s.pose !== "attack" || s.ended) {
      cut = null; lastState = null; lastFrame = null; lastSoundFrame = null;
      return;
    }
    if (Number.isFinite(s.x)) lastX = Number.isFinite(a?.renderX) ? a.renderX : s.x;
    if (Number.isFinite(s.y)) lastY = Number.isFinite(a?.renderY) ? a.renderY : s.y;
    if (s === lastState) return;
    const prevFrame = lastFrame;
    lastState = s; lastFrame = s.frame;
    if (s.cutInStart || (s.frame === 711 && prevFrame !== 711 && !cut)) {
      const zoom = Number.isFinite(camera?.zoom) && camera.zoom > 0 ? camera.zoom : 1;
      cut = startStockBishaCutIn(lastX, Number.isFinite(b?.x) ? b.x : undefined, zoom);
      flash = {age: 0, x: lastX, y: lastY - 50};
      if (playSounds) { flashAudio.play(4); pushCapped(starts, 4); }
    }
    if (s.cutInEnd || (s.frame >= 773 && cut)) cut = null;
    // The signed actor cue is authoritative even between independent effect pulses.
    if (s.soundCues?.length && lastSoundFrame !== s.frame) {
      lastSoundFrame = s.frame;
      for (const cue of s.soundCues) {
        const f = Array.isArray(cue) ? cue[0] : cue, ch = Array.isArray(cue) ? cue[1] ?? 0 : 0;
        if (!Object.hasOwn(CUE_MAP, f) || ch !== 0) continue;
        pushCapped(packCues, f);
        if (playSounds) {
          packAudio.play(CUE_KEY(f)); pushCapped(starts, CUE_MAP[f]);
          track.cue(CUE_MAP[f]);
        }
      }
    }
  }

  function drawSuperFlash(ctx) {
    if (disposed || !flash) return false;
    const r = flashPack.sample(flash.age), c = r?.cell;
    if (!c) return false;
    ctx.save();
    try {
      ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = false;
      ctx.drawImage(r.image, c.sx, c.sy, c.sw, c.sh, flash.x + c.x, flash.y + c.y, c.sw, c.sh);
    } finally { ctx.restore(); }
    return true;
  }

  function applyContacts(contacts, casterSlot, playSounds, victim) {
    for (const h of contacts) {
      if (!h || typeof h !== "object" || seenContacts.has(h)) continue;
      seenContacts.add(h);
      if (h.kind != null && h.kind !== "hit") continue;
      const id = h.id ?? h.hitVO?.id;
      if ((h.hitType ?? h.hitVO?.hitType) !== 7 || (id !== "cbs1" && id !== "cbs")) continue;
      if (h.attacker != null && h.attacker !== casterSlot && h.attacker !== "didala") continue;
      const r = h.hitRect ?? h.rect;
      const x = h.hitCenter?.x ?? (r ? r.x + r.width / 2 : NaN), y = h.hitCenter?.y ?? (r ? r.y + r.height / 2 : NaN);
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      track.mark({source: 825, x, y, age: 0, add: true});
      attached = startStockAttachedFire(victim,{x,y});
      track.flash(.2); track.startShake(6, 400); track.cue(15);
      if (playSounds && fireAudio) { fireAudio.play(15); pushCapped(starts, 15); }
      hitCount++;
    }
  }

  return Object.freeze({
    unlock() {
      if (disposed || unlocked) return;
      unlocked = true;
      flashAudio.unlock(); packAudio.unlock(); fireAudio?.unlock();
    },
    ready,
    advance(animation, a, b, camera) {
      syncAction(animation === true, a, b, camera, true);
      if (!disposed) track.advance(animation === true);
    },
    // Both bisha-up style step(animation, actor, battle, {contacts,worldRan,camera,playSounds}[, worldRan])
    // and heavy-media style step(animation, contacts, battle, prior, worldRan), once per 60Hz outer tick.
    step(animation = true, a = [], b = {}, c = {}, d = undefined) {
      if (disposed) return;
      let actor = null, target = null, camera = null, contacts = [], worldRan = true, playSounds = true;
      if (Array.isArray(a)) {
        contacts = a;
        const battle = b && typeof b === "object" ? b : {};
        camera = battle.camera;
        if (findState(battle.p2)) { actor = battle.p2; target = battle.p1; }
        else if (findState(battle.p1)) { actor = battle.p1; target = battle.p2; }
        else {actor = battle; target=battle.p1??null;}
        worldRan = typeof d === "boolean" ? d : typeof c === "boolean" ? c : true;
      } else if (findState(a)) {
        actor = a;
        const battle = b && typeof b === "object" ? b : {};
        const opts = Array.isArray(c) ? {contacts: c} : (c && typeof c === "object" ? c : {});
        contacts = Array.isArray(opts.contacts) ? opts.contacts : (Array.isArray(battle.contacts) ? battle.contacts : []);
        worldRan = typeof d === "boolean" ? d : (opts.worldRan ?? true);
        camera = opts.camera ?? battle.camera;
        playSounds = opts.playSounds !== false;
        target = opts.target ?? (battle.p1 && battle.p1 !== actor ? battle.p1 : battle.p2) ?? null;
      } else {
        const battle = a && typeof a === "object" ? a : {};
        contacts = Array.isArray(battle.contacts) ? battle.contacts : [];
        worldRan = typeof c === "boolean" ? c : typeof b === "boolean" ? b : true;
        camera = battle.camera;
        if (findState(battle.p2)) { actor = battle.p2; target = battle.p1; }
        else if (findState(battle.p1)) { actor = battle.p1; target = battle.p2; }
        else actor = battle;
      }
      syncAction(animation === true, actor, target, camera, playSounds);
      track.advance(animation === true);
      attached=stepStockAttachedFire(attached,animation===true,target);
      if (worldRan !== false) applyContacts(contacts, actor?.slot ?? "p2", playSounds,target);
    },
    hidden() { return cut !== null; },
    mapVisible() { return cut === null; },
    get focus() { return cut !== null; },
    focusInfo() { return {active: cut !== null, x: lastX, y: lastY, zoom: 3.5}; },
    drawBack(ctx) { return cut ? drawCutInFrame(ctx, cut) : false; },
    drawCutIn(ctx) { return cut ? drawCutInFrame(ctx, cut) : false; },
    drawShadows() { return false; },
    drawSuperFlash,
    draw(ctx) {
      if (disposed) return;
      drawSuperFlash(ctx);
      track.draw(ctx);drawStockAttachedFire(ctx,fire,attached);
    },
    shine(ctx) { if (!disposed) track.shine(ctx, 0); },
    shiftX: () => track.shiftX(),
    shiftY: () => track.shiftY(),
    witness() {
      const tw = track.witness();
      return Object.freeze({
        cutIn: cut ? Object.freeze({frame: cut.frame, stageAge: cut.stageAge, childFrame: cut.childFrame, slot: cut.slot, y: cut.y}) : null,
        face: cut?.frame ?? null, cutInActive: cut !== null, focus: cut !== null, mapVisible: cut === null,
        focusPoint: Object.freeze({x: lastX, y: lastY, zoom: 3.5}),
        flash: flash ? Object.freeze({age: flash.age, x: flash.x, y: flash.y}) : null,
        starts: Object.freeze([...starts]), packCues: Object.freeze([...packCues]),
        effects: tw.effects, shine: tw.shine, shakeY: tw.shakeY, hitCount, attached:attached?{...attached}:null, traceReady: !!trace, disposed
      });
    },
    dispose() {
      if (disposed) return;
      disposed = true; cut = null; flash = null; lastState = null; rawSource = null;attached=null;
      tintCache.clear(); track.reset();
      flashAudio.destroy(); packAudio.destroy(); fireAudio?.destroy();
      if (ownFire) fire.dispose();
      fire = null; ownFire = false;
    }
  });
}

export async function loadDidalaBishaSuperMedia(entry, options = {}) {
  const media = createDidalaBishaSuperMedia(entry, options);
  if (!media) return null;
  return await media.ready ? media : (media.dispose(), null);
}
