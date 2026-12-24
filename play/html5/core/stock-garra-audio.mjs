import {getOriginalGarraAudioBuffers,ORIGINAL_GARRA_AUDIO_IDS} from "./original-garra-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";

// Root StartSound and shared EffectView tracks are separate. F44 spawns
// the detached sand actor, but neither that spawn nor its contact can be
// treated as an unconditional audio event.
export function garraAuthoredAudioId(event){
  if(event?.type==="garra-source-sound"&&event.outPoint44100===undefined){
    if(event.frame===43&&event.soundId===27)return 27;
    if(event.frame===47&&event.soundId===53)return 53;
  }
  if(event?.type==="garra-cinematic-start"&&event.frame===16&&event.soundId===8&&event.symbolId===842&&event.super===false)return 8;
  if(event?.type==="garra-portal"&&event.soundId===10&&event.symbolId===776&&
      (event.frame===2&&event.phase==="enter"||event.frame===84&&event.phase==="exit"))return 10;
  return null;
}

export function createStockGarraAudio(pack,{getSfxGain}={}){
  const buffers=getOriginalGarraAudioBuffers(pack);
  if(!buffers)throw new TypeError("Original Gaara assist audio pack required");
  const transport=createLocalRoundAudio(buffers,ORIGINAL_GARRA_AUDIO_IDS,{getSfxGain});
  return Object.freeze({
    unlock:transport.unlock,
    playEvent(event){
      const id=garraAuthoredAudioId(event);
      if(id===null)return false;
      transport.play(id);
      return true;
    },
    destroy:transport.destroy,
  });
}
