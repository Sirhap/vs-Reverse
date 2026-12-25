// #249's last clone hit is ordinary hurtType0/hity-7, not an instant fly.
// The first clone and older clones must already have exhausted their
// damage windows; the last hit's remaining window is shorter than beHitGap.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isArcadeNarutoClone} from "./stock-arcade-naruto-up-j.mjs";
import {advanceArcadeNarutoHeavyDeathActor} from "./stock-arcade-naruto-j4-death.mjs";
const f=Object.freeze,owners=new WeakSet(),beaten=f({uryuu:985,chad:859,ichigo_zero:604});
function own(fields,actor){const d=f({...fields,actor:f(actor),phase:actor.phase,frame:actor.frame,actionState:actor.actionState});owners.add(d);return d;}
export const ownsArcadeNarutoUpJFatal=(d,mission=d?.mission,entry=d?.candidateEntry)=>owners.has(d)&&d.mode===20&&d.mission===mission&&d.candidateEntry===entry&&isRoundCandidate(entry,d.loserFighterId);
export function admitNarutoLastCloneWindow(pack,attacker,hit,clones){
 if(!Array.isArray(clones)||!clones.every(c=>isArcadeNarutoClone(pack,c))||!(attacker?.active==="naruto-up-j"&&attacker.frame>=325||attacker?.active==="move"&&attacker.pose==="idle"))return false;
 const last=clones.filter(c=>c.symbol===249&&c.frame===hit?.frame);
 return hit?.cloneSymbol===249&&[15,16,17].includes(hit.frame)&&last.length===1&&
  clones.every(c=>c.symbol===236?c.frame>=16:c===last[0]||c.frame>=18);
}
export function beginArcadeNarutoUpJFatal({mission,entry,resources,receipts,hit,victim,attacker,clones,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,v=hit?.hitVO,pack=resources?.p1?.narutoUpJ;
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||
   autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||victim?.id!==entry.id||!beaten[victim.id]||victim?.alive!==true||victim.hp!==hit?.hpBefore||
   !(victim.hp>0&&victim.hp<=40)||hit.hpAfter!==0||v?.id!=="kj25"||v.power!==40||v.hitType!==3||v.hitx!==4||v.hity!==-7||v.hurtType!==0||v.hurtTime!==500||v.isBreakDef||
   !admitNarutoLastCloneWindow(pack,attacker,hit,clones)||attacker?.id!=="naruto"||attacker.actorSymbol!==737||attacker.slot!=="p1"||victim.slot!=="p2"||
   ![victim,attacker].every(a=>a.grounded===true&&!a.inAir&&a.isTouchBottom&&!a.isTouchSide&&a.y===stage.playerBottom&&a.x>stage.left&&a.x<stage.right)||
   !claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim,clone:clones.find(c=>c.symbol===249&&c.frame===hit.frame)}))return null;
 const a={...victim,hp:0,alive:false,isAlive:false,pose:"ko-hurt",active:"hurt",actionState:21,actionLabel:"被打",phase:"beaten",frame:beaten[victim.id],age:0,hold:18,child:0,
   cachedBodyFrame:null,hitGap:4,canBeHit:false,isAllowBeHit:false,isApplyG:true,gravity:4,vecX:hit.pushX,vecY:-13,dampingX:.1,dampingY:.5,
   vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,frameCallbacks:0,candidateJ:null,uryuuArrows:f([]),qi:Math.min(300,victim.qi+3.2)};
 return own({mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit},a);
}
export function advanceArcadeNarutoUpJFatal(death,context={}){
 if(!ownsArcadeNarutoUpJFatal(death))throw Error("Expected authentic Naruto last clone death");
 if(death.phase==="dead")return {state:death,events:[]};
 const {actor,events}=advanceArcadeNarutoHeavyDeathActor(death.actor,death.stage,context);
 return {state:own(death,actor),events};
}
