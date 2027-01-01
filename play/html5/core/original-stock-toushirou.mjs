import {loadOriginalStockEnergyBurst,isOriginalStockEnergyBurst} from "./original-stock-energy-burst.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalIceImpact,isOriginalIceImpact} from "./original-stock-rukia-shikai-chain.mjs";
import {loadOriginalLaunchImpactMedia,isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {loadOriginalIchigoHurtVoice,isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {makeIceFormSource} from "./original-toushirou-media.mjs";
const pack=makeIceFormSource({
 "id": "toushirou",
 "actor": 612,
 "source": "2557a4cb38338a8a20cac2e432a407c2b3811ea88f825c4a13dff5f8702858e9",
 "outerY": -469,
 "pins": {
  "motion": "a726bcf35a55bf77493cefe94c21c84b51164b20b26f19b907c982e04d671f6a",
  "dash": "5f09a066be4102cabc56ca0c212799d6d7a51040432d43c2929eda36c67fe244",
  "j1": "81ef2268bfa418bb29e8c4bf0307c33126a4a73f27005aaa8555d0c0d908a0cc",
  "u": "f0e86b4a0ce3cd4d4d781e30a5cfcf48dc8474cda1fe8445765ec91268e389f6",
  "down-u": "9cbeed9bfe88377a2a93fe4c4da8fab4a7267ab9ba34b35b59f5e784e1be2c95",
  "up-u": "489de2a3ea8fb12dcd2d931c6360b2e1f14883b9869f8b5857c9c00adcfcd99f",
  "air": "7327d30ec16c361f1ba28e0a9ff302d91d1264db5bc2c923ecdc3f00487fbae9",
  "wankai": "f82c260e2b8cf3c929287239cc7354b69f4b46d3f68f48efcf9ac5b192ba1fb6",
  "super-bisha": "4286614a1feacbde24ba97ac761cf0a017b2640f04b41fe7670c29bf9b99b643",
  "upper-bisha": "48e8f5017ca41b733d5f106912a6a109495bbce774f1f77c1a3f6ba31ec1e682",
  "neutral-bisha": "3bc295fbf180187531076929e44f8b08535ea132d1189f79d73b4d2d0b7f1a00",
  "throws": "7762fb47689b056dcc6e0ab5a145cb76fc06cd1d34ed7fd7c534e4354d9ce3f5",
  "direction": "18c686d520734cf3898735428d1b829a05d8ec177431e9436f2097525e3bbf8e",
  "j23": "3142dcbbb4a115e418e7663dcf3ff52ccda51086100edf55696891275390beae",
  "reactions": "56da0a7639f3ead58d7e2a6f46ccbb018b9034dbb5198986fafbace4061d9501"
 }
});
export const loadOriginalToushirouMotion=o=>pack.load("motion",o),isOriginalToushirouMotion=p=>pack.is("motion",p);
export const loadOriginalToushirouDash=o=>pack.load("dash",o),isOriginalToushirouDash=p=>pack.is("dash",p);
export const loadOriginalToushirouFirstJ=o=>pack.load("j1",o),isOriginalToushirouFirstJ=p=>pack.is("j1",p);
export const loadOriginalToushirouReactions=o=>pack.load("reactions",o),isOriginalToushirouReactions=p=>pack.is("reactions",p);
export const loadOriginalToushirouJ23=o=>pack.load("j23",o),isOriginalToushirouJ23=p=>pack.is("j23",p);

export const loadOriginalToushirouDirection=o=>pack.load("direction",o),isOriginalToushirouDirection=p=>pack.is("direction",p);

export const loadOriginalToushirouU=o=>pack.load("u",o),isOriginalToushirouU=p=>pack.is("u",p);
export const loadOriginalToushirouDownU=o=>pack.load("down-u",o),isOriginalToushirouDownU=p=>pack.is("down-u",p);
export const loadOriginalToushirouUpU=o=>pack.load("up-u",o),isOriginalToushirouUpU=p=>pack.is("up-u",p);
export const loadOriginalToushirouAir=o=>pack.load("air",o),isOriginalToushirouAir=p=>pack.is("air",p);
export const loadOriginalToushirouThrows=o=>pack.load("throws",o),isOriginalToushirouThrows=p=>pack.is("throws",p);
export const loadOriginalToushirouWankai=o=>pack.load("wankai",o),isOriginalToushirouWankai=p=>pack.is("wankai",p);
export const loadOriginalToushirouSuperBisha=o=>pack.load("super-bisha",o),isOriginalToushirouSuperBisha=p=>pack.is("super-bisha",p);
export const loadOriginalToushirouUpperBisha=o=>pack.load("upper-bisha",o),isOriginalToushirouUpperBisha=p=>pack.is("upper-bisha",p);
export const loadOriginalToushirouNeutralBisha=o=>pack.load("neutral-bisha",o),isOriginalToushirouNeutralBisha=p=>pack.is("neutral-bisha",p);

import {loadOriginalAirDashClip,isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {loadOriginalNarutoThrow1Contact,isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {loadOriginalStockHeavyContact,isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {loadOriginalStockBishaCutIn,isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {loadOriginalChadGuard,isOriginalChadGuard} from "./original-stock-chad-guard.mjs";
import {loadOriginalStockHeavySlashGuard,isOriginalStockHeavySlashGuard} from "./original-stock-heavy-slash-guard.mjs";
import {loadOriginalStockLightSlashGuard,isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {loadOriginalStockSuperBishaFlash,isOriginalStockSuperBishaFlash} from "./original-stock-super-bisha-flash.mjs";
import {loadOriginalKonAudio,isVerifiedOriginalKonAudio} from "./original-kon-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
async function loadTrainingExtras(signal){
 const [energyBurst,toushirouChain,toushirouType6,toushirouHurtVoice,toushirouDirection,toushirouLaunch,toushirouIce,toushirouU,toushirouMagic,toushirouDownU,toushirouUpU,toushirouAir,toushirouAirDashClip,toushirouThrows,toushirouCatch,toushirouHeavy3,toushirouBisha,toushirouUpperBisha,toushirouSuperBisha,toushirouSuperFlash,toushirouGuardFx,toushirouIchigoGuard,toushirouHeavySlashGuard,toushirouCutIn,toushirouBishaAudio,toushirouBishaFx]=await Promise.all([
  loadOriginalStockEnergyBurst({signal}),loadOriginalToushirouJ23({signal}),loadOriginalTentenType6({signal}),loadOriginalIchigoHurtVoice({signal}),
  loadOriginalToushirouDirection({signal}),loadOriginalLaunchImpactMedia({signal}),loadOriginalIceImpact({signal}),loadOriginalToushirouU({signal}),loadOriginalStockLightMagicHit(),loadOriginalToushirouDownU({signal}),loadOriginalToushirouUpU({signal}),loadOriginalToushirouAir({signal}),loadOriginalAirDashClip({signal}),
  loadOriginalToushirouThrows({signal}),loadOriginalNarutoThrow1Contact({signal}),loadOriginalStockHeavyContact({signal}),
  loadOriginalToushirouNeutralBisha({signal}),loadOriginalToushirouUpperBisha({signal}),loadOriginalToushirouSuperBisha({signal}),loadOriginalStockSuperBishaFlash({signal}),loadOriginalStockLightSlashGuard({signal}),loadOriginalChadGuard({signal}),loadOriginalStockHeavySlashGuard({signal}),loadOriginalStockBishaCutIn({signal}),loadOriginalKonAudio({signal}),loadOriginalKonEffects({signal})]);
 const fields={energyBurst,toushirouChain,toushirouType6,toushirouHurtVoice,toushirouDirection,toushirouLaunch,toushirouIce,toushirouU,toushirouMagic,toushirouDownU,toushirouUpU,toushirouAir,toushirouAirDashClip,toushirouThrows,toushirouCatch,toushirouHeavy3,toushirouBisha,toushirouUpperBisha,toushirouSuperBisha,toushirouSuperFlash,toushirouGuardFx,toushirouIchigoGuard,toushirouHeavySlashGuard,toushirouCutIn,toushirouBishaAudio,toushirouBishaFx};
 const ready=isOriginalStockEnergyBurst(energyBurst)&&isOriginalToushirouJ23(toushirouChain)&&isOriginalTentenType6(toushirouType6)&&isOriginalIchigoHurtVoice(toushirouHurtVoice)&&
  isOriginalToushirouDirection(toushirouDirection)&&isOriginalLaunchImpactMedia(toushirouLaunch)&&isOriginalIceImpact(toushirouIce)&&isOriginalToushirouU(toushirouU)&&!!toushirouMagic&&isOriginalToushirouDownU(toushirouDownU)&&isOriginalToushirouUpU(toushirouUpU)&&isOriginalToushirouAir(toushirouAir)&&isOriginalAirDashClip(toushirouAirDashClip)&&
  isOriginalToushirouThrows(toushirouThrows)&&isOriginalNarutoThrow1Contact(toushirouCatch)&&isOriginalStockHeavyContact(toushirouHeavy3)&&
  isOriginalToushirouNeutralBisha(toushirouBisha)&&isOriginalToushirouUpperBisha(toushirouUpperBisha)&&isOriginalToushirouSuperBisha(toushirouSuperBisha)&&isOriginalStockSuperBishaFlash(toushirouSuperFlash)&&isOriginalStockLightSlashGuard(toushirouGuardFx)&&isOriginalChadGuard(toushirouIchigoGuard)&&isOriginalStockHeavySlashGuard(toushirouHeavySlashGuard)&&isOriginalStockBishaCutIn(toushirouCutIn)&&isVerifiedOriginalKonAudio(toushirouBishaAudio)&&isVerifiedOriginalKonEffects(toushirouBishaFx);
 return {ready,fields:ready?{...fields,ichigoGuard:toushirouIchigoGuard.actor}:{},dispose(){for(const p of Object.values(fields))p?.dispose();}};
}
export const toushirouStageTwo=Object.freeze([957,1019,16,loadOriginalToushirouMotion,loadOriginalToushirouFirstJ,
 isOriginalToushirouMotion,isOriginalToushirouFirstJ,loadOriginalToushirouReactions,isOriginalToushirouReactions,loadTrainingExtras]);
