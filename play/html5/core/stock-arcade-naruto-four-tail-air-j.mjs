// Original #1858 airborne J: F90 airMove, F92 full cue, F94–96 tk,
// F97 grants only the live Air U link, F101 idle -> source F69 fall.
import {isOriginalNarutoFourTailAirJ} from "./original-naruto-four-tail-air-j.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,owners=new WeakMap();
const seal=(s,p,m)=>{s=f(s);owners.set(s,{p,m});return s;};
export function ownsFourTailAirJ(a,m){const r=owners.get(a?.fourAirJState);return !!r&&r.m===m&&r.p===a.fourAirJ&&isArcadeNarutoPlayer(a,m)&&a.fourAirJState.frame===a.frame&&isOriginalNarutoFourTailAirJ(r.p);}
export function hasFourTailAirJToUGrant(a,m){return a?.active==="naruto-sw-air-j"&&a.inAir&&ownsFourTailAirJ(a,m)&&a.frame>=97&&a.frame<101;}
export function canEnterFourTailAirJ(a,k,enabled){
 const j=a.move?.jumpState;
 return enabled&&a.actorSymbol===1858&&a.active==="naruto-sw-jump"&&a.alive&&a.inAir&&!a.fourAirSpent&&j?.fighter==="naruto_sw"&&j.frame===a.frame&&["rise","midair","descent","fall"].includes(j.phase)&&k.attack&&!["skill","super","dash","assist","jump","guard","catch"].some(n=>k[n]);
}
export function stepFourTailAirJ(a,m,k,c){
 const p=c.resources?.p1?.narutoFourAirJ,prior=a.active==="naruto-sw-air-j",enabled=c.actionEnabled!==false;
 if(!isArcadeNarutoPlayer(a,m)||!isOriginalNarutoFourTailAirJ(p)||!(prior?ownsFourTailAirJ(a,m)&&a.fourAirJ===p:canEnterFourTailAirJ(a,k,enabled)))return null;
 const j=prior?a.fourAirJState:a.move.jumpState,speed=c.speedPlus??.5,camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
 let s={...stepStockJumpPhysics({...j,x:a.x,y:a.y,vec2X:a.vec2X??j.vec2X,vec2Y:a.vec2Y??j.vec2Y},{stage:c.stage,camera,speedPlus:speed}),frame:prior?a.frame:90};
 if(!prior){
  if(!s.inAir)return null;
  Object.assign(s,{phase:"air-j",actionState:10,jumping:false,falling:false,controllerOnFloor:false,jumpTimes:0,jumpGranted:false,jumpRegrantDelay:0,quickJumpGranted:false,landingGrant:false,horizontalAirGrant:true,airHitTimes:0,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true});
 }
 if(enabled&&s.inAir)s.x+=(Number(!!k.right)-Number(!!k.left))*10*speed;
 const frame=s.frame+Number(c.animation),e=c.animation?stepStockGuardEnergyAnimation(a):a,gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),base={...e,...s,id:a.id,grounded:!s.inAir,formCue:null,formCut:0,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
 if(frame===101){
  const move=resumeJumpFromAction(a.move,{...s,frame,vecX:0},c.tick,{fromFrame:101,jumpTimes:0,deferLanding:true,event:"air-j-end"}),w=move.actor;
  return {...base,...w,id:a.id,active:"naruto-sw-jump",move,formWalk:w,formChild:Math.max(0,move.evidence.childFrame-1),fourAirJState:null,fourAirSpent:true,
    actionLabel:"落",actionState:0,cachedBodyFrame:w.frame};
 }
 s=seal({...s,frame,cue:c.animation&&frame===92?92:null},p,m);
 return {...base,active:"naruto-sw-air-j",pose:"attack",frame,actionState:10,actionLabel:"跳砍",fourAirJ:p,fourAirJState:s,fourAirSpent:true,formChild:0,
  cachedBodyFrame:c.animation?frame:a.cachedBodyFrame};
}
export function readFourTailAirJHit(a,m){if(a?.active!=="naruto-sw-air-j"||a.cachedBodyFrame!==a.frame||!ownsFourTailAirJ(a,m))return null;const h=a.fourAirJ.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
