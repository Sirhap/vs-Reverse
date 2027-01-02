// Original ordinary #500: a signed ordinary air action can be interrupted by
// real first-form Ichigo J1. Dash F25–34 remains invulnerable; F35–39 is the
// separate source-approved brake range. No reciprocal marker/wall/KO scope.
import {isOriginalGaaraReactions,isOriginalGaaraMotion,isOriginalGaaraAir} from "./original-stock-gaara.mjs";
import {isGaaraAirDashBrake,interruptGaaraAirDash} from "./stock-ground-dash.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction,hasGaaraAirMovementReceipt,retireGaaraAirMovementReceipt} from "./jump-preview-state.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";

import {isGaaraAirJ,retireGaaraAirJ} from "./stock-gaara-air-j.mjs";
import {isGaaraAirU,retireGaaraAirU} from "./stock-gaara-air-u.mjs";
const hurtOwners=new WeakMap(),resumeOwners=new WeakMap(),first=1005,last=1012;
const eligible=(e,a)=>isOriginalGaaraReactions(e.reactions)&&a.id==="gaara"&&a.actorSymbol===500&&a.slot==="p2"&&a.alive&&a.hp>40&&a.inAir&&!a.grounded&&
 a.cachedBodyFrame===a.frame&&!a.isTouchSide&&a.canBeHit!==false&&a.isAllowBeHit!==false&&!a.hitGap;
function source(e,a){
 if(!eligible(e,a))return null;
 if(isGaaraAirDashBrake(e.dash,a)&&a.move?.jumpState?.jumpTimes===0)return {kind:"dash",clock:a.move.jumpState,body:e.dash.body(a)};
 if(a.active==="move"&&isOriginalGaaraMotion(e.movement)&&hasGaaraAirMovementReceipt(a.move)&&a.move.actor.frame===a.frame&&a.move.actor.facing===a.facing&&
    a.move.jumpState.fighter==="gaara"&&a.move.jumpState.frame===a.frame&&a.move.jumpState.inAir)
  return {kind:"jump",clock:a.move.jumpState,body:e.movement.bodyArea(a.frame,a.x,a.y,a.facing)};
 const j=a.active==="gaara-air-j"&&isGaaraAirJ(e.gaaraAir,a.gaaraAirJ),u=a.active==="gaara-air-u"&&isGaaraAirU(e.gaaraAir,a.gaaraAirU),
  clock=j?a.gaaraAirJ:u?a.gaaraAirU:null;
 // Keep simultaneous source tk/tz contacts out of this independent slice.
 if(!isOriginalGaaraAir(e.gaaraAir)||!clock||clock.frame!==a.frame||clock.facing!==a.facing||e.gaaraAir.attackId(a.frame))return null;
 return {kind:j?"air-j":"air-u",clock,body:e.gaaraAir.bodyArea(a.frame,a.x,a.y,a.facing)};
}
export function sampleGaaraAirCounter(e,owner,victim,world,{dashOnly=false}={}){
 if(world.mode!==40||world.stage!==XIANSHI_STAGE||!world.animation||owner.id!=="ichigo"||owner.slot!=="p1"||owner.actorSymbol!=null&&owner.actorSymbol!==642||
  !owner.alive||!owner.grounded||owner.inAir||owner.active!=="attack"||owner.actionLabel!=="砍1"||![131,132].includes(owner.frame)||owner.cachedBodyFrame!==owner.frame)return null;
 const s=source(e,victim);if(!s||dashOnly&&s.kind!=="dash")return null;
 const body=s.body,mark=readStockFirstJFrame("ichigo",owner.frame)?.attack,
  rect=body&&mark&&stockSecondJIntersection(stockSecondJWorldRect(mark,owner),{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
 return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,...(s.kind==="dash"?{gaaraAirDashCounter:true}:{gaaraAirActionCounter:true})}:null;
}
export const sampleGaaraAirDashCounter=(e,owner,victim,world)=>sampleGaaraAirCounter(e,owner,victim,world,{dashOnly:true});
export function beginGaaraAirCounter(e,a,h){
 const s=source(e,a);if(!s||h.kind!=="hit"||h.attacker!=="p1"||h.target!=="p2"||![131,132].includes(h.sourceFrame)||
   h.hitVO!==readStockFirstJHitVO("ichigo")||h.hpBefore!==a.hp||h.hpAfter!==a.hp-40||Math.abs(h.hurtVelocity.x)!==3||h.hurtVelocity.y!==-3)throw TypeError("Expected signed ordinary #500 airborne counter");
 const {jumpTimes,airHitTimes}=s.clock;
 if(!Number.isInteger(jumpTimes)||jumpTimes<0||jumpTimes>2||!Number.isInteger(airHitTimes)||airHitTimes<0||airHitTimes>1)throw TypeError("Expected source airborne budgets");
 const retired=s.kind==="dash"?interruptGaaraAirDash(e.dash,a):null;
 if(s.kind==="jump"&&!retireGaaraAirMovementReceipt(a.move))throw TypeError("Cannot retire unsigned ordinary jump");
 if(s.kind==="air-j"||s.kind==="air-u")retireGaaraAirMovementReceipt(s.clock.baseMove);
 if(s.kind==="air-j"&&!retireGaaraAirJ(e.gaaraAir,s.clock)||s.kind==="air-u"&&!retireGaaraAirU(e.gaaraAir,s.clock))throw TypeError("Cannot retire unsigned air action");
 const token=Object.freeze({jumpTimes,airHitTimes,fromFrame:a.frame,from:s.kind});hurtOwners.set(token,e);
 return {...applyLocalStockHurt(a,h),gaaraDash:retired,gaaraAirJ:null,gaaraAirU:null,gaaraAirInterruptedCue:s.kind==="air-j"||s.kind==="air-u"?s.clock.soundFrame:null,gaaraAirDashHurt:token,jumpTimes,airHitTimes,candidateJ:null,active:"candidate-hurt",frame:first,
  qi:Math.min(300,a.qi+h.hitVO.power*.08),airDash:false,isDashing:false,isCross:false,grounded:false,canBeHit:false,isAllowBeHit:false,
  isFighter:true,isAlive:true,isApplyG:true,gravityEnabled:true,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0};
}
export function beginGaaraAirDashCounter(e,a,h){
 if(source(e,a)?.kind!=="dash")throw TypeError("Expected signed ordinary #500 dash brake counter");
 return beginGaaraAirCounter(e,a,h);
}
export function stepGaaraAirDashHurt(e,a,{mode,stage,camera,animation,tick,speedPlus=.5}){
 if(mode!==40||stage!==XIANSHI_STAGE||a.id!=="gaara"||a.actorSymbol!==500||a.slot!=="p2"||a.active!=="candidate-hurt"||
   hurtOwners.get(a.gaaraAirDashHurt)!==e)return null;
 const sc={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect};
 const n=stepStockJumpPhysics(createStockJump("gaara",{...a,gaaraAirInterruptedCue:null,jumpTimes:a.gaaraAirDashHurt.jumpTimes,airHitTimes:a.gaaraAirDashHurt.airHitTimes}),{stage,camera:sc,speedPlus,actorSpeedPlus:speedPlus});
 const age=a.hurtAge+Number(animation),gap=Math.max(0,4-age),frame=first+Math.min(last-first,age);
 if(age<=a.hurtHold)return {...n,hurtAge:age,grounded:!n.inAir,frame,cachedBodyFrame:animation?frame:a.cachedBodyFrame,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 const {jumpTimes,from}=a.gaaraAirDashHurt,resume=Object.freeze({});hurtOwners.delete(a.gaaraAirDashHurt);resumeOwners.set(resume,e);
 const out={...n,gaaraAirDashHurt:null,gaaraAirDashHurtResume:resume,active:"move",actionState:0,justDefenseFrames:6,hitGap:0,canBeHit:false,isAllowBeHit:false};
 const walk=createStockWalk("gaara",n);
 if(n.inAir){
  const move=resumeJumpFromAction(createJumpPreviewState(walk),n,tick,{fromFrame:last,jumpTimes,event:from==="dash"?"gaara-dash-hurt-resume":"gaara-air-hurt-resume"});
  return {...out,...move.actor,move,actionLabel:"落",grounded:false,cachedBodyFrame:null};
 }
 return {...out,...walk,move:createJumpPreviewState(walk),grounded:true,jumpTimes:2,airHitTimes:1,actionLabel:"站立",idleFrame:2,childFrame:0,cachedBodyFrame:null};
}
export function releaseGaaraAirDashHurtResume(e,a,animation){
 const r=a.gaaraAirDashHurtResume;
 if(!animation||resumeOwners.get(r)!==e)return a;
 resumeOwners.delete(r);return {...a,gaaraAirDashHurtResume:null,canBeHit:true,isAllowBeHit:true};
}
