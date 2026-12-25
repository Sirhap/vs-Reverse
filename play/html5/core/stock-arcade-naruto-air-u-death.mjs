// Native #737 airborne U fatal hit: direct positive heavy-down, no bounce or
// get-up on a dead original candidate. Its common source heavy floor plays once.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isArcadeNarutoPlayerAirU} from "./stock-arcade-naruto-player.mjs";
import {startArcadeNarutoAirUHeavy,advanceArcadeNarutoAirUHeavy} from "./stock-arcade-ground-u-fly.mjs";
const f=Object.freeze,owners=new WeakSet();
const own=(fields,actor)=>{const d=f({...fields,actor:f(actor),phase:actor.flyPhase,frame:actor.frame,actionState:actor.actionState});owners.add(d);return d;};
export const ownsArcadeNarutoAirUFatal=(d,m=d?.mission,e=d?.candidateEntry)=>owners.has(d)&&d.mode===20&&d.mission===m&&d.candidateEntry===e&&isRoundCandidate(e,d.loserFighterId);
export function beginArcadeNarutoAirUFatal({mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,v=hit?.hitVO;
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||
   autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||victim?.id!==entry.id||!victim.alive||victim.hp!==hit?.hpBefore||!(victim.hp>0&&victim.hp<=80)||
   hit.hpAfter!==0||hit.frame<111||hit.frame>121||v?.id!=="tz"||v.power!==80||v.hitType!==3||v.hitx!==10||v.hity!==10||v.hurtType!==1||v.hurtTime!==400||v.isBreakDef||
   !isArcadeNarutoPlayerAirU(attacker,mission)||attacker.slot!=="p1"||victim.slot!=="p2"||victim.inAir||!victim.grounded||!victim.isTouchBottom||
   !(victim.y===stage.playerBottom||hit.airJFollow&&victim.airJGroundImpact&&victim.y===hit.victimYBefore&&victim.y>stage.playerBottom&&victim.y<=stage.playerBottom+4)||
   ![attacker,victim].every(a=>!a.isTouchSide&&a.x>stage.left&&a.x<stage.right))return null;
 const actor=startArcadeNarutoAirUHeavy(victim,hit,{fatal:true});
 if(!actor||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim}))return null;
 return own({mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit},
   {...actor,pose:"ko-hurt",active:"hurt",qi:Math.min(300,victim.qi+6.4),uryuuArrows:f([])});
}
export function advanceArcadeNarutoAirUFatal(d,{animationTick=false,speedPlus=.5,camera}={}){
 if(!ownsArcadeNarutoAirUFatal(d))throw Error("Expected signed Naruto airborne U death");
 if(d.phase==="dead")return {state:d,events:[]};
 const events=[],a=advanceArcadeNarutoAirUHeavy(d.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},d.stage,
  (actor,shakeY)=>events.push({type:"heavy-floor",x:actor.x,y:actor.y,shakeY}));
 return {state:own(d,{...a,renderX:a.x,renderY:a.y}),events};
}
