// Source Type-5 fatal Getsuga in the signed first village Sasuke matchup.
// Own the fatal receipt separately from ordinary J and Naruto guard-chip KOs.
import {isStockGroundProjectile,resolveStockGroundProjectileContact,STOCK_ICHIGO_GROUND_U} from "./stock-ichigo-ground-u.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {startArcadeGroundUDeathActor,advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
const own=new WeakSet();
const owned=(fields,actor)=>{const d=Object.freeze({...fields,actor:Object.freeze(actor),phase:actor.flyPhase,frame:actor.frame,actionState:actor.actionState});own.add(d);return d;};
export const ownsArcadeGroundUFatal=(d,mission=d?.mission,entry=d?.candidateEntry)=>own.has(d)&&d.mode===20&&d.mission===mission&&d.candidateEntry===entry&&isOriginalArcadeCandidateEntry(entry,"sasuke");
export function beginArcadeGroundUFatal({resources,receipts,mission,entry,victim,shot,body,t,row}){
 if(entry?.id!=="sasuke"||!isOriginalArcadeCandidateEntry(entry,"sasuke")||!isStockArcadeCandidateFirstStage(mission)||
    resources?.mission!==mission||resources.p2?.candidate!==entry||!ownsStockBattleLoadingReceipts(resources,receipts)||
    !isStockGroundProjectile(shot)||shot.profile!==STOCK_ICHIGO_GROUND_U.projectile||shot.owner!=="p1"||t.mode!==20||t.arcadeMission!==mission||t.stage!==resources.map.stage||
    t.actionEnabled!==true||t.timeoutHpLocked||t.animation!==true||victim.id!=="sasuke"||victim.slot!=="p2"||victim.y!==resources.map.stage.playerBottom||
    victim.isTouchBottom!==true||victim.cachedBodyFrame!==victim.frame||victim.hitGap!==0||victim.isAllowBeHit!==true)return null;
 const found=resolveStockGroundProjectileContact(shot,{...victim,body,canBeHit:true},t),c=found.contact;
 if(!c||row?.kind!=="ko"||row.attacker!=="p1"||row.target!=="p2"||row.hitType!==5||row.hpAfter!==0||row.hitCenter.x!==c.hitRect.x+c.hitRect.width/2||row.hitCenter.y!==c.hitRect.y+c.hitRect.height/2)return null;
 const actor=startArcadeGroundUDeathActor(victim,{power:c.hitVO.power,hitType:5,facing:shot.facing});
 if(!actor)return null;
 return owned({mode:20,mission,candidateEntry:entry,stage:resources.map.stage,result:Object.freeze({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),
   loserAlive:false,loserHp:0,loserFighterId:"sasuke",winnerFighterId:"ichigo",hit:row},actor);
}
export function advanceArcadeGroundUFatal(death,{animationTick,speedPlus,camera}){
 if(!ownsArcadeGroundUFatal(death))throw new TypeError("Expected owned candidate fatal U");
 const effects=[],actor=advanceArcadeGroundUFly(death.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},death.stage,
   (symbol,a,sound)=>effects.push({type:"floor-impact",symbolId:symbol,soundId:sound,x:a.x,y:a.y,shakeY:symbol===543?6:2}));
 return {state:owned(death,{...actor,renderX:actor.x,renderY:actor.y}),events:effects};
}
