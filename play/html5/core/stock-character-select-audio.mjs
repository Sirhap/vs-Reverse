// Audio is sourced from the verified original selection contents. Call unlock
// in the trusted match-start activation, but start only at real select entry.
function validGain(value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value > 1)
    throw new RangeError("Audio gain must be a number from 0 to 1");
  return value;
}

export function createStockCharacterSelectAudio(buffers,{acceptedCueIds=[223,224],musicGain=.7,sfxGain=.7}={}) {
  musicGain=validGain(musicGain);
  sfxGain=validGain(sfxGain);
  const cueIds=new Set(acceptedCueIds);
  if (!buffers?.music || !acceptedCueIds.every(id=>buffers[id]))
    throw new TypeError("Original selection AudioBuffers required");

  let context = null, resuming = null, music = null;
  let active = false, destroyed = false, musicKey="music";
  const cues = new Set();
  let queued = [];

  function detach(voice) {
    voice.source.onended = null;
    voice.source.disconnect();
    voice.gain.disconnect();
  }

  function halt(voice) {
    if (!voice) return;
    detach(voice);
    voice.source.stop();
  }

  function closeWhenDrained() {
    if (!destroyed || cues.size || !context) return;
    if (context.state !== "closed") void context.close().catch(() => {});
    context = null;
  }

  function emit(id, level, loop = false, detached = false) {
    if ((!active&&!detached) || destroyed || context?.state !== "running") return;
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffers[id];
    source.loop = loop;
    gain.gain.value = level;
    source.connect(gain).connect(context.destination);
    const voice = {source, gain};
    source.onended = () => {
      if (music === voice) music = null;
      cues.delete(voice);
      detach(voice);
      closeWhenDrained();
    };
    source.start();
    return voice;
  }

  function flush() {
    if (context?.state !== "running") return;
    if (active && !music) music = emit(musicKey, musicGain, true);
    for (const {id, level, detached} of queued) {
      const voice = emit(id, level, false, detached);
      if (voice) cues.add(voice);
    }
    queued = [];
  }

  function stopMusic() {
    active = false;
    queued = [];
    halt(music);
    music = null;
  }

  function stop() {
    stopMusic();
    for (const voice of cues) halt(voice);
    cues.clear();
    closeWhenDrained();
  }

  return Object.freeze({
    readContext:()=>destroyed?null:context,
    unlock(options) {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (destroyed || !Audio) return Promise.resolve(false);
      try {
        context ??= options?.preparedContext ?? new Audio();
        if (context.state === "running") { flush(); return Promise.resolve(true); }
        if (resuming) return resuming;
        resuming = context.resume().then(() => {
          flush();
          return !destroyed && context?.state === "running";
        }, () => {
          // A failed gesture cannot resurrect its detached pause cues on a later retry.
          queued = queued.filter(cue=>!cue.detached);
          return false;
        }).catch(() => false).finally(() => { resuming = null; });
        return resuming;
      } catch {
        return Promise.resolve(false);
      }
    },
    // Optional title-only music: a settings visit changes the loop in this
    // audio context. Leave the opener and outstanding confirmation cues alone.
    ...(buffers.back?{switchMusic(id){
      const key=id==="op"?"music":id==="back"?"back":null;
      if(!key)throw new TypeError("Unexpected title BGM");
      if(destroyed)return;
      if(key!==musicKey){halt(music);music=null;musicKey=key;}
      active=true;flush();
    }}:{}),
    start() {
      if (destroyed || active) return;
      active = true;
      flush();
    },
    play(id) {
      if (!active || !cueIds.has(id)) return;
      const voice = emit(id, sfxGain);
      if (voice) cues.add(voice);
      else if (resuming && queued.length < 16) queued.push({id,level:sfxGain});
    },
    // Loading's SelectIndexUI still uses the same original menu cues after
    // SoundCtrl.BGM switches to loading.mp3; never restart selection music.
    playDetachedCue(id) {
      if(destroyed||!cueIds.has(id))return;
      const voice=emit(id,sfxGain,false,true);
      if(voice)cues.add(voice);
      else if(resuming&&queued.length<16)queued.push({id,level:sfxGain,detached:true});
    },
    setMusicGain(value) {
      if (destroyed) return;
      musicGain = validGain(value);
      if (music) music.gain.gain.value = musicGain;
    },
    setSfxGain(value) {
      if (!destroyed) sfxGain = validGain(value);
    },
    stopMusic,
    stop,
    destroy({preserveCues=false}={}) {
      if (destroyed) return;
      destroyed = true;
      // SoundCtrl.BGM(null) does not stop channels started by playSwcSound.
      // Preserve those tails for the normal loading handoff, but stop them on
      // a full host teardown or interrupted preview.
      if (preserveCues) { stopMusic(); closeWhenDrained(); }
      else stop();
    },
  });
}
