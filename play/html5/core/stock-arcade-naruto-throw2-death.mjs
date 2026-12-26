// #737 摔2 uses five repeated ordinary sh21 contacts followed by sh22.
// Once one sh21 is lethal, original GameEndCtrl locks HP but beHit remains: each
// actual remaining marker restarts the ordinary hold, and sh22 chooses flight.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isArcadeNarutoPlayer,readArcadeNarutoPlayerJ} from "./stock-arcade-naruto-player.mjs";
import {startArcadeNarutoThrow2Fly,advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
import {advanceArcadeNarutoGroundedOrdinaryDeathActor} from "./stock-arcade-naruto-air-j-death.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze,owners=new WeakSet(),lockedHits=new WeakMap(),spent=new WeakSet(),beaten=f({uryuu:985,chad:859,ichigo_zero:604});
const own=(fields,actor)=>{const d=f({...fields,actor:f(actor),phase:actor.flyPhase??actor.phase,frame:actor.frame,actionState:actor.actionState});owners.add(d);return d;};
export const ownsArcadeNarutoThrow2Fatal=(d,m=d?.mission,e=d?.candidateEntry)=>owners.has(d)&&d.mode===20&&d.mission===m&&d.candidateEntry===e&&isRoundCandidate(e,d.loserFighterId);
export function beginArcadeNarutoThrow2Fatal({mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,v=hit?.hitVO,first=v?.id==="sh21";
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||
   autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||victim?.id!==entry.id||!victim.alive||victim.hp!==hit?.hpBefore||!(victim.hp>0&&victim.hp<=20)||
   hit.hpAfter!==0||!(first?hit.frame>=566&&hit.frame<=585&&v.hitx===0&&v.hurtType===0:v?.id==="sh22"&&[586,587,588].includes(hit.frame)&&v.hitx===-10&&v.hurtType===1)||v.power!==20||v.hitType!==4||v.hity!==0||v.hurtTime!==1000||v.isBreakDef||
   !isArcadeNarutoPlayer(attacker,mission)||attacker.active!=="naruto-throw2"||attacker.frame!==hit.frame||victim.active!=="hurt"||attacker.slot!=="p1"||victim.slot!=="p2"||
   ![attacker,victim].every(a=>!a.isTouchSide&&!a.inAir&&a.grounded&&a.y===stage.playerBottom&&a.x>stage.left&&a.x<stage.right))return null;
 const actor=first?ordinary(victim):startArcadeNarutoThrow2Fly(victim,hit,{fatal:true});if(!actor||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim}))return null;
 return own({mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit,first,lockedFinal:false,lockedCount:0},
   {...actor,pose:"ko-hurt",active:"hurt",qi:Math.min(300,victim.qi+1.6),uryuuArrows:f([])});
}
function ordinary(victim){
 return {...victim,hp:0,alive:false,isAlive:false,pose:"ko-hurt",active:"hurt",actionState:21,actionLabel:"被打",phase:"beaten",flyPhase:null,frame:beaten[victim.id],age:0,hold:33,child:0,catchHeld:false,
   cachedBodyFrame:null,hitGap:4,canBeHit:false,isAllowBeHit:false,isApplyG:true,gravity:4,vecX:0,vecY:0,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,candidateJ:null,uryuuArrows:f([])};
}
export function advanceArcadeNarutoThrow2Fatal(d,{animationTick=false,speedPlus=.5,camera}={}){
 if(!ownsArcadeNarutoThrow2Fatal(d))throw Error("Expected signed Naruto throw2 death");
 if(d.phase==="dead")return {state:d,events:[]};
 if(d.first&&!d.lockedFinal){const r=advanceArcadeNarutoGroundedOrdinaryDeathActor(d.actor,d.stage,{animationTick,speedPlus,camera});return {state:own(d,r.actor),events:r.events};}
 const events=[],actor=advanceArcadeGroundUFly(d.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},d.stage,
   (symbol,a,sound)=>events.push({type:"floor-impact",symbolId:symbol,soundId:sound,x:a.x,y:a.y,shakeY:symbol===543?6:2}));
 return {state:own(d,{...actor,canBeHit:actor.hitGap===0,renderX:actor.x,renderY:actor.y}),events};
}

export function sampleArcadeNarutoThrow2Locked(d,attacker){
 if(!ownsArcadeNarutoThrow2Fatal(d)||!d.first||d.lockedFinal||spent.has(d)||d.phase!=="beaten")return null;
 const victim=d.actor,h=readArcadeNarutoPlayerJ(attacker,d.mission),final=h?.hitVO?.id==="sh22";
 if(!(final||h?.hitVO?.id==="sh21")||!isArcadeNarutoPlayer(attacker,d.mission)||attacker.active!=="naruto-throw2"||
   victim.hp!==0||victim.alive||victim.inAir||!victim.grounded||victim.hitGap!==0||!victim.canBeHit||victim.cachedBodyFrame!==victim.frame||victim.isTouchSide)return null;
 const b=d.candidateEntry.reactions.bodyArea(victim.frame,victim.x,victim.y,victim.facing);
 const rect=b&&stockSecondJIntersection(h.rect,{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height});if(!rect)return null;
 const hit=f({frame:h.frame,hitVO:h.hitVO,power:h.hitVO.power,hpBefore:0,hpAfter:0,hitRect:rect,pushX:h.hitVO.hitx*attacker.facing});
 const actor=final?startArcadeNarutoThrow2Fly(victim,hit,{fatal:true,locked:true}):ordinary(victim);if(!actor)return null;
 const next=own({...d,lockedFinal:final,lockedCount:d.lockedCount+1},{...actor,pose:"ko-hurt",active:"hurt",qi:Math.min(300,victim.qi+1.6),renderX:actor.x,renderY:actor.y});
 spent.add(d);lockedHits.set(next,{d,attacker,hit});return f({death:next,hit,final});
}
export function claimArcadeNarutoThrow2Locked(d,prior,attacker,hit){
 const p=lockedHits.get(d);if(!p||p.d!==prior||p.attacker!==attacker||p.hit!==hit)return false;
 lockedHits.delete(d);return true;
}
