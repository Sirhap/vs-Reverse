import {readAizenFirstJHitVO} from "./stock-aizen-first-j.mjs";
import {readYinFirstJHitVO} from "./stock-yin-first-j.mjs";
import {readToushirouWanjieFirstJHitVO} from "./stock-toushirou-wanjie-first-j.mjs";
import {readIchigoXuhuaFirstJHitVO} from "./stock-ichigo-xuhua-first-j.mjs";
import {ownsOneTailAirJ,ownsOneTailAirU,stepOneTailNativeAir} from "./stock-arcade-naruto-one-tail-native-air.mjs";
import {startStockNarutoReplacement,ownsStockNarutoReplacement,stepStockNarutoReplacement,stockNarutoReplacementDone} from "./stock-naruto-replacement.mjs";
import {oneTailAirIAvailable,ownsOneTailAirI,stepOneTailAirI,readOneTailAirIHit} from "./stock-arcade-naruto-one-tail-air-i.mjs";
import {hasOneTailDashEntry,canSpendOneTailDash,stepOneTailDash} from "./stock-arcade-naruto-four-tail-dash.mjs";
import {oneSIChord,oneSIGrant,ownsOneSI,stepOneSI,applyOneSISteel,oneWIChord,oneWIGrant,ownsOneWI,oneIChord,oneIGrant,ownsOneI,stepOneI,readOneIHit} from "./stock-arcade-naruto-one-tail-i.mjs";
import {isOriginalNarutoOneTailThrow2} from "./original-naruto-one-tail-throw2.mjs";
import {isOriginalNarutoOneTailThrow1} from "./original-naruto-one-tail-throw1.mjs";
import {canEnterOneTailUpJ,stepOneTailUpJ,ownsOneTailUpJ,readOneTailUpJHit} from "./stock-arcade-naruto-one-tail-up-j.mjs";
import {canEnterOneTailDownJ,stepOneTailDownJ,ownsOneTailDownJ,readOneTailDownJHit} from "./stock-arcade-naruto-one-tail-down-j.mjs";
import {readChadAirHitVO} from "./stock-chad-air.mjs";
import {canEnterOneTailUpU,stepOneTailUpU,ownsOneTailUpU,readOneTailUpUHit} from "./stock-arcade-naruto-one-tail-up-u.mjs";
import {canEnterOneTailDownU,stepOneTailDownU,ownsOneTailDownU,readOneTailDownUHit} from "./stock-arcade-naruto-one-tail-down-u.mjs";
import {canEnterOneTailU,stepOneTailU,hasOneTailUToJGrant,readOneTailUHit,ownsOneTailU} from "./stock-arcade-naruto-one-tail-u.mjs";
import {enterNarutoYwGrantedFirstJ} from "./stock-naruto-yw-first-j.mjs";
import {isOneTailGuard,stepOneTailGuard,canEnterOneTailGuard,clearOneTailGuard,canEnterFourTailGuard,stepFourTailGuard,isFourTailGuard,clearFourTailGuard} from "./stock-arcade-naruto-four-tail-guard.mjs";
import {canEnterFourTailAirU,stepFourTailAirU} from "./stock-arcade-naruto-four-tail-air-u.mjs";
import {canEnterFourTailAirJ,stepFourTailAirJ} from "./stock-arcade-naruto-four-tail-air-j.mjs";
import {hasFourTailDashEntry,canSpendFourTailDash,isFourTailDashChord,stepFourTailDash} from "./stock-arcade-naruto-four-tail-dash.mjs";
import {isOriginalNarutoFourTailThrow2} from "./original-naruto-four-tail-throw2.mjs";
import {isOriginalNarutoFourTailThrow1} from "./original-naruto-four-tail-throw1.mjs";
import {canEnterFourTailSI,hasFourTailSIGrant,isFourTailSIChord,stepFourTailSI,readFourTailSIHit,applyFourTailSISuperSteel} from "./stock-arcade-naruto-four-tail-si.mjs";
import {canEnterFourTailI,hasFourTailIGrant,isFourTailIChord,stepFourTailI,spawnFourTailIBullet} from "./stock-arcade-naruto-four-tail-i.mjs";
import {canEnterFourTailWI,hasFourTailWIGrant,isFourTailWIChord,stepFourTailWI,readFourTailWIHit,applyFourTailWISuperSteel} from "./stock-arcade-naruto-four-tail-wi.mjs";
import {canEnterFourTailSJ,stepFourTailSJ,readFourTailSJHit} from "./stock-arcade-naruto-four-tail-sj.mjs";
import {canEnterFourTailWU,stepFourTailWU} from "./stock-arcade-naruto-four-tail-wu.mjs";
import {canEnterFourTailWJ,stepFourTailWJ} from "./stock-arcade-naruto-four-tail-wj.mjs";
import {canEnterFourTailU,stepFourTailU,spawnFourTailGroundShot} from "./stock-arcade-naruto-four-tail-u.mjs";
import {canEnterFourTailDownU,stepFourTailDownU} from "./stock-arcade-naruto-four-tail-down-u.mjs";
import {enterFourTailMovement,restoreFourTailRound,stepFourTailMovement,stepFourTailFirstJ,canEnterFourTailJump,stepFourTailJump} from "./stock-arcade-naruto-four-tail-form.mjs";
import {beginNarutoFourTail,stepNarutoFourTail,pollNarutoFourTail,ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {beginTransformedNarutoHurt,stepTransformedNarutoHurt} from "./stock-arcade-naruto-wankai-hurt.mjs";
import {beginNarutoWankai,stepNarutoWankai,readNarutoWankaiPoll,ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {enterTransformedNaruto,restoreTransformedNarutoRound,advanceTransformedNaruto,readTransformedNarutoJ} from "./stock-arcade-naruto-wankai-form.mjs";
import {readNarutoDownBishaCasterBody,hasNarutoDownBishaGrant,beginNarutoDownBishaCast,stepNarutoDownBishaCast,beginNarutoDownBishaSelfFly,stepNarutoDownBishaSelfFly} from "./stock-arcade-naruto-down-bisha-clock.mjs";
import {canEnterNarutoUpperBisha,stepNarutoUpperBisha} from "./stock-arcade-naruto-upper-bisha.mjs";
import {canEnterNarutoGroundBisha,stepNarutoGroundBisha} from "./stock-arcade-naruto-ground-bisha.mjs";
import {isOriginalNarutoThrow2} from "./original-naruto-throw2.mjs";
import {isOriginalNarutoThrow1} from "./original-naruto-throw1.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {isOriginalNarutoAirU} from "./original-naruto-air-u.mjs";
import {ownsArcadeNarutoAirU,canEnterArcadeNarutoAirU,stepArcadeNarutoAirU} from "./stock-arcade-naruto-air-u.mjs";
import {isOriginalNarutoAirJ} from "./original-naruto-air-j.mjs";
import {ownsArcadeNarutoAirJ,canEnterArcadeNarutoAirJ,stepArcadeNarutoAirJ} from "./stock-arcade-naruto-air-j.mjs";
import {startZhao3InterruptedHurt,stepInterruptedZhao3,ownsZhao3InterruptedHurt,startStockNarutoOrdinaryAirHurt,stepStockNarutoOrdinaryAirHurt,ownsStockNarutoOrdinaryAirHurt,startStockNarutoUryuuSkill2Hurt} from "./stock-naruto-zhao3-counter.mjs";
import {releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";
import {isOriginalNarutoZhao3} from "./original-naruto-zhao3.mjs";
import {canEnterArcadeNarutoZhao3,stepArcadeNarutoZhao3,isArcadeNarutoZhao3Motion} from "./stock-arcade-naruto-zhao3.mjs";
import {isOriginalNarutoDownU} from "./original-naruto-down-u.mjs";
import {canEnterNarutoDownU,advanceNarutoDownU,spawnNarutoDownShot} from "./stock-arcade-naruto-down-u.mjs";
import {isOriginalNarutoUpJ} from "./original-naruto-up-j.mjs";
import {canEnterNarutoUpJ,advanceNarutoUpJ} from "./stock-arcade-naruto-up-j.mjs";
// Original base Naruto #737 as the player on the opposite-faction SINGLE route.
// Reuse the already verified local movement, J1 and ground hurt callbacks; no
// Ichigo actor, animation, collision marker or sound may stand in for Naruto.
import {isOriginalNarutoDownJ} from "./original-naruto-down-j.mjs";
import {canEnterNarutoDownJ,advanceNarutoDownJ,applyNarutoGroundSteel} from "./stock-arcade-naruto-down-j.mjs";
import {isOriginalNarutoJChain,isOriginalNarutoJ4} from "./original-naruto-j-chain.mjs";
import {narutoChainEntry,stepNarutoJChain,hasOtherNarutoChainGrant} from "./stock-arcade-naruto-j-chain.mjs";
import {isOriginalNarutoGroundU} from "./original-naruto-ground-u.mjs";
import {narutoUAction,spawnNarutoGroundShot} from "./stock-arcade-naruto-ground-u.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {createLocalStockActor,makeLocalStockStep,applyLocalStockHurt,localStockDrawable} from "./local-duel-actors.mjs";
import * as narutoJ from "./stock-naruto-j.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {readStockGuardBody,stockGuardRearHit,applyStockGuardContact,stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isOriginalUryuuArrowCombat} from "./original-uryuu-arrow-combat.mjs";
import {ownsBleachArcadeTarget,readOwnedBleachArcadeTargetBody,isArcadeUryuuSkill1,isArcadeUryuuSkill2} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isStockArcadeKenpachiFourthStage,isStockArcadeFullHollowFifthStage,isStockArcadeToushirouSixthStage,isStockArcadeYinSeventhStage,isStockArcadeAizenEighthStage} from "./stock-arcade-bleach-ordinary-round-role.mjs";
import {readKenpachiFirstJHitVO} from "./stock-kenpachi-first-j.mjs";
import {isStockArcadeBankaiThirdStage} from "./stock-arcade-bleach-third-ordinary.mjs";
import {readIchigoWanjieFirstJHitVO} from "./stock-ichigo-wanjie-first-j.mjs";
import {isStockArcadeOppositeWinnerSecondStage} from "./stock-arcade-winner-flow.mjs";
import {readRenjiFirstJHitVO} from "./stock-renji-first-j.mjs";
import {readChadFirstJHitVO} from "./stock-chad-first-j.mjs";
import {readIchigoZeroFirstJHitVO} from "./stock-ichigo-zero-first-j.mjs";
import {sampleUryuuFirstArrow} from "./stock-uryuu-first-j.mjs";
import {sampleUryuuDownJ,sampleUryuuUpJ} from "./stock-uryuu-ground.mjs";
import {isOriginalUryuuGroundArrow,isOriginalUryuuDownJ,isOriginalUryuuUpJ} from "./original-stock-uryuu.mjs";
import {beginStockNarutoArcadeUryuuFly,moveStockNarutoArcadeUryuuFly,stepStockNarutoGroundUFly,isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
const f=Object.freeze,step=makeLocalStockStep({narutoJ,capabilities:f({p1:f(["ground-j1","guard","jump"])})});
const owned=new WeakMap(),terminal=new WeakMap(),renjiWallMelee=new WeakMap(),uryuuZhao1Hits=new WeakMap(),uryuuSkill1Hits=new WeakMap(),uryuuMeleeCredits=new WeakMap(),uryuuMeleeSpent=new WeakSet();
export function claimArcadeRenjiSecondCpuWallMelee(result,{mission,entry,resources,receipts,attacker,victim}={}){
 const v=renjiWallMelee.get(result);
 if(!v||v.mission!==mission||v.entry!==entry||v.attacker!==attacker||v.victim!==victim||!ownsBleachArcadeTarget(attacker,{mission,entry,resources,receipts}))return false;
 renjiWallMelee.delete(result);return true;
}
export const claimArcadeNarutoFatal=(hit,{mission,entry,resources,receipts,attacker,victim}={})=>{const v=terminal.get(hit);if(v?.mission!==mission||v.entry!==entry||v.attacker!==attacker||v.victim!==victim||!ownsBleachArcadeTarget(attacker,{mission,entry,resources,receipts}))return false;terminal.delete(hit);return true;};
const isRenjiSecond=m=>isStockArcadeOppositeWinnerSecondStage(m)&&m.p2.fighter==="renji";
const role=(a,m)=>a?.id==="naruto"&&a.slot==="p1"&&(a.actorSymbol===737||a.actorSymbol===1858&&ownsNarutoFourTail(a.fourHandoff??a.bishaState,a.fourPack)||a.actorSymbol===1302&&ownsNarutoWankai(a.formHandoff??a.bishaState,a.wankaiPack))&&(isStockArcadeBleachFirstStage(m)||a.actorSymbol===737&&(isRenjiSecond(m)||isStockArcadeBankaiThirdStage(m)||isStockArcadeKenpachiFourthStage(m)||isStockArcadeFullHollowFifthStage(m)||isStockArcadeToushirouSixthStage(m)||isStockArcadeYinSeventhStage(m)||isStockArcadeAizenEighthStage(m)));
const source=(a,m)=>owned.get(a)===m&&role(a,m);
export const isArcadeNarutoPlayer=source;
export const isArcadeNarutoPlayerUryuuFly=(a,m)=>source(a,m)&&a.actorSymbol===737&&["naruto-uryuu-zhao1-fly","naruto-uryuu-skill1-fly"].includes(a.active)&&
 isStockNarutoGroundUFlyState(a.groundUFly)&&a.frame===a.groundUFly.frame;
export const isArcadeNarutoPlayerUryuuZhao1Fly=(a,m)=>isArcadeNarutoPlayerUryuuFly(a,m)&&a.active==="naruto-uryuu-zhao1-fly";
export function claimArcadeNarutoUryuuFly(a,h,stage){
 const r=uryuuZhao1Hits.get(h)??uryuuSkill1Hits.get(h);
 if(!r||r.victim!==a||r.stage!==stage||!source(a,r.mission)||!ownsBleachArcadeTarget(r.attacker,r)||
  !(r.arrow?r.attacker.uryuuArrows?.includes(r.arrow):isArcadeUryuuSkill1(r.attacker,r.mission)&&!r.attacker.uryuuSkill1Hit)||h.hpBefore!==a.hp||h.hpAfter!==a.hp-130||h.hpAfter<=0)return false;
 uryuuZhao1Hits.delete(h);uryuuSkill1Hits.delete(h);return true;
}
// The original F2 #737 BDMN depth32/#9 retains its exact F1 matrix
// (26443,0,0,72356,-245,-416) throughout F54..78, including the nested
// air poses; the owned movement state, not merely a matching frame, is required.
export function isArcadeNarutoPlayerJump(a,m){const j=a?.move?.jumpState;return !!(source(a,m)&&a.pose==="jump"&&(j?.fighter==="naruto"&&a.actorSymbol===737&&a.frame>=54&&a.frame<=78||j?.fighter==="naruto_yw"&&a.active==="naruto-yw-jump"&&a.actorSymbol===1302&&a.frame>=55&&a.frame<=80||j?.fighter==="naruto_sw"&&a.active==="naruto-sw-jump"&&a.actorSymbol===1858&&a.frame>=48&&a.frame<80)&&j.frame===a.frame&&j.actionState===a.actionState&&["windup","rise","midair","descent","fall","drop","landing"].includes(j.phase));}
export function isArcadeNarutoPlayerZhao3(a,m){return !!(source(a,m)&&a.active==="naruto-zhao3"&&isArcadeNarutoZhao3Motion(a.zhao3State,m)&&a.zhao3State.frame===a.frame);}
export const isArcadeNarutoPlayerAirU=(a,m)=>source(a,m)&&a.active==="naruto-air-u"&&ownsArcadeNarutoAirU(a.airUState,m)&&a.airUState.frame===a.frame;
export const isArcadeNarutoPlayerAirJ=(a,m)=>source(a,m)&&a.active==="naruto-air-j"&&ownsArcadeNarutoAirJ(a.airJState,m)&&a.airJState.frame===a.frame;
export const isArcadeNarutoPlayerInterrupted=(a,m)=>source(a,m)&&a.active==="zhao3-interrupted"&&ownsZhao3InterruptedHurt(a);
export const isArcadeNarutoPlayerOrdinaryAirHurt=(a,m)=>source(a,m)&&ownsStockNarutoOrdinaryAirHurt(a);
const seal=(a,m)=>{const s=f(a);owned.set(s,m);return s;};
export function beginArcadeNarutoPlayer(mission,position,hp=1000){
 if(!(isStockArcadeBleachFirstStage(mission)||isRenjiSecond(mission)||isStockArcadeBankaiThirdStage(mission)||isStockArcadeKenpachiFourthStage(mission)||isStockArcadeFullHollowFifthStage(mission)||isStockArcadeToushirouSixthStage(mission)||isStockArcadeYinSeventhStage(mission)||isStockArcadeAizenEighthStage(mission))||position?.slot!=="p1"||!Number.isFinite(hp)||hp<=0)return null;
 return seal({...createLocalStockActor("naruto",position),actorSymbol:737,heavy:3,hp,hpMax:hp,qi:0,energyMax:100,energyCooldown:0,energyOverLoad:false,fzqi:100,attackRate:1,inAir:false,isFighter:true,isAlive:true,isAllowBeHit:true,canBeHit:true},mission);
}
export function readArcadeNarutoPlayerBody(a,mission){
 if(!source(a,mission)||a.cachedBodyFrame!==a.frame)return null;
 if(isArcadeNarutoPlayerUryuuFly(a,mission)){
  const row=readNarutoSecondJTargetBody(a.frame);return row?f(stockSecondJWorldRect(row,a)):null;
 }
 if(a.active==="naruto-wankai"||a.active==="naruto-four-tail-wankai")return null;
 if(a.active==="naruto-yw-guard"){const r=isOneTailGuard(a)&&a.formGuard.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-guard"){const r=isFourTailGuard(a)&&a.fourGuard.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-air-j"||a.active==="naruto-yw-air-u"){const r=(ownsOneTailAirJ(a,mission)||ownsOneTailAirU(a,mission))&&a.oneAirPack.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-air-u"){const r=a.fourAirU?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-air-j"){const r=a.fourAirJ?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-jump"){const r=a.fourJump?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-dash"){const r=a.formDash?.bodyArea(a.frame,a.x,a.y,a.facing);return r?f({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height}):null;}
 if(a.active==="naruto-sw-dash"){const r=a.fourDash?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(["naruto-sw-throw1","naruto-sw-throw2"].includes(a.active)){const r=(a.active==="naruto-sw-throw2"?a.fourThrow2:a.fourThrow1)?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-si"){const r=a.fourSI?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-i"){const r=a.fourI?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-si"){const r=ownsOneSI(a,mission)&&a.formSI.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-air-i"){const r=ownsOneTailAirI(a,mission)&&a.formWI.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-wi"){const r=ownsOneWI(a,mission)&&a.formWI.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-i"){const r=ownsOneI(a,mission)&&a.formI.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-wi"){const r=a.fourWI?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-sj"){const r=a.fourSJ?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-wu"){const r=a.fourWU?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-wj"){const r=a.fourWJ?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-u"){const r=a.fourU?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-down-u"){const r=a.fourDownU?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-sw-j"){const r=(a.formCut===4?a.fourJ4:a.fourJ)?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.actorSymbol===1858){const r=a.fourMotion?.bodyArea(a.frame,a.x,a.y,a.facing);return r?f({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height}):null;}
 if(a.active==="naruto-yw-up-u"){const r=ownsOneTailUpU(a,mission)&&a.formUpU.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-throw2"){const r=isOriginalNarutoOneTailThrow2(a.formThrow2)&&a.formThrow2.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-throw1"){const r=isOriginalNarutoOneTailThrow1(a.formThrow1)&&a.formThrow1.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-up-j"){const r=ownsOneTailUpJ(a,mission)&&a.formUpJ.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-down-j"){const r=ownsOneTailDownJ(a,mission)&&a.formDownJ.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-down-u"){const r=ownsOneTailDownU(a,mission)&&a.formDownU.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-u"){const r=ownsOneTailU(a,mission)&&a.formU.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.active==="naruto-yw-chain"){const r=a.formChain?.frame(a.frame)?.body;return r?f(stockSecondJWorldRect(r,a)):null;}
 if(a.actorSymbol===1302){const r=(a.active==="naruto-yw-hurt"?a.formReactions:a.active==="naruto-yw-j"?a.formJMedia:a.formMotion)?.bodyArea(a.frame,a.x,a.y,a.facing);return r?f({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height}):null;}
 const local=a.active==="naruto-down-bisha"?readNarutoDownBishaCasterBody(a.bishaState):["naruto-ground-bisha","naruto-upper-bisha"].includes(a.active)?a.bishaState?.body:a.active==="naruto-throw2"?a.throw2Body:a.active==="naruto-throw1"?a.throw1Body:a.active==="naruto-air-u"?a.airUBody:a.active==="naruto-air-j"?a.airJBody:a.active==="naruto-zhao3"?a.zhao3Body:a.active==="naruto-down-u"?a.downUBody:a.active==="naruto-up-j"?a.upJBody:a.active==="naruto-down-j"?a.downJBody:a.active==="naruto-j-chain"?a.chainBody:a.active==="naruto-u"?a.uBody:isArcadeNarutoPlayerJump(a,mission)?readNarutoSecondJTargetBody(1):a.active==="guard"?readStockGuardBody(a.frame):(a.active==="hurt"||a.active==="zhao3-interrupted"||isArcadeNarutoPlayerOrdinaryAirHurt(a,mission)||a.active==="ground-u-guard-break")?readNarutoSecondJTargetBody(a.frame):
  readStockFirstJFrame("naruto",a.frame)?.body??(a.pose==="walk"&&a.frame>=10&&a.frame<=23?readStockFirstJFrame("naruto",1).body:null);
 return local?stockSecondJWorldRect(local,a):null;
}
export function stepArcadeNarutoPlayer(a,mission,opponent,input,context){
 const pack=context?.resources?.p1?.narutoFormReplacement;
 if(source(a,mission)&&a.actorSymbol===1302&&a.active==="naruto-yw-hurt"&&a.grounded&&!a.inAir&&!a.narutoReplacement&&context.actionEnabled!==false&&input.assist){
  const n=stepTransformedNarutoHurt(a,context);
  const replacement=n&&startStockNarutoReplacement(pack,{...a,comicType:1,x:n.x,y:n.y},input,a.formHurtHistory,{speedPlus:context.speedPlus??.5});
  if(replacement){
   const camera={zoom:context.camera.zoom,autoZoomMin:1,screenRect:context.camera.targetRect},m=resolveStagePosition({...n,x:n.x+replacement.deltaX,isFighter:true},{stage:context.stage,camera}),facing=m.x<opponent.x?1:-1,w=createStockWalk("naruto_yw",{...m,facing});
   const next={...m,...w,id:a.id,active:"naruto-yw-move",pose:"idle",actionLabel:"站立",actionState:0,frame:1,formChild:2,formWalk:w,move:null,formHurtHistory:null,narutoReplacement:replacement,
    qi:replacement.paidQi,energy:replacement.paidEnergy,energyOverLoad:replacement.overload,energyCooldown:23,fzqi:Math.min(100,n.fzqi+.2),justDefenseFrames:6,hitGap:0,canBeHit:true,isAllowBeHit:true,justFormHurtResume:false,cachedBodyFrame:1};
   return f({boundary:null,actor:seal(next,mission)});
  }
 }
 let r=stepArcadeNarutoPlayerOwned(a,mission,opponent,input,context);
 if(r?.actor&&a.narutoReplacement&&!a.narutoReplacement.hold&&ownsStockNarutoReplacement(pack,a.narutoReplacement)){
  const n=stepStockNarutoReplacement(pack,a.narutoReplacement,{effectAnimation:context.animation,fighterAnimation:context.animation});r=f({...r,actor:seal({...r.actor,narutoReplacement:stockNarutoReplacementDone(n)?null:n,...(n.reenable?{canBeHit:true,isAllowBeHit:true,hitGap:0}:{})},mission)});
 }

 if(r?.actor?.active==="naruto-sw-move"&&r.actor.frame===1&&(a.active!=="naruto-sw-move"||a.pose==="walk"&&r.actor.pose==="idle"))return f({...r,actor:seal({...r.actor,justDefenseFrames:6},mission)});
 return r;
}
function stepArcadeNarutoPlayerOwned(a,mission,opponent,input,context){
 if(!source(a,mission)||!opponent||opponent.id!==mission.p2.fighter||!context?.stage)return null;
 if(isArcadeNarutoPlayerUryuuFly(a,mission)){
  const camera={zoom:context.camera.zoom,autoZoomMin:1,screenRect:context.camera.targetRect};
  const {state,receipt}=stepStockNarutoGroundUFly(a.groundUFly,{animation:context.animation,camera,speedPlus:context.speedPlus??.5});
  const gained=context.animation?stepStockGuardEnergyAnimation(a):a,next={...gained,...state,groundUFly:state,groundUFlyEvents:receipt?.events??f([]),
   pose:state.phase==="idle"?"idle":"ground-u-fly",isAllowBeHit:state.canBeHit,fzqi:Math.min(100,a.fzqi+(context.animation?.2:0))};
  if(state.phase!=="idle"||state.justHurtResume)return f({boundary:null,actor:seal(next,mission)});
  const neutral=createLocalStockActor("naruto",{slot:"p1",x:state.x,y:state.y,facing:state.facing});
  return f({boundary:null,actor:seal({...next,...neutral,hp:state.hp,hpMax:a.hpMax,energy:gained.energy,energyMax:gained.energyMax,
   energyCooldown:gained.energyCooldown,energyOverLoad:gained.energyOverLoad,qi:a.qi,fzqi:next.fzqi,attackRate:a.attackRate,
   groundUFly:null,groundUFlyEvents:f([]),justDefenseFrames:6,canBeHit:true,isAllowBeHit:true},mission)});
 }
 if((a.actorSymbol===1858||a.actorSymbol===1302&&a.active==="naruto-yw-jump")&&a.justFormHurtResume&&context.animation)a=seal({...a,justFormHurtResume:false,canBeHit:true,isAllowBeHit:true},mission);
 const fp=context.resources?.p1?.narutoFourTail,four=pollNarutoFourTail(a,input,context.actionEnabled!==false);
 if(a.active==="naruto-four-tail-wankai"||four==="start"){
  const s=a.active==="naruto-four-tail-wankai"?stepNarutoFourTail(a.bishaState,context):beginNarutoFourTail({pack:fp,actor:a,mission,resources:context.resources,receipts:context.receipts,keys:input,enabled:true});
  if(!s)return f({boundary:"naruto-four-tail-source",actor:a});
  const v=s.phase==="idle"?enterFourTailMovement({...a,fourWinner:context.resources.p1.narutoFourWinner},s,context.resources.p1.narutoFourMotion):{...a,...s,active:"naruto-four-tail-wankai",pose:"wankai",actionLabel:s.outer===3?"万解":"开场",bishaState:s,fourPack:fp,canBeHit:false,cachedBodyFrame:null,vecX:0,vecY:0};
  return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-four-tail-form",actor:a});
 }
 if(four==="consume")input={};
 if(a.actorSymbol===1858||a.actorSymbol===1302){
  const one=a.actorSymbol===1302,prefix=one?"naruto-yw":"naruto-sw",throwing=a.active===prefix+"-throw1"||a.active===prefix+"-throw2",free=context.actionEnabled!==false&&a.active===prefix+"-move"&&a.actionState===0&&a.alive&&a.grounded&&!a.inAir&&["idle","walk"].includes(a.pose)&&(input.left||input.right);
  const directional1=free&&(input.attack||context.catch1Buffered),directional2=free&&(input.skill||context.catch2Buffered),directional=directional1||directional2,second=(a.active===prefix+"-throw2"||!throwing&&directional2&&(context.catch2Buffered===true&&context.catch1Buffered!==true||!directional1)),kind=second?2:1,name=prefix+"-throw"+kind,boundary=(one?"naruto-one-tail-throw":"naruto-four-tail-throw")+kind,buffer=second?context.catch2Buffered:context.catch1Buffered;
  if(throwing||directional){
   const camera={zoom:context.camera.zoom,autoZoomMin:1,screenRect:context.camera.targetRect},moved=advanceStockWalkPosition(resolveStagePosition(a,{stage:context.stage,camera}),{speedPlus:context.speedPlus??.5});
   const rect=b=>b?{x:b.left,y:b.top,width:b.right-b.left,height:b.bottom-b.top}:null,body=readArcadeNarutoPlayerBody(a,mission);
   const self=body&&{...body,left:body.left+moved.x-a.x,right:body.right+moved.x-a.x},target=context.downJTargetBody;
   if(!throwing&&buffer===undefined)return f({boundary:boundary+"-buffer",actor:a});
   if(!throwing&&buffer&&target===undefined)return f({boundary:boundary+"-body",actor:a});
   if(!throwing&&buffer){
    const authority={mission,entry:context.resources?.p2?.stageTwo,resources:context.resources,receipts:context.receipts};
    if(!ownsBleachArcadeTarget(opponent,authority))return f({boundary:boundary+"-source",actor:a});
    const signed=readOwnedBleachArcadeTargetBody(opponent,authority);
    if(!!signed!==!!target||signed&&["left","right","top","bottom"].some(k=>signed[k]!==target[k]))return f({boundary:boundary+"-body",actor:a});
   }
   const eligible=!throwing&&buffer===true&&stockJAllowsCatch(moved,{attackerBody:rect(self),targetBody:rect(target),targetY:opponent.y,targetActionState:opponent.actionState});
   if(throwing||eligible){
    const p=one?(second?context.resources?.p1?.narutoFormThrow2:context.resources?.p1?.narutoFormThrow1):second?context.resources?.p1?.narutoFourThrow2:context.resources?.p1?.narutoFourThrow1,qualified=one?(second?isOriginalNarutoOneTailThrow2:isOriginalNarutoOneTailThrow1):second?isOriginalNarutoFourTailThrow2:isOriginalNarutoFourTailThrow1,packKey=one?(second?"formThrow2":"formThrow1"):second?"fourThrow2":"fourThrow1";
    if(!qualified(p)||throwing&&a[packKey]!==p||!throwing&&(!ownsBleachArcadeTarget(opponent,{mission,entry:context.resources?.p2?.stageTwo,resources:context.resources,receipts:context.receipts})||a.y!==context.stage.playerBottom||opponent.y!==context.stage.playerBottom||a.isTouchSide||opponent.isTouchSide))return f({boundary:boundary+"-source",actor:a});
    const start=one?(second?463:438):second?565:542,frame=(throwing?a.frame:start)+Number(context.animation),idle=frame===(one?(second?482:453):second?584:556),row=idle?null:p.frame(frame);
    if(!idle&&!row)return f({boundary:boundary+"-frame",actor:a});
    const e=context.animation?stepStockGuardEnergyAnimation({...moved,actionState:11}):moved,hitGap=Math.max(0,(a.hitGap??0)-Number(context.animation));
    return f({boundary:null,actor:seal({...e,active:idle?prefix+"-move":name,pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"摔"+kind,actionState:idle?0:11,vecX:0,vecY:0,dampingX:0,dampingY:0,
      qi:Math.min(300,a.qi+Number(context.animation&&frame===start+1)*(second?20:10)),fzqi:Math.min(100,a.fzqi+(context.animation?.2:0)),cachedBodyFrame:context.animation?(idle?1:frame):a.cachedBodyFrame,hitGap,canBeHit:hitGap===0,isAllowBeHit:hitGap===0,
      [packKey]:p,formWalk:idle?createStockWalk(one?"naruto_yw":"naruto_sw",e):a.formWalk,formChild:0,formCut:0,formCue:null},mission)});
   }
   if((second?input.skill:input.attack)&&!input.up&&!input.down&&!input.jump)input={...input,left:false,right:false};
  }
 }
 if(a.actorSymbol===1302){const v=stepOneTailNativeAir(a,mission,input,context);if(v!==undefined)return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-one-tail-native-air-source",actor:a});if(a.active==="naruto-yw-jump"&&a.inAir&&a.oneAirSpent)input={...input,attack:false,skill:false};}
 if(a.active==="naruto-yw-air-i"||oneTailAirIAvailable(a)&&context.actionEnabled!==false&&input.super&&!input.attack&&!input.skill&&a.qi>=100){
  const v=stepOneTailAirI(a,mission,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-one-tail-air-i-source",actor:a});
 }
 if(a.active==="naruto-yw-jump"&&input.super&&(a.qi<100||!oneTailAirIAvailable(a)))input={...input,super:false};
 // setMoveAction omits bishaSUPER but keeps defense; a down+I chord while walking first enters guard without paying.
 if(a.actorSymbol===1302&&a.active==="naruto-yw-move"&&a.pose==="walk"&&oneSIChord(input)&&!input.up)input={...input,super:false};
 if(a.active==="naruto-yw-si"||oneSIGrant(a)&&oneSIChord(input)&&context.actionEnabled!==false&&a.qi>=300){const v=stepOneSI(a,mission,input,context);return v?f({boundary:null,actor:seal(isOneTailGuard(a)?clearOneTailGuard(v):v,mission)}):f({boundary:"naruto-one-tail-si-source",actor:a});}
 if(oneSIGrant(a)&&oneSIChord(input)&&a.qi<300&&!(input.up&&oneWIGrant(a)))input={...input,super:false};
 if(a.active==="naruto-yw-wi"||oneWIGrant(a)&&oneWIChord(input)&&context.actionEnabled!==false&&a.qi>=100){const v=stepOneI(a,mission,input,context,true);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-one-tail-wi-source",actor:a});}
 if(oneWIGrant(a)&&oneWIChord(input)&&a.qi<100)input={...input,super:false};
 if(a.active==="naruto-yw-i"||oneIGrant(a)&&oneIChord(input)&&context.actionEnabled!==false&&a.qi>=100){const v=stepOneI(a,mission,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-one-tail-i-source",actor:a});}
 if(oneIGrant(a)&&oneIChord(input)&&a.qi<100)input={...input,super:false};
 if(a.active==="naruto-sw-si"||canEnterFourTailSI(a,input,context.actionEnabled!==false)){const v=stepFourTailSI(a,mission,input,context);return v?f({boundary:null,actor:seal(isFourTailGuard(a)?clearFourTailGuard(v):v,mission)}):f({boundary:"naruto-four-tail-si-source",actor:a});}
 if(a.actorSymbol===1858&&a.qi<300&&hasFourTailSIGrant(a)&&isFourTailSIChord(input))input={...input,super:false,down:false};
 if(a.active==="naruto-sw-i"||canEnterFourTailI(a,input,context.actionEnabled!==false)){const v=stepFourTailI(a,mission,input,context);if(!v)return f({boundary:"naruto-four-tail-i-source",actor:a});const actor=seal(v,mission);const fire=actor.bishaState&&[631,637,643].includes(actor.bishaState.cueFrame);const shot=fire?spawnFourTailIBullet(v.fourI,actor,mission):null;return fire&&!shot?f({boundary:"naruto-four-tail-i-shot",actor:a}):f({boundary:null,actor,shot});}
 if(a.actorSymbol===1858&&a.qi<100&&hasFourTailIGrant(a)&&isFourTailIChord(input))input={...input,super:false};
 if(a.active==="naruto-sw-wi"||canEnterFourTailWI(a,input,context.actionEnabled!==false)){const v=stepFourTailWI(a,mission,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-four-tail-wi-source",actor:a});}
 if(a.actorSymbol===1858&&a.qi<100&&hasFourTailWIGrant(a)&&isFourTailWIChord(input))input={...input,super:false};
 if(a.actorSymbol===1302&&a.active==="naruto-yw-jump"&&input.dash&&(!isFourTailDashChord(input)||!hasOneTailDashEntry(a)||!canSpendOneTailDash(a)))input={...input,dash:false};
 if(a.actorSymbol===1302&&hasOneTailDashEntry(a)&&isFourTailDashChord(input)&&!canSpendOneTailDash(a))input={...input,dash:false};
 if(a.actorSymbol===1858&&hasFourTailDashEntry(a)&&isFourTailDashChord(input)&&!canSpendFourTailDash(a))input={...input,dash:false};
 if(a.active==="naruto-yw-dash"||context.actionEnabled!==false&&hasOneTailDashEntry(a)&&isFourTailDashChord(input)){const v=stepOneTailDash(a,mission,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-one-tail-dash-source",actor:a});}
 if(a.active==="naruto-sw-dash"||context.actionEnabled!==false&&hasFourTailDashEntry(a)&&isFourTailDashChord(input)){const v=stepFourTailDash(a,mission,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-four-tail-dash-source",actor:a});}
 if(a.active==="naruto-sw-sj"||canEnterFourTailSJ(a,input,context.actionEnabled!==false)){const v=stepFourTailSJ(a,opponent,input,context,{mission,entry:context.resources?.p2?.stageTwo,resources:context.resources,receipts:context.receipts,pack:context.resources?.p1?.narutoFourSJ});return v?f({boundary:null,actor:seal({...v,...(isFourTailGuard(a)?clearFourTailGuard(v):{}),sjSource:v.active==="naruto-sw-sj"?v:null},mission)}):f({boundary:"naruto-four-tail-sj-source",actor:a});}
 if(a.active==="naruto-sw-down-u"||canEnterFourTailDownU(a,input,context.actionEnabled!==false)){const v=stepFourTailDownU(a,input,context);return v?f({boundary:null,actor:seal(isFourTailGuard(a)?clearFourTailGuard(v):v,mission)}):f({boundary:"naruto-four-tail-down-u-source",actor:a});}
 if(a.active==="naruto-sw-wu"||canEnterFourTailWU(a,input,context.actionEnabled!==false)){const v=stepFourTailWU(a,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-four-tail-wu-source",actor:a});}
 if(a.active==="naruto-sw-wj"||canEnterFourTailWJ(a,input,context.actionEnabled!==false)){const v=stepFourTailWJ(a,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-four-tail-wj-source",actor:a});}
 if(a.active==="naruto-sw-u"||canEnterFourTailU(a,input,context.actionEnabled!==false)){const v=stepFourTailU(a,input,context);if(!v)return f({boundary:"naruto-four-tail-u-source",actor:a});const actor=seal(v,mission);return f({boundary:null,actor,shot:v.fourUFire?spawnFourTailGroundShot(v.fourU,actor,mission):null});}
 if(a.active==="naruto-sw-guard"||canEnterFourTailGuard(a,input,context.actionEnabled!==false)){const v=stepFourTailGuard(a,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-four-tail-guard-source",actor:a});}
 if(a.active==="naruto-sw-air-u"||canEnterFourTailAirU(a,input,context.actionEnabled!==false,mission)){const v=stepFourTailAirU(a,mission,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-four-tail-air-u-source",actor:a});}
 if(a.active==="naruto-sw-air-j"||canEnterFourTailAirJ(a,input,context.actionEnabled!==false)){const v=stepFourTailAirJ(a,mission,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-four-tail-air-j-source",actor:a});}
 if(a.active==="naruto-sw-jump"&&a.inAir&&a.fourAirSpent&&(input.attack||input.skill))input={...input,attack:false,skill:false};
 if(a.active==="naruto-sw-jump"||canEnterFourTailJump(a,input,context.actionEnabled!==false)){const v=stepFourTailJump(a,opponent,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-four-tail-jump-source",actor:a});}
 if(a.active==="naruto-sw-j"||a.active==="naruto-sw-move"&&context.actionEnabled!==false&&input.attack){const v=stepFourTailFirstJ(a,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-four-tail-j-grant",actor:a});}
 if(a.active==="naruto-sw-move"){const v=stepFourTailMovement(a,opponent,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-four-tail-form-action",actor:a});}
 if(a.active==="naruto-yw-hurt"||a.active==="naruto-sw-hurt"){const next=stepTransformedNarutoHurt(a,context);return next?f({boundary:null,actor:seal(next,mission)}):f({boundary:"naruto-wankai-hurt-physics",actor:a});}
 if(a.active==="naruto-yw-up-u"||canEnterOneTailUpU(a,input,context.actionEnabled!==false)){const next=stepOneTailUpU(a,mission,input,context);return next?f({boundary:null,actor:seal(next,mission)}):f({boundary:"naruto-one-tail-up-u-source",actor:a});}
 if(a.active==="naruto-yw-up-j"||canEnterOneTailUpJ(a,input,context.actionEnabled!==false)){const next=stepOneTailUpJ(a,mission,opponent,input,context);return next?f({boundary:null,actor:seal(next,mission)}):f({boundary:"naruto-one-tail-up-j-source",actor:a});}
 if(a.active==="naruto-yw-down-j"||canEnterOneTailDownJ(a,input,context.actionEnabled!==false)){const next=stepOneTailDownJ(a,mission,input,context);return next?f({boundary:null,actor:seal(isOneTailGuard(a)?clearOneTailGuard(next):next,mission)}):f({boundary:"naruto-one-tail-down-j-source",actor:a});}
 if(a.active==="naruto-yw-down-u"||canEnterOneTailDownU(a,input,context.actionEnabled!==false)){const next=stepOneTailDownU(a,mission,input,context);return next?f({boundary:null,actor:seal(isOneTailGuard(a)?clearOneTailGuard(next):next,mission)}):f({boundary:"naruto-one-tail-down-u-source",actor:a});}
 if(a.active==="naruto-yw-u"&&context.actionEnabled!==false&&hasOneTailUToJGrant(a,mission)&&input.attack){
  const j=enterNarutoYwGrantedFirstJ(a,input,mission,a.x);if(j){const next=advanceTransformedNaruto({...a,active:"naruto-yw-j",formJ:j,formUState:null},opponent,input,context);return next?f({boundary:null,actor:seal(next,mission)}):f({boundary:"naruto-one-tail-u-j",actor:a});}}
 if(a.active==="naruto-yw-u"||canEnterOneTailU(a,input,context.actionEnabled!==false)){const next=stepOneTailU(a,mission,input,context);return next?f({boundary:null,actor:seal(next,mission)}):f({boundary:"naruto-one-tail-u-source",actor:a});}
 if(a.active==="naruto-yw-guard"||canEnterOneTailGuard(a,input,context.actionEnabled!==false)){const v=stepOneTailGuard(a,input,context);return v?f({boundary:null,actor:seal(v,mission)}):f({boundary:"naruto-one-tail-guard-source",actor:a});}
 if(["naruto-yw-move","naruto-yw-j","naruto-yw-jump","naruto-yw-chain"].includes(a.active)){const next=advanceTransformedNaruto(a,opponent,input,context);return next?f({boundary:null,actor:seal(next,mission)}):f({boundary:"naruto-wankai-form-action",actor:a});}
 const transform=context.resources?.p1?.narutoWankai,poll=readNarutoWankaiPoll(a,input,context.actionEnabled!==false);
 if(a.active==="naruto-wankai"||poll==="start"){
  const s=a.active==="naruto-wankai"?stepNarutoWankai(a.bishaState,context):beginNarutoWankai({pack:transform,actor:a,mission,resources:context.resources,receipts:context.receipts,input,actionEnabled:true});
  if(!s)return f({boundary:"naruto-wankai-source",actor:a});
  const next=s.phase==="idle"?enterTransformedNaruto(a,s,context.resources.p1.narutoFormMotion,context.resources.p1.narutoFormJ,context.resources.p1.narutoFormHurt,context.resources.p1.narutoFormChain):{...a,...s,active:"naruto-wankai",pose:"wankai",actionLabel:s.outer===2?"万解":"开场",bishaState:s,wankaiPack:transform,canBeHit:false,cachedBodyFrame:null,vecX:0,vecY:0};
  return next?f({boundary:null,actor:seal(next,mission)}):f({boundary:"naruto-wankai-form",actor:a});
 }
 if(poll==="consume")input={};
 if(isArcadeNarutoPlayerOrdinaryAirHurt(a,mission)){
  const next=stepStockNarutoOrdinaryAirHurt(a,context);
  return next?f({boundary:null,actor:seal(context.animation?{...stepStockGuardEnergyAnimation(next),fzqi:Math.min(100,a.fzqi+.2)}:next,mission)}):f({boundary:"naruto-ordinary-air-hurt",actor:a});
 }
 if(isArcadeNarutoPlayerInterrupted(a,mission)){
  const next=stepInterruptedZhao3(a,context);
  return f({boundary:null,actor:seal(context.animation?stepStockGuardEnergyAnimation(next):next,mission)});
 }
 if(a.active==="move"&&a.zhao3HurtResume&&context.animation)a=seal(releaseNarutoZhao3HurtResume(a,true),mission);
 const u=context.narutoGroundU,held=context.actionEnabled!==false,chain=context.narutoChain;
 if(a.active==="naruto-down-bisha-self"){
  const r=stepNarutoDownBishaSelfFly(a.superFly,{...context,camera:{zoom:context.camera.zoom,screenRect:context.camera.targetRect}});if(!r)return f({boundary:"naruto-down-bisha-self",actor:a});
  const s=r.state;if(s.phase==="idle"){const neutral=createLocalStockActor("naruto",{...a,x:s.x,y:s.y});return f({boundary:null,actor:seal({...a,...neutral,hp:a.hp,qi:a.qi,fzqi:a.fzqi,superFly:null,bishaState:null},mission)});}
  return f({boundary:null,actor:seal({...a,...s,active:a.active,qi:a.qi,superFly:s,superFloorEvents:r.receipt.events},mission)});
 }
 if(a.active==="naruto-down-bisha"||held&&hasNarutoDownBishaGrant(a)&&a.qi===300&&input.super&&input.down){
  const prior=a.active==="naruto-down-bisha"?a.bishaState:null,p=context.narutoDownBisha;
  const s=prior?stepNarutoDownBishaCast(prior,opponent,context):beginNarutoDownBishaCast({pack:p,mission,resources:context.resources,receipts:context.receipts,actor:a,target:opponent,input,actionEnabled:held});
  if(!s)return f({boundary:"naruto-down-bisha-source",actor:a});
  if(s.phase==="self-fly"){const r=beginNarutoDownBishaSelfFly(s);if(!r)return f({boundary:"naruto-down-bisha-self",actor:a});return f({boundary:null,actor:seal({...a,...r.state,qi:a.qi,active:"naruto-down-bisha-self",superFly:r.state,bishaState:s,superFloorEvents:r.receipt.events},mission)});}
  return f({boundary:null,actor:seal({...a,...s,qi:prior?a.qi:s.qi,active:"naruto-down-bisha",pose:"attack",actionLabel:"超必杀",actionGrants:f({}),defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null,bishaState:s,cachedBodyFrame:s.frame,grounded:!s.inAir},mission)});
 }
 if(held&&a.active==="move"&&input.super&&input.down&&a.qi<300)input={...input,super:false};

 if(held&&a.active==="move"&&a.grounded&&a.actionState===0&&input.super&&a.qi<100&&!input.down&&!input.attack&&!input.skill&&!input.assist&&!input.jump&&!input.dash)input={...input,super:false};
 const upper=a.active==="naruto-upper-bisha"||canEnterNarutoUpperBisha(a,input,held);
 if(upper||a.active==="naruto-ground-bisha"||canEnterNarutoGroundBisha(a,input,held)){
  const prior=["naruto-ground-bisha","naruto-upper-bisha"].includes(a.active)?a.bishaState:null;
  const s=(upper?stepNarutoUpperBisha:stepNarutoGroundBisha)(upper?context.narutoUpperBisha:context.narutoGroundBisha,mission,a,prior,{...context,input,enabled:held,justHit:context.bishaJustHit});
  if(!s)return f({boundary:upper?"naruto-upper-bisha-source":"naruto-ground-bisha-source",actor:a});
  const e=context.animation&&!prior?.casterOnly?stepStockGuardEnergyAnimation(a):a;
  if(s.frame===1){const neutral=createLocalStockActor("naruto",{...a,x:s.x,y:s.y});return f({boundary:null,actor:seal({...e,...neutral,hp:a.hp,qi:s.qi,fzqi:a.fzqi,energy:e.energy,energyMax:a.energyMax,bishaState:null},mission)});}
  return f({boundary:null,actor:seal({...e,x:s.x,y:s.y,isTouchBottom:s.isTouchBottom,isTouchSide:s.isTouchSide,vecX:s.vecX,vec2X:s.vec2X,dampingX:s.dampingX,damping2X:s.damping2X,qi:s.qi,frame:s.frame,actionState:s.actionState,actionLabel:s.actionLabel,actionGrants:f({}),active:upper?"naruto-upper-bisha":"naruto-ground-bisha",pose:"attack",bishaState:s,cachedBodyFrame:context.animation?s.frame:a.cachedBodyFrame,attackEvent:null,swingFrame:null},mission)});
 }
 const throwing=a.active==="naruto-throw1"||a.active==="naruto-throw2",freeCatch=held&&(input.left||input.right)&&a.actionState===0&&a.grounded&&!a.inAir&&["idle","walk"].includes(a.pose)&&a.alive;
 const directionalJ=freeCatch&&(input.attack||context.catch1Buffered),directionalU=freeCatch&&(input.skill||context.catch2Buffered);
 const second=a.active==="naruto-throw2"||!throwing&&!directionalJ&&directionalU,kind=second?2:1,buffer=second?context.catch2Buffered:context.catch1Buffered,throwPack=second?context.narutoThrow2:context.narutoThrow1,qualified=second?isOriginalNarutoThrow2:isOriginalNarutoThrow1;
 if(throwing||directionalJ||directionalU){
  const camera={zoom:context.camera.zoom,autoZoomMin:1,screenRect:context.camera.targetRect},moved=advanceStockWalkPosition(resolveStagePosition(a,{stage:context.stage,camera}));
  const rect=b=>b?{x:b.left,y:b.top,width:b.right-b.left,height:b.bottom-b.top}:null;
  const current=readArcadeNarutoPlayerBody(a,mission),self=current&&{...current,left:current.left+moved.x-a.x,right:current.right+moved.x-a.x},target=context.downJTargetBody;
  const eligible=!throwing&&buffer===true&&stockJAllowsCatch(moved,{attackerBody:rect(self),targetBody:rect(target),targetY:opponent.y,targetActionState:opponent.actionState});
  if(!throwing&&buffer===undefined)return f({boundary:"naruto-player-action",actor:a});
  if(eligible&&(!qualified(throwPack)||a.y!==context.stage.playerBottom||opponent.y!==context.stage.playerBottom||a.isTouchSide||opponent.isTouchSide))return f({boundary:"naruto-throw"+kind+"-source",actor:a});
  if(throwing||eligible){
   if(!qualified(throwPack))return f({boundary:"naruto-throw"+kind+"-source",actor:a});
   const start=second?550:520,frame=(throwing?a.frame:start)+Number(context.animation),e=context.animation?stepStockGuardEnergyAnimation({...moved,actionState:11}):moved;
   const bodyKey=second?"throw2Body":"throw1Body",hitKey=second?"throw2Hit":"throw1Hit",cueKey=second?"throw2Cue":"throw1Cue";
   if(frame===(second?604:540)){const idle=createLocalStockActor("naruto",e);return f({boundary:null,actor:seal({...e,...idle,hp:a.hp,qi:a.qi,fzqi:a.fzqi,energy:e.energy,energyMax:a.energyMax,[bodyKey]:null,[hitKey]:null,[cueKey]:false},mission)});}
   const row=throwPack.frame(frame),hitGap=Math.max(0,(a.hitGap??0)-Number(context.animation));if(!row)return f({boundary:"naruto-throw"+kind+"-frame",actor:a});
   return f({boundary:null,actor:seal({...e,active:"naruto-throw"+kind,pose:"attack",actionLabel:"摔"+kind,actionState:11,frame,vecX:0,vecY:0,dampingX:0,dampingY:0,qi:Math.min(300,a.qi+Number(context.animation&&frame===start+1)*(second?20:10)),cachedBodyFrame:context.animation?frame:a.cachedBodyFrame,hitGap,canBeHit:hitGap===0,isAllowBeHit:hitGap===0,attackEvent:null,swingFrame:null,[bodyKey]:row.body,[hitKey]:row.hit,[cueKey]:context.animation&&frame===start+5},mission)});
  }
  if(buffer&&opponent.actionState!==21&&target===undefined)return f({boundary:"naruto-throw"+kind+"-body",actor:a});
  input={...input,...(second?{skill:input.skill||buffer}:{attack:input.attack||buffer}),left:false,right:false};
 }
 const airU=context.narutoAirU,airUEnter=canEnterArcadeNarutoAirU(a,input,held,mission);
 if(isOriginalNarutoAirU(airU)&&(airUEnter||a.active==="naruto-air-u")){
  const camera={zoom:context.camera.zoom,autoZoomMin:1,screenRect:context.camera.targetRect},v=stepArcadeNarutoAirU(airU,mission,a,{enter:airUEnter,animation:context.animation,camera,stage:context.stage,speedPlus:context.speedPlus});
  if(!v)return f({boundary:"naruto-air-u-source-motion",actor:a});
  const energy=context.animation?stepStockGuardEnergyAnimation({...a,actionState:airUEnter?11:a.actionState}):a;
  if(v.phase==="idle"){const walk=createLocalStockActor("naruto",{...a,x:v.x,y:v.y});return f({boundary:null,actor:seal({...energy,...walk,hp:a.hp,qi:v.qi,fzqi:a.fzqi,energy:energy.energy,energyMax:a.energyMax,airUState:null,airUBody:null,airUSound:null,airJState:null,airJBody:null,airJSound:null,airJSpent:false},mission)});}
  const row=airU.frame(v.frame),hitGap=Math.max(0,(a.hitGap??0)-Number(context.animation));
  if(!row)return f({boundary:"naruto-air-u-source-frame",actor:a});
  const actor=seal({...energy,x:v.x,y:v.y,inAir:v.inAir,grounded:!v.inAir,isTouchSide:v.isTouchSide,isTouchBottom:v.isTouchBottom,
   vec2X:v.vec2X,vec2Y:v.vec2Y,damping2X:v.damping2X,damping2Y:v.damping2Y,hitGap,isAllowBeHit:hitGap===0,canBeHit:hitGap===0,
   platformContact:v.platformContact,gravity:v.gravity,vecX:v.vecX,vecY:v.vecY,dampingX:v.dampingX,dampingY:v.dampingY,active:"naruto-air-u",pose:"air-u",actionLabel:v.phase==="air-u-land"?"跳招3":"跳招",
   actionState:v.actionState,frame:v.frame,childFrame:0,qi:v.qi,cachedBodyFrame:context.animation?v.frame:a.cachedBodyFrame,attackEvent:null,swingFrame:null,
   airUState:v,airUBody:row.body,airUSound:v.soundId,airJSpent:true,airJState:null,airJBody:null,airJSound:null,move:v.landed?{evidence:{tick:context.tick,event:"land"}}:null},mission);
  return f({boundary:null,actor});
 }
 const airJ=context.narutoAirJ,airEnter=canEnterArcadeNarutoAirJ(a,input,held);
 if(isOriginalNarutoAirJ(airJ)&&(airEnter||a.active==="naruto-air-j")){
  if(held&&a.airJState?.phase==="air-j"&&a.frame>=92&&input.skill)return f({boundary:"naruto-air-j-air-u-grant",actor:a});
  const camera={zoom:context.camera.zoom,autoZoomMin:1,screenRect:context.camera.targetRect},v=stepArcadeNarutoAirJ(airJ,mission,a,input,{enter:airEnter,animation:context.animation,camera,stage:context.stage,speedPlus:context.speedPlus,enabled:held});
  if(!v)return f({boundary:"naruto-air-j-source-motion",actor:a});
  const energy=context.animation?stepStockGuardEnergyAnimation({...a,actionState:airEnter?10:a.actionState}):a;
  if(v.phase==="idle"){const walk=createLocalStockActor("naruto",{...a,x:v.x,y:v.y});return f({boundary:null,actor:seal({...energy,...walk,hp:a.hp,qi:a.qi,fzqi:a.fzqi,energy:energy.energy,energyMax:a.energyMax,airJState:null,airJBody:null,airJSound:null,airJSpent:false},mission)});}
  const active=v.phase==="air-j",row=active?airJ.frame(v.frame):null,hitGap=Math.max(0,(a.hitGap??0)-Number(context.animation));
  if(active&&!row)return f({boundary:"naruto-air-j-source-frame",actor:a});
  const actor=seal({...energy,x:v.x,y:v.y,inAir:v.inAir,grounded:!v.inAir,isTouchSide:v.isTouchSide,isTouchBottom:v.isTouchBottom,
   vec2X:v.vec2X,vec2Y:v.vec2Y,damping2X:v.damping2X,damping2Y:v.damping2Y,hitGap,isAllowBeHit:hitGap===0,canBeHit:hitGap===0,
   platformContact:v.platformContact,gravity:v.gravity,vecX:v.vecX,vecY:v.vecY,dampingX:v.dampingX,dampingY:v.dampingY,active:"naruto-air-j",pose:active?"air-j":"jump",actionLabel:active?"跳砍":v.phase==="fall"?"落":"落地",
   actionState:v.actionState,frame:v.frame,childFrame:v.childFrame??0,cachedBodyFrame:context.animation?v.frame:a.cachedBodyFrame,attackEvent:null,swingFrame:null,
   airJState:v,airJBody:active?row.body:readNarutoSecondJTargetBody(1),airJSound:v.soundId,airJSpent:true,move:v.phase==="landing"&&a.airJState?.phase==="fall"?{evidence:{tick:context.tick,event:"land"}}:null},mission);
  return f({boundary:null,actor});
 }
 const zhao3=context.narutoZhao3,zhaoEnter=canEnterArcadeNarutoZhao3(a,input,held);
 if(isOriginalNarutoZhao3(zhao3)&&(zhaoEnter||a.active==="naruto-zhao3")){
  if(held&&a.zhao3State&&a.zhao3State.phase!=="zhao3"&&["attack","skill","super","assist","dash","jump","down"].some(k=>input[k]))return f({boundary:"naruto-zhao3-air-grant",actor:a});
  const camera={zoom:context.camera.zoom,autoZoomMin:1,screenRect:context.camera.targetRect},v=stepArcadeNarutoZhao3(zhao3,mission,a,{enter:zhaoEnter,animation:context.animation,camera,stage:context.stage,speedPlus:context.speedPlus,controls:{left:input.left,right:input.right},enabled:held});
  if(!v)return f({boundary:"naruto-zhao3-source-motion",actor:a});
  const energy=context.animation?stepStockGuardEnergyAnimation({...a,actionState:zhaoEnter?11:a.actionState}):a;
  if(v.phase==="idle"){const walk=createLocalStockActor("naruto",{...a,x:v.x,y:v.y});return f({boundary:null,actor:seal({...energy,...walk,hp:a.hp,qi:v.qi,fzqi:a.fzqi,energy:energy.energy,energyMax:a.energyMax,zhao3State:null,zhao3Body:null,zhao3Cell:null,zhao3Sound:null,steel:false,steelContactFlash:false},mission)});}
  const active=v.phase==="zhao3",row=active?zhao3.frame(v.frame):null,hitGap=Math.max(0,(a.hitGap??0)-Number(context.animation));
  if(active&&!row)return f({boundary:"naruto-zhao3-source-frame",actor:a});
  const actor=seal({...energy,x:v.x,y:v.y,inAir:v.inAir,grounded:!v.inAir,isTouchSide:v.isTouchSide,isTouchBottom:v.isTouchBottom,
   vec2X:v.vec2X,vec2Y:v.vec2Y,damping2X:v.damping2X,damping2Y:v.damping2Y,hitGap,isAllowBeHit:hitGap===0,canBeHit:hitGap===0,
   platformContact:v.platformContact,gravity:v.gravity,vecX:v.vecX,vecY:v.vecY,dampingX:v.dampingX,dampingY:v.dampingY,active:"naruto-zhao3",pose:active?"zhao3":"jump",actionLabel:active?"招3":v.phase==="fall"?"落":"落地",
   actionState:v.actionState,frame:v.frame,childFrame:v.childFrame??0,qi:v.qi,steel:v.steel,steelContactFlash:false,cachedBodyFrame:context.animation?v.frame:a.cachedBodyFrame,attackEvent:null,swingFrame:null,
   zhao3State:v,zhao3Cell:row,zhao3Body:active?row.body:readNarutoSecondJTargetBody(1),zhao3Sound:v.soundId,move:v.phase==="landing"&&a.zhao3State?.phase==="fall"?{evidence:{tick:context.tick,event:"land"}}:null},mission);
  return f({boundary:null,actor});
 }
 const downU=context.narutoDownU,downUEnter=canEnterNarutoDownU(a,input,held);
 if(isOriginalNarutoDownU(downU)&&(downUEnter||a.active==="naruto-down-u")){
  const camera={zoom:context.camera.zoom,autoZoomMin:1,screenRect:context.camera.targetRect},moved=advanceStockWalkPosition(resolveStagePosition(a,{stage:context.stage,camera}));
  const before={...moved,attackEvent:null,swingFrame:null},energy=context.animation?stepStockGuardEnergyAnimation({...before,actionState:downUEnter?11:a.actionState}):before,v=advanceNarutoDownU(downU,energy,{enter:downUEnter,animation:context.animation});
  if(v.pose==="idle"){const neutral=createLocalStockActor("naruto",v);return f({boundary:null,actor:seal({...v,...neutral,hp:v.hp,qi:v.qi,fzqi:v.fzqi,energy:v.energy,energyMax:v.energyMax,downUBody:null},mission)});}
  const actor=seal({...v,cachedBodyFrame:context.animation?v.frame:a.cachedBodyFrame,downUBody:downU.body},mission);
  return f({boundary:null,actor,shot:v.downUFire?spawnNarutoDownShot(downU,actor,mission):null});
 }
 const up=context.narutoUpJ,upEnter=canEnterNarutoUpJ(a,input,held);
 if(isOriginalNarutoUpJ(up)&&(upEnter||a.active==="naruto-up-j")){
  const camera={zoom:context.camera.zoom,autoZoomMin:1,screenRect:context.camera.targetRect};
  const moved=advanceStockWalkPosition(resolveStagePosition(a,{stage:context.stage,camera})),decay=x=>Math.sign(x)*Math.max(0,Math.abs(x)-(a.dampingX??0));
  const before={...moved,vecX:decay(moved.vecX),attackEvent:null,swingFrame:null},energy=context.animation?stepStockGuardEnergyAnimation({...before,actionState:upEnter?11:a.actionState}):before;
  const v=advanceNarutoUpJ(up,energy,{enter:upEnter,animation:context.animation});
  if(v.pose==="idle"){const neutral=createLocalStockActor("naruto",v);return f({boundary:null,actor:seal({...v,...neutral,hp:v.hp,qi:v.qi,fzqi:v.fzqi,energy:v.energy,energyMax:v.energyMax,upJBody:null,upJHit:null},mission)});}
  const row=up.frame(737,v.frame);if(!row)return f({boundary:"naruto-up-j-frame",actor:a});
  return f({boundary:null,actor:seal({...v,cachedBodyFrame:context.animation?v.frame:a.cachedBodyFrame,upJBody:row.body,upJHit:row.hit},mission)});
 }
 const down=context.narutoDownJ,downEnter=canEnterNarutoDownJ(a,input,held);
 if(isOriginalNarutoDownJ(down)&&(downEnter||a.active==="naruto-down-j")){
  const camera={zoom:context.camera.zoom,autoZoomMin:1,screenRect:context.camera.targetRect};
  const fixed=resolveStagePosition(a,{stage:context.stage,camera}),moved=advanceStockWalkPosition(fixed),decay=x=>Math.sign(x)*Math.max(0,Math.abs(x)-(a.dampingX??0));
  const secondary=a.vec2X??0,secondaryDamping=a.damping2X??0,hitGap=Math.max(0,(a.hitGap??0)-Number(context.animation));
  const before={...moved,x:moved.x+secondary*.5,vecX:decay(moved.vecX),vec2X:Math.sign(secondary)*Math.max(0,Math.abs(secondary)-secondaryDamping),hitGap,canBeHit:hitGap===0,isAllowBeHit:hitGap===0,attackEvent:null,swingFrame:null},energy=context.animation?stepStockGuardEnergyAnimation({...before,actionState:downEnter?11:a.actionState}):before;
  const v=advanceNarutoDownJ(down,energy,{enter:downEnter,animation:context.animation,targetBody:context.downJTargetBody});
  if(v.pose==="idle"){const neutral=createLocalStockActor("naruto",v);return f({boundary:null,actor:seal({...v,...neutral,hp:v.hp,qi:v.qi,fzqi:v.fzqi,energy:v.energy,energyMax:v.energyMax,downJBody:null,downJHit:null},mission)});}
  const row=down.frame(v.frame);if(!row)return f({boundary:"naruto-down-j-frame",actor:a});
  return f({boundary:null,actor:seal({...v,cachedBodyFrame:context.animation?v.frame:a.cachedBodyFrame,downJBody:row.body,downJHit:row.hit},mission)});
 }
 const entry=narutoChainEntry(a,input,held);
 if(entry===194&&!isOriginalNarutoJ4(context.narutoJ4))return f({boundary:"naruto-j4-source",actor:a});
 if(isOriginalNarutoJChain(chain)&&held&&(a.active==="attack"||a.active==="naruto-j-chain")&&hasOtherNarutoChainGrant(a,input,entry))return f({boundary:"naruto-j-chain-other-grant",actor:a});
 if(isOriginalNarutoJChain(chain)&&(entry||a.active==="naruto-j-chain")){
  const camera={zoom:context.camera.zoom,autoZoomMin:1,screenRect:context.camera.targetRect},fixed=resolveStagePosition(a,{stage:context.stage,camera});
  const moved=advanceStockWalkPosition(fixed),decay=v=>Math.sign(v)*Math.max(0,Math.abs(v)-(a.dampingX??0));
  const before={...moved,vecX:decay(moved.vecX),attackEvent:null,swingFrame:null};
  const energy=context.animation?stepStockGuardEnergyAnimation({...before,actionState:entry?10:a.actionState}):before;
  const v=stepNarutoJChain(energy,{entry,animation:context.animation});
  if(v.pose==="idle"){const neutral=createLocalStockActor("naruto",v);return f({boundary:null,actor:seal({...v,...neutral,hp:v.hp,qi:v.qi,fzqi:v.fzqi,energy:v.energy,energyMax:v.energyMax,chainBody:null,chainHit:null,chainCue:null},mission)});}
  const row=(v.frame>=194?context.narutoJ4:chain)?.frame(v.frame);if(!row)return f({boundary:"naruto-j-chain-frame",actor:a});
  return f({boundary:null,actor:seal({...v,cachedBodyFrame:context.animation?v.frame:a.cachedBodyFrame,chainBody:row.body,chainHit:row.hit},mission)});
 }
 if(isOriginalNarutoGroundU(u)&&(a.active==="naruto-u"||held&&a.alive&&a.active==="move"&&a.actionState===0&&input.skill&&a.grounded&&!a.inAir&&["idle","walk"].includes(a.pose)&&!["attack","left","right","up","down","assist","jump","dash","super","guard"].some(k=>input[k]))){
  const camera={zoom:context.camera.zoom,autoZoomMin:1,screenRect:context.camera.targetRect};
  const moved=advanceStockWalkPosition(resolveStagePosition(a,{stage:context.stage,camera}));
  const current=a.active==="naruto-u"?a.frame:401;
  if(a.active==="naruto-u"&&held&&current>=411&&current<420&&((a.qi>=100&&input.super&&!input.up&&!input.down)||input.down&&input.skill))return f({boundary:"naruto-ground-u-followup",actor:a});
  const n=current+Number(context.animation),fire=context.animation&&n===408;
  if(n===426){const p=createLocalStockActor("naruto",moved),idle={...a,...p,hp:a.hp,qi:a.qi,fzqi:a.fzqi,energy:a.energy,energyMax:a.energyMax,uBody:null,uCue:false};return f({boundary:null,actor:seal(context.animation?stepStockGuardEnergyAnimation(idle):idle,mission)});}
  const spent=context.animation?stepStockGuardEnergyAnimation({...moved,actionState:current>=420?40:11}):moved;
  const q=narutoUAction(u,{...spent,qi:Math.min(300,a.qi+Number(context.animation&&n===402)*5),uBody:u.body,uCue:context.animation&&n===406},n);
  return f({boundary:null,actor:seal(q,mission),shot:fire?spawnNarutoGroundShot(u,q):null});
 }
 // Existing action controller cannot attest directional catches against these
 // different targets. Leave unsupported actions explicit rather than fallback.
 if(context.actionEnabled!==false&&a.actionState===0&&
  (input.assist||input.skill||input.super||input.attack&&(input.left||input.right||input.up||input.down||input.jump)||input.dash))return f({boundary:"naruto-player-action",actor:a});
 if(context.actionEnabled!==false&&(a.inAir||a.pose==="jump")&&(input.attack||input.skill||input.super||input.assist||input.dash||input.down))return f({boundary:"naruto-first-air-action",actor:a});
 let next=step(a,opponent,context.actionEnabled===false?{}:input,{...context,arcadeNarutoJump:true});
 if(context.animation&&a.active!=="guard"&&next.active!=="guard"&&Number.isFinite(next.energyMax))next=stepStockGuardEnergyAnimation(next);
 const allowed=next.active==="hurt"?next.hitGap===0:next.canBeHit!==false;
 return f({boundary:null,actor:seal({...next,actorSymbol:737,isFighter:true,isAlive:next.alive===true,isAllowBeHit:allowed,canBeHit:allowed},mission)});
}
export function readArcadeNarutoPlayerDrawable(a,mission){return source(a,mission)?isArcadeNarutoPlayerOrdinaryAirHurt(a,mission)?f({timeline:"hurt",visualFrame:a.frame}):a.active==="naruto-j-chain"?f({timeline:"naruto-j-chain",visualFrame:a.frame}):localStockDrawable(a):null;}
// Actual active source marker; collision against a different candidate remains
// the responsibility of its signed source encounter adapter.
export function readArcadeNarutoPlayerAirUHit(a,mission,pack){
 if(!isArcadeNarutoPlayerAirU(a,mission)||!ownsArcadeNarutoAirU(a.airUState,mission,pack)||a.cachedBodyFrame!==a.frame)return null;
 const h=pack.frame(a.frame)?.hit;return h?f({frame:a.frame,rect:f(stockSecondJWorldRect(h.rect,a)),hitVO:h.vo}):null;
}
export function readArcadeNarutoPlayerAirJHit(a,mission,pack){
 if(!isArcadeNarutoPlayerAirJ(a,mission)||!ownsArcadeNarutoAirJ(a.airJState,mission,pack)||a.airJState.phase!=="air-j"||a.cachedBodyFrame!==a.frame)return null;
 const h=pack.frame(a.frame)?.hit;return h?f({frame:a.frame,rect:f(stockSecondJWorldRect(h.rect,a)),hitVO:h.vo}):null;
}
export function readArcadeNarutoPlayerZhao3Hit(a,mission){
 if(!isArcadeNarutoPlayerZhao3(a,mission)||a.zhao3State.phase!=="zhao3"||a.cachedBodyFrame!==a.frame||!a.zhao3Cell?.hit)return null;
 const vo=a.zhao3Cell.hit;return f({frame:a.frame,rect:f(stockSecondJWorldRect(vo.rect,a)),hitVO:vo});
}
export function readArcadeNarutoPlayerJ(a,mission){
 if(source(a,mission)&&a.active==="naruto-sw-si")return readFourTailSIHit(a,mission);
 if(a.active==="naruto-yw-air-i")return readOneTailAirIHit(a,mission);
 if(source(a,mission)&&["naruto-yw-i","naruto-yw-wi","naruto-yw-si"].includes(a.active))return readOneIHit(a,mission);
 if(source(a,mission)&&a.active==="naruto-sw-wi")return readFourTailWIHit(a,mission);
 if(source(a,mission)&&a.active==="naruto-sw-sj")return readFourTailSJHit(a,a.fourSJ,mission);
 if(source(a,mission)&&a.actorSymbol===1858){const h=a.cachedBodyFrame===a.frame&&(a.active==="naruto-sw-throw2"?a.fourThrow2?.frame(a.frame)?.hit:a.active==="naruto-sw-throw1"?a.fourThrow1?.frame(a.frame)?.hit:a.active==="naruto-sw-wu"?a.fourWU?.frame(a.frame)?.hit:a.active==="naruto-sw-down-u"?a.fourDownU?.frame(a.frame)?.hit:a.active==="naruto-sw-j"?a.fourJ?.frame(a.frame)?.hit:null);return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
 if(source(a,mission)&&a.actorSymbol===1302&&["naruto-yw-throw1","naruto-yw-throw2"].includes(a.active)){const second=a.active==="naruto-yw-throw2",p=second?a.formThrow2:a.formThrow1,valid=second?isOriginalNarutoOneTailThrow2:isOriginalNarutoOneTailThrow1,h=a.cachedBodyFrame===a.frame&&valid(p)&&p.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
 if(source(a,mission)&&a.actorSymbol===1302)return a.active==="naruto-yw-up-j"?readOneTailUpJHit(a,mission):a.active==="naruto-yw-down-j"?readOneTailDownJHit(a,mission):a.active==="naruto-yw-u"?readOneTailUHit(a,mission):a.active==="naruto-yw-down-u"?readOneTailDownUHit(a,mission):a.active==="naruto-yw-up-u"?readOneTailUpUHit(a,mission):readTransformedNarutoJ(a);
 if(source(a,mission)&&a.active==="naruto-ground-bisha"&&a.cachedBodyFrame===a.frame&&a.bishaState?.hit){const h=a.bishaState.hit;return f({frame:a.frame,rect:f(stockSecondJWorldRect(h.rect,a)),hitVO:h.vo});}
 if(source(a,mission)&&a.active==="naruto-throw2"&&a.actionState===11&&a.cachedBodyFrame===a.frame&&a.throw2Hit)return f({frame:a.frame,rect:f(stockSecondJWorldRect(a.throw2Hit.rect,a)),hitVO:a.throw2Hit.vo});
 if(source(a,mission)&&a.active==="naruto-throw1"&&a.actionState===11&&a.cachedBodyFrame===a.frame&&a.throw1Hit)return f({frame:a.frame,rect:f(stockSecondJWorldRect(a.throw1Hit.rect,a)),hitVO:a.throw1Hit.vo});
 if(source(a,mission)&&a.active==="naruto-up-j"&&a.actionState===11&&a.cachedBodyFrame===a.frame&&a.upJHit)return f({frame:a.frame,rect:f(stockSecondJWorldRect(a.upJHit.rect,a)),hitVO:a.upJHit.vo});
 if(source(a,mission)&&a.active==="naruto-down-j"&&a.actionState===11&&a.cachedBodyFrame===a.frame&&a.downJHit)return f({frame:a.frame,rect:f(stockSecondJWorldRect(a.downJHit.rect,a)),hitVO:a.downJHit.vo});
 if(source(a,mission)&&a.active==="naruto-j-chain"&&a.actionState===10&&a.cachedBodyFrame===a.frame&&a.chainHit)return f({frame:a.frame,rect:f(stockSecondJWorldRect(a.chainHit.rect,a)),hitVO:a.chainHit.vo});
 if(!source(a,mission)||a.active!=="attack"||a.actionLabel!=="砍1"||a.actionState!==10||a.cachedBodyFrame!==a.frame)return null;
 const marker=readStockFirstJFrame("naruto",a.frame)?.attack;
 return marker?f({frame:a.frame,rect:f(stockSecondJWorldRect(marker,a)),hitVO:readStockFirstJHitVO("naruto")}):null;
}

export function retainArcadeNarutoGauges(a,m,values,previous=null){
 if(!source(a,m))return null;
 if(previous?.actorSymbol===1858){if(a.actorSymbol!==737||!source(previous,m))return null;const form=restoreFourTailRound(a,previous);return form?seal({...form,...values},m):null;}
 if(previous?.actorSymbol===1302){
  if(a.actorSymbol!==737||!source(previous,m)||!ownsNarutoWankai(previous.formHandoff,previous.wankaiPack))return null;
  const form=restoreTransformedNarutoRound(a,previous);return form?seal({...form,...values},m):null;
 }
 return seal({...a,...values},m);
}
export function advanceOneTailReplacementWorld(a,m,pack,animation){
 if(!source(a,m)||a.actorSymbol!==1302||!a.narutoReplacement?.hold||!ownsStockNarutoReplacement(pack,a.narutoReplacement))return null;
 return seal({...a,narutoReplacement:stepStockNarutoReplacement(pack,a.narutoReplacement,{effectAnimation:animation})},m);
}
export function captureArcadeNarutoRender(a,m){return source(a,m)?seal({...a,renderX:a.x,renderY:a.y},m):null;}
export function moveArcadeNarutoPush(a,m,x){
 if(!source(a,m)||!Number.isFinite(x))return null;
 if(isArcadeNarutoPlayerUryuuFly(a,m)){const state=moveStockNarutoArcadeUryuuFly(a.groundUFly,x);return state?seal({...a,x,groundUFly:state},m):null;}
 return seal({...a,x},m);
}
// Ground skill1 uses original melee marker kj1, not a zhao1 arrow. Separate
// receipt/credit authority keeps every cast single-hit; shared #737 hurt-fly
// consumes the exact original raw vector (-2 becomes -8 on ground).
export const claimArcadeUryuuSkill1Credit=(hit,attacker,mission,entry)=>hit?.sourceAction==="uryuu-arcade-skill1"&&claimArcadeUryuuMeleeCredit(hit,attacker,mission,entry);
export const claimArcadeUryuuSkill2Credit=(hit,attacker,mission,entry)=>hit?.sourceAction==="uryuu-arcade-skill2"&&claimArcadeUryuuMeleeCredit(hit,attacker,mission,entry);
function claimArcadeUryuuMeleeCredit(hit,attacker,mission,entry){
 const r=uryuuMeleeCredits.get(hit);
 if(!r||r.attacker!==attacker||r.mission!==mission||r.entry!==entry||!ownsBleachArcadeTarget(attacker,r))return false;
 uryuuMeleeCredits.delete(hit);return true;
}
export function receiveArcadeNarutoUryuuSkill1(a,m,entry,attacker,{animation=false,resources=null,receipts=null}={}){
 if(!source(a,m)||!isStockArcadeBleachFirstStage(m)||entry?.id!=="uryuu"||!isOriginalArcadeSecondFighter(entry,"uryuu")||
   !isOriginalUryuuDownJ(entry.uryuuDownJ)||!animation||!a.canBeHit||a.hitGap>0||!isArcadeUryuuSkill1(attacker,m)||
   attacker.uryuuSkill1Hit||uryuuMeleeSpent.has(attacker)||attacker.cachedBodyFrame!==attacker.frame)return null;
 const r=readArcadeNarutoPlayerBody(a,m);if(!r)return null;
 const c=sampleUryuuDownJ(entry.uryuuDownJ,attacker.uryuuDownJ,attacker,{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});if(!c)return null;
 if(!resources?.map?.stage||resources.mission!==m||!ownsBleachArcadeTarget(attacker,{mission:m,entry,resources,receipts}))return f({boundary:"uryuu-skill1-owner"});
 if(a.actorSymbol!==737||!a.grounded||a.inAir||a.isTouchSide||!["move","attack"].includes(a.active)||a.hp<=130)return f({boundary:"uryuu-skill1-victim"});
 const h=f({kind:"hit",attacker:"p2",target:"p1",id:"kj1",sourceAction:"uryuu-arcade-skill1",sourceFrame:attacker.frame,frame:attacker.frame,
  hitVO:c.hitVO,hitType:5,hpBefore:a.hp,hpAfter:a.hp-130,hitRect:c.rect,hitCenter:f({x:c.rect.x+c.rect.width/2,y:c.rect.y+c.rect.height/2}),
  hurtVelocity:f({x:8*attacker.facing,y:-8})});
 const record={mission:m,entry,resources,receipts,attacker,victim:a,stage:resources.map.stage};uryuuSkill1Hits.set(h,record);
 const fly=beginStockNarutoArcadeUryuuFly(a,h,resources.map.stage);if(!fly)return f({boundary:"uryuu-skill1-fly"});
 uryuuMeleeSpent.add(attacker);uryuuMeleeCredits.set(h,record);
 return f({actor:seal({...a,...fly.state,active:"naruto-uryuu-skill1-fly",pose:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,
  qi:Math.min(300,a.qi+10.4),defenseActive:false,isDefensing:false,defending:false,isAllowBeHit:false,move:null},m),hit:h});
}
export function receiveArcadeNarutoUryuuSkill2(a,m,entry,attacker,{animation=false,resources=null,receipts=null}={}){
 if(!source(a,m)||!isStockArcadeBleachFirstStage(m)||entry?.id!=="uryuu"||!isOriginalArcadeSecondFighter(entry,"uryuu")||
   !isOriginalUryuuUpJ(entry.uryuuUpJ)||!animation||!a.canBeHit||a.hitGap>0||!isArcadeUryuuSkill2(attacker,m)||
   attacker.uryuuSkill2Hit||uryuuMeleeSpent.has(attacker)||attacker.cachedBodyFrame!==attacker.frame)return null;
 const r=readArcadeNarutoPlayerBody(a,m);if(!r)return null;
 const c=sampleUryuuUpJ(entry.uryuuUpJ,attacker.uryuuUpJ,attacker,{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});if(!c)return null;
 if(!resources?.map?.stage||resources.mission!==m||!ownsBleachArcadeTarget(attacker,{mission:m,entry,resources,receipts}))return f({boundary:"uryuu-skill2-owner"});
 if(a.actorSymbol!==737||a.isTouchSide||a.hp<=80||!isArcadeNarutoPlayerJump(a,m)||!a.inAir)return f({boundary:"uryuu-skill2-victim"});
 const velocity=f({x:10*attacker.facing,y:-11}),hurt=startStockNarutoUryuuSkill2Hurt(a,{hitVO:c.hitVO,hurtVelocity:velocity});
 if(!hurt)return f({boundary:"uryuu-skill2-air-hurt"});
 const h=f({kind:"hit",attacker:"p2",target:"p1",id:"kj2",sourceAction:"uryuu-arcade-skill2",sourceFrame:attacker.frame,frame:attacker.frame,
  hitVO:c.hitVO,hitType:3,hpBefore:a.hp,hpAfter:a.hp-80,hitRect:c.rect,hitCenter:f({x:c.rect.x+c.rect.width/2,y:c.rect.y+c.rect.height/2}),hurtVelocity:velocity,
  victimFrame:a.frame,victimY:a.y,jumpTimes:a.move.jumpState.jumpTimes,airHitTimes:a.move.jumpState.airHitTimes});
 const record={mission:m,entry,resources,receipts,attacker};uryuuMeleeSpent.add(attacker);uryuuMeleeCredits.set(h,record);
 return f({actor:seal({...hurt,hp:h.hpAfter,qi:Math.min(300,a.qi+6.4)},m),hit:h});
}
export function receiveArcadeNarutoArrow(a,m,entry,arrow,{animation=false,attacker=null,resources=null,receipts=null}={}){
 if(arrow?.kind==="zh1"){
  if(!source(a,m)||!isStockArcadeBleachFirstStage(m)||entry?.id!=="uryuu"||m.p2.fighter!==entry.id||
    !isOriginalArcadeSecondFighter(entry,"uryuu")||!isOriginalUryuuGroundArrow(entry.uryuuGroundArrow)||!animation||!a.canBeHit||a.hitGap>0)return null;
  const r=readArcadeNarutoPlayerBody(a,m);if(!r)return null;
  const c=sampleUryuuFirstArrow(entry.uryuuGroundArrow,arrow,{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top},{animationTick:true,opposingPair:true});if(!c)return null;
  if(!resources?.map?.stage||resources.mission!==m||!ownsBleachArcadeTarget(attacker,{mission:m,entry,resources,receipts})||
    !attacker.uryuuArrows?.includes(arrow))return f({boundary:"uryuu-zhao1-arrow-owner"});
  if(a.actorSymbol!==737||!a.grounded||a.inAir||a.isTouchSide||!["move","attack"].includes(a.active)||
    a.hp<=130)return f({boundary:"uryuu-zhao1-arrow-victim"});
  const h=f({kind:"hit",attacker:"p2",target:"p1",id:"zh1",sourceAction:"uryuu-arcade-zhao1",sourceFrame:336,frame:336,
   hitVO:c.hitVO,hitType:5,detachedArrow:true,detachedSymbol:88,hpBefore:a.hp,hpAfter:a.hp-130,hitRect:c.rect,
   hitCenter:f({x:c.rect.x+c.rect.width/2,y:c.rect.y+c.rect.height/2}),hurtVelocity:f({x:10*arrow.facing,y:0})});
  uryuuZhao1Hits.set(h,{mission:m,entry,resources,receipts,attacker,arrow,victim:a,stage:resources.map.stage});
  const fly=beginStockNarutoArcadeUryuuFly(a,h,resources.map.stage);if(!fly)return f({boundary:"uryuu-zhao1-arrow-fly"});
  return f({actor:seal({...a,...fly.state,active:"naruto-uryuu-zhao1-fly",pose:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,
   qi:Math.min(300,a.qi+10.4),defenseActive:false,isDefensing:false,defending:false,isAllowBeHit:false,move:null},m),arrow:c.arrow,hit:h});
 }
 if(!source(a,m)||entry?.id!=="uryuu"||m.p2.fighter!=="uryuu"||!isOriginalArcadeSecondFighter(entry,"uryuu")||!isOriginalUryuuArrowCombat(entry.arrowCombat)||!animation||!a.canBeHit||a.hitGap>0)return null;
 const r=readArcadeNarutoPlayerBody(a,m);if(!r)return null;
 const contact=sampleUryuuFirstArrow(entry.arrowCombat.arrow,arrow,{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top},{animationTick:true,opposingPair:true});if(!contact)return null;
 if(a.active==="naruto-yw-si"&&a.superSteel){if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||!attacker.uryuuArrows?.includes(arrow))return f({boundary:"naruto-one-tail-si-steel-owner"});const r=applyOneSISteel(a,m,contact.hitVO,contact.rect,149,{detachedArrow:true});return r.boundary?r:f({...r,actor:seal(r.actor,m),arrow:contact.arrow});}
 if(a.active==="naruto-sw-si"&&a.superSteel){if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||!attacker.uryuuArrows?.includes(arrow))return f({boundary:"naruto-four-tail-si-steel-owner"});const r=applyFourTailSISuperSteel(a,m,contact.hitVO,contact.rect,149,{detachedArrow:true});return r.boundary?r:f({...r,actor:seal(r.actor,m),arrow:contact.arrow});}
 if(a.active==="naruto-sw-wi"&&a.superSteel){if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||!attacker.uryuuArrows?.includes(arrow))return f({boundary:"naruto-four-tail-wi-steel-owner"});const r=applyFourTailWISuperSteel(a,m,contact.hitVO,contact.rect,149,{detachedArrow:true});return r.boundary?r:f({...r,actor:seal(r.actor,m),arrow:contact.arrow});}
 if((a.active==="naruto-sw-down-u"||ownsOneTailDownU(a,m)||ownsOneTailDownJ(a,m)||ownsOneI(a,m)||ownsOneWI(a,m)||ownsOneTailAirI(a,m))&&a.steel&&!(a.energyOverLoad&&(ownsOneI(a,m)||ownsOneWI(a,m)))){
  if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||!attacker.uryuuArrows?.includes(arrow))return f({boundary:"naruto-four-tail-down-u-steel-owner"});
  const result=applyNarutoGroundSteel(a,contact.hitVO,contact.rect,arrow.facing,149,{detachedArrow:true});return result.boundary?result:f({...result,actor:seal(result.actor,m),arrow:contact.arrow});
 }
 if(isOneTailGuard(a)&&a.defenseActive&&!stockGuardRearHit(a,arrow)){if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||!attacker.uryuuArrows?.includes(arrow))return f({boundary:"naruto-one-tail-guard-owner"});return f({...lightGuard(a,m,contact.hitVO,contact.rect,arrow.facing,149,{detachedArrow:true,sourceAction:"naruto-one-tail-guard"}),arrow:contact.arrow});}
 if(isFourTailGuard(a)&&a.defenseActive&&!stockGuardRearHit(a,arrow)){if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||!attacker.uryuuArrows?.includes(arrow))return f({boundary:"naruto-four-tail-guard-owner"});return f({...lightGuard(a,m,contact.hitVO,contact.rect,arrow.facing,149,{detachedArrow:true,sourceAction:"naruto-four-tail-guard"}),arrow:contact.arrow});}
 if(a.actorSymbol===1302||a.actorSymbol===1858){
  if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||!attacker.uryuuArrows?.includes(arrow))return f({boundary:"naruto-wankai-arrow-owner"});
  const r=beginTransformedNarutoHurt(a,contact.hitVO,contact.rect,arrow.facing,149,true);
  return r?f({actor:seal(r.actor,m),hit:r.hit,arrow:contact.arrow}):f({boundary:a.actorSymbol===1858?"naruto-four-tail-arrow-fatal":"naruto-wankai-arrow-fatal"});
 }
 if((a.inAir||a.pose==="jump")&&!(isArcadeNarutoPlayerZhao3(a,m)&&a.inAir&&!a.steel))return f({boundary:"naruto-first-airborne-hit"});
 if(a.active==="naruto-down-j"&&a.downJSteel||isArcadeNarutoPlayerZhao3(a,m)&&a.steel){
  if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||!attacker.uryuuArrows?.includes(arrow))return f({boundary:"naruto-arrow-steel"});
  const result=applyNarutoGroundSteel(a,contact.hitVO,contact.rect,arrow.facing,149,{detachedArrow:true});
  if(result.boundary)return result;
  return f({...result,actor:seal(result.actor,m),arrow:contact.arrow});
 }
 if(a.active==="guard"&&a.defenseActive&&!stockGuardRearHit(a,arrow)){
  if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||!attacker.uryuuArrows?.includes(arrow))return f({boundary:"naruto-arrow-guard"});
  const block=lightGuard(a,m,contact.hitVO,contact.rect,arrow.facing,149,{detachedArrow:true});
  return f({...block,arrow:contact.arrow});
 }
 const interrupted=isArcadeNarutoPlayerZhao3(a,m);
 if(interrupted&&(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||!attacker.uryuuArrows?.includes(arrow)||!a.inAir&&(!a.grounded||!a.isTouchBottom)||a.isTouchSide))return f({boundary:"naruto-zhao3-counter-owner"});
 const h=f({kind:"hit",attacker:"p2",target:"p1",sourceFrame:149,frame:149,hitVO:contact.hitVO,hitType:4,detachedArrow:true,hpBefore:a.hp,hpAfter:Math.max(0,a.hp-contact.hitVO.power),hitRect:contact.rect,hitCenter:f({x:contact.rect.x+contact.rect.width/2,y:contact.rect.y+contact.rect.height/2}),hurtVelocity:f({x:4*arrow.facing,y:interrupted&&a.inAir?-3:0}),...zhao3CounterEvidence(a,interrupted)});
 if(h.hpAfter===0){if(interrupted)return f({boundary:a.inAir?"naruto-zhao3-air-counter-fatal":"naruto-zhao3-ground-counter-fatal"});if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||!attacker.uryuuArrows?.includes(arrow))return f({boundary:"naruto-arrow-fatal"});terminal.set(h,{mission:m,entry,attacker,victim:a});return f({fatal:h,arrow:contact.arrow});}
 return f({actor:seal({...applyZhao3CounterHurt(a,h,interrupted),canBeHit:false,isAllowBeHit:false,qi:Math.min(300,a.qi+1.6)},m),arrow:contact.arrow,hit:h});
}

// FighterMcCtrler.doDefenseHit, exact positive routine guard. Naruto type1
// remaps to light #571, type2 uses #571, magic type4 genuinely uses #678.
function lightGuard(a,m,vo,rect,facing,frame,extra={}){
 if(a.isTouchSide||vo.hurtType!==0||vo.isBreakDef||![1,2,4].includes(vo.hitType))return f({boundary:"naruto-light-guard"});
 const cost=Math.min(Math.trunc(vo.power/5),50),chip=vo.power*.05,broken=a.energy<cost,extraChip=broken?vo.power*.1:0;
 if(a.hp<=chip+extraChip)return f({boundary:"naruto-light-guard-zero"});
 const hit=f({kind:broken?"break":"block",attacker:"p2",target:"p1",frame,hitVO:vo,hitType:vo.hitType,hpBefore:a.hp,hpAfter:a.hp-chip-extraChip,chip,extraChip,energyBefore:a.energy,energyAfter:Math.max(0,a.energy-cost),victimQiGain:Math.min(20,vo.power*.08),hitGap:4,holdAnimation:broken?42:Math.max(5,Math.min(10,Math.trunc(vo.hurtTime*30/5000))),vectorX:(broken?Math.min(10,Math.max(5,vo.hitx)):vo.hitx)*facing,dampingX:broken?.1:1,effectFacing:facing,hitRect:rect,hitCenter:f({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),...(broken?{breakFx:f({symbolId:679,soundId:6,facing:a.facing})}:{}),...extra});
 if(broken){const next={...a,active:"ground-u-guard-break",pose:"hurt",actionState:21,actionLabel:"被打",frame:1033,cachedBodyFrame:null,hp:hit.hpAfter,energy:hit.energyAfter,qi:Math.min(300,a.qi+hit.victimQiGain),energyCooldown:24,energyOverLoad:false,canBeHit:false,isAllowBeHit:false,hitGap:4,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:vo,guardAdvance:0,defenseDelay:0,recoveryDelay:0,justDefenseFrames:0,vecX:hit.vectorX,vecY:0,dampingX:.1,dampingY:0,guardBreakHold:42};return f({actor:seal(isOneTailGuard(a)||isFourTailGuard(a)?{...next,active:isOneTailGuard(a)?"naruto-yw-hurt":"naruto-sw-hurt",frame:isOneTailGuard(a)?801:940,guardProfile:null,formHurtAge:0,formHurtHold:42,formChild:0,isApplyG:true,isFighter:true,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:a.gravity??4}:next,m),hit});}
 const blocked=applyStockGuardContact(a,hit);return blocked?f({actor:seal({...blocked,isAllowBeHit:false},m),hit}):f({boundary:"naruto-light-guard"});
}

const chadCounterContacts=new WeakMap();
export function claimArcadeChadAirContact(hit,attacker,m,entry){
 const o=chadCounterContacts.get(hit);if(o?.attacker!==attacker||o.mission!==m||o.entry!==entry)return false;
 chadCounterContacts.delete(hit);return true;
}
export function receiveArcadeChadAirJ(a,m,entry,attacker,{animation=false}={}){
 if(!source(a,m)||!animation||!a.canBeHit||a.hitGap>0||entry?.id!=="chad"||!isOriginalArcadeSecondFighter(entry,m.p2.fighter)||attacker?.active!=="native-air-j"||attacker.nativeAirHit)return null;
 if(!ownsBleachArcadeTarget(attacker,{mission:m,entry}))return null;
 const j=attacker.chadAir,vo=readChadAirHitVO(entry.arcadeChadAir,j),marker=vo&&entry.arcadeChadAir.attackArea(j.frame,attacker.x,attacker.y,j.facing),b=readArcadeNarutoPlayerBody(a,m);
 const rect=marker&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},b);if(!rect)return null;
 let r=null;
 if(j.inAir&&a.inAir&&a.y>attacker.y){
  if(a.actorSymbol===737&&isArcadeNarutoPlayerJump(a,m)&&attacker.inAir&&attacker.frame===j.frame&&attacker.cachedBodyFrame===j.frame){
   const velocity=f({x:vo.hitx*j.facing,y:vo.hity});
   const next=startStockNarutoOrdinaryAirHurt(a,{hitVO:vo,hurtVelocity:velocity});
   if(next){
    const hit=f({kind:"hit",attacker:"p2",target:"p1",frame:j.frame,sourceFrame:j.frame,
      sourceAction:"naruto-ordinary-chad-air-counter",interruptedFrame:a.frame,priorVelocity:f([a.vecX,a.vecY]),victimYBefore:a.y,
      hitVO:vo,hitType:vo.hitType,hpBefore:a.hp,hpAfter:a.hp-vo.power,hitRect:rect,
      hitCenter:f({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:velocity});
    r={hit,actor:{...next,hp:hit.hpAfter,qi:Math.min(300,a.qi+Math.min(20,vo.power*.08))}};
   }
  }else if(a.actorSymbol===1858||a.actorSymbol===1302&&isArcadeNarutoPlayerJump(a,m))r=beginTransformedNarutoHurt(a,vo,rect,j.facing,j.frame,false,true);
 }
 if(!r)return f({boundary:"chad-native-air-j-contact"});
 chadCounterContacts.set(r.hit,{mission:m,entry,attacker});return f({actor:seal(r.actor,m),hit:r.hit});
}
export function receiveArcadeNarutoMelee(a,m,entry,j,{animation=false,attacker=null}={}){
 if(!source(a,m)||!animation||!a.canBeHit||a.hitGap>0||!isOriginalArcadeSecondFighter(entry,m.p2.fighter)||!(["chad","ichigo_zero"].includes(entry.id)||(entry.id==="renji"&&isRenjiSecond(m)||entry.id==="ichigo_wanjie"&&isStockArcadeBankaiThirdStage(m)||entry.id==="kenpachi"&&isStockArcadeKenpachiFourthStage(m)||entry.id==="ichigo_xuhua"&&isStockArcadeFullHollowFifthStage(m)||entry.id==="toushirou_wanjie"&&isStockArcadeToushirouSixthStage(m)||entry.id==="yin"&&isStockArcadeYinSeventhStage(m)||entry.id==="aizen"&&isStockArcadeAizenEighthStage(m))&&ownsBleachArcadeTarget(attacker,{mission:m,entry})&&attacker.candidateJ===j)||j?.id!==entry.id)return null;
 const vo=entry.id==="aizen"?readAizenFirstJHitVO(entry.firstJ,j):entry.id==="yin"?readYinFirstJHitVO(entry.firstJ,j):entry.id==="toushirou_wanjie"?readToushirouWanjieFirstJHitVO(entry.firstJ,j):entry.id==="ichigo_xuhua"?readIchigoXuhuaFirstJHitVO(entry.firstJ,j):entry.id==="kenpachi"?readKenpachiFirstJHitVO(entry.firstJ,j):entry.id==="ichigo_wanjie"?readIchigoWanjieFirstJHitVO(entry.firstJ,j):entry.id==="renji"?readRenjiFirstJHitVO(entry.firstJ,j):entry.id==="chad"?readChadFirstJHitVO(entry.firstJ,j):readIchigoZeroFirstJHitVO(entry.firstJ,j);
 const marker=vo&&entry.firstJ.attackArea(j.frame,j.x,j.y,j.facing),body=readArcadeNarutoPlayerBody(a,m);
 const rect=marker&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},body);if(!rect)return null;
 if(a.active==="naruto-yw-si"&&a.superSteel){if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||attacker.candidateJ!==j)return f({boundary:"naruto-one-tail-si-steel-owner"});const r=applyOneSISteel(a,m,vo,rect,j.frame);return r.boundary?r:f({...r,actor:seal(r.actor,m)});}
 if(a.active==="naruto-sw-si"&&a.superSteel){if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||attacker.candidateJ!==j)return f({boundary:"naruto-four-tail-si-steel-owner"});const r=applyFourTailSISuperSteel(a,m,vo,rect,j.frame);return r.boundary?r:f({...r,actor:seal(r.actor,m)});}
 if(a.active==="naruto-sw-wi"&&a.superSteel){if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||attacker.candidateJ!==j)return f({boundary:"naruto-four-tail-wi-steel-owner"});const r=applyFourTailWISuperSteel(a,m,vo,rect,j.frame);return r.boundary?r:f({...r,actor:seal(r.actor,m)});}
 if((a.active==="naruto-sw-down-u"||ownsOneTailDownU(a,m)||ownsOneTailDownJ(a,m)||ownsOneI(a,m)||ownsOneWI(a,m)||ownsOneTailAirI(a,m))&&a.steel&&!(a.energyOverLoad&&(ownsOneI(a,m)||ownsOneWI(a,m)))){
  if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||attacker.candidateJ!==j)return f({boundary:"naruto-four-tail-down-u-steel-owner"});
  const result=applyNarutoGroundSteel(a,vo,rect,j.facing,j.frame);return result.boundary?result:f({...result,actor:seal(result.actor,m)});
 }
 if(isOneTailGuard(a)&&a.defenseActive&&!stockGuardRearHit(a,attacker??j)){if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||attacker.candidateJ!==j)return f({boundary:"naruto-one-tail-guard-owner"});return lightGuard(a,m,vo,rect,j.facing,j.frame,{sourceAction:"naruto-one-tail-guard"});}
 if(isFourTailGuard(a)&&a.defenseActive&&!stockGuardRearHit(a,attacker??j)){if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||attacker.candidateJ!==j)return f({boundary:"naruto-four-tail-guard-owner"});return lightGuard(a,m,vo,rect,j.facing,j.frame,{sourceAction:"naruto-four-tail-guard"});}
 if(a.actorSymbol===1302||a.actorSymbol===1858){
  if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||attacker.candidateJ!==j)return f({boundary:"naruto-wankai-melee-owner"});
  const r=beginTransformedNarutoHurt(a,vo,rect,j.facing,j.frame,false);
  return r?f({actor:seal(r.actor,m),hit:r.hit}):f({boundary:a.actorSymbol===1858?"naruto-four-tail-melee-fatal":"naruto-wankai-melee-fatal"});
 }
 if((a.inAir||a.pose==="jump")&&!(isArcadeNarutoPlayerZhao3(a,m)&&a.inAir&&!a.steel))return f({boundary:"naruto-first-airborne-hit"});
 if(a.active==="naruto-down-j"&&a.downJSteel||isArcadeNarutoPlayerZhao3(a,m)&&a.steel){
  if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||attacker.candidateJ!==j)return f({boundary:"naruto-melee-steel"});
  const result=applyNarutoGroundSteel(a,vo,rect,j.facing,j.frame);
  return result.boundary?result:f({...result,actor:seal(result.actor,m)});
 }
 if(a.active==="guard"&&a.defenseActive&&!stockGuardRearHit(a,attacker??j)){
  if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||attacker.candidateJ!==j)return f({boundary:"naruto-melee-guard"});
  return lightGuard(a,m,vo,rect,j.facing,j.frame);
 }
 const interrupted=isArcadeNarutoPlayerZhao3(a,m);
 if(interrupted&&(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||attacker.candidateJ!==j||!a.inAir&&(!a.grounded||!a.isTouchBottom)||a.isTouchSide))return f({boundary:"naruto-zhao3-counter-owner"});
 const h=f({kind:"hit",attacker:"p2",target:"p1",frame:j.frame,hitVO:vo,hitType:vo.hitType,hpBefore:a.hp,hpAfter:Math.max(0,a.hp-vo.power),hitRect:rect,hitCenter:f({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:f({x:vo.hitx*j.facing,y:interrupted&&a.inAir?-3:0}),...zhao3CounterEvidence(a,interrupted)});
 if(h.hpAfter===0){if(interrupted)return f({boundary:a.inAir?"naruto-zhao3-air-counter-fatal":"naruto-zhao3-ground-counter-fatal"});if(!ownsBleachArcadeTarget(attacker,{mission:m,entry})||attacker.candidateJ!==j)return f({boundary:"naruto-melee-fatal"});terminal.set(h,{mission:m,entry,attacker,victim:a});return f({fatal:h});}
 const result=f({actor:seal({...applyZhao3CounterHurt(a,h,interrupted),canBeHit:false,isAllowBeHit:false,qi:Math.min(300,a.qi+vo.power*.08)},m),hit:h});
 if(entry.id==="renji"&&isRenjiSecond(m)&&a.isTouchSide===true)renjiWallMelee.set(result,{mission:m,entry,attacker,victim:a});
 return result;
}

// Source ordinary doHurt clears _doingAction/steel and replaces the primary
// velocity. On F496 the authored launch has not yet lifted the actor; its
// old -19.2 vertical channel is cancelled, not resumed as a fake jump.
const zhao3CounterEvidence=(a,interrupted)=>interrupted?{sourceAction:a.inAir?"naruto-zhao3-air-counter":"naruto-zhao3-ground-counter",interruptedFrame:a.frame,priorVelocity:f([a.vecX,a.vecY])}:{};
const clearZhao3Counter=interrupted=>interrupted?{zhao3State:null,zhao3Cell:null,zhao3Body:null,zhao3Sound:null,steel:false,steelContactFlash:false,dampingX:.1,dampingY:.5,isApplyG:true}:{};

function applyZhao3CounterHurt(a,h,interrupted){
 if(interrupted&&a.inAir)return startZhao3InterruptedHurt({...a,...clearZhao3Counter(true),hp:h.hpAfter,hitGap:4},{...h.hurtVelocity,hurtTime:h.hitVO.hurtTime});
 return {...applyLocalStockHurt(a,h),...clearZhao3Counter(interrupted),...(a.active==="naruto-down-bisha"?{bishaState:null}:{} )};
}
