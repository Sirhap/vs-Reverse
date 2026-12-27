import {isOriginalNarutoFourTailFirstJ} from "./original-naruto-four-tail-first-j.mjs";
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

// Source 砍1 only: neutral J on the ground; an unimplemented F136 cancel must
// never fall back to first-form combat or repeat this move.
export function stepFourTailFirstJ(a,keys,c){
 const pack=c.resources?.p1?.narutoFourJ,enter=a.active==="naruto-sw-move",enabled=c.actionEnabled!==false;
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailFirstJ(pack)||!a.grounded||a.inAir||
    !(enter?enabled&&a.actionState===0&&keys.attack&&["idle","walk"].includes(a.pose):a.active==="naruto-sw-j"&&a.fourJ===pack))return null;
 const other=["up","down","jump","dash","skill","super","assist","guard","catch"];
 if(enter&&["left","right",...other].some(k=>keys[k])||!enter&&enabled&&a.frame>=136&&(keys.attack||keys.super||keys.skill))return null;
 const fixed=resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}});
 const x=fixed.x+a.vecX*(c.speedPlus??.5),frame=(enter?130:a.frame)+Number(c.animation),idle=frame===144;
 let vx=enter?0:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX),damping=enter?0:a.dampingX;
 if(c.animation&&frame===132){vx=3*a.facing;damping=.3;}
 return {...(c.animation?stepStockGuardEnergyAnimation(fixed):fixed),x,active:idle?"naruto-sw-move":"naruto-sw-j",frame:idle?1:frame,actionState:idle?0:10,actionLabel:idle?"站立":"砍1",pose:idle?"idle":"attack",
  vecX:idle?0:vx,dampingX:idle?0:damping,vecY:0,formWalk:idle?createStockWalk("naruto_sw",{...a,x}):a.formWalk,formChild:0,fourJ:pack,formCue:c.animation&&frame===132?132:null,
  footstepFrame:null,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
