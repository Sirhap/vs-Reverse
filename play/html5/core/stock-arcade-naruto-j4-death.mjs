// #737 k4 leads to normal hurt (hity -7 becomes -13); only when its
// dead, still-airborne victim exhausts the 18-callback hold does
// FighterMcCtrler.hurtFly(getVec2()) choose the original direct fly frame.
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {claimBleachNarutoFatal} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isFourTailHand} from "./stock-arcade-naruto-four-tail-j4.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const f=Object.freeze,owned=new WeakSet(),profiles=f({
 uryuu:f({symbol:387,beaten:985,fly:998,land:1003,bounce:1013,down:1022,children:1}),
 chad:f({symbol:541,beaten:859,fly:872,land:877,bounce:887,down:896,children:10}),
 ichigo_zero:f({symbol:270,beaten:604,fly:617,land:622,bounce:632,down:641,children:1}),
});
function own(fields,actor){const v=f({...fields,actor:f(actor),phase:actor.phase,frame:actor.frame,actionState:actor.actionState});owned.add(v);return v;}
export const ownsArcadeNarutoJ4Fatal=(d,mission=d?.mission,entry=d?.candidateEntry)=>owned.has(d)&&d.mode===20&&d.mission===mission&&d.candidateEntry===entry&&isRoundCandidate(entry,d.loserFighterId);
export function beginArcadeNarutoJ4Fatal({mission,entry,resources,receipts,hit,victim,attacker,clones,autoEndRoundAble,endLocked,isTimerOver}={}){
 const p=profiles[victim?.id],stage=resources?.map?.stage,v=hit?.hitVO;
 const hand=attacker?.actorSymbol===1858&&v?.id==="k3",clone=hand&&clones?.length===1?clones[0]:undefined,power=hand?80:50;
 const baseHit=!hand&&[202,203].includes(hit?.frame)&&v?.id==="k4"&&v.power===50&&v.hitType===3&&v.hitx===5&&v.hurtTime===500&&attacker?.actorSymbol===737;
 // Original hand detached at F208. Neither a parent HIT rectangle nor a
 // fabricated clone can stand for its original three-frame k3 marker.
 const handSample=hand&&isFourTailHand(resources?.p1?.narutoFourJ4,clone)&&attacker.active==="naruto-sw-j"&&attacker.formCut===4&&attacker.frame>=208&&
   hit?.cloneSymbol===1460&&hit.detached===true&&[1,2,3].includes(hit.frame)&&hit.frame===clone.frame&&
   v.power===80&&v.hitType===6&&v.hitx===-7&&v.hurtTime===600&&hit.pushX===v.hitx*clone.facing;
 if(!p||!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||!ownsStockBattleLoadingReceipts(resources,receipts)||
    autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||victim?.alive!==true||victim.hp!==hit?.hpBefore||!(victim.hp>0&&victim.hp<=power)||
    hit.hpAfter!==0||!(baseHit||handSample)||v.hity!==-7||v.hurtType!==0||v.isBreakDef||
    attacker?.id!=="naruto"||attacker.slot!=="p1"||victim.slot!=="p2"||victim.actorSymbol!==p.symbol||hand&&!isArcadeNarutoPlayer(attacker,mission)||
    ![attacker,victim].every(a=>a.inAir===false&&a.grounded&&a.isTouchBottom&&!a.isTouchSide&&a.y===stage.playerBottom&&a.x>stage.left&&a.x<stage.right)||
    !claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim,...(hand?{clone}:{})}))return null;
 const a={...victim,hp:0,alive:false,isAlive:false,pose:"ko-hurt",active:"hurt",actionState:21,actionLabel:"被打",phase:"beaten",frame:p.beaten,age:0,hold:Math.max(4,Math.round(v.hurtTime*.03)+3),child:0,
   cachedBodyFrame:null,hitGap:4,canBeHit:false,isAllowBeHit:false,isApplyG:true,gravity:4,vecX:hit.pushX,vecY:-13,dampingX:.1,dampingY:.5,
   vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,frameCallbacks:0,candidateJ:null,uryuuArrows:[],qi:Math.min(300,victim.qi+power*.08)};
 return own({mode:20,mission,candidateEntry:entry,stage,forestStage:stage,result:f({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false}),loserAlive:false,loserHp:0,loserFighterId:victim.id,winnerFighterId:"naruto",hit,...(hand?{hand:1460}:{})},a);
}
export function advanceArcadeNarutoJ4Fatal(death,context={}){
 if(!ownsArcadeNarutoJ4Fatal(death))throw Error("Expected authentic Naruto fourth-strike death");
 if(death.phase==="dead")return {state:death,events:[]};
 const {actor,events}=advanceArcadeNarutoHeavyDeathActor(death.actor,death.stage,context);
 return {state:own(death,actor),events};
}
// Shared authored ordinary heavy hurt clock (hurtType 0, hity -7, 500ms),
// independently admitted by the fourth strike or the detached last clone.
export function advanceArcadeNarutoHeavyDeathActor(actor,stage,{animationTick=false,speedPlus=.5,camera}={}){
 const p=profiles[actor.id],events=[];let s=actor;
 if(s.phase==="dead")return {actor:s,events};
 s=stepStockJumpPhysics(s,{stage,camera,speedPlus});s.grounded=!s.inAir;
 if(animationTick){
  if(s.hitGap>0&&--s.hitGap===0){s.canBeHit=true;s.isAllowBeHit=true;}
  if(s.phase==="beaten"){
   const age=++s.age;s.frame=p.beaten+Math.min(age,7);
   if(age>s.hold){
    if(!s.inAir)throw Error("Naruto ordinary heavy source expected an airborne death transition");
    // getVec2() is secondary velocity; zero here. playHurtFly(...,false)
    // takes the direct fly label and sets primary 0/0, damping 0/.5.
    Object.assign(s,{phase:"fly",frame:p.fly,actionState:22,actionLabel:"击飞",vecX:0,vecY:0,dampingX:0,dampingY:.5,flyLeft:15,yMin:s.y,child:1,frameCallbacks:0});
    events.push({type:"death-voice"});
   }
  }else if(s.phase==="fly"){
   s.yMin=Math.min(s.yMin,s.y);s.child=s.child%p.children+1;
   if(--s.flyLeft<=0&&!s.inAir)Object.assign(s,{phase:"land",frame:p.land,actionLabel:"击飞_落",child:0,frameCallbacks:1});
  }else if(s.phase==="land"){
   if(s.frameCallbacks<2){++s.frame;++s.frameCallbacks;}
   else{const bounce=Math.max(3,Math.min(8,(s.y-s.yMin)/25));Object.assign(s,{phase:"bounce",frame:p.bounce,actionState:24,actionLabel:"击飞_弹",vecY:-bounce,frameCallbacks:1});events.push({type:"floor-impact",symbolId:543,soundId:16,x:s.x,y:s.y,shakeY:Math.min(3,bounce)*2});}
  }else if(s.phase==="bounce"){
   if(s.frameCallbacks>=2&&!s.inAir){Object.assign(s,{phase:"down",frame:p.down,actionState:23,actionLabel:"击飞_倒",dampingX:2,dampingY:0});events.push({type:"floor-impact",symbolId:261,soundId:22,x:s.x,y:s.y,shakeY:2});}
   else ++s.frameCallbacks;
  }else if(s.phase==="down")Object.assign(s,{phase:"dead",actionState:30});
  s.cachedBodyFrame=s.phase==="beaten"?s.frame:null;
 }
 return {actor:{...s,renderX:s.x,renderY:s.y},events};
}
