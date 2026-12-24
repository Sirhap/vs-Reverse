// Original grounded ordinary hurt for authored assist hits: source fighter callbacks and velocity damping.
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
export function beginStockAssistOrdinaryVictim(v,h,{active,hold,holdKey}){
 return {...v,hp:h.hpAfter,active,pose:"hurt",actionState:21,actionLabel:"被打",frame:v.id==="ichigo"?777:1033,cachedBodyFrame:null,childFrame:0,
  hurt:null,strike:null,hurtAge:0,[holdKey]:hold,hitGap:4,canBeHit:false,isAllowBeHit:false,
  defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,justDefenseFrames:0,
  vecX:h.hurtVelocity.x,vecY:h.hurtVelocity.y,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,
  gravity:v.gravity??4,isFighter:true,isAlive:true,isApplyG:true,platformContact:v.platformContact??null};
}
export function stepStockAssistOrdinaryVictim(v,{camera,animation,stage,speedPlus=.5}={},{holdKey,resumeKey}={}){
 const s=stepStockJumpPhysics(v,{stage,camera:camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera,speedPlus,actorSpeedPlus:speedPlus});
 s.grounded=!s.inAir;if(!animation)return s;
 const age=v.hurtAge+1,gap=Math.max(0,v.hitGap-1),f=(v.id==="ichigo"?777:1033)+Math.min(age,7);
 if(age<=v[holdKey])return {...s,frame:f,cachedBodyFrame:f,hurtAge:age,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
 // Currently admitted target is standing on the stage bottom. A positive
 // hitY never creates an upward flight; no guessed falling pose on a ledge.
 if(s.inAir)return {...s,hurtAge:age,canBeHit:false,isAllowBeHit:false};
 const idle=createStockWalk(v.id,{x:s.x,y:s.y,facing:s.facing});
 return {...s,...idle,move:createJumpPreviewState(idle),active:"move",pose:"idle",actionState:0,actionLabel:"站立",frame:1,
  grounded:true,inAir:false,child:2,idleFrame:2,[holdKey]:null,[resumeKey]:true,hitGap:0,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,justDefenseFrames:6};
}
