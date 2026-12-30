import {ownsOneTailAirI} from "./stock-arcade-naruto-one-tail-air-i.mjs";
import {ownsOneSI,ownsOneWI,ownsOneI} from "./stock-arcade-naruto-one-tail-i.mjs";
import {startOneTailSIFly,startOneTailWIFly,startOneTailIFly} from "./stock-arcade-ground-u-fly.mjs";
// Original #737 kj1 declares hurtType1, unlike k4's ordinary hurt. Fatal
// doHurt immediately takes FighterMC.playHurtFly and death sound, not k4's hold.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {startArcadeNarutoBishaFly,startArcadeNarutoDownJFly,advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
const f=Object.freeze,owners=new WeakSet();
const own=(fields,actor)=>{const d=f({...fields,actor:f(actor),phase:actor.flyPhase,frame:actor.frame,actionState:actor.actionState});owners.add(d);return d;};
export const ownsArcadeNarutoType5Fatal=(d,mission=d?.mission,entry=d?.candidateEntry)=>owners.has(d)&&d.mode===20&&d.mission===mission&&d.candidateEntry===entry&&isRoundCandidate(entry,d.loserFighterId);
export const ownsArcadeNarutoDownJFatal=(d,...args)=>d?.move==="down-j"&&ownsArcadeNarutoType5Fatal(d,...args);
export const ownsArcadeNarutoGroundBishaFatal=(d,...args)=>d?.move==="ground-bisha"&&ownsArcadeNarutoType5Fatal(d,...args);
export const beginArcadeNarutoDownJFatal=args=>begin("down-j",args);
export const beginArcadeNarutoGroundBishaFatal=args=>begin("ground-bisha",args);
function begin(move,{mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver}={}){
 const bisha=move==="ground-bisha";
 const stage=resources?.map?.stage,v=hit?.hitVO;
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||
   victim?.id!==entry.id||victim?.alive!==true||victim.hp!==hit?.hpBefore||!(bisha?[680,681,682,683]:[252,253,254,255]).includes(hit.frame)||hit.hpAfter!==0||!(victim.hp>0&&victim.hp<=100)||
   v?.id!==(bisha?"bs":"kj1")||v.power!==100||v.hitType!==5||v.hitx!==(bisha?10:8)||v.hity!==(bisha?0:-1)||v.hurtType!==1||v.hurtTime!==0||!v.isBreakDef||
   bisha&&(attacker?.active!=="naruto-ground-bisha"||attacker.frame!==hit.frame||attacker.bishaState?.hit?.vo!==v)||attacker?.id!=="naruto"||attacker.actorSymbol!==737||attacker.slot!=="p1"||victim.slot!=="p2"||
   ![victim,attacker].every(a=>a.grounded===true&&!a.inAir&&a.isTouchBottom&&!a.isTouchSide&&a.y===stage.playerBottom&&a.x>stage.left&&a.x<stage.right))return null;
 const a=(bisha?startArcadeNarutoBishaFly:startArcadeNarutoDownJFly)(victim,hit,{fatal:true});if(!a||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim}))return null;
 return own({move,mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit},
   {...a,pose:"ko-hurt",active:"hurt",qi:Math.min(300,victim.qi+8),uryuuArrows:f([])});
}
export function beginOneTailMaximumFatal({mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,v=hit?.hitVO;
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||!ownsOneSI(attacker,mission)||
  autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||victim?.id!==entry.id||victim.slot!=="p2"||!victim.alive||victim.hp!==hit?.hpBefore||!(victim.hp>0&&victim.hp<=500)||hit.hpAfter!==0||
  attacker.frame!==hit.frame||hit.frame<711||hit.frame>726||v?.id!=="cbs"||v.power!==500||v.hitType!==5||v.hitx!==50||v.hity!==0||v.hurtType!==1||v.isBreakDef||
  ![victim,attacker].every(a=>a.grounded===true&&!a.inAir&&a.isTouchBottom&&!a.isTouchSide&&a.y===stage.playerBottom&&a.x>stage.left&&a.x<stage.right))return null;
 const a=startOneTailSIFly(victim,hit,{fatal:true});if(!a||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim}))return null;
 return own({move:"naruto-one-tail-maximum",mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit},{...a,pose:"ko-hurt",active:"hurt",qi:Math.min(300,victim.qi+20),uryuuArrows:f([])});
}
export function beginOneTailUpperFatal({mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,v=hit?.hitVO,air=ownsOneTailAirI(attacker,mission);
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||!(air||ownsOneWI(attacker,mission))||
  autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||victim?.id!==entry.id||victim.slot!=="p2"||!victim.alive||victim.hp!==hit?.hpBefore||!(victim.hp>0&&victim.hp<=350)||hit.hpAfter!==0||
  attacker.frame!==hit.frame||hit.frame<614||hit.frame>619||v?.id!=="sbs"||v.power!==350||v.hitType!==3||v.hitx!==15||v.hity!==-15||v.hurtType!==1||v.isBreakDef||
  !victim.grounded||victim.inAir||!victim.isTouchBottom||victim.isTouchSide||victim.y!==stage.playerBottom||
  (air?!attacker.inAir:!attacker.grounded||attacker.inAir||!attacker.isTouchBottom||attacker.y!==stage.playerBottom)||attacker.isTouchSide||
  ![victim,attacker].every(a=>a.x>stage.left&&a.x<stage.right))return null;
 const a=startOneTailWIFly(victim,hit,{fatal:true});if(!a||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim}))return null;
 return own({move:air?"naruto-one-tail-air-i":"naruto-one-tail-upper",mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit},{...a,pose:"ko-hurt",active:"hurt",qi:Math.min(300,victim.qi+20),uryuuArrows:f([])});
}
export function beginOneTailNeutralFinalFatal({mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver}={}){
 const stage=resources?.map?.stage,v=hit?.hitVO;
 if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||!ownsOneI(attacker,mission)||
  autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||victim?.id!==entry.id||victim.slot!=="p2"||!victim.alive||victim.hp!==hit?.hpBefore||!(victim.hp>0&&victim.hp<=130)||hit.hpAfter!==0||
  attacker.frame!==hit.frame||v?.id!=="bs2"||v.power!==130||v.hitType!==5||v.hitx!==10||v.hity!==0||v.hurtType!==1||v.isBreakDef||
  ![victim,attacker].every(a=>a.grounded===true&&!a.inAir&&a.isTouchBottom&&!a.isTouchSide&&a.y===stage.playerBottom&&a.x>stage.left&&a.x<stage.right))return null;
 const a=startOneTailIFly(victim,hit,{fatal:true});if(!a||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim}))return null;
 return own({move:"naruto-one-tail-neutral-final",mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit},{...a,pose:"ko-hurt",active:"hurt",qi:Math.min(300,victim.qi+10.4),uryuuArrows:f([])});
}
export function advanceArcadeNarutoDownJFatal(death,clock){
 if(!ownsArcadeNarutoDownJFatal(death))throw Error("Expected signed down J death");return advanceArcadeNarutoType5Fatal(death,clock);
}
export function advanceArcadeNarutoType5Fatal(death,{animationTick=false,speedPlus=.5,camera}={}){
 if(!ownsArcadeNarutoType5Fatal(death))throw Error("Expected authentic Naruto down-strike death");
 const events=[],a=advanceArcadeGroundUFly(death.actor,{animation:animationTick,speedPlus,camera:{zoom:camera.zoom,targetRect:camera.screenRect}},death.stage,
  (symbol,a,sound)=>events.push({type:"floor-impact",symbolId:symbol,soundId:sound,x:a.x,y:a.y,shakeY:symbol===543?6:2}));
 return {state:own(death,{...a,canBeHit:a.hitGap===0,renderX:a.x,renderY:a.y}),events};
}
