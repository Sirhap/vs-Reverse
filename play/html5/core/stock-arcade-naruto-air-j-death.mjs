// #737 Air J (15 callbacks, +8 Y) and throw1 finish (33 callbacks,
// zero Y after its actual Type11 opening). Both retain ordinary hurtType0
// before the original low-floor death, never heavy-down or flight.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isArcadeNarutoPlayer,isArcadeNarutoPlayerAirJ} from "./stock-arcade-naruto-player.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const f=Object.freeze,owners=new WeakSet(),profiles=f({
 uryuu:f({beaten:985,bounce:1013,down:1022}),chad:f({beaten:859,bounce:887,down:896}),ichigo_zero:f({beaten:604,bounce:632,down:641}),
});
const own=(fields,actor)=>{const d=f({...fields,actor:f(actor),phase:actor.phase,frame:actor.frame,actionState:actor.actionState});owners.add(d);return d;};
const owns=(d,m,e,source)=>owners.has(d)&&d.source===source&&d.mode===20&&d.mission===m&&d.candidateEntry===e&&isRoundCandidate(e,d.loserFighterId);
export const ownsArcadeNarutoAirJFatal=(d,m=d?.mission,e=d?.candidateEntry)=>owns(d,m,e,"air-j");
export const ownsArcadeNarutoThrow1Fatal=(d,m=d?.mission,e=d?.candidateEntry)=>owns(d,m,e,"throw1");
export const beginArcadeNarutoAirJFatal=args=>begin(args,"air-j");
export const beginArcadeNarutoThrow1Fatal=args=>begin(args,"throw1");
function begin({mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver}={},source){
 const thrown=source==="throw1",power=thrown?50:30,velocityY=thrown?0:8,hold=thrown?33:15;
 const stage=resources?.map?.stage,v=hit?.hitVO,p=profiles[victim?.id];
 if(!p||!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||
   autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||victim?.id!==entry.id||!victim.alive||victim.hp!==hit?.hpBefore||!(victim.hp>0&&victim.hp<=power)||
   hit.hpAfter!==0||!(thrown?[526,527]:[89,90,91,92]).includes(hit.frame)||v?.id!==(thrown?"sh12":"tk")||v.power!==power||v.hitType!==(thrown?3:2)||v.hitx!==(thrown?5:3)||v.hity!==velocityY||v.hurtType!==0||v.hurtTime!==(thrown?1000:400)||v.isBreakDef||
   !(thrown?isArcadeNarutoPlayer(attacker,mission)&&attacker.active==="naruto-throw1"&&attacker.frame===hit.frame&&victim.catchHeld===true&&attacker.grounded&&!attacker.inAir:isArcadeNarutoPlayerAirJ(attacker,mission))||attacker.slot!=="p1"||victim.slot!=="p2"||victim.inAir||!victim.grounded||!victim.isTouchBottom||victim.y!==stage.playerBottom||
   ![attacker,victim].every(a=>!a.isTouchSide&&a.x>stage.left&&a.x<stage.right)||!claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim}))return null;
 const actor={...victim,hp:0,alive:false,isAlive:false,pose:"ko-hurt",active:"hurt",phase:"beaten",actionState:21,actionLabel:"被打",frame:p.beaten,child:0,age:0,hold,catchHeld:false,
   cachedBodyFrame:null,hitGap:4,canBeHit:false,isAllowBeHit:false,isApplyG:true,vecX:hit.pushX,vecY:velocityY,dampingX:.1,dampingY:.5,
   vec2X:victim.vec2X??0,vec2Y:victim.vec2Y??0,damping2X:victim.damping2X??0,damping2Y:victim.damping2Y??0,gravity:4,candidateJ:null,uryuuArrows:f([]),qi:Math.min(300,victim.qi+power*.08)};
 return own({mode:20,source,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit},actor);
}
export function advanceArcadeNarutoAirJFatal(d,o){if(!ownsArcadeNarutoAirJFatal(d))throw Error("Expected signed Naruto airborne J death");return advance(d,o);}
export function advanceArcadeNarutoThrow1Fatal(d,o){if(!ownsArcadeNarutoThrow1Fatal(d))throw Error("Expected signed Naruto throw1 death");return advance(d,o);}
function advance(d,context={}){
 if(d.phase==="dead")return {state:d,events:[]};
 const {actor,events}=advanceArcadeNarutoGroundedOrdinaryDeathActor(d.actor,d.stage,context);
 return {state:own(d,actor),events};
}
export function advanceArcadeNarutoGroundedOrdinaryDeathActor(actor,stage,{animationTick=false,speedPlus=.5,camera}={}){
 const p=profiles[actor.id],s=stepStockJumpPhysics(actor,{stage,camera,speedPlus}),events=[];s.grounded=!s.inAir;
 if(animationTick){
  if(s.hitGap>0&&--s.hitGap===0){s.canBeHit=true;s.isAllowBeHit=true;}
  const age=++s.age;
  if(s.phase==="beaten"){
   if(age<=s.hold)s.frame=p.beaten+Math.min(age,7);
   else{
    if(s.inAir)throw Error("Source ordinary grounded death left the admitted floor");
    Object.assign(s,{phase:"bounce",frame:p.bounce,actionLabel:"击飞_弹",dampingX:2,dampingY:0});
    events.push({type:"floor-impact",symbolId:261,soundId:22,x:s.x,y:s.y,shakeY:2},{type:"death-voice"});
   }
  }else if(s.phase==="bounce"&&age>=s.hold+4)Object.assign(s,{phase:"down",frame:p.down,actionState:23,actionLabel:"击飞_倒"});
  else if(s.phase==="down")Object.assign(s,{phase:"dead",actionState:30});
  s.cachedBodyFrame=s.phase==="beaten"?s.frame:null;
 }
 return {actor:{...s,renderX:s.x,renderY:s.y},events};
}
