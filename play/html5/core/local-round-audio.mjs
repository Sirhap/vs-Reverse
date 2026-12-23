// Playback of independently admitted original UI cues, not synthesized speech.
export function createLocalRoundAudio(buffers, acceptedIds = [143, 150, 153, 156, 159, 165, 172], {getSfxGain,segments} = {}) {
  if (!buffers || !acceptedIds.every(id => buffers[id])) throw new TypeError("Original round AudioBuffers required");
  let context = null;
  let resuming = false;
  let queue = [], retired=false;
  const voices=new Map();
  function closeWhenDrained() {
    if(!retired||voices.size||!context)return;
    const closing=context;context=null;
    if(closing.state!=="closed")void closing.close().catch(()=>{});
  }
  function emit(id, level) {
    if(retired||context?.state!=="running")return;
    const source = context.createBufferSource(), gain = context.createGain();
    source.buffer = buffers[id];
    gain.gain.value = level;
    source.connect(gain).connect(context.destination);
    voices.set(source,id);
    source.onended=()=>{source.disconnect();gain.disconnect();voices.delete(source);closeWhenDrained();};
    const clip=segments?.[id];
    if(clip)source.start(0,clip.offset,clip.duration);else source.start();
  }
  return {
    unlock() {
      const Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if(!Audio||context||retired)return;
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
      else emit(id, level);
    },
    isPlaying(id){return queue.some(([cue])=>cue===id)||Array.from(voices.values()).includes(id);},
    retire(){
      retired=true;queue=[];closeWhenDrained();
    },
    destroy() {
      retired=true;queue = [];voices.clear();
      if(context&&context.state!=="closed")void context.close().catch(()=>{});
      context = null;
    },
  };
}
