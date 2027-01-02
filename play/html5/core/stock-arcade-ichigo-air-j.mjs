// Narrow signed Mode20 owner for the same source #642 air-J motion.
import {enterIchigoAirJMotion,stepIchigoAirJ,readIchigoAirJAttack,readIchigoAirJHitVO} from "./stock-ichigo-air-j.mjs";
import {ownsArcadeTieredJumpTrack} from "./stock-arcade-tiered-movement.mjs";
import {isOriginalIchigoAirJ} from "./original-stock-ichigo-air-j.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {claimArcadeCandidateHit} from "./stock-arcade-candidate-strike.mjs";
import {beginStockSakuraOrdinaryHurt} from "./stock-arcade-sakura-ordinary-hurt.mjs";
import {STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";

const activeOwners=new WeakMap(),hurtOwners=new WeakMap(),J=STOCK_JUMP_PROFILES.sakura.frames;
export function ownsArcadeIchigoAirJ(a,resources,mission){
 const token=a?.arcadeAirJ,o=activeOwners.get(token);
 return !!o&&!!(resources||mission)&&(!resources||o.resources===resources)&&(!mission||o.resources.mission===mission)&&
   ownsStockBattleLoadingReceipts(o.resources,o.receipts)&&a.id==="ichigo"&&a.actorSymbol===642&&a.slot==="p1"&&
   a.active==="ichigo-air-j"&&a.frame===o.frame;
}
export function stepArcadeIchigoAirJ(a,input,t,{resources,receipts}={}){
 const mission=resources?.mission,stage=resources?.map?.stage;
 if(resources?.mode!==20||t.mode!==20||t.arcadeMission!==mission||t.stage!==stage||!isStockArcadeCandidateFirstStage(mission)||
    !isVerifiedOriginalMode40MuyecunPack(resources.map)||!ownsStockBattleLoadingReceipts(resources,receipts)||!isOriginalIchigoAirJ(resources.p1?.arcadeAirJ)||
    a?.id!=="ichigo"||a.actorSymbol!==642||a.slot!=="p1"||!a.alive||a.vec2X)return null;
 const c={...t,tick:t.outerTick},current=ownsArcadeIchigoAirJ(a,resources);let next;
 if(current)next=stepIchigoAirJ(a,input,c);
 else{
   if(a.active!=="jump"||a.pose!=="jump"||!ownsArcadeTieredJumpTrack(a.jumpTrack,a,resources.map)||a.airJSpent||!a.inAir||!input.attack)return null;
   next=enterIchigoAirJMotion({...a,active:"move",move:a.jumpTrack},input,c);
 }
 if(!next)return null;
 if(next.active==="ichigo-air-j"){
   const token=Object.freeze({});activeOwners.set(token,{resources,receipts,frame:next.frame,spent:current?activeOwners.get(a.arcadeAirJ).spent:{hit:false}});
   return {...next,arcadeAirJ:token,jumpTrack:null,child:0};
 }
 // F98 calls the original falling/landing projection, not a new jump.
 const move=next.move;
 return {...next,active:next.pose==="jump"?"jump":"move",arcadeAirJ:null,jumpTrack:move,child:move?.evidence?.childFrame??0};
}
export function readArcadeIchigoAirJOverlap(a,v,body,resources){
 if(!ownsArcadeIchigoAirJ(a,resources)||activeOwners.get(a.arcadeAirJ).spent.hit||a.cachedBodyFrame!==a.frame||!v?.alive||v.hitGap!==0||!v.isAllowBeHit||!body)return null;
 return stockSecondJIntersection(stockSecondJWorldRect(readIchigoAirJAttack(a.frame),a),{left:body.x,right:body.x+body.width,top:body.y,bottom:body.y+body.height});
}

// A real overlap can claim one source window for this particular action.
export function claimArcadeIchigoAirJOverlap(a,v,body,resources){
 const rect=readArcadeIchigoAirJOverlap(a,v,body,resources);if(!rect)return null;
 activeOwners.get(a.arcadeAirJ).spent.hit=true;return rect;
}
export function ownsArcadeIchigoAirJHurt(a,mission){
 const o=hurtOwners.get(a?.airJHurt);return !!o&&o.mission===mission&&o.valid()&&a.id==="sakura"&&a.actorSymbol===629&&a.active==="ichigo-air-j-hurt"&&
   (a.pose==="hurt"&&a.frame>=932&&a.frame<=939||a.pose==="jump"&&(a.frame===J.fall||a.frame>=J.land&&a.frame<J.landIdleCallback));
}
export function beginArcadeIchigoAirJGroundHurt({hit,victim:v,mission,entry,resources,receipts}={}){
 const valid=()=>resources?.mode===20&&resources.mission===mission&&resources.p2?.candidate===entry&&isStockArcadeCandidateFirstStage(mission)&&mission.p2.fighter==="sakura"&&
    isOriginalArcadeCandidateEntry(entry,"sakura")&&isOriginalIchigoAirJ(resources.p1?.arcadeAirJ)&&ownsStockBattleLoadingReceipts(resources,receipts);
 if(!valid()||v?.id!=="sakura"||v.actorSymbol!==629||v.slot!=="p2"||!v.alive||!v.grounded||v.inAir||!v.isTouchBottom||v.y!==resources.map.stage.playerBottom||
    v.isTouchSide!==false||v.active==="guard"||v.defending||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hitGap!==0||!v.isAllowBeHit||
    !Number.isFinite(v.hp)||v.hp<=30||hit?.sourceAction!=="ichigo-air-j"||hit.attacker!=="ichigo"||hit.target!==v.id||hit.wall!==false||hit.recoil!==null||
    hit.hpBefore!==v.hp||hit.hpAfter!==v.hp-30||hit.power!==30||![91,92].includes(hit.frame)||![2,-2].includes(hit.pushX)||hit.hitVO!==readIchigoAirJHitVO())return null;
 const a=beginStockSakuraOrdinaryHurt(v,{hpAfter:hit.hpAfter,vecX:hit.pushX,vecY:6,hold:14,active:"ichigo-air-j-hurt"});
 if(!a||!claimArcadeCandidateHit(hit,mission,entry,v))return null;
 const token=Object.freeze({});hurtOwners.set(token,{mission,valid});return {...a,airJHurt:token};
}
