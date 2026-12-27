import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isOriginalNarutoFourTailMotion} from "./original-naruto-four-tail-motion.mjs";
import {createStockWalk,stepStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
export function enterFourTailMovement(a,s,motion){
 if(!ownsNarutoFourTail(s,a.fourPack)||s.phase!=="idle"||s.outer!==4||s.actorSymbol!==1858||!isOriginalNarutoFourTailMotion(motion))return null;
 return {...a,...s,active:"naruto-sw-move",pose:"idle",actionLabel:"站立",cachedBodyFrame:1,canBeHit:true,grounded:true,inAir:false,vecX:0,vecY:0,
  bishaState:null,fourHandoff:s,fourMotion:motion,formWalk:createStockWalk("naruto_sw",s),formChild:0,move:null,formCut:0,formCue:null};
}
export function stepFourTailMovement(a,b,keys,c){
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailMotion(a.fourMotion)||a.active!=="naruto-sw-move"||!a.grounded)return null;
 const enabled=c.actionEnabled!==false;if(enabled&&["attack","jump","down","dash","super","skill","assist","guard","catch"].some(k=>keys[k]))return null;
 const fixed=resolveStagePosition({...a.formWalk,x:a.x,y:a.y,isFighter:true,platformContact:a.platformContact},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}});
 const w=stepStockWalk(advanceStockWalkPosition(fixed,{speedPlus:c.speedPlus??.5}),{...keys,actionEnabled:enabled,animate:c.animation,targetX:b.x});
 return {...(c.animation?stepStockGuardEnergyAnimation(a):a),...w,id:a.id,active:"naruto-sw-move",formWalk:w,formChild:w.pose==="idle"?(a.pose==="idle"?(a.formChild+Number(c.animation))%18:0):0,
  actionLabel:w.pose==="idle"?"站立":"走",actionState:0,cachedBodyFrame:c.animation?w.frame:a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
