import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {isOriginalUlquiorraAirJ} from "./original-stock-ulquiorra.mjs";
import {isUlquiorraAirJClock} from "./stock-ulquiorra-air-j.mjs";
import {isUlquiorraAirUClock} from "./stock-ulquiorra-air-u.mjs";
import {isUlquiorraAirBishaClock} from "./stock-ulquiorra-air-bisha.mjs";
import {isStockUlquiorraDash,cancelUlquiorraDash} from "./stock-ulquiorra-dash.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
export function isUlquiorraAirCounterTarget(e,a){
 if(!isOriginalUlquiorraAirJ(e?.ulquiorraAirJ)||a?.id!=="ulquiorra"||a.actorSymbol!=null&&a.actorSymbol!==373||a.slot!=="p2"||!a.alive||a.hp<=40||!a.inAir||a.grounded||a.cachedBodyFrame!==a.frame||a.canBeHit===false||a.isAllowBeHit===false||(a.hitGap??0)>0)return false;
 return a.active==="move"&&a.pose==="jump"&&[45,50,55].includes(a.frame)&&a.move?.jumpState?.fighter==="ulquiorra"||a.active==="ulquiorra-air-j"&&isUlquiorraAirJClock(e.ulquiorraAirJ,a.ulquiorraAirJ)||a.active==="ulquiorra-air-u"&&isUlquiorraAirUClock(e.ulquiorraAirU,a.ulquiorraAirU)||a.active==="ulquiorra-air-bisha"&&isUlquiorraAirBishaClock(e.ulquiorraAirBisha,a.ulquiorraAirBisha)&&a.ulquiorraAirBisha.bodyWarm||isStockUlquiorraDash(a)&&a.airDash&&a.frame>=29;
}
export function beginUlquiorraAirCounter(e,a,h){
 if(!isUlquiorraAirCounterTarget(e,a)||h.attacker!=="p1"||![131,132].includes(h.sourceFrame)||h.hitVO.id!=="k1"||h.hitVO.hurtType!==0)throw TypeError("Expected signed #373 air counter");
 const k=a.ulquiorraAirJ??a.ulquiorraAirU??a.ulquiorraAirBisha??a.ulquiorraDash??a.move.jumpState;
 return {...applyLocalStockHurt(a,h),...(isStockUlquiorraDash(a)?{ulquiorraDashReceipt:cancelUlquiorraDash(a,"hurt"),ulquiorraDash:null,airDash:false,isCross:false}:{}),active:"candidate-hurt",frame:831,ulquiorraAirJ:null,ulquiorraAirU:null,ulquiorraAirBisha:null,
  ulquiorraAirCounter:{jumpTimes:k.jumpTimes??0,airHitTimes:k.airHitTimes??Number(!a.ulquiorraAirSpent)},candidateJ:null,canBeHit:false,isAllowBeHit:false,isFighter:true,isAlive:true,gravity:k.gravity??4,isApplyG:true,platformContact:k.platformContact,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0};
}
export function stepUlquiorraAirCounter(a,{stage,camera,animation,tick,speedPlus=.5}){
 const sc=camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera,n=stepStockJumpPhysics(a,{stage,camera:sc,speedPlus}),age=a.hurtAge+Number(animation),gap=Math.max(0,4-age);
 if(age<=a.hurtHold){const f=831+Math.min(7,age);return {...n,hurtAge:age,grounded:!n.inAir,frame:f,cachedBodyFrame:animation?f:a.cachedBodyFrame,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};}
 return resumeUlquiorraAirCounter(n,tick);
}
export function resumeUlquiorraAirCounter(n,tick){
 const {jumpTimes,airHitTimes}=n.ulquiorraAirCounter,out={...n,ulquiorraAirCounter:null,ulquiorraDefenseResume:true,justDefenseFrames:6,canBeHit:false,isAllowBeHit:false,hitGap:0},walk=createStockWalk(n.id,n);
 if(n.inAir){const j=createStockJump(n.id,{...n,fighter:n.id,controllerOnFloor:false,isApplyG:true});let move=resumeJumpFromAction(createJumpPreviewState(walk),j,tick,{fromFrame:838,jumpTimes,event:"ulquiorra-air-hurt-resume"});move={...move,jumpState:{...move.jumpState,airHitTimes}};return {...out,...move.actor,move,active:"move",grounded:false,cachedBodyFrame:null};}
 return {...out,...walk,active:"move",grounded:true,actionState:0,actionLabel:"站立",move:createJumpPreviewState(walk),idleFrame:2,childFrame:0,ulquiorraAirSpent:false,cachedBodyFrame:null};
}
