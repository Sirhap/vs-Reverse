import {loadOriginalInoAssist,isOriginalInoAssist} from "./original-stock-ino-assist.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects,readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio,getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio,getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {loadOriginalNarutoHurtVoice} from "./original-ground-ko-fx.mjs";
const own=new WeakSet();
export const isTrainingInoAssistResources=p=>own.has(p)&&isOriginalInoAssist(p.actor)&&isVerifiedOriginalGarraEffects(p.effects)&&isVerifiedOriginalKonEffects(p.flash)&&isVerifiedOriginalGarraAudio(p.audio);
export async function loadTrainingInoAssistResources({id,seat,signal}={}){
 if(id!=="ino"||seat!==1||signal?.aborted)return null;
 const [actor,effects,flash,audio,hit,hurt]=await Promise.all([loadOriginalInoAssist({signal}),loadOriginalGarraEffects(),loadOriginalKonEffects(),loadOriginalGarraAudio(),loadOriginalGarraHitAudio(),loadOriginalNarutoHurtVoice({signal})]);
 const close=()=>{for(const p of [actor,effects,flash,audio,hit])p?.dispose?.();};
 if(signal?.aborted||!isOriginalInoAssist(actor)||!isVerifiedOriginalGarraEffects(effects)||!isVerifiedOriginalKonEffects(flash)||!isVerifiedOriginalGarraAudio(audio)||!isVerifiedOriginalGarraHitAudio(hit)||!hurt){close();return null;}
 const shared=getOriginalGarraAudioBuffers(audio);
 const p=Object.freeze({actor,effects,flash,audio,face:actor.face,sounds:Object.freeze({8:shared[8],10:shared[10],6:getOriginalGarraHitAudioBuffer(hit),1:hurt}),
  frame:(kind,age)=>kind==="flash"?readOriginalKonEffectFrame(flash,"flash",age):readOriginalGarraEffectFrame(effects,kind,age),
  dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
