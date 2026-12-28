// The #1858 guard's engine grants and stopped root/nested child clocks.
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isOriginalNarutoFourTailGuard} from "./original-naruto-four-tail-guard.mjs";
import {NARUTO_FOUR_TAIL_GUARD_PROFILE as profile,createStockGuard,pollStockGuard,stepStockGuardAnimation} from "./stock-guard.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createStockWalk} from "./stock-walk.mjs";
export const isFourTailGuard=a=>a?.active==="naruto-sw-guard"&&a.actorSymbol===1858&&a.guardProfile===profile&&isOriginalNarutoFourTailGuard(a.fourGuard)&&ownsNarutoFourTail(a.fourHandoff,a.fourPack)&&a.actionState===20&&
 (a.pose==="guard"&&a.frame>=916&&a.frame<=919||a.pose==="guard-recovery"&&a.frame===922);
export const hasFourTailGuardGrant=a=>isFourTailGuard(a)&&a.isDefensing&&!a.defenseHiting&&a.grounded&&!a.inAir&&a.alive;
export const clearFourTailGuard=a=>({...a,guardProfile:null,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null,guardAdvance:0,defenseDelay:0,recoveryDelay:0,justDefenseFrames:0});
export const canEnterFourTailGuard=(a,k,enabled)=>enabled&&a.actorSymbol===1858&&a.active==="naruto-sw-move"&&a.actionState===0&&a.alive&&a.grounded&&!a.inAir&&k.down&&!["attack","skill","super","dash","assist","catch"].some(n=>k[n]);
export function stepFourTailGuard(a,k,c){
 const p=c.resources?.p1?.narutoFourGuard,prior=isFourTailGuard(a),enabled=c.actionEnabled!==false;
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailGuard(p)||!(prior?a.fourGuard===p:canEnterFourTailGuard(a,k,enabled)))return null;
 const fixed=resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),speed=c.speedPlus??.5;
 const seed=prior?fixed:{...fixed,...createStockGuard(fixed,{profile}),justDefenseFrames:a.justDefenseFrames??0,cachedBodyFrame:a.cachedBodyFrame};
 const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d),base={...seed,x:seed.x+seed.vecX*speed,vecX:decay(seed.vecX,seed.dampingX??0)};
 const polled=pollStockGuard(base,k,{enabled,speedPlusDefault:speed}),n=c.animation?stepStockGuardAnimation(polled,k,{enabled}):polled;
 const idle=n.pose==="idle",child=n.frame>=918&&n.frame<=919?(prior&&a.frame>=918&&a.frame<=919&&polled.frame!==916?(a.formChild+Number(c.animation))%4:0):0;
 return {...n,active:idle?"naruto-sw-move":"naruto-sw-guard",formWalk:idle?createStockWalk("naruto_sw",n):a.formWalk,fourGuard:p,formChild:child,guardProfile:idle?null:profile,
  cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame,isAllowBeHit:n.canBeHit,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
