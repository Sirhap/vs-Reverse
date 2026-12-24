// #642 receiving #602 砍4. Ordinary hurtType0; no fabricated knockdown.
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {stepStockJumpPhysics,STOCK_JUMP_FRAMES as J} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
export function beginSasukeXzJ4Hurt(a,hit){
 return {...applyLocalStockHurt(a,hit),xzAirHurt:true,canBeHit:false,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,
  gravity:a.gravity??4,isApplyG:true,isFighter:true,isAlive:true,platformContact:a.platformContact??null};
}
function idle(a){
 const standing=createStockWalk(a.id,a);
 return {...a,...standing,xzAirHurt:false,inAir:false,grounded:true,active:"move",actionState:0,actionLabel:"站立",move:createJumpPreviewState(standing),
  idleFrame:2,childFrame:0,cachedBodyFrame:null,hitGap:0,canBeHit:true,justDefenseFrames:6};
}
export function stepSasukeXzJ4Hurt(a,{camera,stage,animation}){
 const n=stepStockJumpPhysics(a,{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
 n.grounded=!n.inAir;
 if(a.active==="hurt"&&animation){
  const age=a.hurtAge+1,frame=777+Math.min(age,7),hitGap=Math.max(0,4-age);
  if(age>a.hurtHold){
   if(!n.inAir)return idle(n);
   return {...n,active:"xz-hurt-fall",pose:"jump",frame:J.fall,childFrame:2,actionLabel:"落",actionState:0,vecX:0,cachedBodyFrame:null,canBeHit:false};
  }
  Object.assign(n,{hurtAge:age,frame,cachedBodyFrame:frame,hitGap,canBeHit:hitGap===0});
 }
 if(a.active==="xz-hurt-fall"&&!n.inAir)Object.assign(n,{active:"xz-hurt-land",frame:J.land,childFrame:0,actionLabel:"落地",vecX:0,vecY:0});
 if(animation&&n.active==="xz-hurt-land"&&++n.frame>=J.landIdleCallback)return idle(n);
 if(animation&&n.active==="xz-hurt-fall")n.childFrame=n.childFrame%4+1;
 return n;
}
