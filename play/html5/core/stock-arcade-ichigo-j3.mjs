// Source #642 k3 is an ordinary Type6 launch, never the authored Type5 down/fly.
// The source clock can be tested separately; only the signed Arcade receipt
// may create a live battle owner, and an unsigned source result is not one.
import {STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {beginStockSakuraOrdinaryHurt,stepStockSakuraOrdinaryHurt} from "./stock-arcade-sakura-ordinary-hurt.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isOriginalIchigoThirdJ} from "./original-stock-ichigo-third-j.mjs";
import {readIchigoThirdJHitVO} from "./stock-ichigo-third-j.mjs";
import {claimArcadeCandidateHit} from "./stock-arcade-candidate-strike.mjs";
const J=STOCK_JUMP_PROFILES.sakura.frames,authority=new WeakMap();
export const ICHIGO_ARCADE_J3_HIT=readIchigoThirdJHitVO();
const sameHit=vo=>vo&&Object.entries(ICHIGO_ARCADE_J3_HIT).every(([k,v])=>vo[k]===v);
export function beginStockSakuraJ3Hurt(v,hit){
 if(v?.id!=="sakura"||v.actorSymbol!==629||v.slot!=="p2"||v.alive!==true||v.grounded!==true||v.inAir!==false||v.isTouchBottom!==true||v.isTouchSide!==false||
   v.active==="guard"||v.defending||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hitGap!==0||v.isAllowBeHit!==true||
   !Number.isFinite(v.hp)||v.hp<=70||hit?.sourceAction!=="ichigo-j3"||hit.attacker!=="ichigo"||hit.target!==v.id||hit.wall!==false||hit.recoil!==null||
   hit.hpBefore!==v.hp||hit.hpAfter!==v.hp-70||hit.power!==70||![167,168,169].includes(hit.frame)||![7,-7].includes(hit.pushX)||!sameHit(hit.hitVO))return null;
 return beginStockSakuraOrdinaryHurt(v,{hpAfter:hit.hpAfter,vecX:hit.pushX,vecY:-13,hold:21,active:"ichigo-j3-lift"});
}
export function stepStockSakuraJ3Hurt(v,t,stage){
 return v?.active==="ichigo-j3-lift"?stepStockSakuraOrdinaryHurt(v,t,stage):null;
}
export function ownsArcadeIchigoJ3Lift(a,mission){
 const o=authority.get(a?.j3Lift);return !!o&&o.mission===mission&&a.id==="sakura"&&a.actorSymbol===629&&a.active==="ichigo-j3-lift"&&o.valid()&&
  (a.pose==="hurt"&&a.frame>=932&&a.frame<=939||a.pose==="jump"&&(a.frame===J.fall||a.frame>=J.land&&a.frame<J.landIdleCallback));
}
export function beginArcadeIchigoJ3Lift({hit,victim,mission,entry,resources,receipts}){
 const valid=()=>resources?.mode===20&&resources.mission===mission&&resources.p2?.candidate===entry&&isStockArcadeCandidateFirstStage(mission)&&mission.p2.fighter==="sakura"&&
   isOriginalArcadeCandidateEntry(entry,"sakura")&&isOriginalIchigoThirdJ(resources.p1?.ichigoJ3)&&ownsStockBattleLoadingReceipts(resources,receipts);
 if(!valid())return null;
 const a=beginStockSakuraJ3Hurt(victim,hit);if(!a||!claimArcadeCandidateHit(hit,mission,entry,victim))return null;
 const token=Object.freeze({});authority.set(token,{mission,valid});return {...a,j3Lift:token};
}
