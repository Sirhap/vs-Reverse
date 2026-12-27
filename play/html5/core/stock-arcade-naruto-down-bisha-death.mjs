// Detached original #581 Type5 final strike, distinct from neutral I and W+I.
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isNarutoDownBishaChild} from "./stock-arcade-naruto-down-bisha-clock.mjs";
import {startArcadeNarutoDownBishaFly,advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
const f=Object.freeze,owned=new WeakSet();
function own(s,a){const actor=f({...a,pose:"ko-hurt",active:"hurt",renderX:a.x,renderY:a.y}),v=f({...s,actor,phase:a.flyPhase,frame:a.frame,actionState:a.actionState});owned.add(v);return v;}
export const ownsNarutoDownBishaFatal=(s,m=s?.mission,e=s?.candidateEntry)=>owned.has(s)&&s.mode===20&&s.mission===m&&s.candidateEntry===e&&isRoundCandidate(e,s.loserFighterId);
export function beginNarutoDownBishaFatal({mission,entry,resources,receipts,hit,attacker,victim,clones,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,p=resources?.p1?.narutoDownBisha,c=clones?.[0],vo=hit?.hitVO;
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!isArcadeNarutoPlayer(attacker,mission)||
 autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||clones?.length!==1||!isNarutoDownBishaChild(p,c)||!c.frameCached||![32,33,34,35].includes(c.frame)||c.frame!==hit?.frame||hit.cloneSymbol!==581||
 vo?.id!=="cbs"||vo.power!==100||vo.hitType!==5||vo.hurtType!==1||vo.hity!==0||vo.hitx!==20||vo.isBreakDef!==false||hit.hpAfter!==0||hit.hpBefore!==victim.hp||
 victim.id!==entry.id||victim.slot!=="p2"||!victim.alive||victim.inAir||!victim.grounded||victim.isTouchSide||!(victim.hp>0&&victim.hp<=100)||
 !(attacker.active==="naruto-down-bisha-self"||attacker.active==="move"&&attacker.pose==="idle"))return null;
 const a=startArcadeNarutoDownBishaFly(victim,hit,{fatal:true});if(!a||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim,clone:c}))return null;
 return own({mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit},{...a,qi:Math.min(300,victim.qi+8),uryuuArrows:f([])});
}
export function advanceNarutoDownBishaFatal(s,{animationTick=false,speedPlus=.5,camera}={}){
 if(!ownsNarutoDownBishaFatal(s))throw Error("Expected original #581 lethal contact");
 if(s.phase==="dead")return {state:s,events:[]};
 const events=[],a=advanceArcadeGroundUFly(s.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},s.stage,
  (symbol,v,sound)=>events.push({type:"floor-impact",symbolId:symbol,soundId:sound,x:v.x,y:v.y,shakeY:symbol===543?6:2}));
 return {state:own(s,a),events};
}
