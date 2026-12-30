// Didala ground bisha presentation: signed #926 cut-in + #842 XG_bs (param2=false, no shine/focus),
// #338/#339/#347/#279 cues, type-2 #662/snd_hit2 and type-7 #825/#15/#73 impact media, and 200,200,200 shadows.
import {
  createStockBishaCutInPainter, startStockBishaCutIn, advanceStockBishaCutIn, isOriginalStockBishaCutIn,
} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {isVerifiedOriginalKonEffects, readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {isOriginalDidalaBisha} from "./original-stock-didala.mjs";
import {isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
import {isDidalaBishaClock} from "./stock-didala-bisha.mjs";

export function createDidalaBishaPlayback(entry, {getSfxGain, lightHit, random = Math.random} = {}) {
  const pack = entry?.didalaBisha, fire = entry?.didalaFire, cutInPack = entry?.didalaBishaCutIn,
    fx = entry?.didalaBishaFx, konAudio = entry?.didalaBishaAudio;
  if (!isOriginalDidalaBisha(pack) || !isOriginalStockBishaCutIn(cutInPack) || !isVerifiedOriginalKonEffects(fx) ||
      !isOriginalStockFireImpact(fire) || !lightHit?.atlas || lightHit.frames?.length !== 10 || !lightHit.audio?.hit) return null;
  const painter = createStockBishaCutInPainter(cutInPack, pack);
  const b8 = getOriginalKonAudioBuffers(konAudio)?.[8], s338 = pack.sound(501, 0), s339 = pack.sound(501, 1),
    s347 = pack.sound(533, 0), s279 = pack.sound(539, 0);
  if (!painter || !b8 || !s338 || !s339 || !s347 || !s279) return null;
  const audio = createLocalRoundAudio(
    {8: b8, 338: s338, 339: s339, 347: s347, 279: s279, 3: lightHit.audio.hit, 15: fire.voice},
    [3, 8, 15, 279, 338, 339, 347], {getSfxGain},
  );
  const track = createStockHitEffectTrack(e => {
    if (e.source === 662) {
      const cell = lightHit.frames[Math.max(0, e.age - 1)];
      return cell ? {image: lightHit.atlas, cell} : null;
    }
    if (e.source === 825) return fire.read(825, Math.max(0, e.age - 1));
    return null;
  });
  let cut = null, flash = null, last = null, attached = null;
  let active = false, counter = 0, stamps = [], captures = 0;
  const starts = [], cache = new Map();
  function capture(frame, x, y, facing) {
    if (cache.has(frame)) return cache.get(frame);
    const cv = new OffscreenCanvas(768, 512), g = cv.getContext("2d", {willReadFrequently: true});
    if (!pack.draw(g, frame, 384, 256, 1, 0)) throw new Error("Missing signed Didala bisha shadow pose");
    const pixels = g.getImageData(0, 0, 768, 512);
    pixels.data.set(tintStockGroundDashShadowPixels(pixels.data, [200, 200, 200]));
    g.putImageData(pixels, 0, 0);
    cache.set(frame, cv);
    return cv;
  }
  return Object.freeze({
    unlock: () => audio.unlock(),
    dispose() {
      audio.destroy(); track.reset(); cache.clear(); stamps = [];
      cut = null; flash = null; attached = null; last = null; active = false;
    },
    hidden: () => cut !== null,
    drawBack: ctx => cut ? painter.draw(ctx, cut) : false,
    advance(animation, a, b, camera) {
      if (cut) cut = advanceStockBishaCutIn(cut);
      if (flash && animation && ++flash.age >= 16) flash = null;
      const s = a.didalaBisha;
      if (!s) { last = null; cut = null; flash = null; return; }
      if (last === s.frame) return;
      last = s.frame;
      if (s.cutInStart) {
        cut = startStockBishaCutIn(a.x, b.x, camera.zoom);
        flash = {x: a.x, y: a.y - 50, age: 0};
        starts.push(8); audio.play(8);
      }
      if (s.cutInEnd) cut = null;
      for (const id of s.cues) { starts.push(id); audio.play(id); }
    },
    step(animation, contacts, battle) {
      track.advance(animation);
      const clock = battle?.p2?.didalaBisha, old = battle?.p2;
      if (animation) {
        if (active && counter++ > 1 && clock && isDidalaBishaClock(pack, clock)) {
          counter = 0;
          if (old && Number.isFinite(old.renderX ?? old.x) && Number.isFinite(old.renderY ?? old.y)) {
            stamps.push({
              image: capture(clock.frame, old.renderX ?? old.x, old.renderY ?? old.y, old.facing),
              frame: clock.frame, x: old.renderX ?? old.x, y: old.renderY ?? old.y,
              facing: old.facing, alpha: .8,
            });
            captures++;
          }
        }
        for (let i = 0; i < stamps.length; i++) {
          stamps[i].alpha -= .1;
          if (stamps[i].alpha <= 0) stamps.splice(i, 1);
        }
      }
      const shadow = !!(clock && isDidalaBishaClock(pack, clock) && clock.shadow);
      if (shadow && !active) { if (!stamps.length) counter = 0; active = true; } else if (!shadow) active = false;
      if (attached && battle?.p1) {
        const victim = battle.p1;
        if (!attached.finished && [0, 23, 24].includes(victim.actionState)) { attached.finished = true; attached.next = 13; }
        if (!attached.finished) { attached.x = victim.x; attached.y = victim.y; }
        if (animation) {
          if (!attached.finished && attached.next === 12) attached.next = 1;
          if (attached.next >= 23) attached = null;
          else attached.display = attached.next++;
        }
      }
      for (const h of contacts ?? []) {
        if (h.attacker !== "p2" || h.target !== "p1" || h.kind !== "hit" || h.didalaBisha !== true) continue;
        if (h.id === "bs" && h.hitType === 2) {
          track.mark({source: 662, ...h.hitCenter, age: 0, rotation: Math.floor(random() * 360), add: true});
          track.cue(3); audio.play(3);
        } else if (h.id === "bs2" && h.hitType === 7) {
          track.mark({source: 825, ...h.hitCenter, age: 0, add: true});
          track.flash(.2); track.startShake(6, 400);
          audio.play(15); track.cue(15);
          attached = {display: 0, next: 0, finished: false, x: battle.p1.x, y: battle.p1.y};
        }
      }
    },
    drawShadows(ctx) {
      for (let i = stamps.length - 1; i >= 0; i--) {
        const r = stamps[i];
        ctx.save();
        try {
          ctx.globalAlpha *= r.alpha; ctx.translate(r.x, r.y); ctx.scale(r.facing, 1);
          ctx.drawImage(r.image, -384, -256);
        } finally { ctx.restore(); }
      }
    },
    draw(ctx) {
      track.draw(ctx);
      if (!attached) return;
      const q = fire.read(73, attached.display), c = q?.cell;
      if (!c) return;
      ctx.save();
      try {
        ctx.globalCompositeOperation = "lighter"; ctx.translate(attached.x, attached.y);
        ctx.drawImage(q.image, c.sx, c.sy, c.sw ?? c.width, c.sh ?? c.height, c.x, c.y, c.width ?? c.sw, c.height ?? c.sh);
      } finally { ctx.restore(); }
    },
    drawFlash(ctx) {
      if (!flash) return;
      const r = readOriginalKonEffectFrame(fx, "flash", flash.age), c = r?.cell;
      if (!c) return;
      ctx.save();
      try {
        ctx.globalCompositeOperation = "lighter"; ctx.imageSmoothingEnabled = false;
        ctx.drawImage(r.image, c.sx, c.sy, c.sw, c.sh, flash.x + c.x, flash.y + c.y, c.sw, c.sh);
      } finally { ctx.restore(); }
    },
    shine: ctx => track.shine(ctx, 0),
    shiftY: () => track.shiftY(),
    read: () => {
      const w = track.witness();
      return Object.freeze({
        cut: cut?.frame ?? null, flash: flash ? flash.age : null,
        starts: Object.freeze([...starts]), shadowCaptures: captures, shadowCount: stamps.length,
        hitEffects: w.effects, hitCues: w.cues, shine: w.shine, shakeY: track.shiftY(),
      });
    },
  });
}
