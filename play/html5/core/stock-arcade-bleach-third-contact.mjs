// Actual R3 nonfatal ground k1, using the common signed Naruto strike lane.
// No result, guard/special/assist or timer authority is created here.
import {isStockArcadeBankaiThirdStage} from "./stock-arcade-bleach-third-ordinary.mjs";
import {createArcadeBleachNarutoStrike,ownsBleachArcadeTarget} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isArcadeNarutoPlayer,readArcadeNarutoPlayerJ,retainArcadeNarutoGauges} from "./stock-arcade-naruto-player.mjs";
import {addStockSingleArcadeHitScore} from "./stock-single-arcade-score.mjs";
import {stockContactEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
const f=Object.freeze;
export function createArcadeBleachThirdContact({resources,receipts,clock}={}){
 const mission=resources?.mission,entry=resources?.p2?.stageTwo,stage=resources?.map?.stage;
 if(!isStockArcadeBankaiThirdStage(mission)||!Number.isSafeInteger(mission.score)||mission.score<0||typeof clock?.snapshot!=="function")return null;
 const lane=createArcadeBleachNarutoStrike({resources,receipts});if(!lane)return null;
 let score=mission.score;
 function consumePlayerContact(hit,p1,p2,ctx){
  if(!ctx?.actionEnabled||!ctx.animation||ctx.arcadeMission!==mission||ctx.stage!==stage||clock.snapshot().isTimerOver||
    !isArcadeNarutoPlayer(p1,mission)||!ownsBleachArcadeTarget(p2,{mission,entry,resources,receipts})||
    hit?.hitVO!==readArcadeNarutoPlayerJ(p1,mission)?.hitVO||hit?.hitVO?.id!=="k1"||hit.power!==20||hit.frame!==p1.frame||hit.hpBefore!==p2.hp)return null;
  if(hit.hpAfter===0)return f({boundary:"r3-p1-ko-result"});
  const damaged=lane.beginHurt(hit,p2);if(!damaged)return null;
  const a=retainArcadeNarutoGauges(p1,mission,{qi:Math.min(300,p1.qi+hit.power*.17)}),b=lane.retainGauges(damaged,{qi:Math.min(300,damaged.qi+hit.power*.08)});
  if(!a||!b)return null;
  const row=f({kind:"hit",attacker:"p1",target:"p2",frame:hit.frame,hitVO:hit.hitVO,hpBefore:hit.hpBefore,hpAfter:hit.hpAfter,hitType:hit.hitVO.hitType,
    hitCenter:f({x:hit.hitRect.x+hit.hitRect.width/2,y:hit.hitRect.y+hit.hitRect.height/2})});
  score=addStockSingleArcadeHitScore(score,{mode:20,keyMode:mission.keyMode,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:b.actionState,hitVO:hit.hitVO});
  return f({p1:a,p2:b,contacts:f([row]),freeze:stockContactEffectFreezeFrames(row)});
 }
 return f({lane,consumePlayerContact,read:()=>f({score})});
}
