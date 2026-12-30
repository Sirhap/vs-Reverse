// Didala #524 上必杀 media: #926 cut-in with pack.face("bisha"), #842 XG_bs flash + sound #8,
// native bisha-up PCM cues, F583 white shine, F622–653 rgb(100,100,100) shadows, sbs1/sbs hit FX.
import { isOriginalDidalaBishaUp } from "./original-stock-didala.mjs";
import { isOriginalStockBishaCutIn, startStockBishaCutIn, advanceStockBishaCutIn } from "./original-stock-bisha-cut-in.mjs";
import { getOriginalKonAudioBuffers } from "./original-kon-audio.mjs";
import { isVerifiedOriginalKonEffects, readOriginalKonEffectFrame } from "./original-kon-effects.mjs";
import { loadOriginalStockFireImpact, isOriginalStockFireImpact } from "./original-stock-fire-impact.mjs";
import { loadOriginalNarutoJ1Fx, isVerifiedOriginalNarutoJ1Fx } from "./original-naruto-j1-fx.mjs";
import { readWinnerAssetBytes, winnerDigest } from "./original-winner-actors.mjs";
import { createLocalRoundAudio } from "./local-round-audio.mjs";
import { createStockHitEffectTrack } from "./stock-hit-effect-track.mjs";
import { loadStockQuality, stockQualityProfile, stockShineLoss } from "./stock-effect-quality.mjs";
import { tintStockGroundDashShadowPixels } from "./stock-ground-dash-shadow-paint.mjs";
import { isDidalaBishaUpClock } from "./stock-didala-bisha-up.mjs";

const CUT_IN_DIR = new URL("../assets/stock-bisha-cut-in/", import.meta.url);
const CUT_IN_MANIFEST_PIN = "88175024c36a35c8346f2743e07202a090cade2b4a092253e5f0029c8bef1ace";
const QDJ_MANIFEST_PIN = "feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946";
const SHADOW_RGB = Object.freeze([100, 100, 100]); // Timeline_1 frame622 shadow(100,100,100): ColorTransform RGB offsets +100.

// original-stock-bisha-cut-in.mjs keeps {image,rows} in a private WeakMap and its painter's validFace
// list does not admit Didala packs. Load the exact same pinned #926 strip (ref-counted) and apply the
// identical signed row layout so the original helper module stays untouched.
let sharedStrip = null;
function acquireStrip() {
  if (sharedStrip) { sharedStrip.refs++; return sharedStrip; }
  const ref = { refs: 1, image: null, dead: false, promise: null };
  ref.promise = (async () => {
    const rawManifest = await readWinnerAssetBytes(new URL("manifest.json", CUT_IN_DIR), "application/json", 6000);
    if (await winnerDigest(rawManifest) !== CUT_IN_MANIFEST_PIN) throw new Error("cut-in manifest pin");
    const m = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(rawManifest));
    if (m.schema !== "bvn33-bisha-face/v1" || m.symbol !== 926 || !Array.isArray(m.rows) || m.rows.length !== 70 ||
        m.atlas?.width !== 800 || m.atlas?.height !== 669) throw new Error("cut-in manifest shape");
    const png = await readWinnerAssetBytes(new URL("strip.png", CUT_IN_DIR), "image/png", 100000);
    if (await winnerDigest(png) !== m.atlas.sha256) throw new Error("cut-in strip digest");
    const image = await createImageBitmap(new Blob([png], { type: "image/png" }));
    if (image.width !== 800 || image.height !== 669) { image.close?.(); throw new Error("cut-in strip size"); }
    ref.image = image; ref.rows = m.rows;
    if (ref.dead) { image.close?.(); return { image: null, rows: m.rows }; }
    return { image, rows: m.rows };
  })().catch(() => ({ image: null, rows: null }));
  sharedStrip = ref;
  return ref;
}

function releaseStrip(ref) {
  if (!ref) return;
  ref.refs = Math.max(0, ref.refs - 1);
  if (ref.refs !== 0) return;
  ref.dead = true;
  if (ref.image) { try { ref.image.close?.(); } catch {} ref.image = null; }
  if (sharedStrip === ref) sharedStrip = null;
}

const CUE_SOUND_IDS = Object.freeze({ "593:0": 358, "622:0": 338, "622:1": 379, "649:0": 347, "656:0": 279 });
const CUE_KEYS = Object.freeze({ "593:0": "c593:0", "622:0": "c622:0", "622:1": "c622:1", "649:0": "c649:0", "656:0": "c656:0" });
const finiteOr = (value, fallback) => Number.isFinite(value) ? value : fallback;

export function createDidalaBishaUpMedia(entry, { getSfxGain, random = Math.random } = {}) {
  const pack = entry?.didalaBishaUp, cutInPack = entry?.didalaBishaCutIn;
  const konBuffers = getOriginalKonAudioBuffers(entry?.didalaBishaAudio), fx = entry?.didalaBishaFx;
  if (!isOriginalDidalaBishaUp(pack) || !isOriginalStockBishaCutIn(cutInPack) ||
      !konBuffers?.[8] || !isVerifiedOriginalKonEffects(fx) || typeof random !== "function") return null;

  const injectedStrip = entry.didalaBishaCutInStrip;
  if (injectedStrip !== undefined && (!injectedStrip?.image || !Array.isArray(injectedStrip.rows) || injectedStrip.rows.length !== 70))
    return null;
  const fireOpt = entry.didalaBishaFire ?? null, qdjOpt = entry.didalaBishaQdj ?? null;
  if (fireOpt && !isOriginalStockFireImpact(fireOpt)) return null;
  if (qdjOpt && !isVerifiedOriginalNarutoJ1Fx(qdjOpt)) return null;

  const coreBuffers = {
    8: konBuffers[8],
    "c593:0": pack.sound(593, 0), "c622:0": pack.sound(622, 0), "c622:1": pack.sound(622, 1),
    "c649:0": pack.sound(649, 0), "c656:0": pack.sound(656, 0),
  };
  const coreIds = [8, "c593:0", "c622:0", "c622:1", "c649:0", "c656:0"];
  if (coreIds.some(id => !coreBuffers[id])) return null;
  const coreAudio = createLocalRoundAudio(coreBuffers, coreIds, { getSfxGain });

  const quality = stockQualityProfile(loadStockQuality());
  const track = createStockHitEffectTrack(e => {
    if (e.source === 662 && qdj) {
      const cell = qdj.frames[Math.max(0, e.age - 1)];
      return cell ? { image: qdj.atlas, cell } : null;
    }
    if (e.source === 825 && fire) return fire.read(825, Math.max(0, e.age - 1));
    return null;
  });

  let strip = injectedStrip ?? null, stripRows = injectedStrip?.rows ?? null;
  let sharedRef = null;
  let fire = fireOpt, ownFire = false, qdj = qdjOpt, ownQdj = false;
  let hitAudio = null, hitAudioIds = [], unlocked = false, disposed = false;
  let cut = null, flash = null, shined = false, lastSoundFrame = null;
  let shadowActive = false, shadowCounter = 0, shadowCaptures = 0, stamps = [];
  let attached = null, fireShine = 0;
  const starts = [], seenContacts = new WeakSet(), cache = new Map();
  let rawPixels = null, tintCanvas = null, tintKey = null;

  function ensureHitAudio() {
    const buffers = {};
    if (qdj?.audio?.hit) buffers[3] = qdj.audio.hit;
    if (fire?.voice) buffers[15] = fire.voice;
    const ids = [3, 15].filter(id => buffers[id]);
    if (hitAudio && ids.length === hitAudioIds.length) return;
    hitAudio?.destroy();
    hitAudio = createLocalRoundAudio(buffers, ids, { getSfxGain });
    hitAudioIds = ids;
    if (unlocked) hitAudio.unlock();
  }

  const ready = (async () => {
    if (!strip) {
      sharedRef = acquireStrip();
      const loaded = await sharedRef.promise;
      if (!disposed && loaded?.image) { strip = loaded; stripRows = loaded.rows; }
      else if (loaded?.rows && !disposed) stripRows = loaded.rows;
    }
    if (!fire) {
      const loaded = await loadOriginalStockFireImpact().catch(() => null);
      if (isOriginalStockFireImpact(loaded)) {
        if (disposed) loaded.dispose();
        else { fire = loaded; ownFire = true; }
      }
    }
    if (!qdj) {
      // In http(s) pages this self-admits #662 XG_qdj + snd_hit2; on non-http origins lane can inject didalaBishaQdj.
      const loaded = await loadOriginalNarutoJ1Fx({ expectedManifestSha256: QDJ_MANIFEST_PIN }).catch(() => null);
      if (isVerifiedOriginalNarutoJ1Fx(loaded)) {
        if (disposed) loaded.dispose();
        else { qdj = loaded; ownQdj = true; }
      }
    }
    ensureHitAudio();
    return !!((strip?.image || sharedRef?.image) && (strip?.rows ?? stripRows ?? sharedRef?.rows));
  })();

  function faceSource(r, g, b) {
    const face = pack.face("bisha");
    if (!(r || g || b) || typeof globalThis.OffscreenCanvas !== "function") return face;
    if (!rawPixels) {
      const raw = new OffscreenCanvas(face.width, face.height), rc = raw.getContext("2d", { willReadFrequently: true });
      rc.drawImage(face, 0, 0);
      rawPixels = rc.getImageData(0, 0, face.width, face.height).data;
    }
    if (!tintCanvas) tintCanvas = new OffscreenCanvas(face.width, face.height);
    const tc = tintCanvas.getContext("2d"), key = (r << 16) | (g << 8) | b;
    if (tintKey !== key) {
      const out = tc.createImageData(face.width, face.height), src = rawPixels, dst = out.data;
      for (let i = 0; i < dst.length; i += 4) {
        dst[i] = src[i] + r; dst[i + 1] = src[i + 1] + g; dst[i + 2] = src[i + 2] + b; dst[i + 3] = src[i + 3];
      }
      tc.putImageData(out, 0, 0); tintKey = key;
    }
    return tintCanvas;
  }

  // Exact draw math of original-stock-bisha-cut-in.mjs draw(ctx, cut) with Didala's 169x120 bsface1.
  function paintCutIn(ctx, s) {
    if (disposed || !cut) return false;
    ctx.save();
    try {
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.fillStyle = "black";
      ctx.fillRect(0, 0, 800, 600);
      if (s.frame === 71) return true;
      const rows = strip?.rows ?? stripRows ?? sharedRef?.rows;
      if (!rows) return true;
      const row = rows[s.frame - 1];
      const [scale, bx, by, ex, ey, sy, lx, ly, rx, ry, alpha, r, g, b] = row ??
        [65536, 0, 0, 0, 0, 65536, 0, 0, 0, 0, 256, 0, 0, 0];
      const stripImage = strip?.image ?? sharedRef?.image;
      ctx.translate(0, s.y); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = alpha / 256;
      if (stripImage && s.childFrame != null) {
        ctx.drawImage(stripImage, 0, (s.childFrame - 1) * 92, 400, 92, bx / 20, by / 20, 800, 184 * scale / 65536);
      }
      ctx.save();
      try {
        ctx.translate((s.slot === 1 ? lx : rx) / 20, (s.slot === 1 ? ly : ry) / 20);
        ctx.scale(s.slot === 1 ? 1 : -1, sy / 65536);
        ctx.drawImage(faceSource(r, g, b), 0, 0, 254, 180);
      } finally { ctx.restore(); }
      if (stripImage) {
        ctx.drawImage(stripImage, 0, 460, 800, 209, ex / 20, (ey - 241 * scale / 65536) / 20, 800, 209 * scale / 65536);
      }
      return true;
    } finally { ctx.restore(); }
  }

  function captureShadow(s) {
    const key = `${s.facing}:${s.frame}`;
    if (cache.has(key)) return cache.get(key);
    const cv = new OffscreenCanvas(768, 512), g = cv.getContext("2d", { willReadFrequently: true });
    // Capture unflipped anchor pose like heavy media; drawShadows applies stamp.facing once.
    if (!pack.draw(g, s.frame, 384, 256, 1)) throw new Error("Missing signed Didala bisha-up shadow pose");
    const pixels = g.getImageData(0, 0, 768, 512);
    pixels.data.set(tintStockGroundDashShadowPixels(pixels.data, SHADOW_RGB));
    g.putImageData(pixels, 0, 0);
    cache.set(key, cv);
    return cv;
  }

  function fadeStamps() {
    for (let i = stamps.length - 1; i >= 0; i--) {
      stamps[i].alpha -= .1;
      if (stamps[i].alpha <= 0) stamps.splice(i, 1);
    }
  }

  function updateShadows(animation, s, ax, ay) {
    if (!s) { shadowActive = false; if (animation) fadeStamps(); return; }
    if (animation) {
      if (shadowActive && s.shadow && shadowCounter++ > 1) {
        shadowCounter = 0;
        stamps.push({ image: captureShadow(s), frame: s.frame, x: ax, y: ay, facing: s.facing, alpha: .8 });
        shadowCaptures++;
      }
      fadeStamps();
    }
    if (s.shadow && !shadowActive) { if (!stamps.length) shadowCounter = 0; shadowActive = true; }
    else if (!s.shadow) shadowActive = false;
  }

  function updateAttached(animation, victim) {
    if (!attached) return;
    if (victim) {
      if (!attached.finished && [0, 23, 24].includes(victim.actionState)) { attached.finished = true; attached.next = 13; }
      if (!attached.finished) { attached.x = victim.x; attached.y = victim.y; }
    }
    if (animation) {
      if (!attached.finished && attached.next === 12) attached.next = 1;
      if (attached.next >= 23) attached = null;
      else attached.display = attached.next++;
    }
  }

  function applyContacts(contacts, victim, playSounds) {
    for (const h of contacts) {
      if (!h || typeof h !== "object" || seenContacts.has(h)) continue;
      seenContacts.add(h);
      if (h.kind != null && h.kind !== "hit") continue;
      if (h.attacker != null && h.attacker !== "p2" && h.attacker !== "didala") continue;
      const id = h.id ?? h.hitVO?.id, hitType = h.hitType ?? h.hitVO?.hitType;
      const r = h.rect ?? h.hitRect;
      const center = h.hitCenter ?? (r ? { x: r.x + r.width / 2, y: r.y + r.height / 2 } : null);
      if (!center || ![center.x, center.y].every(Number.isFinite)) continue;
      // EffectModel hit_2: XG_qdj (#662) ADD, randRotate, snd_hit2 (#3), no shine/shake; freeze handled by lane.
      if (id === "sbs1" && hitType === 2 && qdj) {
        track.mark({ source: 662, x: center.x, y: center.y, age: 0, rotation: Math.trunc(random() * 360), add: true });
        if (playSounds) { hitAudio?.play(3); starts.push(3); }
        track.cue(3);
      } else if (id === "sbs" && hitType === 7 && fire) {
        // EffectModel hit_7: XG_fire #825, xg_fire_ing #73, snd_hit_fire #15, yellow 0xffff67 shine, shake 6/400ms.
        track.mark({ source: 825, x: center.x, y: center.y, age: 0, add: true });
        if (playSounds) { hitAudio?.play(15); starts.push(15); }
        track.cue(15); fireShine = 20; track.startShake(6, 400);
        attached = { display: 0, next: 0, finished: false, x: victim?.x ?? center.x, y: victim?.y ?? center.y };
      }
    }
  }

  function step(animation = true, actor, battle, options = {}, ...rest) {
    if (disposed) return;
    let opts = Array.isArray(options) ? { contacts: options } : (options ?? {});
    if (Array.isArray(options) && typeof rest[0] === "boolean") opts = { ...opts, worldRan: rest[0] };
    const contacts = Array.isArray(opts.contacts) ? opts.contacts : (Array.isArray(battle?.contacts) ? battle.contacts : []);
    const playSounds = opts.playSounds !== false;
    const victim = opts.target ?? battle?.p1 ?? null;
    ensureHitAudio();

    track.advance(animation === true);
    fireShine = Math.max(0, fireShine - stockShineLoss(quality, animation === true));
    if (cut) cut = advanceStockBishaCutIn(cut);
    if (flash && animation && ++flash.age >= 16) flash = null;
    updateAttached(animation === true, victim);

    const s = isDidalaBishaUpClock(actor?.didalaBishaUp) ? actor.didalaBishaUp : isDidalaBishaUpClock(actor) ? actor : null;
    const active = !!(s && s.pose === "attack" && !s.ended);
    const ax = active ? finiteOr(actor.renderX, s.x) : 0, ay = active ? finiteOr(actor.renderY, s.y) : 0;
    updateShadows(animation === true && active, active ? s : null, ax, ay);

    if (!active) {
      cut = null; shined = false; lastSoundFrame = null;
    } else {
      if (s.cutInActive && !cut) {
        const tx = finiteOr(victim?.x, ax), zoom = finiteOr(opts.camera?.zoom ?? battle?.camera?.zoom, 1);
        cut = startStockBishaCutIn(ax, tx, zoom);
        flash = { age: 0, x: ax, y: ay - 50 }; // EffectCtrl.bisha doEffectById("bisha", x, y - 50) -> #842 XG_bs
        if (s.frame === 585 || s.cutInStart) {
          if (playSounds) { coreAudio.play(8); track.cue(8); starts.push(8); }
        }
      } else if (!s.cutInActive && cut) cut = null;

      if (!shined) { shined = true; track.flash(.3); } // FighterEffectCtrl.shine(16777215) -> alpha 0.3 once per cast
      // Sound rows belong to the verified actor animation, not the separate visual effect pulse.
      // A hit-stop phase can desynchronize these clocks (e.g. real F655 hit followed by F656 #279).
      if (s.soundCues?.length && lastSoundFrame !== s.frame) {
        lastSoundFrame = s.frame;
        for (const pair of s.soundCues) {
          const idKey = `${pair[0]}:${pair[1]}`, key = CUE_KEYS[idKey];
          if (!key) continue;
          if (playSounds) {
            coreAudio.play(key);
            const soundId = CUE_SOUND_IDS[idKey];
            if (soundId != null) { starts.push(soundId); track.cue(soundId); }
          }
        }
      }
    }
    applyContacts(contacts, victim, playSounds);
  }

  function draw(ctx) {
    if (disposed) return;
    track.draw(ctx);
    if (attached && fire) {
      const q = fire.read(73, attached.display), c = q?.cell;
      if (c) {
        ctx.save();
        try {
          ctx.globalCompositeOperation = "lighter"; ctx.translate(attached.x, attached.y);
          ctx.drawImage(q.image, c.sx, c.sy, c.sw ?? c.width, c.sh ?? c.height, c.x, c.y, c.width ?? c.sw, c.height ?? c.sh);
        } finally { ctx.restore(); }
      }
    }
    // #842 XG_bs lives in world effectLayer and renders above the cut-in blackBack.
    if (flash) {
      const r = readOriginalKonEffectFrame(fx, "flash", flash.age), c = r?.cell;
      if (c) {
        ctx.save();
        try {
          ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = false;
          ctx.drawImage(r.image, c.sx, c.sy, c.sw, c.sh, flash.x + c.x, flash.y + c.y, c.sw, c.sh);
        } finally { ctx.restore(); }
      }
    }
  }

  function shine(ctx) {
    if (disposed) return;
    track.shine(ctx, 0);
    if (fireShine) {
      ctx.save();
      try {
        ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = fireShine / 100;
        ctx.fillStyle = "#ffff67"; ctx.fillRect(0, 0, 800, 600);
      } finally { ctx.restore(); }
    }
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    coreAudio.destroy(); hitAudio?.destroy(); hitAudio = null;
    if (sharedRef) { releaseStrip(sharedRef); sharedRef = null; }
    strip = null; stripRows = null;
    if (ownFire && fire) fire.dispose();
    fire = null;
    if (ownQdj && qdj) qdj.dispose();
    qdj = null;
    track.reset(); cache.clear(); rawPixels = null; tintCanvas = null; tintKey = null;
    cut = null; flash = null; stamps = []; attached = null;
  }

  return Object.freeze({
    ready,
    unlock() {
      if (disposed) return;
      unlocked = true; coreAudio.unlock(); ensureHitAudio(); hitAudio?.unlock();
    },
    step,
    advance(animation, a, b, camera) {
      step(animation, a, { p1: b, p2: a, camera, contacts: [] }, { camera, target: b });
    },
    hidden: () => !disposed && cut !== null,
    cutInActive: () => !disposed && cut !== null,
    drawBack: ctx => paintCutIn(ctx, cut),
    drawCutIn: ctx => paintCutIn(ctx, cut),
    drawShadows(ctx) {
      if (disposed) return;
      for (let i = stamps.length - 1; i >= 0; i--) {
        const r = stamps[i];
        ctx.save();
        try { ctx.globalAlpha *= r.alpha; ctx.translate(r.x, r.y); ctx.scale(r.facing, 1); ctx.drawImage(r.image, -384, -256); }
        finally { ctx.restore(); }
      }
    },
    draw,
    shine,
    shiftY: () => disposed ? 0 : track.shiftY(),
    witness: () => ({
      cut: cut?.frame ?? null, cutActive: cut !== null, hidden: !disposed && cut !== null,
      flash: flash?.age ?? null, starts: [...starts], shine: track.witness().shine, fireShine,
      shadowActive, shadowCaptures,
      shadow: stamps.map(r => ({ frame: r.frame, x: r.x, y: r.y, alpha: r.alpha, facing: r.facing, rgb: [...SHADOW_RGB] })),
      attached: attached ? { ...attached } : null,
      stripReady: !!(strip?.image && strip?.rows), qdjReady: !!qdj, fireReady: !!fire,
      effects: track.witness().effects, cues: track.witness().cues,
    }),
    dispose,
  });
}
