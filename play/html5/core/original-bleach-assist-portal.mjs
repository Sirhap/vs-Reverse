// EffectCtrl.assisterEffect: comic_type 0 → fz_bleach (#336, snd_dash #20).
// Original shared Kon effect assets also own the common bisha (#842,#8).
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {loadOriginalKonAudio,isVerifiedOriginalKonAudio,getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
const own=new WeakSet();
export const isOriginalBleachAssistPortal=p=>own.has(p)&&isVerifiedOriginalKonEffects(p.effects)&&isVerifiedOriginalKonAudio(p.audio);
export async function loadOriginalBleachAssistPortal({signal}={}){
 if(signal?.aborted)return null;
 const [effects,audio]=await Promise.all([loadOriginalKonEffects(),loadOriginalKonAudio()]);
 const close=()=>{effects?.dispose?.();audio?.dispose?.();};
 if(signal?.aborted||!isVerifiedOriginalKonEffects(effects)||!isVerifiedOriginalKonAudio(audio)){close();return null;}
 const sounds=getOriginalKonAudioBuffers(audio);
 const p=Object.freeze({effects,audio,sounds:Object.freeze({8:sounds[8],20:sounds[20]}),
  frame:(kind,age)=>readOriginalKonEffectFrame(effects,kind,age),dispose(){if(own.delete(p))close();}});
 own.add(p);return p;
}
