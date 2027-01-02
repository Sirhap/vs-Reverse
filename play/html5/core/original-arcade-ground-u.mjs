import {loadOriginalIchigoAirU,isOriginalIchigoAirU} from "./original-stock-ichigo-air-u.mjs";
import {loadOriginalIchigoGroundBisha,isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
import {loadOriginalStockBishaCutIn,isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {loadOriginalIchigoDownJ,isOriginalIchigoDownJ} from "./original-stock-ichigo-down-j.mjs";
import {loadOriginalIchigoUpJCombat,isOriginalIchigoUpJCombat} from "./stock-ichigo-up-j-media.mjs";
import {loadOriginalIchigoAirJ} from "./original-stock-ichigo-air-j.mjs";
import {loadOriginalStockGroundDashArt} from "./stock-ground-dash-art.mjs";
import {loadOriginalStockGroundDashFx} from "./stock-ground-dash-fx.mjs";
import {loadOriginalIchigoThirdJ,isOriginalIchigoThirdJ} from "./original-stock-ichigo-third-j.mjs";
import {loadOriginalStockGroundJumpFx,isVerifiedOriginalStockAirJumpFx} from "./original-stock-ground-jump-fx.mjs";
import {loadOriginalMode21FighterPacks} from "./original-mode21-fighter-resources.mjs";
import {loadOriginalStockIchigoGroundU,isVerifiedOriginalStockIchigoGroundU} from "./original-stock-ichigo-ground-u.mjs";
import {loadOriginalType5Impact} from "./original-garra-effects.mjs";
import {loadOriginalGarraHitAudio,isVerifiedOriginalGarraHitAudio,getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {loadOriginalGroundKoLowFloorArt} from "./original-ground-ko-fx.mjs";
import {loadOriginalStockGroundUNormalFloor,readOriginalStockGroundUNormalFloorFrame} from "./original-stock-ground-u-normal-floor.mjs";
import {loadOriginalStockNormalFloorAudio} from "./original-stock-normal-floor-audio.mjs";
const owns=new WeakSet();
export const isOriginalArcadeGroundU=p=>owns.has(p);
export async function loadOriginalArcadeGroundU({signal}={}){
 if(signal?.aborted)return null;
 const [action,impact,hit,normal,low,sounds]=await Promise.all([
   loadOriginalStockIchigoGroundU({signal}),loadOriginalType5Impact({signal}),loadOriginalGarraHitAudio(),
   loadOriginalStockGroundUNormalFloor({signal}),loadOriginalGroundKoLowFloorArt({signal}),loadOriginalStockNormalFloorAudio({signal}),
 ]);
 const dispose=()=>{action?.dispose();impact?.dispose();hit?.dispose();normal?.dispose();low?.image.close();};
 if(signal?.aborted||!isVerifiedOriginalStockIchigoGroundU(action)||!impact||!isVerifiedOriginalGarraHitAudio(hit)||!normal||!low||!sounds){dispose();return null;}
 const p=Object.freeze({action,readImpact:impact.read,audio:Object.freeze({6:getOriginalGarraHitAudioBuffer(hit),...sounds.audio}),
   readFloor(symbol,age){
     if(symbol===543)return readOriginalStockGroundUNormalFloorFrame(normal,age);
     if(symbol!==261||age>low.layout.frameCells.length)return null;
     const frame=Math.max(1,age),cell=low.layout.cells[low.layout.frameCells[frame-1]];
     return {symbol:261,frame,cell,image:low.image,blendMode:"normal"};
   },dispose(){if(owns.delete(p))dispose();}});
 owns.add(p);return p;
}

export async function loadOriginalArcadeIchigoPacks(job){
 if(job.id!=="ichigo"||job.seat!==1)return null;
 const [base,arcadeGroundU,arcadeJumpFx,arcadeDashArt,arcadeDashFx,ichigoJ3,arcadeAirJ,arcadeUpJ,arcadeDownJ,arcadeAirU,arcadeBisha,arcadeBishaCutIn]=await Promise.all([loadOriginalMode21FighterPacks({...job,ichigoGuard:true}),loadOriginalArcadeGroundU(job),
  job.arcadeFourth===true||job.arcadeVillageJump===true?loadOriginalStockGroundJumpFx({air:true}):null,
  job.arcadeVillageJump===true?loadOriginalStockGroundDashArt(job):null,job.arcadeVillageJump===true?loadOriginalStockGroundDashFx():null,
  job.arcadeVillageJ3===true?loadOriginalIchigoThirdJ({signal:job.signal}):null,job.arcadeVillageJump===true?loadOriginalIchigoAirJ(job):null,job.arcadeVillageUpJ===true?loadOriginalIchigoUpJCombat():null,job.arcadeVillageDownJ===true?loadOriginalIchigoDownJ(job):null,
  job.arcadeVillageAirU===true?loadOriginalIchigoAirU(job):null,job.arcadeVillageJ3===true?loadOriginalIchigoGroundBisha(job):null,job.arcadeVillageJ3===true?loadOriginalStockBishaCutIn(job):null]);
 if(!base||job.arcadeVillageDownJ===true&&!isOriginalIchigoDownJ(arcadeDownJ)||job.arcadeVillageAirU===true&&!isOriginalIchigoAirU(arcadeAirU)||job.arcadeVillageJ3===true&&!isOriginalIchigoThirdJ(ichigoJ3)||job.arcadeVillageUpJ===true&&!isOriginalIchigoUpJCombat(arcadeUpJ)||job.arcadeVillageJ3===true&&(!isOriginalIchigoGroundBisha(arcadeBisha)||!isOriginalStockBishaCutIn(arcadeBishaCutIn))){for(const p of Object.values(base??{}))p.dispose?.();ichigoJ3?.dispose();arcadeGroundU?.dispose();arcadeJumpFx?.dispose();arcadeDashArt?.dispose();arcadeDashFx?.dispose();arcadeAirJ?.dispose();arcadeUpJ?.dispose();arcadeDownJ?.dispose();arcadeAirU?.dispose();arcadeBisha?.dispose();arcadeBishaCutIn?.dispose();return null;}
 return Object.freeze({...base,...(ichigoJ3?{ichigoJ3}:{}),...(arcadeGroundU?{arcadeGroundU}:{}),...(arcadeDashArt?{arcadeDashArt}:{}),...(arcadeDashFx?{arcadeDashFx}:{}),...(arcadeAirJ?{arcadeAirJ}:{}),...(arcadeUpJ?{arcadeUpJ}:{}),...(arcadeDownJ?{arcadeDownJ}:{}),...(arcadeAirU?{arcadeAirU}:{}),...(arcadeBisha?{arcadeBisha}:{}),...(arcadeBishaCutIn?{arcadeBishaCutIn}:{}),...(isVerifiedOriginalStockAirJumpFx(arcadeJumpFx)?{arcadeJumpFx}:{})});
}
