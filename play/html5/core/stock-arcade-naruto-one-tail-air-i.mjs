// Original #1302 空中必杀 (F591), not ground upper's F590 entry. The two
// labels share the authenticated art and hit but not their gravity/return.
import {isOriginalNarutoOneTailWI} from "./original-naruto-one-tail-wi.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const receipts=new WeakMap(),f=Object.freeze;
export const isOneTailUpperAction=a=>a?.active==="naruto-yw-wi"||a?.active==="naruto-yw-air-i";
export function hasOneTailAirIWindow(a){
 const j=a?.move?.jumpState;
 return a?.actorSymbol===1302&&a.alive&&a.active==="naruto-yw-jump"&&a.inAir&&j?.fighter==="naruto_yw"&&a.frame===j.frame&&["rise","midair","descent","fall"].includes(j.phase);
}
export const oneTailAirIAvailable=a=>hasOneTailAirIWindow(a)&&!a.oneAirSpent&&(a.move.jumpState.airHitTimes??1)>0;
export const ownsOneTailAirI=(a,m)=>{const s=a?.bishaState,r=receipts.get(s);return !!r&&r.m===m&&a.active==="naruto-yw-air-i"&&r.p===a.formWI&&isOriginalNarutoOneTailWI(r.p)&&isArcadeNarutoPlayer(a,m)&&a.frame===s.frame;};
export function stepOneTailAirI(a,m,k,c){
 const p=c.resources?.p1?.narutoFormWI,prior=a.active==="naruto-yw-air-i"?a.bishaState:null;
 if(!ownsNarutoWankai(a.formHandoff,a.wankaiPack)||!isArcadeNarutoPlayer(a,m)||!isOriginalNarutoOneTailWI(p)||!(prior?ownsOneTailAirI(a,m)&&a.formWI===p:oneTailAirIAvailable(a)&&c.actionEnabled!==false&&k.super&&a.qi>=100))return null;
 const prev=prior?.physics??a.move.jumpState,sp=c.speedPlus??.5,frozen=prior?.casterOnly===true;
 let s=frozen?prev:stepStockJumpPhysics({...prev,x:a.x,y:a.y,vec2X:a.vec2X??prev.vec2X,vec2Y:a.vec2Y??prev.vec2Y,damping2X:a.damping2X??prev.damping2X,damping2Y:a.damping2Y??prev.damping2Y},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:sp});
 if(!prior){
  if(!s.inAir)return null;
  // Unlike doAirAttack()/doAirSkill(), doAirBisha() empties only airHitTimes.
  s={...s,controllerOnFloor:false,jumpGranted:false,quickJumpGranted:false,jumpRegrantDelay:0,landingGrant:false,horizontalAirGrant:false,airHitTimes:0,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true};
 }
 const frame=(prior?.frame??591)+Number(c.animation),cueFrame=c.animation&&[592,593,607,609,610,613,618,619,630].includes(frame)?frame:null;
 if(cueFrame===592)s={...s,isApplyG:false};
 const e=c.animation&&!frozen?stepStockGuardEnergyAnimation(a):a,gap=Math.max(0,(a.hitGap??0)-Number(c.animation&&!frozen)),base={...e,...s,id:a.id,grounded:!s.inAir,formWI:p,formCut:0,formChild:0,formCue:null,hitGap:gap,qi:prior?a.qi:a.qi-100,oneAirSpent:true,fzqi:Math.min(100,a.fzqi+(c.animation&&!frozen?.2:0))};
 if(frame===639){
  const move=resumeJumpFromAction(a.move,{...s,vecX:0},c.tick,{fromFrame:639,jumpTimes:s.jumpTimes,deferLanding:true,event:"one-tail-air-super-end"}),w=move.actor;
  return {...base,...w,id:a.id,active:"naruto-yw-jump",move,formWalk:w,formChild:Math.max(0,move.evidence.childFrame-1),bishaState:null,actionLabel:"落",actionState:0,isApplyG:true,steel:false,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:w.frame};
 }
 const casterOnly=frame>=593&&frame<609,steel=frame>=610&&frame<630,state=f({frame,casterOnly,cueFrame,physics:f(s)});receipts.set(state,{m,p});
 return {...base,frame,active:"naruto-yw-air-i",pose:"attack",actionLabel:"空中必杀",actionState:frame>=630?40:12,steel,superSteel:false,steelContactFlash:false,bishaState:state,canBeHit:!casterOnly&&gap===0,isAllowBeHit:!casterOnly&&gap===0,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame};
}
export function readOneTailAirIHit(a,m){
 if(!ownsOneTailAirI(a,m)||a.cachedBodyFrame!==a.frame||a.bishaState.casterOnly)return null;
 const h=a.formWI.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;
}
