// The motion profile is outer F3 of naruto.swf. Its roster key is used only
// inside the shared movement sampler; the actor and mission stay Naruto.
import {enterNarutoYwFirstJ,stepNarutoYwFirstJ,readNarutoYwFirstJHitVO} from "./stock-naruto-yw-first-j.mjs";
import {isOriginalNarutoYwMotion,isOriginalNarutoYwFirstJ} from "./original-stock-naruto-yw.mjs";
import {createStockWalk,advanceStockWalkPosition,stepStockWalk} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
export function enterTransformedNaruto(a,s,motion,firstJ){
 if(s.phase!=="idle"||s.outer!==3||s.actorSymbol!==1302||!isOriginalNarutoYwMotion(motion)||!isOriginalNarutoYwFirstJ(firstJ))return null;
 return {...a,...s,active:"naruto-yw-move",pose:"idle",actionLabel:"站立",cachedBodyFrame:1,canBeHit:true,grounded:true,vecX:0,vecY:0,
  bishaState:null,formHandoff:s,formMotion:motion,formJMedia:firstJ,formWalk:createStockWalk("naruto_yw",a),formChild:0};
}
export function advanceTransformedNaruto(a,b,input,c){
 if(!isOriginalNarutoYwMotion(a.formMotion)||!a.formWalk||!["naruto-yw-move","naruto-yw-j"].includes(a.active))return null;
 const fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 const held=c.actionEnabled===false?{}:input;
 let j=a.formJ;
 if(!j&&held.attack)j=enterNarutoYwFirstJ({...advanceStockWalkPosition(fixed,{speedPlus:c.speedPlus??.5}),id:"naruto_yw"},held,{alive:a.alive,grounded:a.grounded,fromWalk:a.pose==="walk"});
 if(j){
  const next=stepNarutoYwFirstJ(j,{animation:c.animation,constrainedX:a.formJ?fixed.x:j.x,input:held});
  if(next.pose==="handoff")return null; // F138 grant is 砍2, not another 砍1.
  const idle=next.pose==="idle",z=c.animation?stepStockGuardEnergyAnimation(fixed):fixed;
  return {...z,...next,id:a.id,active:idle?"naruto-yw-move":"naruto-yw-j",formWalk:idle?createStockWalk("naruto_yw",next):a.formWalk,
   formJ:idle?null:next,formChild:0,footstepFrame:null,formCue:next.soundFrame??null,cachedBodyFrame:c.animation?next.frame:a.cachedBodyFrame,
   fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
 }
 if(["attack","jump","skill","super","assist","dash","down"].some(k=>held[k]))return null;
 const moved=advanceStockWalkPosition({...a.formWalk,x:fixed.x,y:fixed.y},{speedPlus:c.speedPlus??.5});
 const w=stepStockWalk(moved,{left:input.left,right:input.right,actionEnabled:c.actionEnabled!==false,animate:c.animation,targetX:b.x});
 return {...(c.animation?stepStockGuardEnergyAnimation(fixed):fixed),...w,id:a.id,formCue:null,formWalk:w,formChild:w.pose==="idle"?(a.pose==="idle"?(a.formChild+Number(c.animation))%18:0):0,
  actionLabel:w.pose==="idle"?"站立":"走",actionState:0,cachedBodyFrame:c.animation?w.frame:a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
export function readTransformedNarutoJ(a){
 if(a.active!=="naruto-yw-j"||a.cachedBodyFrame!==a.frame||a.formJ?.frame!==a.frame)return null;
 const vo=readNarutoYwFirstJHitVO(a.formJMedia,a.formJ),r=vo&&a.formJMedia.attackArea(a.frame,a.x,a.y,a.facing);
 return r?Object.freeze({frame:a.frame,hitVO:vo,rect:Object.freeze({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height})}):null;
}
