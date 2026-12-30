// Native #1302 air actions; F90/F106, F97 followup and F112 landing grant.
import {isOriginalNarutoOneTailAirJ,isOriginalNarutoOneTailAirU} from "./original-naruto-one-tail-air.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {oneTailAirIAvailable} from "./stock-arcade-naruto-one-tail-air-i.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,owners=new WeakMap();
const j=f({active:"naruto-yw-air-j",start:90,resource:"narutoFormAirJ",valid:isOriginalNarutoOneTailAirJ,key:"attack",state:10,label:"跳砍"}),u=f({active:"naruto-yw-air-u",start:106,resource:"narutoFormAirU",valid:isOriginalNarutoOneTailAirU,key:"skill",state:11,label:"跳招"});
const owned=(a,m,p)=>{const s=a?.oneAirState,r=owners.get(s);return !!r&&r.m===m&&r.p===a.oneAirPack&&r.profile===p&&p.valid(r.p)&&a.active===p.active&&s.frame===a.frame&&isArcadeNarutoPlayer(a,m);};
export const ownsOneTailAirJ=(a,m)=>owned(a,m,j),ownsOneTailAirU=(a,m)=>owned(a,m,u);
const link=(a,m)=>ownsOneTailAirJ(a,m)&&a.inAir&&a.frame>=97&&a.frame<101;
const grant=(a,k,enabled,m,p)=>enabled&&a.alive&&a.inAir&&(oneTailAirIAvailable(a)||p===u&&link(a,m))&&k[p.key];
export function stepOneTailNativeAir(a,m,k,c){
 const profile=a.active===j.active?j:a.active===u.active?u:grant(a,k,c.actionEnabled!==false,m,j)?j:grant(a,k,c.actionEnabled!==false,m,u)?u:null;
 // Original link can override the previous J only at F97–100; otherwise keep ticking it.
 const p=profile===j&&link(a,m)&&grant(a,k,c.actionEnabled!==false,m,u)?u:profile;
 if(!p)return undefined;
 const pack=c.resources?.p1?.[p.resource],prior=owned(a,m,p),old=prior||p===u&&link(a,m)?a.oneAirState:a.move?.jumpState;
 if(!isArcadeNarutoPlayer(a,m)||!p.valid(pack)||!old||prior&&a.oneAirPack!==pack||!prior&&!grant(a,k,c.actionEnabled!==false,m,p))return null;
 const speed=c.speedPlus??.5,camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
 let s={...stepStockJumpPhysics({...old,x:a.x,y:a.y,vec2X:a.vec2X??old.vec2X,vec2Y:a.vec2Y??old.vec2Y,damping2X:a.damping2X??old.damping2X,damping2Y:a.damping2Y??old.damping2Y},{stage:c.stage,camera,speedPlus:speed}),frame:prior?a.frame:p.start};
 if(!prior){
  if(!s.inAir)return null;
  Object.assign(s,{phase:p===j?"air-j":"air-u",actionState:p.state,jumpTimes:0,jumping:false,falling:false,controllerOnFloor:false,jumpGranted:false,quickJumpGranted:false,jumpRegrantDelay:0,landingGrant:false,horizontalAirGrant:p===j,airHitTimes:0,vecX:p===u?-2*a.facing:0,vecY:p===u?-2:0,dampingX:0,dampingY:0,isApplyG:true,shadow:false});
 }
 if(p===j&&c.actionEnabled!==false&&s.inAir)s.x+=(Number(!!k.right)-Number(!!k.left))*a.speed*speed;
 const e=c.animation?stepStockGuardEnergyAnimation(a):a,gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 const land=p===u&&prior&&!s.inAir&&s.landingGrant;
 let frame=s.frame+Number(c.animation),looped=false;
 if(p===u&&c.animation&&frame===112)Object.assign(s,{vecX:2*a.speed*a.facing,vecY:a.speed,landingGrant:true,shadow:true});
 if(p===u&&frame===125&&c.animation){frame=114;looped=true;}
 const base={...e,...s,id:a.id,grounded:!s.inAir,formCue:null,formCut:0,formChild:0,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,fzqi:Math.min(100,a.fzqi+(c.animation?.2:0))};
 if(p===j&&frame===101||land){
  const move=resumeJumpFromAction(a.move,{...s,vecX:0,...(land?{vecY:0,dampingX:0,dampingY:0}:{})},c.tick,{fromFrame:land?a.frame:101,jumpTimes:land?2:0,deferLanding:!land,actionState:land?11:0,landAnimation:land&&c.animation,event:land?"land":"one-tail-air-j-end"}),w=move.actor;
  return {...base,...w,id:a.id,active:"naruto-yw-jump",move,formWalk:w,formChild:land?0:Math.max(0,move.evidence.childFrame-1),oneAirPack:null,oneAirState:null,oneAirSpent:!land,actionLabel:land?"落地":"落",actionState:land?11:0,cachedBodyFrame:c.animation?w.frame:a.cachedBodyFrame};
 }
 s=f({...s,frame,cue:c.animation&&(p===j&&frame===92||p===u&&[108,109].includes(frame))?frame:null,looped});owners.set(s,{p:pack,m,profile:p});
 return {...base,...s,id:a.id,active:p.active,pose:"attack",frame,actionState:p.state,actionLabel:p.label,oneAirPack:pack,oneAirState:s,oneAirSpent:true,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame};
}
const hit=(a,m,p)=>{if(!owned(a,m,p)||a.cachedBodyFrame!==a.frame)return null;const h=a.oneAirPack.frame(a.frame)?.hit;return h?f({frame:a.frame,hitVO:h.vo,rect:f(stockSecondJWorldRect(h.rect,a))}):null;};
export const readOneTailNativeAirJ=(a,m)=>hit(a,m,j),readOneTailNativeAirU=(a,m)=>hit(a,m,u);
