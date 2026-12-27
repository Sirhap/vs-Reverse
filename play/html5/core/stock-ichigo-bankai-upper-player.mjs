// Normal Xianshi training bridge for #1168 砍技2. Spend old vectors before the authored frame instruction.
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {enterIchigoWanjieUpJ,stepIchigoWanjieUpJ} from "./stock-ichigo-wanjie-up-j.mjs";
export function advanceBankaiUpper(p,a,input,c){
 if(!p.upJ)return null;const prior=a.bankaiUp,old=prior??enterIchigoWanjieUpJ(p.upJ,a.bankaiJ2??a,input,{secondPack:p.j2,enabled:c.actionEnabled!==false});
 if(!old)return null;
 const physics=stepStockJumpPhysics({vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:4,...a,isApplyG:true,isFighter:true,isAlive:true},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 if(prior?.airMove&&physics.inAir&&c.actionEnabled!==false)physics.x+=((input?.right?1:0)-(input?.left?1:0))*12*(c.speedPlus??.5);
 const s=prior?stepIchigoWanjieUpJ(p.upJ,old,{animation:c.animation,x:physics.x,y:physics.y}):old;
 let n={...a,...physics,grounded:!physics.inAir,x:physics.x,y:physics.y,qi:Math.min(300,a.qi+s.qiDelta),bankaiJ:null,bankaiJ2:null,bankaiJ3:null,
  ...(!prior?{vecX:0,vecY:0,dampingX:0,dampingY:0}:{}),...(s.velocity?{vecX:s.velocity[0],vecY:s.velocity[1],dampingX:0,dampingY:0}:{}),...(s.damping?{dampingX:s.damping[0],dampingY:s.damping[1]}:{})};
 if(s.pose==="handoff"){
  n.bankaiUp=null;if(!n.inAir)return neutralActor(n,c.animation);
  const walk=createJumpPreviewState(createStockWalk(a.id,n)),j=createStockJump(a.id,{...n,fighter:a.id,controllerOnFloor:false});
  const move=resumeJumpFromAction(walk,j,c.tick??0,{fromFrame:259,jumpTimes:a.move?.jumpState?.jumpTimes??2});
  return {...n,...move.actor,move,active:"move",frame:move.actor.frame,cachedBodyFrame:c.animation?move.actor.frame:null,pose:"jump",actionState:0,actionLabel:"落",attackEvent:null};
 }
 return {...n,bankaiUp:s,active:"bankai-up-j",pose:s.pose,frame:s.frame,actionState:11,actionLabel:s.actionLabel,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,attackEvent:prior?null:238};
}
