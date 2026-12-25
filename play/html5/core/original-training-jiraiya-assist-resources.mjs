import {loadOriginalJiraiyaAssist,isOriginalJiraiyaAssist} from "./original-stock-jiraiya-assist.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects,readOriginalGarraEffectFrame,loadOriginalType5Impact} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio,getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalStockLightMagicGuard,isOriginalStockLightMagicGuard} from "./original-stock-light-magic-guard.mjs";
import {loadOriginalNarutoJ1Fx,isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio,getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
import {loadOriginalGroundDashClip} from "./stock-ground-dash-fx.mjs";
const own=new WeakSet();
export const isTrainingJiraiyaAssistResources=p=>own.has(p)&&isOriginalJiraiyaAssist(p.actor)&&isVerifiedOriginalGarraEffects(p.effects)&&isVerifiedOriginalKonEffects(p.flash)&&isVerifiedOriginalGarraAudio(p.audio)&&isOriginalStockLightMagicGuard(p.guard)&&isVerifiedOriginalStockNarutoAirUHurt(p.hurt)&&isVerifiedOriginalStockNarutoGroundUExtra(p.extra)&&isVerifiedOriginalIchigoGroundUFloorMedia(p.floor);
export async function loadTrainingJiraiyaAssistResources({id,seat,signal}={}){
 if(id!=="jiraiya"||seat!==1||signal?.aborted)return null;
 const [actor,effects,flash,audio,magic,hit,guard,guardSound,impact,heavy,hurt,extra,floor,dash]=await Promise.all([
  loadOriginalJiraiyaAssist({signal}),loadOriginalGarraEffects(),loadOriginalKonEffects(),loadOriginalGarraAudio(),loadOriginalStockLightMagicHit(),
  loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946",signal}),
  loadOriginalStockLightMagicGuard({signal}),loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b",signal}),
  loadOriginalType5Impact({signal}),loadOriginalGarraHitAudio(),loadOriginalStockNarutoAirUHurt({signal}),loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalIchigoGroundUFloorMedia({signal,guard:true}),loadOriginalGroundDashClip({signal})]);
 const close=()=>{for(const p of [actor,effects,flash,audio,magic,hit,guard,guardSound,impact,heavy,hurt,extra,floor,dash])p?.dispose?.();};
 if(signal?.aborted||!isOriginalJiraiyaAssist(actor)||!isVerifiedOriginalGarraEffects(effects)||!isVerifiedOriginalKonEffects(flash)||!isVerifiedOriginalGarraAudio(audio)||!magic||!isVerifiedOriginalNarutoJ1Fx(hit)||!isOriginalStockLightMagicGuard(guard)||!isVerifiedOriginalNarutoGuardPack(guardSound)||!impact||!isVerifiedOriginalGarraHitAudio(heavy)||!isVerifiedOriginalStockNarutoAirUHurt(hurt)||!isVerifiedOriginalStockNarutoGroundUExtra(extra)||!isVerifiedOriginalIchigoGroundUFloorMedia(floor)||!floor.readGuard||!floor.audio[26]||!dash){close();return null;}
 const shared=getOriginalGarraAudioBuffers(audio);
 const p=Object.freeze({actor,effects,flash,audio,guard,hurt,extra,floor,dash,face:actor.face,sounds:Object.freeze({8:shared[8],10:shared[10],3:hit.audio.hit,14:guardSound.audio.contact,6:getOriginalGarraHitAudioBuffer(heavy),18:dash.audio[18],...floor.audio}),
  frame:(kind,age)=>kind==="hit4"?{image:magic.image,cell:magic.frames[Math.max(0,age-1)],blendMode:"add"}:kind==="flash"?readOriginalKonEffectFrame(flash,"flash",age):kind==="dash"?dash.read(age):readOriginalGarraEffectFrame(effects,kind,age),
  readImpact:impact.read,dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
