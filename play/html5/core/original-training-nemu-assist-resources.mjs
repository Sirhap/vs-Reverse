import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadOriginalNemuAssist,isOriginalNemuAssist} from "./original-stock-nemu-assist.mjs";
import {loadOriginalNarutoJ1Fx,isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {loadOriginalStockHeavyHit,isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
import {loadOriginalNarutoGuardPack,isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalFistHeavyGuard,isVerifiedOriginalFistHeavyGuard} from "./original-zhao3-contact-fx.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
const own=new WeakSet();
export const isTrainingNemuAssistResources=p=>own.has(p)&&isOriginalBleachAssistPortal(p.portal)&&isOriginalNemuAssist(p.actor)&&isVerifiedOriginalStockHeavyHit(p.heavy)&&isVerifiedOriginalNarutoJ1Fx(p.light)&&isVerifiedOriginalNarutoGuardPack(p.guard)&&isOriginalStockGuardBreakEffects(p.breakFx)&&isVerifiedOriginalFistHeavyGuard(p.guard3)&&isVerifiedOriginalIchigoGroundUFloorMedia(p.floor);
export async function loadTrainingNemuAssistResources({id,seat,signal}={}){
 if(id!=="nemu"||seat!==1||signal?.aborted)return null;
 const [actor,heavy,portal,light,guard,breakFx,guard3,floor]=await Promise.all([loadOriginalNemuAssist({signal}),loadOriginalStockHeavyHit(),loadOriginalBleachAssistPortal({signal}),
  loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946",signal}),
  loadOriginalNarutoGuardPack({expectedManifestSha256:"1339f2237180880c63c33eb9f08d9dcbfe22fbf65832be76a16745ce9727d43b",signal}),loadOriginalStockGuardBreakEffects({signal}),loadOriginalFistHeavyGuard({signal}),loadOriginalIchigoGroundUFloorMedia({signal,guard:true})]);
 const close=()=>{for(const p of [actor,heavy,portal,light,guard,breakFx,guard3,floor])p?.dispose?.();};
 if(signal?.aborted||!isOriginalBleachAssistPortal(portal)||!isOriginalNemuAssist(actor)||!isVerifiedOriginalStockHeavyHit(heavy)||!isVerifiedOriginalNarutoJ1Fx(light)||!isVerifiedOriginalNarutoGuardPack(guard)||!isOriginalStockGuardBreakEffects(breakFx)||!isVerifiedOriginalFistHeavyGuard(guard3)||!isVerifiedOriginalIchigoGroundUFloorMedia(floor)||!floor.audio[26]){close();return null;}
 const p=Object.freeze({actor,portal,heavy,light,guard,breakFx,guard3,floor,face:actor.face,sounds:Object.freeze({...portal.sounds,...heavy.audio,3:light.audio.hit,14:guard.audio.contact,26:floor.audio[26],6:breakFx.audio}),dispose(){if(own.delete(p))close();}});own.add(p);return p;
}
