// Original fifth-stage assist is independent of the identically named F2
// fighter. Sign actor, both contact types, common flashes, and P1 fly art.
import {loadOriginalItachiAssist,isOriginalItachiAssist} from "./original-stock-itachi-assist.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalGarraEffects,isVerifiedOriginalGarraEffects} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,isVerifiedOriginalGarraAudio} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {loadOriginalFirstJFx,isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {loadOriginalNarutoJ1Fx,isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {loadOriginalIchigoZhao3Hurt,isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {isOriginalIchigoBreakfall} from "./original-ichigo-breakfall.mjs";
const owned=new WeakSet();
export const isOriginalArcadeItachiAssist=p=>owned.has(p)&&isOriginalItachiAssist(p.actor)&&
 isVerifiedOriginalGarraEffects(p.common.effects)&&isVerifiedOriginalGarraAudio(p.common.audio)&&isVerifiedOriginalKonEffects(p.common.common)&&
 isVerifiedOriginalFirstJFx(p.light)&&isVerifiedOriginalNarutoJ1Fx(p.magicAudio)&&isVerifiedOriginalIchigoZhao3Hurt(p.fly)&&isOriginalIchigoBreakfall(p.fly.breakfall);
export async function loadOriginalArcadeItachiAssist({id,seat,signal}={}){
 if(id!=="itachi"||seat!==2||signal?.aborted)return null;
 const [actor,magic,effects,audio,flash,light,magicAudio,fly]=await Promise.all([
  loadOriginalItachiAssist({signal}),loadOriginalStockLightMagicHit(),loadOriginalGarraEffects(),loadOriginalGarraAudio(),loadOriginalKonEffects(),
  loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b",signal}),
  loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946",signal}),
  loadOriginalIchigoZhao3Hurt({signal})]);
 const close=()=>{for(const p of [actor,magic,effects,audio,flash,light,magicAudio,fly])p?.dispose?.();};
 if(signal?.aborted||!isOriginalItachiAssist(actor)||!magic||!isVerifiedOriginalGarraEffects(effects)||!isVerifiedOriginalGarraAudio(audio)||
 !isVerifiedOriginalKonEffects(flash)||!isVerifiedOriginalFirstJFx(light)||!isVerifiedOriginalNarutoJ1Fx(magicAudio)||!isVerifiedOriginalIchigoZhao3Hurt(fly)||!isOriginalIchigoBreakfall(fly.breakfall)){close();return null;}
 const p=Object.freeze({id,seat,actor,magic,common:Object.freeze({effects,audio,common:flash}),light,magicAudio,fly,face:actor.face,
  dispose(){if(owned.delete(p))close();}});
 owned.add(p);return p;
}
