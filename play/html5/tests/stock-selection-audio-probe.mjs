import assert from "node:assert/strict";

// Install before navigation. Observe real source starts and stops, not game
// events or fabricated audio. The decoded signatures are canonical for the
// pinned selection pack when decoded at each file's native sample rate.
export async function installStockSelectionAudioProbe(page) {
  await page.addInitScript(() => {
    const events = [], live = new WeakMap();
    const proto = AudioBufferSourceNode.prototype;
    const start = proto.start, stop = proto.stop;
    let voice = 0;
    function identify(buffer) {
      if (!buffer) return null;
      const {sampleRate, numberOfChannels, length} = buffer;
      if (sampleRate === 16000 && numberOfChannels === 2 && length === 929088) return "select";
      if (sampleRate === 16000 && numberOfChannels === 2 && length === 991872) return "loading";
      if (sampleRate !== 22050 || numberOfChannels !== 1) return null;
      if (length === 6341) return 223;
      if (length === 13750) return 224;
      return null;
    }
    proto.start = function(...args) {
      const result = Reflect.apply(start, this, args);
      const id = identify(this.buffer);
      if (id !== null) {
        const token = ++voice;
        live.set(this, token);
        events.push({type:"start", id, voice:token, loop:this.loop, state:this.context.state,
          offset:args[1] ?? 0, loopStart:this.loopStart, loopEnd:this.loopEnd});
      }
      return result;
    };
    proto.stop = function(...args) {
      const result = Reflect.apply(stop, this, args);
      const token = live.get(this);
      if (token !== undefined) events.push({type:"stop", id:identify(this.buffer), voice:token});
      return result;
    };
    Object.defineProperty(globalThis, "__stockSelectionAudioProbe", {get:()=>events.map(e=>({...e}))});
  });
}

export const readStockSelectionAudioProbe = page => page.evaluate(() => globalThis.__stockSelectionAudioProbe);

export function assertSelectionBgmContinuous(before, after) {
  const onlyBgm = events => events.filter(e=>e.id === "select");
  const initial = onlyBgm(before);
  assert.equal(initial.length, 1, "select BGM starts once at original stage entry");
  const [bgm] = initial;
  assert.deepEqual({type:bgm.type, loop:bgm.loop, state:bgm.state, offset:bgm.offset,
    loopStart:bgm.loopStart, loopEnd:bgm.loopEnd},
    {type:"start", loop:true, state:"running", offset:0, loopStart:0, loopEnd:0});
  assert.deepEqual(onlyBgm(after), initial, "selection substeps cannot stop or restart the original BGM voice");
  return bgm.voice;
}

export function assertSelectionCueDelta(before, after, ids) {
  assert.deepEqual(after.slice(0,before.length), before, "audio observation must be append-only");
  const cues = after.slice(before.length).filter(e=>e.type === "start" && (e.id === 223 || e.id === 224));
  assert.deepEqual(cues.map(e=>e.id),ids);
  assert(cues.every(e=>!e.loop && e.state === "running" && e.offset === 0));
}

// Use pending for a map-confirm snapshot after its synchronous cue but before
// actual LoadingState construction. Do not call this for a loading sentinel
// on a build that has not ported LoadingState itself.
export function assertSelectionBgmHandsToLoading(fighter, pending, loading) {
  const voice = assertSelectionBgmContinuous(fighter, pending);
  assert.deepEqual(loading.slice(0,pending.length), pending, "loading observation must be append-only");
  const transfer = loading.slice(pending.length).filter(e=>e.id === "select" || e.id === "loading");
  assert.equal(transfer.length,2,"loading requires a single select stop and a single loading start");
  assert.deepEqual(transfer[0],{type:"stop",id:"select",voice});
  const next=transfer[1];
  assert.deepEqual({type:next.type,id:next.id,loop:next.loop,state:next.state,offset:next.offset,
    loopStart:next.loopStart,loopEnd:next.loopEnd},
    {type:"start",id:"loading",loop:true,state:"running",offset:0,loopStart:0,loopEnd:0});
  assert.notEqual(voice,next.voice,"loading owns a fresh audio voice");
}
