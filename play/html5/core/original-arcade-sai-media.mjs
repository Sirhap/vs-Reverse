// P2's actor/ink/speed/voice are already loaded by the six original jobs.
// Borrow P1 Kon's identical common #842 flash only; his #336 portal is NOT Sai's #776.
import {isTrainingSaiResources} from "./original-training-sai-resources.mjs";
import {isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio} from "./original-garra-audio.mjs";
import {createSaiMedia} from "./stock-training-sai-media.mjs";
export async function loadArcadeSaiMedia(enemySai,flash,{signal,getSfxGain}={}){
  if(enemySai?.seat!==2||!isTrainingSaiResources(enemySai)||!isVerifiedOriginalKonEffects(flash)||signal?.aborted)return null;
  const [effects,audio]=await Promise.all([loadOriginalGarraEffects(),loadOriginalGarraAudio()]);
  let output;
  try{
    if(signal?.aborted||!isTrainingSaiResources(enemySai)||!isVerifiedOriginalKonEffects(flash)||
       !isVerifiedOriginalGarraEffects(effects)||!isVerifiedOriginalGarraAudio(audio))throw Error("Missing Sai common FX");
    output=createSaiMedia(enemySai,{effects,audio,common:flash},{getSfxGain});if(!output)throw Error("Sai media");
    const release=()=>{output.dispose();effects.dispose();audio.dispose();};
    return Object.freeze({...output,dispose:release});
  }catch{output?.dispose();effects?.dispose?.();audio?.dispose?.();return null;}
}
