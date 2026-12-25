// #737 招3 second marker: hurtType1 invokes native hurt-fly immediately,
// including the death voice and -3 vertical impulse for an airborne victim.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isArcadeNarutoPlayerZhao3} from "./stock-arcade-naruto-player.mjs";
import {startArcadeNarutoZhao3Fly,advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
const f=Object.freeze,owners=new WeakSet();
const own=(fields,actor)=>{const d=f({...fields,actor:f(actor),phase:actor.flyPhase,frame:actor.frame,actionState:actor.actionState});owners.add(d);return d;};
export const ownsArcadeNarutoZhao3Fatal=(d,m=d?.mission,e=d?.candidateEntry)=>owners.has(d)&&d.mode===20&&d.mission===m&&d.candidateEntry===e&&isRoundCandidate(e,d.loserFighterId);
export function beginArcadeNarutoZhao3Fatal({mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,v=hit?.hitVO;
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||
   autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||victim?.id!==entry.id||!victim.alive||victim.hp!==hit?.hpBefore||!(victim.hp>0&&victim.hp<=60)||
   hit.hpAfter!==0||![504,505].includes(hit.frame)||v?.id!=="zh32"||v.power!==60||v.hitType!==3||v.hitx!==8||v.hity!==0||v.hurtType!==1||v.hurtTime!==0||v.isBreakDef||
   !isArcadeNarutoPlayerZhao3(attacker,mission)||attacker.slot!=="p1"||victim.slot!=="p2"||!attacker.inAir||!victim.inAir||!victim.zhao3FirstLaunch||!victim.j4Launch||
   ![attacker,victim].every(a=>!a.isTouchSide&&a.x>stage.left&&a.x<stage.right))return null;
 const actor=startArcadeNarutoZhao3Fly(victim,hit,{fatal:true});
 if(!actor||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim}))return null;
 return own({mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit},
   {...actor,pose:"ko-hurt",active:"hurt",qi:Math.min(300,victim.qi+4.8),uryuuArrows:f([])});
}
export function advanceArcadeNarutoZhao3Fatal(d,{animationTick=false,speedPlus=.5,camera}={}){
 if(!ownsArcadeNarutoZhao3Fatal(d))throw Error("Expected signed Naruto second up-U death");
 const events=[],actor=advanceArcadeGroundUFly(d.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},d.stage,
   (symbol,a,sound)=>events.push({type:"floor-impact",symbolId:symbol,soundId:sound,x:a.x,y:a.y,shakeY:symbol===543?6:2}));
 return {state:own(d,{...actor,canBeHit:actor.hitGap===0,renderX:actor.x,renderY:actor.y}),events};
}
