// Ordinary Renji direction J requires the real Type5/steel assets and the
// first-form Ichigo reaction; never substitute a standing hurt for flying.
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalIchigoGroundUFloorMedia,isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
import {loadOriginalIchigoZhao3Hurt,isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {loadOriginalGroundKoArt,isVerifiedOriginalGroundKoArt} from "./original-ground-ko-art.mjs";
import {loadOriginalRukiaSteelHitAudio,isOriginalRukiaSteelHitAudio} from "./original-stock-rukia-steel-hit.mjs";
const live=new WeakSet();
export const isOriginalRenjiDirectionMedia=p=>live.has(p);
export const isOriginalLaunchImpactMedia=isOriginalRenjiDirectionMedia;
export async function loadOriginalLaunchImpactMedia({signal}={}){
 const [impact,floor,fly,ko,steel]=await Promise.all([loadOriginalStockGuardBreakEffects({signal}),loadOriginalIchigoGroundUFloorMedia({signal}),loadOriginalIchigoZhao3Hurt({signal}),loadOriginalGroundKoArt(),loadOriginalRukiaSteelHitAudio({signal})]);
 const close=()=>{impact?.dispose();floor?.dispose();fly?.dispose();steel?.dispose();for(const im of Object.values(ko?.images??{}))im.close();};
 if(signal?.aborted||!isOriginalStockGuardBreakEffects(impact)||!isVerifiedOriginalIchigoGroundUFloorMedia(floor)||!isVerifiedOriginalIchigoZhao3Hurt(fly)||!isVerifiedOriginalGroundKoArt(ko)||!isOriginalRukiaSteelHitAudio(steel)){close();return null;}
 const pack=Object.freeze({impact,floor,fly,ko,steel,dispose(){if(live.delete(pack))close();}});live.add(pack);return pack;
}

export const loadOriginalRenjiDirectionMedia=loadOriginalLaunchImpactMedia;
