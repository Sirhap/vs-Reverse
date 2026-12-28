import {enterIchigoWanjieDownU,stepIchigoWanjieDownU} from "./stock-ichigo-wanjie-down-u.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
// Keep the original per-world velocity and damping distinct from the frame pulse.
export function advanceBankaiDownU(p,a,input,c){
 const prior=a.bankaiDownU;
 if(!p.downU||!p.downUDash)return null;
 const entry=prior??enterIchigoWanjieDownU(p.downU,a,input,{guardPack:p.hurt,enabled:c.actionEnabled!==false});
 if(!entry)return null;
 const n=stepStockJumpPhysics({vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:4,...a,isApplyG:true,isAlive:true,isFighter:true},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 if(!prior)Object.assign(n,{vecX:0,vecY:0,dampingX:0,dampingY:0});
 const s=prior?stepIchigoWanjieDownU(p.downU,prior,{animation:c.animation,x:n.x}):entry;
 if(s.pose==="idle")return neutralActor({...a,...n,bankaiDownU:null},c.animation);
 return {...a,...n,bankaiDownU:s,active:"bankai-down-u",pose:s.pose,actionLabel:s.actionLabel,actionState:s.actionState,frame:s.frame,grounded:!n.inAir,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,
  attackEvent:prior?null:347,qi:Math.min(300,a.qi+s.qiDelta),...(s.vecX!==null?{vecX:s.vecX}:{}),...(s.dampingX!==null?{dampingX:s.dampingX}:{})};
}

import {enterIchigoWanjieGroundU,stepIchigoWanjieGroundU,branchIchigoWanjieGroundU} from "./stock-ichigo-wanjie-ground-u.mjs";
import {readIchigoProjectileTargetBody} from "./stock-ichigo-up-u.mjs";
export function advanceBankaiGroundU(p,a,b,input,c){
 const prior=a.bankaiGroundU,entry=prior??enterIchigoWanjieGroundU(p.groundU,a,input,{enabled:c.actionEnabled!==false});
 if(!entry)return null;
 const n=stepStockJumpPhysics({vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:4,...a,isApplyG:true,isAlive:true,isFighter:true},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 if(!prior)Object.assign(n,{vecX:0,vecY:0,dampingX:0,dampingY:0});
 const target=readIchigoProjectileTargetBody(b,{stableWall:true}),body=target&&{x:b.x+(b.facing===1?target.x:-target.x-target.width),y:b.y+target.y,width:target.width,height:target.height};
 // renderCheckTargetHit runs on the live body before the new actor pulse. It
 // owns no damage and doAction clears the old velocity/flags immediately.
 const live=prior&&stepIchigoWanjieGroundU(p.groundU,prior,{x:n.x,animation:false});
 const branch=live&&branchIchigoWanjieGroundU(p.groundU,live,body);
 if(branch)Object.assign(n,{vecX:0,vecY:0,dampingX:0,dampingY:0});
 const s=branch??(prior?stepIchigoWanjieGroundU(p.groundU,prior,{animation:c.animation,x:n.x,targetX:b.x}):entry);
 if(s.pose==="idle")return neutralActor({...a,...n,bankaiGroundU:null,isCross:false},c.animation);
 return {...a,...n,bankaiGroundU:s,active:"bankai-ground-u",pose:s.pose,actionLabel:s.actionLabel,actionState:s.actionState,frame:s.frame,facing:s.facing,isCross:s.cross,grounded:!n.inAir,
  cachedBodyFrame:c.animation||branch?s.frame:a.cachedBodyFrame,attackEvent:branch?318:prior?null:274,qi:Math.min(300,a.qi+s.qiDelta),...(s.vecX!==null?{vecX:s.vecX}:{}),...(s.dampingX!==null?{dampingX:s.dampingX}:{})};
}
