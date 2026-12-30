import {ownsOneI,sameOneTailICast} from "./stock-arcade-naruto-one-tail-i.mjs";
import {startOneTailIFly} from "./stock-arcade-ground-u-fly.mjs";
// A lethal bs1/bs3 locks HP once, not future contact. justHit("bs1") still
// reads the original hurtHit at F649 and the remaining hitboxes must overlap.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isArcadeNarutoPlayer,readArcadeNarutoPlayerJ} from "./stock-arcade-naruto-player.mjs";
import {startArcadeNarutoBishaFly,advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
import {advanceArcadeNarutoGroundedOrdinaryDeathActor} from "./stock-arcade-naruto-air-j-death.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze,owners=new WeakSet(),issued=new WeakMap(),spent=new WeakSet(),beaten={uryuu:985,chad:859,ichigo_zero:604};
function own(fields,a){const actor=f({...a,pose:"ko-hurt",active:"hurt",renderX:a.x,renderY:a.y}),d=f({...fields,actor,phase:actor.flyPhase??actor.phase,frame:actor.frame,actionState:actor.actionState});owners.add(d);return d;}
export const ownsArcadeNarutoBishaEarlyFatal=(d,m=d?.mission,e=d?.candidateEntry)=>owners.has(d)&&d.mode===20&&d.mission===m&&d.candidateEntry===e&&isRoundCandidate(e,d.loserFighterId);
function ordinary(v,h){
 const o=h.hitVO;
 return {...v,hp:0,alive:false,isAlive:false,actionState:21,actionLabel:"被打",phase:"beaten",flyPhase:null,lastHurtId:o.id,frame:beaten[v.id],age:0,hold:3+Math.round(o.hurtTime*.03),child:0,catchHeld:false,
  cachedBodyFrame:null,hitGap:4,canBeHit:false,isAllowBeHit:false,isApplyG:true,gravity:4,vecX:h.pushX,vecY:0,dampingX:.1,dampingY:.5,vec2X:v.vec2X??0,vec2Y:v.vec2Y??0,damping2X:0,damping2Y:0,candidateJ:null,uryuuArrows:f([]),qi:Math.min(300,v.qi+o.power*.08)};
}
function originalHit(a,m,h){
 const vo=h?.hitVO;
 if(ownsOneI(a,m))return a.formI.frame(h?.frame)?.hit?.vo===vo&&a.frame===h.frame&&h.frame>=528&&h.frame<=563&&vo?.id==="bs1"&&vo.power===30&&vo.hitType===4&&vo.hitx===6&&vo.hity===0&&vo.hurtTime===800&&vo.hurtType===0&&!vo.isBreakDef;
 if(!isArcadeNarutoPlayer(a,m)||a.active!=="naruto-ground-bisha"||a.slot!=="p1"||a.frame!==h?.frame||a.bishaState?.hit?.vo!==vo)return false;
 return (vo.id==="bs1"&&h.frame>=638&&h.frame<=648&&vo.power===10&&vo.hitx===10&&vo.hurtTime===1000||
         vo.id==="bs3"&&h.frame>=655&&h.frame<=679&&vo.power===30&&vo.hitx===0&&vo.hurtTime===800)&&vo.hurtType===0&&vo.hitType===4&&vo.hity===0&&!vo.isBreakDef;
}
export function beginArcadeNarutoBishaEarlyFatal({mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage;
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||!originalHit(attacker,mission,hit)||
   autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||victim?.id!==entry.id||victim.slot!=="p2"||!victim.alive||victim.hp!==hit.hpBefore||hit.hpAfter!==0||!(victim.hp>0&&victim.hp<=hit.power)||
   ![attacker,victim].every(a=>!a.isTouchSide&&!a.inAir&&a.grounded&&a.isTouchBottom&&a.y===stage.playerBottom&&a.x>stage.left&&a.x<stage.right)||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim}))return null;
 return own({mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit,oneTail:attacker.actorSymbol===1302,oneCast:attacker.actorSymbol===1302?attacker.bishaState:null,first:true,lockedFinal:false,lockedCount:0},ordinary(victim,hit));
}
export function advanceArcadeNarutoBishaEarlyFatal(d,{animationTick=false,speedPlus=.5,camera}={}){
 if(!ownsArcadeNarutoBishaEarlyFatal(d))throw Error("Expected original early bisha death");
 if(d.phase==="dead")return {state:d,events:[]};
 if(!d.lockedFinal){const r=advanceArcadeNarutoGroundedOrdinaryDeathActor(d.actor,d.stage,{animationTick,speedPlus,camera});return {state:own(d,r.actor),events:r.events};}
 const events=[],a=advanceArcadeGroundUFly(d.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},d.stage,
  (symbol,a,sound)=>events.push({type:"floor-impact",symbolId:symbol,soundId:sound,x:a.x,y:a.y,shakeY:symbol===543?6:2}));
 return {state:own(d,{...a,canBeHit:a.hitGap===0}),events};
}
export function sampleArcadeNarutoBishaLocked(d,a){
 if(!ownsArcadeNarutoBishaEarlyFatal(d)||d.lockedFinal||spent.has(d)||d.phase!=="beaten"||!isArcadeNarutoPlayer(a,d.mission))return null;
 const v=d.actor,h=readArcadeNarutoPlayerJ(a,d.mission),vo=h?.hitVO,final=d.oneTail?vo?.id==="bs2":vo?.id==="bs";
 if(!h||(!final&&!originalHit(a,d.mission,h))||!(d.oneTail?sameOneTailICast(d.oneCast,a,d.mission)&&a.formI.frame(a.frame)?.hit?.vo===vo:a.active==="naruto-ground-bisha"&&a.bishaState?.hit?.vo===vo)||v.alive||v.hp!==0||v.inAir||!v.grounded||v.isTouchSide||v.hitGap!==0||!v.canBeHit||v.cachedBodyFrame!==v.frame)return null;
 const b=d.candidateEntry.reactions.bodyArea(v.frame,v.x,v.y,v.facing),rect=b&&stockSecondJIntersection(h.rect,{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height});if(!rect)return null;
 const hit=f({frame:h.frame,hitVO:vo,power:vo.power,hpBefore:0,hpAfter:0,hitRect:rect,pushX:vo.hitx*a.facing}),actor=final?(d.oneTail?startOneTailIFly:startArcadeNarutoBishaFly)(v,hit,{fatal:true,locked:true}):ordinary(v,hit);if(!actor)return null;
 const next=own({...d,lockedFinal:final,lockedCount:d.lockedCount+1},final?{...actor,qi:Math.min(300,v.qi+(d.oneTail?10.4:8))}:actor);
 spent.add(d);issued.set(next,{d,a,hit});return f({death:next,hit,final});
}
export function claimArcadeNarutoBishaLocked(d,prior,a,hit){const p=issued.get(d);if(!p||p.d!==prior||p.a!==a||p.hit!==hit)return false;issued.delete(d);return true;}
