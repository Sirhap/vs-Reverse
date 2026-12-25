import {loadOriginalKimimaroAssist,isOriginalKimimaroAssist} from "./original-stock-kimimaro-assist.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects,readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio,getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {loadOriginalFirstJFx,isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalGroundDashClip} from "./stock-ground-dash-fx.mjs";
const own=new WeakSet();
export const isTrainingKimimaroAssistResources=p=>own.has(p)&&isOriginalKimimaroAssist(p.actor)&&isVerifiedOriginalGarraEffects(p.effects)&&isVerifiedOriginalKonEffects(p.flash)&&isVerifiedOriginalGarraAudio(p.audio)&&isVerifiedOriginalFirstJFx(p.impact)&&isVerifiedOriginalNarutoGuardPack(p.guard)&&isOriginalStockGuardBreakEffects(p.breakFx);
export async function loadTrainingKimimaroAssistResources({id,seat,signal}={}){
 if(id!=="kimimaro"||seat!==1||signal?.aborted)return null;
 const [actor,effects,flash,audio,impact,guard,breakFx,dash]=await Promise.all([loadOriginalKimimaroAssist({signal}),loadOriginalGarraEffects(),loadOriginalKonEffects(),loadOriginalGarraAudio(),
  loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b",signal}),loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b",signal}),loadOriginalStockGuardBreakEffects({signal}),loadOriginalGroundDashClip({signal})]);
 const close=()=>{for(const p of [actor,effects,flash,audio,impact,guard,breakFx,dash])p?.dispose?.();};
 if(signal?.aborted||!isOriginalKimimaroAssist(actor)||!isVerifiedOriginalGarraEffects(effects)||!isVerifiedOriginalKonEffects(flash)||!isVerifiedOriginalGarraAudio(audio)||!isVerifiedOriginalFirstJFx(impact)||!isVerifiedOriginalNarutoGuardPack(guard)||!isOriginalStockGuardBreakEffects(breakFx)||!dash){close();return null;}
 const shared=getOriginalGarraAudioBuffers(audio);
 const p=Object.freeze({actor,effects,flash,audio,impact,guard,breakFx,dash,face:actor.face,sounds:Object.freeze({8:shared[8],10:shared[10],27:impact.audio.hit,14:guard.audio.contact,6:breakFx.audio,18:dash.audio[18]}),
  frame:(kind,age)=>kind==="flash"?readOriginalKonEffectFrame(flash,"flash",age):kind==="dash"?dash.read(age):readOriginalGarraEffectFrame(effects,kind,age),
  dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
