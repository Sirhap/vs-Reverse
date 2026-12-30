// The #1302 and #1858 guards share engine timing; keep separate signed art, owners, hitboxes, and grants and stopped root/nested child clocks.
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isOriginalNarutoFourTailGuard} from "./original-naruto-four-tail-guard.mjs";
import {NARUTO_FOUR_TAIL_GUARD_PROFILE as four,NARUTO_ONE_TAIL_GUARD_PROFILE as one,createStockGuard,pollStockGuard,stepStockGuardAnimation} from "./stock-guard.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {isOriginalNarutoOneTailGuard} from "./original-naruto-one-tail-guard.mjs";
function guard(profile,stem,walk,resource,key,isPack,owner){
const symbol=profile.actorSymbol,action=stem+"-guard",move=stem+"-move";
const isGuard=a=>a?.active===action&&a.actorSymbol===symbol&&a.guardProfile===profile&&isPack(a[key])&&owner(a)&&a.actionState===20&&
 (a.pose==="guard"&&a.frame>=profile.start&&a.frame<=profile.hold||a.pose==="guard-recovery"&&a.frame===profile.recovery);
// F784 recovery drops isDefensing, not the retained original action grants.
const hasGrant=a=>isGuard(a)&&(a.isDefensing||symbol===1302&&a.pose==="guard-recovery"&&a.frame===profile.recovery)&&!a.defenseHiting&&a.grounded&&!a.inAir&&a.alive;
const clear=a=>({...a,guardProfile:null,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null,guardAdvance:0,defenseDelay:0,recoveryDelay:0,justDefenseFrames:0});
const canEnter=(a,k,enabled)=>enabled&&a.actorSymbol===symbol&&a.active===move&&a.actionState===0&&a.alive&&a.grounded&&!a.inAir&&k.down&&!["attack","skill","super","dash","assist","catch"].some(n=>k[n]);
function step(a,k,c){
 const p=c.resources?.p1?.[resource],prior=isGuard(a),enabled=c.actionEnabled!==false;
 if(!owner(a)||!isPack(p)||!(prior?a[key]===p:canEnter(a,k,enabled)))return null;
 const fixed=resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),speed=c.speedPlus??.5;
 const seed=prior?fixed:{...fixed,...createStockGuard(fixed,{profile}),justDefenseFrames:a.justDefenseFrames??0,cachedBodyFrame:a.cachedBodyFrame};
 const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d),base={...seed,x:seed.x+seed.vecX*speed,vecX:decay(seed.vecX,seed.dampingX??0)};
 const polled=pollStockGuard(base,k,{enabled,speedPlusDefault:speed}),n=c.animation?stepStockGuardAnimation(polled,k,{enabled}):polled;
 const idle=n.pose==="idle",child=n.frame>=profile.start+2&&n.frame<=profile.hold?(prior&&a.frame>=profile.start+2&&a.frame<=profile.hold&&polled.frame!==profile.start?(a.formChild+Number(c.animation))%4:0):0;
 return {...n,active:idle?move:action,formWalk:idle?createStockWalk(walk,n):a.formWalk,[key]:p,formChild:child,guardProfile:idle?null:profile,
  cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame,isAllowBeHit:n.canBeHit,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
}
return [isGuard,hasGrant,clear,canEnter,step];
}
export const [isFourTailGuard,hasFourTailGuardGrant,clearFourTailGuard,canEnterFourTailGuard,stepFourTailGuard]=guard(four,"naruto-sw","naruto_sw","narutoFourGuard","fourGuard",isOriginalNarutoFourTailGuard,a=>ownsNarutoFourTail(a.fourHandoff,a.fourPack));
export const [isOneTailGuard,hasOneTailGuardGrant,clearOneTailGuard,canEnterOneTailGuard,stepOneTailGuard]=guard(one,"naruto-yw","naruto_yw","narutoFormGuard","formGuard",isOriginalNarutoOneTailGuard,a=>ownsNarutoWankai(a.formHandoff,a.wankaiPack));
