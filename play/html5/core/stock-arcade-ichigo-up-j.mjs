// Signed original #642 W+J Type4 ordinary launch of first-stage Sakura.
// The common ordinary clock owns physics/timers; this adapter owns only a
// genuinely claimed original hit with this exact source and target.
import {beginStockSakuraOrdinaryHurt} from "./stock-arcade-sakura-ordinary-hurt.mjs";
import {STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isOriginalIchigoUpJCombat} from "./stock-ichigo-up-j-media.mjs";
import {readIchigoUpJHitVO} from "./stock-ichigo-up-j.mjs";
import {claimArcadeCandidateHit} from "./stock-arcade-candidate-strike.mjs";
const J=STOCK_JUMP_PROFILES.sakura.frames,owners=new WeakMap();
export function ownsArcadeIchigoUpJHurt(a,mission){
 const o=owners.get(a?.upJHurt);return !!o&&o.mission===mission&&o.valid()&&a.id==="sakura"&&a.actorSymbol===629&&a.active==="ichigo-up-j-hurt"&&
   (a.pose==="hurt"&&a.frame>=932&&a.frame<=939||a.pose==="jump"&&(a.frame===J.fall||a.frame>=J.land&&a.frame<J.landIdleCallback));
}
export function beginArcadeIchigoUpJHurt({hit,victim:v,mission,entry,resources,receipts}={}){
 const valid=()=>resources?.mode===20&&resources.mission===mission&&resources.p2?.candidate===entry&&isStockArcadeCandidateFirstStage(mission)&&mission.p2.fighter==="sakura"&&
   isOriginalArcadeCandidateEntry(entry,"sakura")&&isOriginalIchigoUpJCombat(resources.p1?.arcadeUpJ)&&ownsStockBattleLoadingReceipts(resources,receipts);
 if(!valid()||v?.id!=="sakura"||v.actorSymbol!==629||v.slot!=="p2"||!v.alive||!v.grounded||v.inAir||!v.isTouchBottom||v.y!==resources.map.stage.playerBottom||
   v.isTouchSide!==false||v.active==="guard"||v.defending||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hitGap!==0||!v.isAllowBeHit||
   !Number.isFinite(v.hp)||v.hp<=60||hit?.sourceAction!=="ichigo-up-j"||hit.attacker!=="ichigo"||hit.target!==v.id||hit.wall!==false||hit.recoil!==null||
   hit.hpBefore!==v.hp||hit.hpAfter!==v.hp-60||hit.power!==60||![249,250,251,252].includes(hit.frame)||![1,-1].includes(hit.pushX)||hit.hitVO!==readIchigoUpJHitVO(hit.frame))return null;
 const a=beginStockSakuraOrdinaryHurt(v,{hpAfter:hit.hpAfter,vecX:hit.pushX,vecY:-16,hold:18,active:"ichigo-up-j-hurt"});
 if(!a||!claimArcadeCandidateHit(hit,mission,entry,v))return null;
 const token=Object.freeze({});owners.set(token,{mission,valid});return {...a,upJHurt:token};
}
