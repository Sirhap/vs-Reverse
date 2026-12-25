import {loadOriginalMadaraAssist,isOriginalMadaraAssist} from "./original-stock-madara-assist.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects,readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio,getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {loadOriginalStockHeavyHit,isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
import {loadOriginalFistHeavyGuard,isVerifiedOriginalFistHeavyGuard} from "./original-zhao3-contact-fx.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalStockLightMagicGuard,isOriginalStockLightMagicGuard} from "./original-stock-light-magic-guard.mjs";
import {loadOriginalNarutoJ1Fx,isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalStockFireImpact,isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {loadOriginalFireGuard,isOriginalFireGuard} from "./original-stock-fire-guard.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
const own=new WeakSet();
export const isTrainingMadaraAssistResources=p=>own.has(p)&&isOriginalMadaraAssist(p.actor)&&isVerifiedOriginalGarraEffects(p.effects)&&isVerifiedOriginalKonEffects(p.flash)&&isVerifiedOriginalGarraAudio(p.audio)&&isVerifiedOriginalStockHeavyHit(p.heavy)&&isVerifiedOriginalFistHeavyGuard(p.guard3)&&isOriginalStockLightMagicGuard(p.magicGuard)&&isOriginalStockGuardBreakEffects(p.breakFx)&&isOriginalStockFireImpact(p.fire)&&isOriginalFireGuard(p.fireGuard)&&isVerifiedOriginalStockNarutoAirUHurt(p.hurt)&&isVerifiedOriginalStockNarutoGroundUExtra(p.extra)&&isVerifiedOriginalIchigoGroundUFloorMedia(p.floor);
export async function loadTrainingMadaraAssistResources({id,seat,signal}={}){
 if(id!=="madara"||seat!==1||signal?.aborted)return null;
 const [actor,effects,flash,audio,heavy,guard3,magic,magicGuard,light,guardSound,breakFx,fire,fireGuard,hurt,extra,floor]=await Promise.all([
  loadOriginalMadaraAssist({signal}),loadOriginalGarraEffects(),loadOriginalKonEffects(),loadOriginalGarraAudio(),loadOriginalStockHeavyHit(),loadOriginalFistHeavyGuard({signal}),
  loadOriginalStockLightMagicHit(),loadOriginalStockLightMagicGuard({signal}),loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946",signal}),
  loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b",signal}),loadOriginalStockGuardBreakEffects({signal}),loadOriginalStockFireImpact({signal}),loadOriginalFireGuard({signal}),loadOriginalStockNarutoAirUHurt({signal}),loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalIchigoGroundUFloorMedia({signal,guard:true})]);
 const close=()=>{for(const p of [actor,effects,flash,audio,heavy,guard3,magic,magicGuard,light,guardSound,breakFx,fire,fireGuard,hurt,extra,floor])p?.dispose?.();};
 if(signal?.aborted||!isOriginalMadaraAssist(actor)||!isVerifiedOriginalGarraEffects(effects)||!isVerifiedOriginalKonEffects(flash)||!isVerifiedOriginalGarraAudio(audio)||!isVerifiedOriginalStockHeavyHit(heavy)||!isVerifiedOriginalFistHeavyGuard(guard3)||!magic||!isOriginalStockLightMagicGuard(magicGuard)||!isVerifiedOriginalNarutoJ1Fx(light)||!isVerifiedOriginalNarutoGuardPack(guardSound)||!isOriginalStockGuardBreakEffects(breakFx)||!isOriginalStockFireImpact(fire)||!isOriginalFireGuard(fireGuard)||!isVerifiedOriginalStockNarutoAirUHurt(hurt)||!isVerifiedOriginalStockNarutoGroundUExtra(extra)||!isVerifiedOriginalIchigoGroundUFloorMedia(floor)||!floor.audio[26]){close();return null;}
 const shared=getOriginalGarraAudioBuffers(audio);
 const p=Object.freeze({actor,effects,flash,audio,heavy,guard3,magic,magicGuard,breakFx,fire,fireGuard,hurt,extra,floor,face:actor.face,sounds:Object.freeze({8:shared[8],10:shared[10],9:heavy.audio[9],3:light.audio.hit,14:guardSound.audio.contact,6:breakFx.audio,15:fire.voice,...floor.audio}),
  frame:(kind,age)=>kind==="flash"?readOriginalKonEffectFrame(flash,"flash",age):readOriginalGarraEffectFrame(effects,kind,age),
  dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
