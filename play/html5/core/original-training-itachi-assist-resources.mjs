import {loadOriginalItachiAssist,isOriginalItachiAssist} from "./original-stock-itachi-assist.mjs";
import {loadOriginalStockLightMagicHit} from "./original-stock-light-magic-hit.mjs";
import {loadOriginalStockNarutoAirUHurt,isVerifiedOriginalStockNarutoAirUHurt} from "./original-stock-naruto-air-u-hurt.mjs";
import {loadOriginalStockNarutoGroundUExtra,isVerifiedOriginalStockNarutoGroundUExtra} from "./original-stock-naruto-ground-u-extra.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
const verified=new WeakSet();
export const isTrainingItachiAssistResources=pack=>verified.has(pack);
export async function loadTrainingItachiAssistResources({id,seat,signal}={}){
 if(id!=="itachi"||seat!==1||signal?.aborted)return null;
 const [actor,magic,hurt,extra,floor]=await Promise.all([loadOriginalItachiAssist({signal}),loadOriginalStockLightMagicHit(),
   loadOriginalStockNarutoAirUHurt({signal}),loadOriginalStockNarutoGroundUExtra({signal}),loadOriginalIchigoGroundUFloorMedia({signal})]);
 const dispose=()=>{for(const o of [actor,magic,hurt,extra,floor])o?.dispose?.();};
 if(!isOriginalItachiAssist(actor)||!magic||!isVerifiedOriginalStockNarutoAirUHurt(hurt)||!isVerifiedOriginalStockNarutoGroundUExtra(extra)||
    !isVerifiedOriginalIchigoGroundUFloorMedia(floor)||signal?.aborted){dispose();return null;}
 const pack=Object.freeze({actor,magic,hurt,extra,floor,dispose(){if(verified.delete(pack))dispose();}});
 verified.add(pack);return pack;
}
