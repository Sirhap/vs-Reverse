// The only admitted incoming hits are the live first-stage ordinary contact
// and Uryuu's owned arrow. None are original heavy types: no random hurt voice.
import {isOriginalNarutoYwReactions} from "./original-stock-naruto-yw.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {createStockWalk} from "./stock-walk.mjs";
const f=Object.freeze;
export function beginTransformedNarutoHurt(a,vo,r,d,frame,arrow){
 if(!isOriginalNarutoYwReactions(a.formReactions)||a.actorSymbol!==1302||!["naruto-yw-move","naruto-yw-j","naruto-yw-chain","naruto-yw-hurt"].includes(a.active)||a.inAir||!a.grounded||
    a.hp<=vo.power||vo.hurtType!==0||![1,2,4].includes(vo.hitType)||vo.hity!==0||!a.canBeHit||a.hitGap>0)return null;
 const h=f({kind:"hit",attacker:"p2",target:"p1",frame,sourceAction:"naruto-wankai-hurt",...(arrow?{detachedArrow:true,sourceFrame:frame}:{}),
  hitVO:vo,hitType:vo.hitType,hpBefore:a.hp,hpAfter:a.hp-vo.power,hitRect:r,hitCenter:f({x:r.x+r.width/2,y:r.y+r.height/2}),hurtVelocity:f({x:vo.hitx*d,y:0})});
 return {hit:h,actor:{...a,active:"naruto-yw-hurt",pose:"hurt",actionLabel:"被打",frame:801,actionState:21,hp:h.hpAfter,qi:Math.min(300,a.qi+vo.power*.08),
  formJ:null,formCue:null,formHurtAge:0,formHurtHold:Math.max(4,Math.round(vo.hurtTime*.03)+3),hitGap:4,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,
  vecX:h.hurtVelocity.x,vecY:0,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,isApplyG:true,isFighter:true,gravity:a.gravity??4}};
}
export function stepTransformedNarutoHurt(a,c){
 if(!isOriginalNarutoYwReactions(a.formReactions)||!c.stage||!c.camera)return null;
 const speed=c.speedPlus??.5;let s=stepStockJumpPhysics(a,{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:speed,actorSpeedPlus:speed});
 if(!c.animation)return s;
 const age=a.formHurtAge+1,gap=Math.max(0,a.hitGap-1);s={...stepStockGuardEnergyAnimation(s),fzqi:Math.min(100,a.fzqi+.2)};
 if(age<=a.formHurtHold)return {...s,formHurtAge:age,frame:801+Math.min(age,7),cachedBodyFrame:801+Math.min(age,7),canBeHit:gap===0,isAllowBeHit:gap===0,hitGap:gap};
 if(s.inAir)return null;
 const formWalk=createStockWalk("naruto_yw",s);
 return {...s,...formWalk,id:a.id,formWalk,formChild:0,active:"naruto-yw-move",pose:"idle",actionLabel:"站立",actionState:0,grounded:true,
  hitGap:0,isAllowBeHit:false,canBeHit:false,justFormHurtResume:true,cachedBodyFrame:null,formHurtAge:age,vecX:0,vecY:0};
}
