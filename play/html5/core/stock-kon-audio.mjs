import {getOriginalKonAudioBuffers,ORIGINAL_KON_AUDIO_IDS} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";

// Distinguish the Kon root StartSound track from global effect dispatch.
// Contact impact, guard, etc. are not synthesized by the assist audio bus.
export function konAuthoredAudioId(event){
  if(event?.type==="kon-source-sound"){
    if(event.frame===37&&event.soundId===19&&event.outPoint44100===undefined)return 19;
    if(event.frame===62&&event.soundId===44&&event.outPoint44100===70420)return 44;
  }
  if(event?.type==="kon-cinematic-start"&&event.frame===15&&event.symbolId===842&&event.soundId===8&&event.super===false)return 8;
  if(event?.type==="kon-portal"&&event.symbolId===336&&event.soundId===20&&
      (event.frame===2&&event.phase==="enter"||event.frame===101&&event.phase==="exit"))return 20;
  return null;
}

export function createStockKonAudio(pack,{getSfxGain}={}){
  const buffers=getOriginalKonAudioBuffers(pack);
  if(!buffers)throw new TypeError("Original Kon audio pack required");
  const transport=createLocalRoundAudio(buffers,ORIGINAL_KON_AUDIO_IDS,{getSfxGain});
  return Object.freeze({
    unlock:transport.unlock,
    playEvent(event){
      const id=konAuthoredAudioId(event);
      if(id===null)return false;
      transport.play(id);
      return true;
    },
    destroy:transport.destroy,
  });
}
