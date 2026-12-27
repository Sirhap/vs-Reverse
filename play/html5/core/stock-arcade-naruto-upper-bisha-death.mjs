// The last #518 strike is a light Type1, but hurtType1 sends the loser through
// the original horizontal fly path. It is a detached attack, so awards +3.9 Qi.
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isNarutoUpperClone} from "./stock-arcade-naruto-upper-bisha.mjs";
import {startArcadeNarutoUpperBishaFly,advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
const f=Object.freeze,owners=new WeakSet();
function own(data,a){const actor=f({...a,pose:"ko-hurt",active:"hurt",renderX:a.x,renderY:a.y}),s=f({...data,actor,phase:actor.flyPhase,frame:actor.frame,actionState:actor.actionState});owners.add(s);return s;}
export const ownsNarutoUpperBishaFatal=(s,m=s?.mission,e=s?.candidateEntry)=>owners.has(s)&&s.mode===20&&s.mission===m&&s.candidateEntry===e&&isRoundCandidate(e,s.loserFighterId);
export function beginNarutoUpperBishaFatal({mission,entry,resources,receipts,hit,attacker,victim,clones,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,p=resources?.p1?.narutoUpperBisha,vo=hit?.hitVO,c=clones?.[0];
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||!isArcadeNarutoPlayer(attacker,mission)||
  autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||!Array.isArray(clones)||clones.length!==1||!isNarutoUpperClone(p,c)||!c.isAttacking||c.symbol!==518||c.frame!==hit?.frame||
  vo?.id!=="sbs2"||vo.power!==30||vo.hitType!==1||vo.hurtType!==1||vo.hity!==0||vo.hitx!==10||vo.checkDirect!==false||hit.cloneSymbol!==518||hit.hpAfter!==0||hit.hpBefore!==victim?.hp||
  !(victim.hp>0&&victim.hp<=30)||!victim.alive||victim.slot!=="p2"||victim.id!==entry.id||attacker.active!=="move"||attacker.pose!=="idle"||
  ![attacker,victim].every(a=>!a.isTouchSide&&a.isTouchBottom&&a.grounded&&!a.inAir&&a.x>stage.left&&a.x<stage.right)||victim.y<stage.playerBottom||victim.y>stage.playerBottom+(victim.upperFloorImpact?1:0))return null;
 const a=startArcadeNarutoUpperBishaFly(victim,hit,{fatal:true});if(!a||!claimBleachNarutoFatal(hit,{mission,resources,receipts,entry,attacker,victim,clone:c}))return null;
 return own({mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit},{...a,qi:Math.min(300,victim.qi+2.4),uryuuArrows:f([])});
}
export function advanceNarutoUpperBishaFatal(s,{animationTick=false,speedPlus=.5,camera}={}){
 if(!ownsNarutoUpperBishaFatal(s))throw Error("Expected original #518 release");
 if(s.phase==="dead")return {state:s,events:[]};
 const events=[],a=advanceArcadeGroundUFly(s.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},s.stage,
  (symbol,v,sound)=>events.push({type:"floor-impact",symbolId:symbol,soundId:sound,x:v.x,y:v.y,shakeY:symbol===543?6:2}));
 return {state:own(s,a),events};
}
