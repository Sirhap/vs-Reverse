// The motion profile is outer F3 of naruto.swf. Its roster key is used only
// inside the shared movement sampler; the actor and mission stay Naruto.
import {isOriginalNarutoYwMotion} from "./original-stock-naruto-yw.mjs";
import {createStockWalk,advanceStockWalkPosition,stepStockWalk} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
export function enterTransformedNaruto(a,s,motion){
 if(s.phase!=="idle"||s.outer!==3||s.actorSymbol!==1302||!isOriginalNarutoYwMotion(motion))return null;
 return {...a,...s,active:"naruto-yw-move",pose:"idle",actionLabel:"站立",cachedBodyFrame:1,canBeHit:true,grounded:true,vecX:0,vecY:0,
  bishaState:null,formHandoff:s,formMotion:motion,formWalk:createStockWalk("naruto_yw",a),formChild:0};
}
export function advanceTransformedNaruto(a,b,input,c){
 if(!isOriginalNarutoYwMotion(a.formMotion)||!a.formWalk||a.active!=="naruto-yw-move")return null;
 if(c.actionEnabled!==false&&["attack","jump","skill","super","assist","dash","down"].some(k=>input[k]))return null;
 const fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 const moved=advanceStockWalkPosition({...a.formWalk,x:fixed.x,y:fixed.y},{speedPlus:c.speedPlus??.5});
 const w=stepStockWalk(moved,{left:input.left,right:input.right,actionEnabled:c.actionEnabled!==false,animate:c.animation,targetX:b.x});
 return {...(c.animation?stepStockGuardEnergyAnimation(fixed):fixed),...w,id:a.id,formWalk:w,formChild:w.pose==="idle"?(a.pose==="idle"?(a.formChild+Number(c.animation))%18:0):0,
  actionLabel:w.pose==="idle"?"站立":"走",actionState:0,cachedBodyFrame:c.animation?w.frame:a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
