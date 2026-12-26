import {loadOriginalMinatoAssist,isOriginalMinatoAssist} from "./original-stock-minato-assist.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects,readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio,getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {loadOriginalStockHeavyHit,isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
import {loadOriginalFistHeavyGuard,isVerifiedOriginalFistHeavyGuard} from "./original-zhao3-contact-fx.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalStockLightMagicGuard,isOriginalStockLightMagicGuard} from "./original-stock-light-magic-guard.mjs";
import {loadOriginalNarutoJ1Fx,isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalHeavyGuard} from "./original-heavy-guard.mjs";
import {loadOriginalStockHeavyFloorAudio,isOriginalStockHeavyFloorAudio} from "./original-stock-rukia-air-u-contact-audio.mjs";
import {loadOriginalRukiaAirUFloorEffects,isVerifiedOriginalRukiaAirUFloorEffects,readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
const own=new WeakSet();
export const isTrainingMinatoAssistResources=p=>own.has(p)&&isOriginalMinatoAssist(p.actor)&&isOriginalTentenType6(p.slash)&&isVerifiedOriginalStockHeavyHit(p.fist)&&isVerifiedOriginalFistHeavyGuard(p.guard3)&&isVerifiedOriginalRukiaAirUFloorEffects(p.floor);
export async function loadTrainingMinatoAssistResources({id,seat,signal}={}){
 if(id!=="minato"||seat!==1||signal?.aborted)return null;
 const [actor,portal,flash,audio,fist,guard3,slash,burst,magic,guard4,light,guardSound,guard5,floorAudio,floor]=await Promise.all([
  loadOriginalMinatoAssist({signal}),loadOriginalGarraEffects(),loadOriginalKonEffects(),loadOriginalGarraAudio(),loadOriginalStockHeavyHit(),loadOriginalFistHeavyGuard({signal}),loadOriginalTentenType6({signal}),
  loadOriginalStockGuardBreakEffects({signal}),loadOriginalStockLightMagicHit(),loadOriginalStockLightMagicGuard({signal}),
  loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946",signal}),
  loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b",signal}),loadOriginalHeavyGuard(signal),loadOriginalStockHeavyFloorAudio(),loadOriginalRukiaAirUFloorEffects()]);
 const close=()=>{for(const p of [actor,portal,flash,audio,fist,guard3,slash,burst,magic,guard4,light,guardSound,guard5,floor])p?.dispose?.();};
 if(signal?.aborted||!isOriginalMinatoAssist(actor)||!isVerifiedOriginalGarraEffects(portal)||!isVerifiedOriginalKonEffects(flash)||!isVerifiedOriginalGarraAudio(audio)||
 !isVerifiedOriginalStockHeavyHit(fist)||!isVerifiedOriginalFistHeavyGuard(guard3)||!isOriginalTentenType6(slash)||!isOriginalStockGuardBreakEffects(burst)||!magic?.frames?.length||
 !isOriginalStockLightMagicGuard(guard4)||!isVerifiedOriginalNarutoJ1Fx(light)||!isVerifiedOriginalNarutoGuardPack(guardSound)||!guard5?.readGuard||!isOriginalStockHeavyFloorAudio(floorAudio)||!isVerifiedOriginalRukiaAirUFloorEffects(floor)){close();return null;}
 const shared=getOriginalGarraAudioBuffers(audio);
 const p=Object.freeze({actor,fist,guard3,slash,burst,magic,guard4,guard5,floor,face:actor.face,sounds:Object.freeze({8:shared[8],10:shared[10],9:fist.audio[9],29:slash.voice,1:slash.floor.audio[1],3:light.audio.hit,14:guardSound.audio.contact,26:guard5.audio[26],6:burst.audio,19:floorAudio}),
  frame:(kind,age)=>kind==="flash"?readOriginalKonEffectFrame(flash,"flash",age):kind==="heavy-floor"||kind==="floor-smoke"?readOriginalRukiaAirUFloorEffectFrame(floor,kind,age):readOriginalGarraEffectFrame(portal,kind,age),
  dispose(){if(own.delete(p))close();}});
 own.add(p);return p;
}
