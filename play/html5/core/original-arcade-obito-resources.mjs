import {loadOriginalObitoAssist,isOriginalObitoAssist} from "./original-stock-obito-assist.mjs";
import {loadOriginalStockFireImpact,isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
const own=new WeakSet();
export const isOriginalArcadeObito=p=>own.has(p)&&isOriginalObitoAssist(p.actor)&&isOriginalStockFireImpact(p.fire)&&isOriginalIchigoHurtVoice(p.voice)&&
 isVerifiedOriginalGarraEffects(p.common.effects)&&isVerifiedOriginalGarraAudio(p.common.audio)&&isVerifiedOriginalKonEffects(p.common.common);
export async function loadOriginalArcadeObito({id,seat,signal}={}){
 if(id!=="obito"||seat!==2||signal?.aborted)return null;
 const [actor,fire,voice,effects,audio,flash]=await Promise.all([loadOriginalObitoAssist({signal}),loadOriginalStockFireImpact({signal}),loadOriginalIchigoHurtVoice({signal}),
  loadOriginalGarraEffects(),loadOriginalGarraAudio(),loadOriginalKonEffects()]);
 const close=()=>{for(const p of [actor,fire,voice,effects,audio,flash])p?.dispose?.();};
 if(signal?.aborted||!isOriginalObitoAssist(actor)||!isOriginalStockFireImpact(fire)||!isOriginalIchigoHurtVoice(voice)||!isVerifiedOriginalGarraEffects(effects)||!isVerifiedOriginalGarraAudio(audio)||!isVerifiedOriginalKonEffects(flash)){close();return null;}
 const p=Object.freeze({id,seat,actor,fire,voice,common:Object.freeze({effects,audio,common:flash}),face:actor.face,dispose(){if(own.delete(p))close();}});
 own.add(p);return p;
}
