// Source Type-5 fatal Getsuga for the signed original village/forest candidate.
// Own the fatal receipt separately from ordinary J and Naruto guard-chip KOs.
import {isStockGroundProjectile,resolveStockGroundProjectileContact,STOCK_ICHIGO_GROUND_U} from "./stock-ichigo-ground-u.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isRoundCandidate,isForestRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {startArcadeGroundUDeathActor,advanceArcadeGroundUFly,staysOnArcadeFlyFloor} from "./stock-arcade-ground-u-fly.mjs";
const own=new WeakSet();
const owned=(fields,actor)=>{const d=Object.freeze({...fields,actor:Object.freeze(actor),phase:actor.flyPhase,frame:actor.frame,actionState:actor.actionState});own.add(d);return d;};
export const ownsArcadeGroundUFatal=(d,mission=d?.mission,entry=d?.candidateEntry)=>own.has(d)&&d.mode===20&&d.mission===mission&&d.candidateEntry===entry&&isRoundCandidate(entry,d.loserFighterId);
export function beginArcadeGroundUFatal({resources,receipts,mission,entry,victim,shot,body,t,row}){
 const forest=isForestRoundCandidate(entry,mission?.p2?.fighter),stage=resources?.map?.stage;
 if(!(forest?isMatchingForestEnrollment(mission,entry,resources,receipts):
    isStockArcadeCandidateFirstStage(mission)&&isRoundCandidate(entry,mission.p2.fighter)&&resources?.p2?.candidate===entry)||
    resources?.mission!==mission||!ownsStockBattleLoadingReceipts(resources,receipts)||
    !isStockGroundProjectile(shot)||shot.profile!==STOCK_ICHIGO_GROUND_U.projectile||shot.owner!=="p1"||t.mode!==20||t.arcadeMission!==mission||t.stage!==resources.map.stage||
    t.actionEnabled!==true||t.timeoutHpLocked||t.animation!==true||victim.id!==entry.id||victim.slot!=="p2"||
    !(forest?victim.platformContact&&stage.floors.includes(victim.platformContact)&&victim.y===victim.platformContact.y&&victim.isTouchBottom===false:
      victim.y===stage.playerBottom&&victim.isTouchBottom===true)||victim.cachedBodyFrame!==victim.frame||victim.hitGap!==0||victim.isAllowBeHit!==true)return null;
 const found=resolveStockGroundProjectileContact(shot,{...victim,body,canBeHit:true},t),c=found.contact;
 if(!c||row?.kind!=="ko"||row.attacker!=="p1"||row.target!=="p2"||row.hitType!==5||row.hpAfter!==0||row.victimFrame!==victim.frame||row.targetActionState!==victim.actionState||row.hitCenter.x!==c.hitRect.x+c.hitRect.width/2||row.hitCenter.y!==c.hitRect.y+c.hitRect.height/2)return null;
 const actor=startArcadeGroundUDeathActor(victim,{power:c.hitVO.power,hitType:5,facing:shot.facing});
 if(!actor)return null;
 if(forest){
   // Preflight the source fatal slow-motion lane on the actual supporting
   // platform; reject an edge before issuing a round-ending ownership receipt.
   // The card completion wall runs at normal speed before the first
   // slow-motion divider callback. Include it rather than inventing a rest.
   let a=advanceArcadeGroundUFly(actor,{animation:false,speedPlus:.5,camera:t.camera},stage,()=>{});
   if(!staysOnArcadeFlyFloor(actor,a))return null;
   for(let i=0;i<240&&a.actionState!==30;i++){
     const v=advanceArcadeGroundUFly(a,{animation:i%4===3,speedPlus:.25,camera:t.camera},stage,()=>{});
     if(!staysOnArcadeFlyFloor(a,v))return null;
     a=v;
   }
   if(a.actionState!==30)return null;
 }
 return owned({mode:20,mission,candidateEntry:entry,stage,...(forest?{forestStage:stage}:{}),result:Object.freeze({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),
   loserAlive:false,loserHp:0,loserFighterId:entry.id,winnerFighterId:"ichigo",hit:row},actor);
}
export function advanceArcadeGroundUFatal(death,{animationTick,speedPlus,camera}){
 if(!ownsArcadeGroundUFatal(death))throw new TypeError("Expected owned candidate fatal U");
 const effects=[],actor=advanceArcadeGroundUFly(death.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},death.stage,
   (symbol,a,sound)=>effects.push({type:"floor-impact",symbolId:symbol,soundId:sound,x:a.x,y:a.y,shakeY:symbol===543?6:2}));
 if(death.forestStage&&!staysOnArcadeFlyFloor(death.actor,actor))throw Error("Original fatal platform cohort left its admitted floor");
 return {state:owned(death,{...actor,renderX:actor.x,renderY:actor.y}),events:effects};
}
