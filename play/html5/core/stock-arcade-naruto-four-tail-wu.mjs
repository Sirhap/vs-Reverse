// Original F440–481 upper U, with four authored contact windows.
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isOriginalNarutoFourTailWU} from "./original-naruto-four-tail-wu.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
export function canEnterFourTailWU(a,k,enabled){
 return enabled&&a.actorSymbol===1858&&a.grounded&&!a.inAir&&a.alive&&k.up&&k.skill&&
  !["left","right","down","jump","dash","super","assist","guard","catch"].some(x=>k[x])&&
  (a.active==="naruto-sw-move"&&!k.attack&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-sw-j"&&a.formCut===4&&a.frame>=222&&a.frame<229);
}
export function stepFourTailWU(a,k,c){
 const p=c.resources?.p1?.narutoFourWU,prior=a.active==="naruto-sw-wu";
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailWU(p)||!(prior?a.fourWU===p:canEnterFourTailWU(a,k,c.actionEnabled!==false)))return null;
 const fixed=resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),x=fixed.x+a.vecX*(c.speedPlus??.5),frame=(prior?a.frame:440)+Number(c.animation),idle=frame===481;
 return {...(c.animation?stepStockGuardEnergyAnimation(fixed):fixed),x,active:idle?"naruto-sw-move":"naruto-sw-wu",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"招3",actionState:idle?0:frame>=475?40:11,
 vecX:0,vecY:0,dampingX:0,dampingY:0,formWalk:idle?createStockWalk("naruto_sw",{...fixed,x}):a.formWalk,formChild:0,formCut:0,fourWU:p,
 formCue:c.animation&&[446,455,464,473].includes(frame)?frame:null,qi:Math.min(300,a.qi+Number(c.animation&&frame===441)*10),cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
