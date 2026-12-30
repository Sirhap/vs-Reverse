import {ownsOneTailAirDash} from "./stock-arcade-naruto-four-tail-dash.mjs";
import {resumeJumpFromAction} from "./jump-preview-state.mjs";
import {isFourTailGuard,clearFourTailGuard,isOneTailGuard,clearOneTailGuard} from "./stock-arcade-naruto-four-tail-guard.mjs";
// The only admitted incoming hits are the live first-stage ordinary contact
// and Uryuu's owned arrow. None are original heavy types: no random hurt voice.
import {isOriginalNarutoYwReactions} from "./original-stock-naruto-yw.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {isOriginalNarutoFourTailMotion} from "./original-naruto-four-tail-motion.mjs";
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
const f=Object.freeze,one=f({prefix:"naruto-yw",key:"naruto_yw",first:801,source:"naruto-wankai-hurt"}),four=f({prefix:"naruto-sw",key:"naruto_sw",first:940,source:"naruto-four-tail-hurt"});
const profile=a=>a.actorSymbol===1302&&isOriginalNarutoYwReactions(a.formReactions)?one:a.actorSymbol===1858&&ownsNarutoFourTail(a.fourHandoff,a.fourPack)&&isOriginalNarutoFourTailMotion(a.fourMotion)?four:null;
export function beginTransformedNarutoHurt(a,vo,r,d,frame,arrow,chadAir=false){
 const p=profile(a),air=!!(p&&a.inAir&&a.move?.jumpState?.fighter===p.key&&(p===four?["naruto-sw-jump","naruto-sw-air-j","naruto-sw-air-u","naruto-sw-hurt"].includes(a.active):chadAir&&a.active==="naruto-yw-jump"||a.active==="naruto-yw-air-j"||a.active==="naruto-yw-hurt"&&a.formAirHurt||a.frame>=46&&a.frame<50&&ownsOneTailAirDash(a)));if(!p||!(a.active===p.prefix+"-move"||a.active===p.prefix+"-j"||a.active===p.prefix+"-hurt"||p===one&&["naruto-yw-chain","naruto-yw-up-j","naruto-yw-down-j","naruto-yw-u","naruto-yw-down-u","naruto-yw-up-u","naruto-yw-i","naruto-yw-wi","naruto-yw-si"].includes(a.active)||air||p===four&&["naruto-sw-air-j","naruto-sw-air-u","naruto-sw-jump"].includes(a.active)&&a.move?.jumpState?.fighter==="naruto_sw"||p===one&&a.active==="naruto-yw-dash"&&a.frame>=46&&a.frame<50||p===one&&isOneTailGuard(a)||p===four&&isFourTailGuard(a)||p===four&&a.active==="naruto-sw-dash"&&a.frame>=41&&a.frame<43)||!air&&(a.inAir||!a.grounded)||
    a.hp<=vo.power||vo.hurtType!==0||(chadAir?!(air&&vo.id==="tk"&&vo.power===70&&vo.hitType===3&&vo.hitx===3&&vo.hity===3&&vo.hurtTime===800):![1,2,4].includes(vo.hitType)||vo.hity!==0)||!a.canBeHit||a.hitGap>0)return null;
 const h=f({kind:"hit",attacker:"p2",target:"p1",frame,sourceAction:chadAir?p===one?"naruto-one-tail-chad-air-counter":"naruto-four-tail-chad-air-counter":air?p===one?"naruto-one-tail-air-hurt":"naruto-four-tail-air-hurt":p.source,...(air?{interruptedFrame:a.frame,priorVelocity:f([a.vecX,a.vecY]),victimYBefore:a.y}:{}),...(arrow?{detachedArrow:true,sourceFrame:frame}:{}),
  hitVO:vo,hitType:vo.hitType,hpBefore:a.hp,hpAfter:a.hp-vo.power,hitRect:r,hitCenter:f({x:r.x+r.width/2,y:r.y+r.height/2}),hurtVelocity:f({x:vo.hitx*d,y:chadAir?vo.hity:air?-3:0})});
 return {hit:h,actor:{...(isOneTailGuard(a)?clearOneTailGuard(a):isFourTailGuard(a)?clearFourTailGuard(a):a),active:p.prefix+"-hurt",pose:"hurt",actionLabel:"被打",frame:p.first,actionState:21,hp:h.hpAfter,qi:Math.min(300,a.qi+vo.power*.08),
  formHurtHistory:f([...(a.active===p.prefix+"-hurt"?a.formHurtHistory??[]:[]),vo]),formJ:null,bishaState:null,superSteel:false,formCue:null,formUState:null,formDownUState:null,formDownJState:null,formUpJState:null,formUpUState:null,steel:false,steelContactFlash:false,fourAirJState:null,fourAirUState:null,...(p===one&&air?{oneAirPack:null,oneAirState:null}:{}),formAirHurt:air,formHurtAge:0,formHurtHold:Math.max(4,Math.round(vo.hurtTime*.03)+3),hitGap:4,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,
  isCross:false,isDashing:false,vecX:h.hurtVelocity.x,vecY:h.hurtVelocity.y,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,isApplyG:true,isFighter:true,gravity:a.gravity??4}};
}
export function stepTransformedNarutoHurt(a,c){
 const p=profile(a);if(!p||a.active!==p.prefix+"-hurt"||!c.stage||!c.camera)return null;
 const speed=c.speedPlus??.5;let s=stepStockJumpPhysics(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:speed,actorSpeedPlus:speed});
 if(a.formAirHurt)s={...s,grounded:!s.inAir};
 if(!c.animation)return s;
 const age=a.formHurtAge+1,gap=Math.max(0,a.hitGap-1);s={...stepStockGuardEnergyAnimation(s),fzqi:Math.min(100,a.fzqi+.2)};
 if(age<=a.formHurtHold)return {...s,formHurtAge:age,frame:p.first+Math.min(age,7),cachedBodyFrame:p.first+Math.min(age,7),canBeHit:gap===0,isAllowBeHit:gap===0,hitGap:gap};
 if(s.inAir){
  if(!a.formAirHurt||a.move?.jumpState?.fighter!==p.key)return null;
  const j=a.move.jumpState,spent=p===one?a.oneAirSpent:a.fourAirSpent,move=resumeJumpFromAction(a.move,{...j,...s,fighter:p.key,vecX:0},c.tick,{fromFrame:a.frame,jumpTimes:spent?0:j.jumpTimes,event:"hurt-resume"}),w=move.actor;
  return {...s,...w,id:a.id,active:p.prefix+"-jump",move,formWalk:w,formChild:Math.max(0,move.evidence.childFrame-1),formAirHurt:false,actionLabel:"落",actionState:0,grounded:false,hitGap:0,canBeHit:false,isAllowBeHit:false,justFormHurtResume:true,cachedBodyFrame:null};
 }
 const formWalk=createStockWalk(p.key,s);
 return {...s,...formWalk,id:a.id,formWalk,formChild:0,formAirHurt:false,fourAirSpent:false,...(p===one?{oneAirSpent:false}:{}),active:p.prefix+"-move",pose:"idle",actionLabel:"站立",actionState:0,grounded:true,
  hitGap:0,isAllowBeHit:false,canBeHit:false,justFormHurtResume:true,cachedBodyFrame:null,formHurtHistory:null,formHurtAge:age,vecX:0,vecY:0};
}
