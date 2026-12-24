import {loadOriginalTsunateAssist,isOriginalTsunateAssist} from "./original-stock-tsunate-assist.mjs";
import {loadOriginalType5Impact} from "./original-garra-effects.mjs";
import {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio,getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
const own=new WeakSet();
export const isTrainingTsunateAssistResources=p=>own.has(p)&&isOriginalTsunateAssist(p.actor)&&isVerifiedOriginalStockNarutoAirUHurt(p.hurt)&&isVerifiedOriginalStockNarutoGroundUExtra(p.extra)&&isVerifiedOriginalIchigoGroundUFloorMedia(p.floor);
export async function loadTrainingTsunateAssistResources({id,seat,signal}={}){
 if(id!=="tsunate"||seat!==1||signal?.aborted)return null;
 const [actor,impact,hit,hurt,extra,floor]=await Promise.all([loadOriginalTsunateAssist({signal}),loadOriginalType5Impact({signal}),loadOriginalGarraHitAudio(),
  loadOriginalStockNarutoAirUHurt({signal}),loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalIchigoGroundUFloorMedia({signal})]);
 const close=()=>{for(const p of [actor,impact,hit,hurt,extra,floor])p?.dispose?.();};
 if(signal?.aborted||!isOriginalTsunateAssist(actor)||!impact||!isVerifiedOriginalGarraHitAudio(hit)||!isVerifiedOriginalStockNarutoAirUHurt(hurt)||!isVerifiedOriginalStockNarutoGroundUExtra(extra)||!isVerifiedOriginalIchigoGroundUFloorMedia(floor)){close();return null;}
 const p=Object.freeze({actor,face:actor.face,hurt,extra,floor,readImpact:impact.read,hitAudio:getOriginalGarraHitAudioBuffer(hit),
  dispose(){if(own.delete(p))close();}});
 own.add(p);return p;
}
