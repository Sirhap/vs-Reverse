import {loadOriginalHinataAssist,isOriginalHinataAssist} from "./original-stock-hinata-assist.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects,readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio,getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalNarutoJ1Fx,isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
const own=new WeakSet();
export const isTrainingHinataAssistResources=p=>own.has(p)&&isOriginalHinataAssist(p.actor)&&isVerifiedOriginalGarraEffects(p.effects)&&isVerifiedOriginalKonEffects(p.flash)&&isVerifiedOriginalGarraAudio(p.audio);
export async function loadTrainingHinataAssistResources({id,seat,signal}={}){
 if(id!=="hinata"||seat!==1||signal?.aborted)return null;
 const [actor,effects,flash,audio,magic,hit]=await Promise.all([loadOriginalHinataAssist({signal}),loadOriginalGarraEffects(),loadOriginalKonEffects(),loadOriginalGarraAudio(),loadOriginalStockLightMagicHit(),loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946",signal})]);
 const close=()=>{for(const p of [actor,effects,flash,audio,magic,hit])p?.dispose?.();};
 if(signal?.aborted||!isOriginalHinataAssist(actor)||!isVerifiedOriginalGarraEffects(effects)||!isVerifiedOriginalKonEffects(flash)||!isVerifiedOriginalGarraAudio(audio)||!magic||!isVerifiedOriginalNarutoJ1Fx(hit)){close();return null;}
 const shared=getOriginalGarraAudioBuffers(audio);
 const p=Object.freeze({actor,effects,flash,audio,face:actor.face,sounds:Object.freeze({8:shared[8],10:shared[10],3:hit.audio.hit}),
  frame:(kind,age)=>kind==="hit4"?{image:magic.image,cell:magic.frames[Math.max(0,age-1)],blendMode:"add"}:kind==="flash"?readOriginalKonEffectFrame(flash,"flash",age):readOriginalGarraEffectFrame(effects,kind,age),
  dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
