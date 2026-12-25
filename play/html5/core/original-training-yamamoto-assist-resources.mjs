import {loadOriginalStockFireImpact,isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {loadOriginalFireGuard,isOriginalFireGuard} from "./original-stock-fire-guard.mjs";
import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadOriginalYamamotoAssist,isOriginalYamamotoAssist} from "./original-stock-yamamoto-assist.mjs";
import {loadOriginalType5Impact} from "./original-garra-effects.mjs";
import {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio,getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
const own=new WeakSet();
export const isTrainingYamamotoAssistResources=p=>own.has(p)&&isOriginalStockFireImpact(p.fire)&&isOriginalFireGuard(p.fireGuard)&&isOriginalBleachAssistPortal(p.portal)&&isOriginalYamamotoAssist(p.actor)&&isVerifiedOriginalStockNarutoAirUHurt(p.hurt)&&isVerifiedOriginalStockNarutoGroundUExtra(p.extra)&&isVerifiedOriginalIchigoGroundUFloorMedia(p.floor);
export async function loadTrainingYamamotoAssistResources({id,seat,signal}={}){
 if(id!=="yamamoto"||seat!==1||signal?.aborted)return null;
 const [actor,impact,hit,hurt,extra,floor,portal,fire,fireGuard]=await Promise.all([loadOriginalYamamotoAssist({signal}),loadOriginalType5Impact({signal}),loadOriginalGarraHitAudio(),
  loadOriginalStockNarutoAirUHurt({signal}),loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalIchigoGroundUFloorMedia({signal,guard:true}),loadOriginalBleachAssistPortal({signal}),loadOriginalStockFireImpact({signal}),loadOriginalFireGuard({signal})]);
 const close=()=>{for(const p of [actor,impact,hit,hurt,extra,floor,portal,fire,fireGuard])p?.dispose?.();};
 if(signal?.aborted||!isOriginalStockFireImpact(fire)||!isOriginalFireGuard(fireGuard)||!isOriginalBleachAssistPortal(portal)||!isOriginalYamamotoAssist(actor)||!impact||!isVerifiedOriginalGarraHitAudio(hit)||!isVerifiedOriginalStockNarutoAirUHurt(hurt)||
  !isVerifiedOriginalStockNarutoGroundUExtra(extra)||!isVerifiedOriginalIchigoGroundUFloorMedia(floor)||!floor.readGuard||!floor.audio[26]){close();return null;}
 const p=Object.freeze({actor,portal,fire,fireGuard,face:actor.face,hurt,extra,floor,readImpact:impact.read,hitAudio:getOriginalGarraHitAudioBuffer(hit),
  dispose(){if(own.delete(p))close();}});
 own.add(p);return p;
}
