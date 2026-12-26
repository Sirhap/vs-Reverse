// #737 摔2 F586–588 final sh22: signed 20 damage Type4, hurtType1,
// horizontal pull with hity0 uses original non-heavy hurtFly and floor bounce.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {startArcadeNarutoThrow2Fly,advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
const f=Object.freeze,owners=new WeakSet();
const own=(fields,actor)=>{const d=f({...fields,actor:f(actor),phase:actor.flyPhase,frame:actor.frame,actionState:actor.actionState});owners.add(d);return d;};
export const ownsArcadeNarutoThrow2Fatal=(d,m=d?.mission,e=d?.candidateEntry)=>owners.has(d)&&d.mode===20&&d.mission===m&&d.candidateEntry===e&&isRoundCandidate(e,d.loserFighterId);
export function beginArcadeNarutoThrow2Fatal({mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,v=hit?.hitVO;
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||
   autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||victim?.id!==entry.id||!victim.alive||victim.hp!==hit?.hpBefore||!(victim.hp>0&&victim.hp<=20)||
   hit.hpAfter!==0||v?.id!=="sh22"||v.power!==20||v.hitType!==4||v.hitx!==-10||v.hity!==0||v.hurtType!==1||v.hurtTime!==1000||v.isBreakDef||![586,587,588].includes(hit.frame)||
   !isArcadeNarutoPlayer(attacker,mission)||attacker.active!=="naruto-throw2"||attacker.frame!==hit.frame||victim.active!=="hurt"||attacker.slot!=="p1"||victim.slot!=="p2"||
   ![attacker,victim].every(a=>!a.isTouchSide&&!a.inAir&&a.grounded&&a.y===stage.playerBottom&&a.x>stage.left&&a.x<stage.right))return null;
 const actor=startArcadeNarutoThrow2Fly(victim,hit,{fatal:true});if(!actor||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim}))return null;
 return own({mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit},
   {...actor,pose:"ko-hurt",active:"hurt",qi:Math.min(300,victim.qi+1.6),uryuuArrows:f([])});
}
export function advanceArcadeNarutoThrow2Fatal(d,{animationTick=false,speedPlus=.5,camera}={}){
 if(!ownsArcadeNarutoThrow2Fatal(d))throw Error("Expected signed Naruto throw2 final death");
 const events=[],actor=advanceArcadeGroundUFly(d.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},d.stage,
   (symbol,a,sound)=>events.push({type:"floor-impact",symbolId:symbol,soundId:sound,x:a.x,y:a.y,shakeY:symbol===543?6:2}));
 return {state:own(d,{...actor,canBeHit:actor.hitGap===0,renderX:actor.x,renderY:actor.y}),events};
}
