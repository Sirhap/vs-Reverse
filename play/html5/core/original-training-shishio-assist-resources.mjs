import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadOriginalShishioAssist,isOriginalShishioAssist} from "./original-stock-shishio-assist.mjs";
import {loadOriginalNarutoThrow1Contact,isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {loadOriginalFirstJFx,isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalStockFireImpact,isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {loadOriginalFireGuard,isOriginalFireGuard} from "./original-stock-fire-guard.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
import {loadOriginalGroundDashClip} from "./stock-ground-dash-fx.mjs";
const own=new WeakSet();
export const isTrainingShishioAssistResources=p=>own.has(p)&&isOriginalBleachAssistPortal(p.portal)&&isOriginalShishioAssist(p.actor)&&isOriginalNarutoThrow1Contact(p.catchHit)&&isVerifiedOriginalFirstJFx(p.light)&&isVerifiedOriginalNarutoGuardPack(p.guard)&&isOriginalStockGuardBreakEffects(p.breakFx)&&isOriginalStockFireImpact(p.fire)&&isOriginalFireGuard(p.fireGuard)&&isVerifiedOriginalStockNarutoAirUHurt(p.hurt)&&isVerifiedOriginalStockNarutoGroundUExtra(p.extra)&&isVerifiedOriginalIchigoGroundUFloorMedia(p.floor)&&!!p.dash;
export async function loadTrainingShishioAssistResources({id,seat,signal}={}){
 if(id!=="shishio"||seat!==1||signal?.aborted)return null;
 const [actor,portal,catchHit,light,guard,breakFx,fire,fireGuard,hurt,extra,floor,dash]=await Promise.all([
  loadOriginalShishioAssist({signal}),loadOriginalBleachAssistPortal({signal}),loadOriginalNarutoThrow1Contact({signal}),loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b",signal}),
  loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b",signal}),loadOriginalStockGuardBreakEffects({signal}),
  loadOriginalStockFireImpact({signal}),loadOriginalFireGuard({signal}),loadOriginalStockNarutoAirUHurt({signal}),loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalIchigoGroundUFloorMedia({signal,guard:true}),loadOriginalGroundDashClip({signal})]);
 const close=()=>{for(const p of [actor,portal,catchHit,light,guard,breakFx,fire,fireGuard,hurt,extra,floor,dash])p?.dispose?.();};
 if(signal?.aborted||!isOriginalBleachAssistPortal(portal)||!isOriginalShishioAssist(actor)||!isOriginalNarutoThrow1Contact(catchHit)||!isVerifiedOriginalFirstJFx(light)||!isVerifiedOriginalNarutoGuardPack(guard)||!isOriginalStockGuardBreakEffects(breakFx)||!isOriginalStockFireImpact(fire)||!isOriginalFireGuard(fireGuard)||!isVerifiedOriginalStockNarutoAirUHurt(hurt)||!isVerifiedOriginalStockNarutoGroundUExtra(extra)||!isVerifiedOriginalIchigoGroundUFloorMedia(floor)||!floor.audio[26]||!dash){close();return null;}
 const p=Object.freeze({actor,portal,catchHit,light,guard,breakFx,fire,fireGuard,hurt,extra,floor,dash,face:actor.face,sounds:Object.freeze({...portal.sounds,25:catchHit.audio,27:light.audio.hit,14:guard.audio.contact,6:breakFx.audio,15:fire.voice,18:dash.audio[18],...floor.audio}),dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
