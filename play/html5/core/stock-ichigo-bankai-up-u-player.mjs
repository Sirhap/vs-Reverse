// Source #1168 up-U rises diagonally and explicitly suspends gravity. The
// idle callback restores gravity and transfers to the signed jump controller.
import {enterIchigoWanjieUpU,stepIchigoWanjieUpU} from "./stock-ichigo-wanjie-up-u.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
export function advanceBankaiUpU(p,a,input,c){
 const prior=a.bankaiUpU,entry=prior??enterIchigoWanjieUpU(p.upU,a.bankaiJ3??a,input,{thirdPack:p.j3,enabled:c.actionEnabled!==false});
 if(!entry)return null;
 const n=stepStockJumpPhysics({vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,...a,isAlive:true,isFighter:true},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 if(!prior)Object.assign(n,{vecX:0,vecY:0,dampingX:0,dampingY:0});
 const s=prior?stepIchigoWanjieUpU(p.upU,prior,{animation:c.animation,x:n.x,y:n.y}):entry;
 if(s.velocity)Object.assign(n,{vecX:s.velocity[0],vecY:s.velocity[1],dampingX:0,dampingY:0});
 if(s.gravity!==null)n.isApplyG=s.gravity;
 if(s.pose==="handoff"){
  const changed={...a,...n,isApplyG:true,bankaiUpU:null};
  if(!n.inAir)return neutralActor(changed,c.animation);
  const walk=createJumpPreviewState(createStockWalk(a.id,n)),j=createStockJump(a.id,{...n,fighter:a.id,isApplyG:true,controllerOnFloor:false});
  const move=resumeJumpFromAction(walk,j,c.tick,{fromFrame:453,jumpTimes:a.move?.jumpState?.jumpTimes??2});
  return {...changed,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,grounded:false,cachedBodyFrame:c.animation?move.actor.frame:null,actionLabel:"落",actionState:0,attackEvent:null};
 }
 return {...a,...n,bankaiUpU:s,bankaiJ:null,bankaiJ2:null,bankaiJ3:null,active:"bankai-up-u",pose:"attack",actionLabel:s.actionLabel,actionState:s.actionState,frame:s.frame,
  grounded:!n.inAir,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,attackEvent:prior?null:427,qi:Math.min(300,a.qi+s.qiDelta)};
}
