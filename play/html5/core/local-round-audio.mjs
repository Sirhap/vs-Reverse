// Playback of independently admitted original UI cues, not synthesized speech.
export function createLocalRoundAudio(buffers, acceptedIds = [143, 150, 153, 156, 159, 165, 172], {getSfxGain,segments,sharedAudio=null} = {}) {
  if (!buffers || !acceptedIds.every(id => buffers[id])) throw new TypeError("Original round AudioBuffers required");
  let context = null;
  let resuming = false;
  let queue = [], retired=false;
  const voices=new Map();
  function closeWhenDrained() {
    if(!retired||voices.size||!context)return;
    const closing=context;context=null;
    if(!sharedAudio&&closing.state!=="closed")void closing.close().catch(()=>{});
  }
  function emit(id, level) {
    if(retired||context?.state!=="running")return;
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffers[id];
    gain.gain.value = level;
    source.connect(gain).connect(context.destination);
    voices.set(source,{id,gain});
    source.onended=()=>{source.disconnect();gain.disconnect();voices.delete(source);closeWhenDrained();};
    const clip=segments?.[id];
    if(clip)source.start(0,clip.offset,clip.duration);else source.start();
  }
  return {
    unlock() {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if(!Audio||retired||resuming)return;
      // The trusted title/music owner may already have a running hardware
      // context. Borrow it without claiming its other sources or lifecycle.
      if(sharedAudio){
        context=sharedAudio.readContext();
        if(context?.state==="running")return;
        resuming=true;
        void sharedAudio.unlock().then(()=>{
          if(retired)return;
          context=sharedAudio.readContext();
          for(const [id,level] of queue)emit(id,level);
        }).catch(()=>{}).finally(()=>{resuming=false;queue=[];});
        return;
      }
      if(context)return;
      context = new Audio();
      resuming = true;
      void context.resume().then(() => { for (const [id, level] of queue) emit(id, level); }).catch(() => {})
        .finally(() => { resuming = false; queue = []; });
    },
    play(id) {
      if(retired||!acceptedIds.includes(id))return;
      const value = getSfxGain?.();
      const level = Number.isFinite(value) && value >= 0 && value <= 1 ? value : 0.7;
      if (resuming) queue.push([id, level]);
      else {if(sharedAudio)context=sharedAudio.readContext();emit(id, level);}
    },
    isPlaying(id){return queue.some(([cue])=>cue===id)||Array.from(voices.values()).some(voice=>voice.id===id);},
    retire(){
      retired=true;queue=[];closeWhenDrained();
    },
    destroy() {
      retired=true;queue = [];
      if(sharedAudio)for(const [source,{gain}] of voices){
        source.onended=null;
        try{source.stop();}catch{}
        source.disconnect();gain.disconnect();
      }
      voices.clear();
      if(!sharedAudio&&context&&context.state!=="closed")void context.close().catch(()=>{});
      context = null;
    },
  };
}

// Mode20's ordinary #642 and #737 J cues already have a trusted round
// entry. Both seats borrow one existing round transport rather than create
// a late, separately gesture-gated AudioContext on the first player J.
export function createStockArcadeOrdinaryJAudio({ichigo,naruto,guard,getSfxGain}={}){
  const audio=createLocalRoundAudio({73:ichigo?.swing,27:ichigo?.hit,14:guard,58:naruto?.swing,3:naruto?.hit},
    [73,27,14,58,3],{getSfxGain});
  return Object.freeze({...audio,playIchigo(cue){
    const id=cue==="swing"?73:cue==="hit"?27:cue==="contact"?14:-1;
    audio.play(id);
  }});
}
