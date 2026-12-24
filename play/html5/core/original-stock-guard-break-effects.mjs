// Shared original break_def => effect.swf #679, snd_mfdjx #6.
// It is the same signed visual/PCM source as a type-five impact, not a
// borrowed character animation or a different defense effect.
import {loadOriginalType5Impact} from "./original-garra-effects.mjs";
import {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio,getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
const owned=new WeakSet();
export const isOriginalStockGuardBreakEffects=p=>owned.has(p);
export async function loadOriginalStockGuardBreakEffects({signal}={}){
 const [art,sound]=await Promise.all([loadOriginalType5Impact({signal}),loadOriginalGarraHitAudio()]);
 if(!art||!isVerifiedOriginalGarraHitAudio(sound)||signal?.aborted){art?.dispose();sound?.dispose?.();return null;}
 const audio=getOriginalGarraHitAudioBuffer(sound);
 if(audio?.length!==9216||audio.sampleRate!==11025){art.dispose();sound.dispose();return null;}
 const p=Object.freeze({read:art.read,audio,dispose(){if(owned.delete(p)){art.dispose();sound.dispose();}}});
 owned.add(p);return p;
}
