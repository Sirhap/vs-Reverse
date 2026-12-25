import {loadOriginalTsuchikageAssist,isOriginalTsuchikageAssist} from "./original-stock-tsuchikage-assist.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects,readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio,getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {loadOriginalFirstJFx,isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {loadOriginalNarutoJ1Fx,isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {loadOriginalStockHeavyHit,isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalFistHeavyGuard,isVerifiedOriginalFistHeavyGuard} from "./original-zhao3-contact-fx.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
import {loadOriginalTsuchikageOwnerBuffEffects,isVerifiedOriginalTsuchikageOwnerBuffEffects,readOriginalTsuchikageOwnerBuffEffectFrame} from "./original-tsuchikage-owner-buff-effects.mjs";
const own=new WeakSet();
export const isTrainingTsuchikageAssistResources=p=>own.has(p)&&isOriginalTsuchikageAssist(p.actor)&&isVerifiedOriginalGarraEffects(p.effects)&&isVerifiedOriginalKonEffects(p.flash)&&isVerifiedOriginalGarraAudio(p.audio)&&isVerifiedOriginalFirstJFx(p.light1)&&isVerifiedOriginalNarutoJ1Fx(p.light2)&&isVerifiedOriginalStockHeavyHit(p.heavy)&&isVerifiedOriginalNarutoGuardPack(p.guard)&&isOriginalStockGuardBreakEffects(p.breakFx)&&isVerifiedOriginalFistHeavyGuard(p.guard3)&&isVerifiedOriginalStockNarutoAirUHurt(p.hurt)&&isVerifiedOriginalStockNarutoGroundUExtra(p.extra)&&isVerifiedOriginalIchigoGroundUFloorMedia(p.floor)&&isVerifiedOriginalTsuchikageOwnerBuffEffects(p.buff);
export async function loadTrainingTsuchikageAssistResources({id,seat,signal}={}){
 if(id!=="tsuchikage"||seat!==1||signal?.aborted)return null;
 const [actor,effects,flash,audio,light1,light2,heavy,guard,breakFx,guard3,hurt,extra,floor,buff]=await Promise.all([
  loadOriginalTsuchikageAssist({signal}),loadOriginalGarraEffects(),loadOriginalKonEffects(),loadOriginalGarraAudio(),
  loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b",signal}),
  loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946",signal}),
  loadOriginalStockHeavyHit(),loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b",signal}),
  loadOriginalStockGuardBreakEffects({signal}),loadOriginalFistHeavyGuard({signal}),loadOriginalStockNarutoAirUHurt({signal}),loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalIchigoGroundUFloorMedia({signal,guard:true}),loadOriginalTsuchikageOwnerBuffEffects()]);
 const close=()=>{for(const p of [actor,effects,flash,audio,light1,light2,heavy,guard,breakFx,guard3,hurt,extra,floor,buff])p?.dispose?.();};
 if(signal?.aborted||!isOriginalTsuchikageAssist(actor)||!isVerifiedOriginalGarraEffects(effects)||!isVerifiedOriginalKonEffects(flash)||!isVerifiedOriginalGarraAudio(audio)||!isVerifiedOriginalFirstJFx(light1)||!isVerifiedOriginalNarutoJ1Fx(light2)||!isVerifiedOriginalStockHeavyHit(heavy)||!isVerifiedOriginalNarutoGuardPack(guard)||!isOriginalStockGuardBreakEffects(breakFx)||!isVerifiedOriginalFistHeavyGuard(guard3)||!isVerifiedOriginalStockNarutoAirUHurt(hurt)||!isVerifiedOriginalStockNarutoGroundUExtra(extra)||!isVerifiedOriginalIchigoGroundUFloorMedia(floor)||!floor.audio[26]||!isVerifiedOriginalTsuchikageOwnerBuffEffects(buff)){close();return null;}
 const shared=getOriginalGarraAudioBuffers(audio);
 const p=Object.freeze({actor,effects,flash,audio,light1,light2,heavy,guard,breakFx,guard3,hurt,extra,floor,buff,face:actor.face,sounds:Object.freeze({8:shared[8],10:shared[10],27:light1.audio.hit,3:light2.audio.hit,14:guard.audio.contact,6:breakFx.audio,...floor.audio,9:heavy.audio[9]}),
  frame:(kind,age)=>kind==="flash"?readOriginalKonEffectFrame(flash,"flash",age):kind==="grant"||kind==="sustain"?readOriginalTsuchikageOwnerBuffEffectFrame(buff,kind,age):readOriginalGarraEffectFrame(effects,kind,age),
  dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
