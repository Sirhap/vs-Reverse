// #1858 W+J: child #1612 owns its target snapshot and two source rectangles.
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isOriginalNarutoFourTailWJ} from "./original-naruto-four-tail-wj.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {ownsBleachArcadeTarget} from "./stock-arcade-bleach-naruto-strike.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const owned=new WeakMap(),emitted=new WeakSet(),f=Object.freeze;
const seal=(p,v)=>{v=f(v);owned.set(v,p);return v;};
export const isFourTailClaw=(p,s)=>isOriginalNarutoFourTailWJ(p)&&owned.get(s)===p;
export function canEnterFourTailWJ(a,k,enabled){
 return enabled&&a.actorSymbol===1858&&a.grounded&&!a.inAir&&a.alive&&k.up&&k.attack&&
  !["left","right","down","skill","jump","dash","super","assist","guard","catch"].some(x=>k[x])&&
  (a.active==="naruto-sw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-sw-j"&&a.formCut===3&&a.frame>=179&&a.frame<185);
}
export function stepFourTailWJ(a,k,c){
 const p=c.resources?.p1?.narutoFourWJ,prior=a.active==="naruto-sw-wj";
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailWJ(p)||!(prior?a.fourWJ===p:canEnterFourTailWJ(a,k,c.actionEnabled!==false)))return null;
 const fixed=resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),x=fixed.x+a.vecX*(c.speedPlus??.5),frame=(prior?a.frame:487)+Number(c.animation),idle=frame===529;
 return {...(c.animation?stepStockGuardEnergyAnimation(fixed):fixed),x,active:idle?"naruto-sw-move":"naruto-sw-wj",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"砍技2",actionState:idle?0:frame>=519?40:11,
 vecX:0,vecY:0,dampingX:0,dampingY:0,formWalk:idle?createStockWalk("naruto_sw",{...fixed,x}):a.formWalk,formChild:0,formCut:0,fourWJ:p,
 formCue:c.animation&&[495,497].includes(frame)?frame:null,fourWJSpawn:c.animation&&frame===497,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
export function spawnFourTailClaw(p,a,mission,target,entry){
 if(!isOriginalNarutoFourTailWJ(p)||!isArcadeNarutoPlayer(a,mission)||a.actorSymbol!==1858||a.active!=="naruto-sw-wj"||a.frame!==497||a.fourWJ!==p||!a.fourWJSpawn||emitted.has(a)||!ownsBleachArcadeTarget(target,{mission,entry}))return null;
 const spec=p.frame(a.frame)?.spawn;if(!spec)return null;
 emitted.add(a);return seal(p,{symbol:1612,frame:1,x:target.x,y:a.y+spec.initY,facing:a.facing,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:0,isApplyG:false,isFighter:false,allowCrossMapXY:false,allowCrossMapBottom:false});
}
export function stepFourTailClaw(p,s,{stage,animation=false,speedPlus=.5}={}){
 if(!isFourTailClaw(p,s)||!stage)return null;
 const n=s.frame+Number(animation);if(n>=24)return null;
 const a=stepStockJumpPhysics(s,{stage,speedPlus});return seal(p,{...a,frame:n});
}
export function sampleFourTailClaw(p,s,body){
 if(!isFourTailClaw(p,s)||!body)return null;
 const h=p.child(s.frame)?.hit,contact=h&&stockSecondJIntersection(stockSecondJWorldRect(h.rect,s),body);
 return contact?f({hitVO:h.vo,contact}):null;
}
