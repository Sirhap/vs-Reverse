// Original GameMainLogicCtrler.checkHit pre-samples BOTH rectangles, then
// P1's victim.beHit/owner.hit followed by P2's victim.beHit/owner.hit.
// This cohort is the observed living Mode20 Ichigo/Sakura grounded J1 pair.
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {ownsArcadeCandidateHit} from "./stock-arcade-candidate-strike.mjs";
import {beginArcadeCandidateHurt} from "./stock-arcade-candidate-hurt.mjs";
import {addStockSingleArcadeHitScore} from "./stock-single-arcade-score.mjs";
import {stockLastContactEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
const capQi=(a,inc)=>Math.min(300,a.qi+inc);
function actor(a,id,slot,actorSymbol,pose,frames){
 return a?.id===id&&a.slot===slot&&a.actorSymbol===actorSymbol&&a.alive===true&&
   a.pose===pose&&a.active==="attack"&&a.actionLabel==="砍1"&&a.actionState===10&&frames.includes(a.frame)&&a.cachedBodyFrame===a.frame&&
   a.grounded===true&&a.inAir===false&&a.isTouchBottom===true&&a.isTouchSide===false&&a.y===570&&
   a.isAllowBeHit===true&&a.hitGap===0&&a.steel===false&&a.defending===false&&a.hurtOverride===false&&a.defenseRate===1&&a.flatDefense===0&&
   [a.x,a.hp,a.qi].every(Number.isFinite)&&a.hp>0&&a.qi>=0&&a.qi<=300&&[1,-1].includes(a.facing);
}
function sample(h,owner,victim,power,hitType){
 const vo=h?.hitVO,r=h?.rect;
 return h?.attacker===owner.id&&h.target===victim.id&&h.frame===owner.frame&&h.sourceAction===undefined&&h.wall===false&&h.recoil===null&&
   h.power===power&&h.hpBefore===victim.hp&&h.hpAfter===victim.hp-power&&h.hpAfter>0&&h.pushX===3*owner.facing&&h.hurtTime===300&&
   vo?.id==="k1"&&vo.power===power&&vo.hitType===hitType&&vo.hitx===3&&vo.hity===0&&vo.hurtTime===300&&vo.hurtType===0&&vo.isBreakDef===false&&
   r&&[r.x,r.y,r.width,r.height].every(Number.isFinite)&&r.width>0&&r.height>0;
}
// Source-data gate only. It cannot mint or consume actual collision receipts.
export function stockSakuraJ1TradeSamples(p1,p2,one,two,t){
 return Boolean(t?.animation===true&&t.actionEnabled===true&&!t.suppressContacts&&!t.timeoutHpLocked&&Number.isSafeInteger(t.outerTick)&&
   actor(p1,"ichigo","p1",642,"attack",[131,132])&&actor(p2,"sakura","p2",629,"j1",[162,163])&&p1.facing===-p2.facing&&
   sample(one,p1,p2,40,1)&&sample(two,p2,p1,30,2));
}
function hurt(victim,h,incoming,outgoing){
 return {...victim,...h.read(),guardBreakHold:undefined,pose:"hurt",active:"hurt",actionLabel:"被打",strike:null,hurt:h,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,
   retainedGrant:victim.pose,retainedGrantFrame:victim.frame,qi:capQi(victim,Math.min(20,incoming.power*.08)+Math.min(15,outgoing.power*.17))};
}
const row=(hit,owner,victim,tick,round)=>Object.freeze({round,tick,kind:"hit",sourceAction:"sakura-j1-trade",wall:false,recoil:null,attacker:owner.slot,target:victim.slot,
 frame:hit.frame,hpAfter:hit.hpAfter,hitType:hit.hitVO.hitType,hitCenter:{x:hit.rect.x+hit.rect.width/2,y:hit.rect.y+hit.rect.height/2}});
export function resolveArcadeSakuraJ1Trade({p1,p2,one,two,t,mission,entry,resources,receipts,round,score}={}){
 if(!stockSakuraJ1TradeSamples(p1,p2,one,two,t)||resources?.mode!==20||resources.mission!==mission||
   !isStockArcadeCandidateFirstStage(mission)||mission.p2.fighter!=="sakura"||mission.attackRate!==1||mission.hpRate!==1||
   resources.p2?.candidate!==entry||!isOriginalArcadeCandidateEntry(entry,"sakura")||!ownsStockBattleLoadingReceipts(resources,receipts)||
   !p1.strike||!p2.strike||!ownsArcadeCandidateHit(one,mission,entry,p2,t.outerTick,p1.strike)||!ownsArcadeCandidateHit(two,mission,entry,p1,t.outerTick,p2.strike)||
   !Number.isInteger(round)||round<1||!Number.isInteger(score))return null;
 // Validate both native samples before either reaction can consume its receipt.
 const bHurt=beginArcadeCandidateHurt({hit:one,victim:p2,entry,mission});
 const aHurt=beginArcadeCandidateHurt({hit:two,victim:p1,entry,mission});
 if(!bHurt||!aHurt){bHurt?.retire();aHurt?.retire();return null;}
 p2.strike.retire();p1.strike.retire();
 const contacts=[row(one,p1,p2,t.outerTick,round),row(two,p2,p1,t.outerTick,round)];
 return {p1:hurt(p1,aHurt,two,one),p2:hurt(p2,bHurt,one,two),contacts,
   freeze:stockLastContactEffectFreezeFrames(contacts),
   score:addStockSingleArcadeHitScore(score,{mode:20,keyMode:mission.keyMode,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:21,hitVO:one.hitVO})};
}
