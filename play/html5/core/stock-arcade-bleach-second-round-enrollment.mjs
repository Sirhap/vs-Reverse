// Narrow ordinary Naruto #737 / Renji #696 second-stage source. Geometry
// qualification is not a fatal receipt: only the signed live strike can
// issue that receipt in the battle's contact callback.
import {isStockArcadeOppositeWinnerSecondStage} from "./stock-arcade-winner-flow.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isOriginalRenjiReactions} from "./original-stock-renji.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {readStockFirstJHitVO} from "./stock-first-j.mjs";

export function isArcadeRenjiSecondRoundEnrollment(mission,entry,resources,receipts){
 return !!(isStockArcadeOppositeWinnerSecondStage(mission)&&mission.mode===20&&mission.phase==="ready"&&
   mission.comicType===1&&mission.p1.fighter==="naruto"&&mission.p1.assister==="kon"&&
   mission.p2.fighter==="renji"&&mission.p2.assister==="kon"&&mission.map==="xianshi"&&
   mission.attackRate===1&&mission.hpRate===1&&resources?.mode===20&&resources.mission===mission&&
   resources.map?.scene==="xianshi"&&resources.map.stage?.id==="xianshi"&&
   resources.p2?.stageTwo===entry&&isOriginalArcadeSecondFighter(entry,"renji")&&
   isOriginalRenjiReactions(entry.reactions)&&ownsStockBattleLoadingReceipts(resources,receipts));
}
const renjiK1=Object.freeze({id:"k1",power:20,hitType:1,hitx:2,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
const sameHit=(actual,source)=>Object.keys(source).every(k=>Object.hasOwn(actual??{},k)&&actual[k]===source[k]);
export function qualifyArcadeRenjiSecondGroundK1({mode,stage,attacker:a,victim:b,hit,autoEndRoundAble,endLocked,isTimerOver,simultaneous=false,counterContact=false}={}){
 if(mode!==20||stage?.id!=="xianshi"||autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||
   simultaneous||counterContact||!a||!b||!hit||hit.detached||hit.detachedArrow||hit.hpAfter!==0||hit.hpBefore!==b?.hp||
   !(b.hp>0&&b.hp<=20)||a.actionState!==10||a.actionLabel!=="砍1"||
   b.defenseActive||b.actionState===20||b.steel||b.canBeHit!==true||(b.hitGap??0)!==0)return null;
 const p1=a.id==="naruto"&&b.id==="renji"&&a.slot==="p1"&&b.slot==="p2";
 const p2=a.id==="renji"&&b.id==="naruto"&&a.slot==="p2"&&b.slot==="p1";
 if(!p1&&!p2)return null;
 if(![a,b].every(v=>v.actorSymbol===(v.id==="naruto"?737:696)&&v.heavy===3&&v.attackRate===1&&
   v.alive===true&&v.grounded===true&&v.inAir===false&&v.isTouchBottom===true&&!v.isTouchSide&&
   v.y===stage.playerBottom&&v.x>stage.left&&v.x<stage.right&&[1,-1].includes(v.facing)&&
   v.cachedBodyFrame===v.frame))return null;
 const vo=p1?readStockFirstJHitVO("naruto"):renjiK1,first=p1?132:135,rect=hit.hitRect,pushX=2*a.facing;
 if(!sameHit(hit.hitVO,vo)||hit.frame!==a.frame||![first,first+1].includes(hit.frame)||
   !rect||![rect.x,rect.y,rect.width,rect.height].every(Number.isFinite)||rect.width<=0||rect.height<=0||
   (p1?(a.active!=="attack"||hit.attacker!=="naruto"||hit.target!=="renji"||hit.power!==20||hit.pushX!==pushX):
     (a.active!=="candidate-j"||hit.attacker!=="p2"||hit.target!=="p1"||hit.hitType!==1||hit.hurtVelocity?.x!==pushX||hit.hurtVelocity?.y!==0)))return null;
 return Object.freeze({seat:p1?1:2,pushX});
}

// Both verified ordinary TIME leads: allow the original zero callback to finish
// ordinary idle physics with HP/input locked. The actual clock, not this
// source-shape predicate, owns the timeout and winner.
export function qualifyArcadeRenjiSecondOrdinaryTimeout({mode,stage,p1:a,p2:b}={}){
 if(mode!==20||stage?.id!=="xianshi"||a?.id!=="naruto"||a.slot!=="p1"||
   b?.id!=="renji"||b.slot!=="p2"||!Number.isFinite(a.hp)||!Number.isFinite(b.hp)||a.hp<=0||b.hp<=0||a.hp===b.hp)return false;
 return [a,b].every(v=>v.actorSymbol===(v.id==="naruto"?737:696)&&v.alive===true&&
   v.grounded===true&&v.inAir===false&&v.isTouchBottom===true&&!v.isTouchSide&&
   v.y===stage.playerBottom&&v.x>stage.left&&v.x<stage.right&&v.active==="move"&&
   v.pose==="idle"&&v.actionState===0&&v.frame===1&&v.cachedBodyFrame===1&&
   v.vecX===0&&v.vecY===0&&!v.vec2X&&!v.candidateJ);
}
