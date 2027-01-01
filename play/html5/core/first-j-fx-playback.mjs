import {loadStockQuality,stockQualityProfile} from "./stock-effect-quality.mjs";
import {stockGestureCodes,stockKeyEvent} from "./stock-player-key-config.mjs";
// EffectCtrl.renderShakeX for the stock break_def cue (x=6, 400 ms).
const BREAK_SHAKE_X = [0, 6, -5, 5, -4, 4, -3, 3, -2, 2, -1];

// Verified stock first-J type-1 or type-2 receipts only. Assets must already be admitted
// by a separate owner; this clock never loads or creates a substitute cue.
export function createFirstJFx({ frames, atlas, play, guardFrames, guardAtlas, guardBreakFrame, random = Math.random, hitType = 1, quality = loadStockQuality() }) {
  const source = hitType === 1 ? 519 : hitType === 2 ? 662 : null;
  if (!source || !Array.isArray(frames) || frames.length !== (hitType === 1 ? 8 : 10) ||
      !atlas || typeof play !== "function") throw new TypeError("Verified stock hit art and audio are required");
  const smooth=stockQualityProfile(quality).smooth;
  let current = null, broken = null;
  return {
    advance({ animation, swing = false, contact = null }) {
      // Original effect animation runs before the game callback, including
      // frozen world walls. A just-spawned effect begins at source F1.
      const removed = current && animation && ++current.age > (current.source === 571 ? guardFrames.length : frames.length);
      if (removed) current = null;
      if (broken && animation) {
        broken.beat++;
        // Removing #571 splices the source's live effects list; the adjacent
        // #679 does not receive that callback. Stage shake still advances.
        if (!removed) {
          broken.row = guardBreakFrame(++broken.age);
          if (!broken.row) broken = null;
        }
      }
      if (swing) play("swing");
      const breakFx = guardBreakFrame && contact?.kind === "break" && ((contact.attacker === "p2" && contact.target === "p1") ||
        (contact.attacker === "p1" && contact.target === "p2")) && contact.breakFx?.symbolId === 679 && contact.breakFx.soundId === 6 ? contact.breakFx : null;
      if ((contact?.kind === "block" || breakFx) && contact.hitCenter) {
        if (guardAtlas && guardFrames?.length === 8) {
          current = { age: 0, center: contact.hitCenter, rotation: 0,
            source: 571, facing: contact.effectFacing };
          play("contact");
          if (breakFx) {
            broken = { age: 0, beat: 0, center: contact.hitCenter, facing: breakFx.facing, row: guardBreakFrame(0) };
            play("break");
          }
        }
      } else if (contact?.hitType === hitType && contact.hitCenter) {
        const rotation = Math.floor(random() * 360);
        current = { age: 0, center: contact.hitCenter, rotation, source, facing: 1 };
        play("hit");
      }
    },

    draw(context) {
      if (current) {
        const guard = current.source === 571;
        const c = (guard ? guardFrames : frames)[Math.max(0, current.age - 1)];
        paint(context, current, guard ? guardAtlas : atlas, c, smooth);
      }
      if (broken?.row?.cell) paint(context, broken, broken.row.image, broken.row.cell, smooth);
    },

    clear() { current=null;broken=null; },
    shiftX() { return BREAK_SHAKE_X[broken?.beat] ?? 0; },
    breakWitness() {
      return broken?.row?.cell ? Object.freeze({source:679,frame:broken.row.frame,rotation:0,
        center:Object.freeze({...broken.center}),facing:broken.facing}) : null;
    },

    witness({placement = false} = {}) {
      return current ? Object.freeze({ source: current.source, frame: Math.max(1, current.age), rotation: current.rotation,
        ...(placement ? { center: Object.freeze({...current.center}), facing: current.facing } : {}) }) : null;
    },
  };
}

function paint(ctx, fx, image, c, smooth) {
  ctx.save();
  try {
    ctx.globalCompositeOperation = "lighter";
    ctx.translate(fx.center.x, fx.center.y);
    if (fx.rotation) ctx.rotate(fx.rotation * Math.PI / 180);
    if (fx.facing < 0) ctx.scale(-1, 1);
    ctx.imageSmoothingEnabled = smooth;
    ctx.drawImage(image, c.sx, c.sy, c.sw, c.sh, c.x, c.y, c.width ?? c.sw, c.height ?? c.sh);
  } finally { ctx.restore(); }
}

export function createFirstJAudio(buffers, inputTargets, keys = ["KeyJ"], {getSfxGain = () => 0.7} = {}) {
  const physical=stockGestureCodes(keys);
  if (!buffers?.swing || !buffers?.hit) throw new TypeError("Verified first-J AudioBuffers required");
  let context = null;
  const controller = new AbortController();
  const queued = [];
  let resuming = null, retired=false;
  const voices=new Set();
  function closeWhenDrained() {
    if(!retired||voices.size||!context)return;
    const closing=context;context=null;
    if(closing.state!=="closed")void closing.close().catch(()=>{});
  }

  function emit(id, volume) {
    if(retired||context?.state!=="running")return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = buffers[id];
    gain.gain.value = volume;
    source.connect(gain).connect(context.destination);
    voices.add(source);
    source.onended=()=>{source.disconnect();gain.disconnect();voices.delete(source);closeWhenDrained();};
    source.start();
  }

  function unlock(event) {
    if (retired || !event.isTrusted || (event.type === "keydown" && !physical.includes(stockKeyEvent(event)?.code))) return;
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if (!Audio) return;
    context ??= new Audio();
    resuming ??= context.resume().then(() => {
      for (const [id, volume] of queued.splice(0)) emit(id, volume);
    }, () => { queued.length = 0; }).finally(() => { resuming = null; });
  }

  for (const [target, type] of inputTargets) target.addEventListener(type, unlock, { signal: controller.signal });
  return {
    play(id) {
      if(retired||!Object.hasOwn(buffers,id))return;
      const running = context?.state === "running";
      if (!running && !resuming) return;
      const requested = getSfxGain();
      const volume = Number.isFinite(requested) && requested >= 0 && requested <= 1 ? requested : 0.7;
      if (running) emit(id, volume);
      else queued.push([id, volume]);
    },
    retire() {
      retired=true;controller.abort();queued.length=0;closeWhenDrained();
    },
    destroy() {
      retired=true;controller.abort();queued.length=0;voices.clear();closeWhenDrained();
    },
  };
}
