// Verified stock first-J type-1 or type-2 receipts only. Assets must already be admitted
// by a separate owner; this clock never loads or creates a substitute cue.
export function createFirstJFx({ frames, atlas, play, guardFrames, guardAtlas, random = Math.random, hitType = 1 }) {
  const source = hitType === 1 ? 519 : hitType === 2 ? 662 : null;
  if (!source || !Array.isArray(frames) || frames.length !== (hitType === 1 ? 8 : 10) ||
      !atlas || typeof play !== "function") throw new TypeError("Verified stock hit art and audio are required");
  let current = null;
  return {
    advance({ animation, swing = false, contact = null }) {
      // Original effect animation runs before the game callback, including
      // frozen world walls. A just-spawned effect begins at source F1.
      if (current && animation && ++current.age > (current.source === 571 ? guardFrames.length : frames.length)) current = null;
      if (swing) play("swing");
      if (contact?.kind === "block" && contact.hitCenter) {
        if (guardAtlas && guardFrames?.length === 8) {
          current = { age: 0, center: contact.hitCenter, rotation: 0,
            source: 571, facing: contact.effectFacing };
          play("contact");
        }
      } else if (contact?.hitType === hitType && contact.hitCenter) {
        const rotation = Math.floor(random() * 360);
        current = { age: 0, center: contact.hitCenter, rotation, source, facing: 1 };
        play("hit");
      }
    },

    draw(context) {
      if (!current) return;
      const guard = current.source === 571;
      const c = (guard ? guardFrames : frames)[Math.max(0, current.age - 1)];
      context.save();
      try {
        context.globalCompositeOperation = "lighter";
        context.translate(current.center.x, current.center.y);
        if (current.rotation) context.rotate(current.rotation * Math.PI / 180);
        if (guard && current.facing < 0) context.scale(-1, 1);
        context.drawImage(guard ? guardAtlas : atlas, c.sx, c.sy, c.sw, c.sh, c.x, c.y, c.width, c.height);
      } finally {
        context.restore();
      }
    },

    witness() {
      return current ? Object.freeze({ source: current.source, frame: Math.max(1, current.age), rotation: current.rotation }) : null;
    },
  };
}

export function createFirstJAudio(buffers, inputTargets, keys = ["KeyJ"], {getSfxGain = () => 0.7} = {}) {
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
    if (retired || !event.isTrusted || (event.type === "keydown" && !keys.includes(event.code))) return;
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
