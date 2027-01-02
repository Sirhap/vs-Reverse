// Original ordinary #500: F35 dashStop opens the actor body; only the
// exact signed P1 Ichigo 砍1 overlap may retire this airborne dash.
import {isOriginalGaaraReactions} from "./original-stock-gaara.mjs";
import {isGaaraAirDashBrake,interruptGaaraAirDash} from "./stock-ground-dash.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";

const hurtOwners=new WeakMap(),resumeOwners=new WeakMap(),first=1005,last=1012;
const target=(e,a)=>isOriginalGaaraReactions(e.reactions)&&isGaaraAirDashBrake(e.dash,a)&&a.alive&&a.hp>40&&a.inAir&&!a.grounded&&
 a.cachedBodyFrame===a.frame&&!a.isTouchSide&&a.canBeHit!==false&&a.isAllowBeHit!==false&&!a.hitGap&&a.move?.jumpState?.jumpTimes===0;
export function sampleGaaraAirDashCounter(e,owner,victim,world){
 if(world.mode!==40||world.stage!==XIANSHI_STAGE||!world.animation||owner.id!=="ichigo"||owner.slot!=="p1"||owner.actorSymbol!=null&&owner.actorSymbol!==642||
  !owner.alive||!owner.grounded||owner.inAir||owner.active!=="attack"||owner.actionLabel!=="砍1"||![131,132].includes(owner.frame)||owner.cachedBodyFrame!==owner.frame||!target(e,victim))return null;
 const body=e.dash.body(victim),mark=readStockFirstJFrame("ichigo",owner.frame)?.attack,
  rect=body&&mark&&stockSecondJIntersection(stockSecondJWorldRect(mark,owner),{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
 return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,gaaraAirDashCounter:true}:null;
}
export function beginGaaraAirDashCounter(e,a,h){
 if(!target(e,a)||h.kind!=="hit"||h.attacker!=="p1"||h.target!=="p2"||![131,132].includes(h.sourceFrame)||
   h.hitVO!==readStockFirstJHitVO("ichigo")||h.hpAfter!==a.hp-40||Math.abs(h.hurtVelocity.x)!==3||h.hurtVelocity.y!==-3)throw TypeError("Expected signed ordinary #500 dash brake counter");
 const jumpTimes=a.move.jumpState.jumpTimes,retired=interruptGaaraAirDash(e.dash,a),token=Object.freeze({jumpTimes,fromFrame:a.frame});
 hurtOwners.set(token,e);
 return {...applyLocalStockHurt(a,h),gaaraDash:retired,gaaraAirDashHurt:token,jumpTimes,candidateJ:null,active:"candidate-hurt",frame:first,
  qi:Math.min(300,a.qi+h.hitVO.power*.08),airDash:false,isDashing:false,isCross:false,grounded:false,canBeHit:false,isAllowBeHit:false,
  isFighter:true,isAlive:true,isApplyG:true,gravityEnabled:true,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0};
}
export function stepGaaraAirDashHurt(e,a,{mode,stage,camera,animation,tick,speedPlus=.5}){
 if(mode!==40||stage!==XIANSHI_STAGE||a.id!=="gaara"||a.actorSymbol!==500||a.slot!=="p2"||a.active!=="candidate-hurt"||
   hurtOwners.get(a.gaaraAirDashHurt)!==e)return null;
 const sc={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect};
 const n=stepStockJumpPhysics(createStockJump("gaara",{...a,jumpTimes:a.gaaraAirDashHurt.jumpTimes}),{stage,camera:sc,speedPlus,actorSpeedPlus:speedPlus});
 const age=a.hurtAge+Number(animation),gap=Math.max(0,4-age),frame=first+Math.min(last-first,age);
 if(age<=a.hurtHold)return {...n,hurtAge:age,grounded:!n.inAir,frame,cachedBodyFrame:animation?frame:a.cachedBodyFrame,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 const {jumpTimes}=a.gaaraAirDashHurt,resume=Object.freeze({});hurtOwners.delete(a.gaaraAirDashHurt);resumeOwners.set(resume,e);
 const out={...n,gaaraAirDashHurt:null,gaaraAirDashHurtResume:resume,active:"move",actionState:0,justDefenseFrames:6,hitGap:0,canBeHit:false,isAllowBeHit:false};
 const walk=createStockWalk("gaara",n);
 if(n.inAir){
  const move=resumeJumpFromAction(createJumpPreviewState(walk),n,tick,{fromFrame:last,jumpTimes,event:"gaara-dash-hurt-resume"});
  return {...out,...move.actor,move,actionLabel:"落",grounded:false,cachedBodyFrame:null};
 }
 return {...out,...walk,move:createJumpPreviewState(walk),grounded:true,actionLabel:"站立",idleFrame:2,childFrame:0,cachedBodyFrame:null};
}
export function releaseGaaraAirDashHurtResume(e,a,animation){
 const r=a.gaaraAirDashHurtResume;
 if(!animation||resumeOwners.get(r)!==e)return a;
 resumeOwners.delete(r);return {...a,gaaraAirDashHurtResume:null,canBeHit:true,isAllowBeHit:true};
}
