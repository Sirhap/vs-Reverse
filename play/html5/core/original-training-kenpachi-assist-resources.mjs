import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadOriginalKenpachiAssist,isOriginalKenpachiAssist} from "./original-stock-kenpachi-assist.mjs";
import {loadOriginalType5Impact} from "./original-garra-effects.mjs";
import {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio,getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
const own=new WeakSet();
export const isTrainingKenpachiAssistResources=p=>own.has(p)&&isOriginalBleachAssistPortal(p.portal)&&isOriginalKenpachiAssist(p.actor)&&isVerifiedOriginalStockNarutoAirUHurt(p.hurt)&&isVerifiedOriginalStockNarutoGroundUExtra(p.extra)&&isVerifiedOriginalIchigoGroundUFloorMedia(p.floor);
export async function loadTrainingKenpachiAssistResources({id,seat,signal}={}){
 if(id!=="kenpachi"||seat!==1||signal?.aborted)return null;
 const [actor,impact,hit,hurt,extra,floor,portal]=await Promise.all([loadOriginalKenpachiAssist({signal}),loadOriginalType5Impact({signal}),loadOriginalGarraHitAudio(),
  loadOriginalStockNarutoAirUHurt({signal}),loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalIchigoGroundUFloorMedia({signal,guard:true}),loadOriginalBleachAssistPortal({signal})]);
 const close=()=>{for(const p of [actor,impact,hit,hurt,extra,floor,portal])p?.dispose?.();};
 if(signal?.aborted||!isOriginalBleachAssistPortal(portal)||!isOriginalKenpachiAssist(actor)||!impact||!isVerifiedOriginalGarraHitAudio(hit)||!isVerifiedOriginalStockNarutoAirUHurt(hurt)||
  !isVerifiedOriginalStockNarutoGroundUExtra(extra)||!isVerifiedOriginalIchigoGroundUFloorMedia(floor)||!floor.readGuard||!floor.audio[26]){close();return null;}
 const p=Object.freeze({actor,portal,face:actor.face,hurt,extra,floor,readImpact:impact.read,hitAudio:getOriginalGarraHitAudioBuffer(hit),
  dispose(){if(own.delete(p))close();}});
 own.add(p);return p;
}
