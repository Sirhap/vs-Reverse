import {hasFourTailGuardGrant} from "./stock-arcade-naruto-four-tail-guard.mjs";
import {hasFourTailDashBishaGrant,stopFourTailDashForBisha} from "./stock-arcade-naruto-four-tail-dash.mjs";
// #1858 maximum-energy super is the real root timeline, not the #737
// detached super. Authored cbs2/cbs3 windows do not bypass target hit gaps.
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isOriginalNarutoFourTailSI} from "./original-naruto-four-tail-si.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {applyFourTailSuperSteelDamage} from "./stock-arcade-naruto-four-tail-wi.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,states=new WeakMap();
export const isFourTailSIChord=k=>k.down&&k.super&&!["up","skill","attack","dash","assist","jump","guard","catch"].some(n=>k[n]);
export const hasFourTailSIGrant=a=>hasFourTailGuardGrant(a)||hasFourTailDashBishaGrant(a)||a.active==="naruto-sw-move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-sw-j"&&a.formCut===3&&a.frame>=179&&a.frame<185;
export const canEnterFourTailSI=(a,k,enabled)=>enabled&&a.actorSymbol===1858&&a.alive&&a.grounded&&!a.inAir&&a.qi===300&&hasFourTailSIGrant(a)&&isFourTailSIChord(k);
export function stepFourTailSI(a,m,k,c){
 const p=c.resources?.p1?.narutoFourSI,prior=a.active==="naruto-sw-si"?a.bishaState:null;
 if(!ownsNarutoFourTail(a.fourHandoff,a.fourPack)||!isOriginalNarutoFourTailSI(p)||!isArcadeNarutoPlayer(a,m)||
    !(prior?states.get(prior)===p&&prior.frame===a.frame:canEnterFourTailSI(a,k,c.actionEnabled!==false)))return null;
 const old=prior?.casterOnly?a:resolveStagePosition(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}}),x=old.x+(prior?.casterOnly?0:old.vecX*(c.speedPlus??.5)),frame=(prior?.frame??785)+Number(c.animation),idle=frame===901;
 let casterOnly=prior?.casterOnly??false;if(c.animation&&frame===787)casterOnly=true;else if(c.animation&&frame===855)casterOnly=false;
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation&&!prior?.casterOnly)),cueFrame=c.animation&&[787,855,857,859,860,874].includes(frame)?frame:null;
 const s=f({frame,casterOnly,cueFrame});states.set(s,p);const e=c.animation&&!prior?.casterOnly?stepStockGuardEnergyAnimation(old):old;
 return {...e,...(prior?{}:stopFourTailDashForBisha(a,m)),x,active:idle?"naruto-sw-move":"naruto-sw-si",pose:idle?"idle":"attack",frame:idle?1:frame,actionLabel:idle?"站立":"超必杀",actionState:idle?0:frame>=886?40:13,
  bishaState:idle?null:s,fourSI:p,formWalk:idle?createStockWalk("naruto_sw",{...e,x}):a.formWalk,formChild:0,formCut:0,formCue:null,vecX:0,vecY:0,dampingX:0,dampingY:0,
  steel:frame>=856&&frame<863,superSteel:frame>=856&&frame<863,steelContactFlash:false,hitGap:gap,canBeHit:!casterOnly&&gap===0,isAllowBeHit:!casterOnly&&gap===0,
  qi:prior?a.qi:a.qi-300,cachedBodyFrame:c.animation?(idle?1:frame):a.cachedBodyFrame,fzqi:Math.min(100,a.fzqi+((c.animation&&!prior?.casterOnly)? .2 : 0))};
}
export function readFourTailSIHit(a,m){const p=a.fourSI;if(!isArcadeNarutoPlayer(a,m)||a.active!=="naruto-sw-si"||states.get(a.bishaState)!==p||a.bishaState.frame!==a.frame||!isOriginalNarutoFourTailSI(p)||a.cachedBodyFrame!==a.frame||a.bishaState.casterOnly)return null;
 const h=p.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
export function applyFourTailSISuperSteel(a,m,vo,rect,frame,extra={}){
 if(!isArcadeNarutoPlayer(a,m)||a.active!=="naruto-sw-si"||!a.superSteel||states.get(a.bishaState)!==a.fourSI||a.bishaState.frame!==a.frame||a.frame<856||a.frame>=863||!isOriginalNarutoFourTailSI(a.fourSI)||!a.alive||a.inAir||!a.canBeHit||a.hitGap!==0||a.hp<=vo.power*.3)return f({boundary:"naruto-four-tail-si-steel-unsupported"});
 return applyFourTailSuperSteelDamage(a,vo,rect,frame,extra);
}
