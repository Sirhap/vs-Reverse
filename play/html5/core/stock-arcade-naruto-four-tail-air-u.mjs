// #1858 air U: F106 lifts and red shadow, F109 full enveloped #75,
// F110 moves raw ±20,+10 and grants the original F75 landing; F121→112.
import {isOriginalNarutoFourTailAirU} from "./original-naruto-four-tail-air-u.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {hasFourTailAirJToUGrant} from "./stock-arcade-naruto-four-tail-air-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,owners=new WeakMap();
const seal=(s,p,m)=>{s=f(s);owners.set(s,{p,m});return s;};
export function ownsFourTailAirU(a,m){const r=owners.get(a?.fourAirUState);return !!r&&r.m===m&&r.p===a.fourAirU&&isArcadeNarutoPlayer(a,m)&&a.fourAirUState.frame===a.frame&&isOriginalNarutoFourTailAirU(r.p);}
export function canEnterFourTailAirU(a,k,enabled,m){
 const j=a.move?.jumpState,direct=a.active==="naruto-sw-jump"&&!a.fourAirSpent&&j?.fighter==="naruto_sw"&&j.frame===a.frame&&["rise","midair","descent","fall"].includes(j.phase);
 return enabled&&a.actorSymbol===1858&&a.alive&&a.inAir&&(direct||hasFourTailAirJToUGrant(a,m))&&k.skill&&!["attack","super","dash","assist","jump","guard","catch"].some(n=>k[n]);
}
export function stepFourTailAirU(a,m,k,c){
 const p=c.resources?.p1?.narutoFourAirU,prior=a.active==="naruto-sw-air-u",enabled=c.actionEnabled!==false;
 if(!isArcadeNarutoPlayer(a,m)||!isOriginalNarutoFourTailAirU(p)||!(prior?ownsFourTailAirU(a,m)&&a.fourAirU===p:canEnterFourTailAirU(a,k,enabled,m)))return null;
 const j=prior?a.fourAirUState:a.active==="naruto-sw-air-j"?a.fourAirJState:a.move.jumpState,speed=c.speedPlus??.5,camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
 let s={...stepStockJumpPhysics({...j,x:a.x,y:a.y,vec2X:a.vec2X??j.vec2X,vec2Y:a.vec2Y??j.vec2Y},{stage:c.stage,camera,speedPlus:speed}),frame:prior?a.frame:106};
 if(!prior){
  if(!s.inAir)return null;
  Object.assign(s,{phase:"air-u",actionState:11,jumping:false,falling:false,controllerOnFloor:false,jumpTimes:0,jumpGranted:false,jumpRegrantDelay:0,quickJumpGranted:false,landingGrant:false,horizontalAirGrant:false,airHitTimes:0,vecX:0,vecY:-12,dampingX:0,dampingY:0,isApplyG:true,shadow:true});
 }
 const e=c.animation?stepStockGuardEnergyAnimation(a):a,gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),base={...e,...s,id:a.id,grounded:!s.inAir,formCue:null,formCut:0,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
 if(prior&&!s.inAir&&s.landingGrant){
  const move=resumeJumpFromAction(a.move,{...s,vecX:0,vecY:0,dampingX:0,dampingY:0},c.tick,{fromFrame:a.frame,jumpTimes:2,actionState:11,landAnimation:c.animation,event:"land"}),w=move.actor;
  return {...base,...w,id:a.id,active:"naruto-sw-jump",move,formWalk:w,formChild:0,fourAirUState:null,fourAirSpent:false,fourAirJState:null,actionLabel:"落地",actionState:11,grounded:true,cachedBodyFrame:c.animation?w.frame:a.cachedBodyFrame};
 }
 let frame=s.frame+Number(c.animation),looped=false;
 if(c.animation&&frame===110)Object.assign(s,{vecX:20*a.facing,vecY:10,dampingX:0,dampingY:0,landingGrant:true});
 if(frame===121&&c.animation){frame=112;looped=true;}
 s=seal({...s,frame,cue:c.animation&&frame===109?109:null,looped},p,m);
 return {...base,...s,id:a.id,active:"naruto-sw-air-u",pose:"attack",frame,actionState:11,actionLabel:"跳招",fourAirU:p,fourAirUState:s,fourAirJState:null,fourAirSpent:true,formChild:0,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame};
}
export function readFourTailAirUHit(a,m){if(a?.active!=="naruto-sw-air-u"||a.cachedBodyFrame!==a.frame||!ownsFourTailAirU(a,m))return null;const h=a.fourAirU.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;}
