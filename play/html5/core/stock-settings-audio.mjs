// The loader supplies verified, decoded back music and common UI AudioBuffers.
// The same audio owner can also carry OP/menu over the synchronous scene swap.
export function createStockSettingsAudio(buffers, {
  createContext = () => {
    const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
    return Audio ? new Audio() : null;
  },
  musicGain = .7, sfxGain = .7,
} = {}) {
  if (!buffers?.back || !buffers[223] || !buffers[224])
    throw new TypeError("Verified back and common UI AudioBuffers required");
  const musicIds = new Set(["op", "menu", "back"]);
  const cues = new Set();
  let context, resume, owner = null, music, disposed = false, queued = [];

  function validGain(value) {
    if (!Number.isFinite(value) || value < 0 || value > 1)
      throw new RangeError("Audio gain must be between 0 and 1");
    return value;
  }

  musicGain = validGain(musicGain);
  sfxGain = validGain(sfxGain);

  function detach({source, gain}) {
    source.onended = null;
    source.disconnect();
    gain.disconnect();
  }

  function stop(voice) {
    if (!voice) return;
    detach(voice);
    voice.source.stop();
  }

  function emit(id, loop, volume) {
    const source = context.createBufferSource(), gain = context.createGain();
    const voice = {source, gain};
    source.buffer = buffers[id];
    source.loop = loop;
    gain.gain.value = volume;
    source.connect(gain).connect(context.destination);
    source.onended = () => {
      if (music === voice) music = null;
      cues.delete(voice);
      detach(voice);
    };
    source.start();
    return voice;
  }

  function flush() {
    if (disposed || context?.state !== "running") return false;
    if (owner && !music) music = emit(owner, true, musicGain);
    for (const [id, gain] of queued) cues.add(emit(id, false, gain));
    queued = [];
    return true;
  }

  return Object.freeze({
    unlock(event) {
      if (disposed || event?.isTrusted !== true) return Promise.resolve(false);
      try {
        context ??= createContext();
        if (!context) return Promise.resolve(false);
        if (context.state === "running") return Promise.resolve(flush());
        if (resume) return resume;
        resume = Promise.resolve(context.resume()).then(flush, () => {
          queued = [];
          return false;
        }).finally(() => { resume = null; });
        return resume;
      } catch {
        return Promise.resolve(false);
      }
    },
    switchMusic(id) {
      if (disposed) return;
      if (id !== null && (!musicIds.has(id) || !buffers[id]))
        throw new TypeError("Unknown stock music owner");
      if (owner === id) return;
      owner = id;
      stop(music);
      music = null;
      flush();
    },
    play(id) {
      if (disposed || (![223,224,2214].includes(id) || !buffers[id])) return;
      if (context?.state === "running") cues.add(emit(id, false, sfxGain));
      else if (resume && queued.length < 16) queued.push([id, sfxGain]);
    },
    setMusicGain(value) {
      if (disposed) return;
      musicGain = validGain(value);
      if (music) music.gain.gain.value = musicGain;
    },
    setSfxGain(value) {
      if (!disposed) sfxGain = validGain(value);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      owner = null;
      queued = [];
      stop(music);
      music = null;
      for (const voice of cues) stop(voice);
      cues.clear();
      if (context && context.state !== "closed") void context.close().catch(() => {});
      context = null;
    },
  });
}
