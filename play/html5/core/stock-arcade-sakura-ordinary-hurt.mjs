// Original Sakura #629 ordinary hurt clock shared by signed source attacks.
// Only callers that claim their exact combat contact may install the returned
// source state in the live battle; this pure clock does not mint ownership.
import {stepStockJumpPhysics,STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {createStockWalk} from "./stock-walk.mjs";
const J=STOCK_JUMP_PROFILES.sakura.frames;
export function beginStockSakuraOrdinaryHurt(v,{hpAfter,vecX,vecY,hold,active}){
 if(v?.id!=="sakura"||v.actorSymbol!==629||v.slot!=="p2"||!v.alive||!["ichigo-j3-lift","ichigo-air-j-hurt","ichigo-up-j-hurt","ichigo-bisha-small-hurt"].includes(active)||
    ![hpAfter,vecX,vecY,hold].every(Number.isFinite)||hpAfter<=0||hpAfter>=v.hp||!Number.isInteger(hold)||hold<4)return null;
 return {...v,active,pose:"hurt",actionState:21,actionLabel:"被打",frame:932,child:0,cachedBodyFrame:null,hp:hpAfter,
   hurt:null,strike:null,jumpTrack:null,retainedGrant:v.pose==="hurt"?v.retainedGrant:v.pose,retainedGrantFrame:v.pose==="hurt"?v.retainedGrantFrame:v.frame,hurtAge:0,hurtHold:hold,hitGap:4,canBeHit:false,isAllowBeHit:false,
   defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,justDefenseFrames:0,
   vecX,vecY,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,isFighter:true,isAlive:true,isApplyG:true,gravity:v.gravity??4};
}
export function stepStockSakuraOrdinaryHurt(v,t,stage){
 if(!["ichigo-j3-lift","ichigo-air-j-hurt","ichigo-up-j-hurt","ichigo-bisha-small-hurt"].includes(v?.active)||v.id!=="sakura"||v.actorSymbol!==629||!stage)return null;
 const a=stepStockJumpPhysics(t.animation?stepStockGuardEnergyAnimation(v):v,{stage,camera:{zoom:t.camera.zoom,autoZoomMin:1,screenRect:t.camera.targetRect},speedPlus:t.speedPlus??.5,actorSpeedPlus:t.speedPlus??.5});
 a.grounded=!a.inAir;
 const idle=(resumed=false)=>({...a,...createStockWalk("sakura",a),active:"move",pose:"idle",actionState:0,actionLabel:"站立",frame:1,child:3,cachedBodyFrame:resumed?null:1,
   hitGap:0,canBeHit:!resumed,isAllowBeHit:!resumed,justHurtResume:resumed,sakuraOrdinaryResume:resumed,j3Lift:null,airJHurt:null,upJHurt:null,bishaHurt:null,hurtAge:0,hurtHold:null,justDefenseFrames:6,idleFacingTicks:1});
 if(v.pose==="hurt"){
   if(!t.animation)return a;
   const age=v.hurtAge+1,gap=Math.max(0,4-age);
   if(age<=v.hurtHold)return {...a,hurtAge:age,hitGap:gap,frame:932+Math.min(age,7),cachedBodyFrame:932+Math.min(age,7),canBeHit:gap===0,isAllowBeHit:gap===0};
   if(!a.inAir)return idle(true);
   return {...a,pose:"jump",actionState:0,actionLabel:"落",frame:J.fall,child:1,vecX:0,cachedBodyFrame:null,canBeHit:false,isAllowBeHit:false,justHurtResume:true};
 }
 if(v.frame===J.fall&&!a.inAir)return {...a,frame:J.land,actionLabel:"落地",vecX:0,vecY:0,child:0,cachedBodyFrame:t.animation?J.land:null,canBeHit:true,isAllowBeHit:true,justHurtResume:false};
 if(!t.animation)return a;
 if(v.frame===J.fall)return {...a,child:a.child%4+1,cachedBodyFrame:J.fall,canBeHit:true,isAllowBeHit:true,justHurtResume:false};
 if(v.frame>=J.land&&v.frame<J.landIdleCallback)return v.frame+1===J.landIdleCallback?idle():{...a,frame:v.frame+1,cachedBodyFrame:v.frame+1};
 return null;
}
