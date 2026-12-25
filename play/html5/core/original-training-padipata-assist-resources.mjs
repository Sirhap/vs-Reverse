import {loadOriginalBleachAssistPortal,isOriginalBleachAssistPortal} from "./original-bleach-assist-portal.mjs";
import {loadOriginalPadipataAssist,isOriginalPadipataAssist} from "./original-stock-padipata-assist.mjs";
import {loadOriginalType5Impact} from "./original-garra-effects.mjs";
import {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio,getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
const own=new WeakSet();
export const isTrainingPadipataAssistResources=p=>own.has(p)&&isOriginalBleachAssistPortal(p.portal)&&isOriginalPadipataAssist(p.actor)&&isVerifiedOriginalStockNarutoAirUHurt(p.hurt)&&isVerifiedOriginalStockNarutoGroundUExtra(p.extra)&&isVerifiedOriginalIchigoGroundUFloorMedia(p.floor);
export async function loadTrainingPadipataAssistResources({id,seat,signal}={}){
 if(id!=="ichigo_padipata"||seat!==1||signal?.aborted)return null;
 const [actor,impact,hit,hurt,extra,floor,portal]=await Promise.all([loadOriginalPadipataAssist({signal}),loadOriginalType5Impact({signal}),loadOriginalGarraHitAudio(),
  loadOriginalStockNarutoAirUHurt({signal}),loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalIchigoGroundUFloorMedia({signal,guard:true}),loadOriginalBleachAssistPortal({signal})]);
 const close=()=>{for(const p of [actor,impact,hit,hurt,extra,floor,portal])p?.dispose?.();};
 if(signal?.aborted||!isOriginalBleachAssistPortal(portal)||!isOriginalPadipataAssist(actor)||!impact||!isVerifiedOriginalGarraHitAudio(hit)||!isVerifiedOriginalStockNarutoAirUHurt(hurt)||
  !isVerifiedOriginalStockNarutoGroundUExtra(extra)||!isVerifiedOriginalIchigoGroundUFloorMedia(floor)||!floor.readGuard||!floor.audio[26]){close();return null;}
 const p=Object.freeze({actor,portal,face:actor.face,hurt,extra,floor,readImpact:impact.read,hitAudio:getOriginalGarraHitAudioBuffer(hit),
  dispose(){if(own.delete(p))close();}});
 own.add(p);return p;
}
