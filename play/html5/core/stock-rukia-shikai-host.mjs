import {isEndedStockGhost} from "./stock-first-ghost-step.mjs";
import {isStockGarraStandingContact} from "./stock-garra-assist-contact.mjs";
import {ownsStockEnergyBurst} from "./stock-energy-burst.mjs";
import {isVerifiedOriginalStockRukiaHudPortrait} from "./original-stock-rukia-hud-portrait.mjs";
import {isOriginalStockRukiaShikaiDefinition} from "./original-stock-rukia-shikai-definition.mjs";
import {isStockRukiaShikaiThrowReturn} from "./stock-rukia-throws.mjs";
import {isStockRukiaShikaiGuard,isStockRukiaShikaiGuardReturn,isStockRukiaShikaiGuardContact} from "./stock-rukia-shikai-guard.mjs";
import {isStockRukiaShikaiDash,isStockRukiaShikaiDashReturn} from "./stock-rukia-dash.mjs";
import {isStockRukiaShikaiSuperBishaReturn} from "./stock-rukia-shikai-super-bisha.mjs";
import {isStockRukiaShikaiUpperBishaReturn} from "./stock-rukia-shikai-upper-bisha.mjs";
import {isStockRukiaShikaiGroundBishaReturn} from "./stock-rukia-shikai-ground-bisha.mjs";
import {isStockRukiaShikaiUpJReturn} from "./stock-rukia-shikai-up-j.mjs";
// In-match root F3 handoff and independently signed selected F3. The latter
// uses true FighterVO identity and never runs the transformation callbacks.
// FighterCtrler.initMc creates a new FighterMC on the SAME FighterMain. Its
// setMc() calls idle() before goFrame("开场"); no old #499 frame survives.
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {isStockRukiaShikaiNeutralAir,isStockRukiaShikaiJumpLanding} from "./stock-rukia-shikai-jump.mjs";
import {isStockRukiaWanKaiHandoff} from "./stock-rukia-wankai.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {ownsShikaiIncomingContact} from "./stock-rukia-naruto-practice.mjs";
import {isStockRukiaShikaiDownJReturn} from "./stock-rukia-shikai-down-j.mjs";
import {isStockRukiaShikaiDownUReturn} from "./stock-rukia-shikai-down-u.mjs";
import {isStockRukiaShikaiGroundUReturn} from "./stock-rukia-shikai-ground-u.mjs";
import {isStockRukiaShikaiJ1Return} from "./stock-rukia-shikai-j1.mjs";
export function acceptStockRukiaShikaiJ1Return(p){
 if(!isStockRukiaShikaiJ1Return(p))return null;
 return acceptReturn(p,p.frame);
}
export function acceptStockRukiaShikaiGroundUReturn(p){return isStockRukiaShikaiGroundUReturn(p)?acceptReturn(p,428):null;}
export function acceptStockRukiaShikaiDownUReturn(p){return isStockRukiaShikaiDownUReturn(p)?acceptReturn(p,479):null;}
export function acceptStockRukiaShikaiDownJReturn(p){return isStockRukiaShikaiDownJReturn(p)?acceptReturn(p,335):null;}
export function acceptStockRukiaShikaiUpJReturn(p){return isStockRukiaShikaiUpJReturn(p)?acceptReturn(p,390):null;}
export function acceptStockRukiaShikaiGroundBishaReturn(p){return isStockRukiaShikaiGroundBishaReturn(p)?acceptReturn(p,673):null;}
export function acceptStockRukiaShikaiUpperBishaReturn(p){return isStockRukiaShikaiUpperBishaReturn(p)?acceptReturn(p,772):null;}
export function acceptStockRukiaShikaiSuperBishaReturn(p){return isStockRukiaShikaiSuperBishaReturn(p)?acceptReturn(p,911):null;}
export function acceptStockRukiaShikaiDashReturn(p){return isStockRukiaShikaiDashReturn(p)?acceptReturn(p,48):null;}
export function acceptStockRukiaShikaiGuardReturn(p){return isStockRukiaShikaiGuardReturn(p)?emit({...p,frame:1,pose:"idle",phase:"idle",idleChildFrame:2,idleFacingTicks:0,guardGrace:6,bodyWarm:true,bodyCache:p.bodyCache|1},[event("shikai-idle",1,{callbackFrame:932})]):null;}
export function acceptStockRukiaShikaiThrowReturn(p){return isStockRukiaShikaiThrowReturn(p)?acceptReturn(p,p.throwId==="sh1"?545:578):null;}
function acceptReturn(p,callbackFrame){return emit({...p,frame:1,pose:"idle",phase:"idle",idleChildFrame:3,idleFacingTicks:1,guardGrace:6,bodyWarm:true,bodyCache:p.bodyCache|1},
 [event("shikai-idle",1,{callbackFrame})]);}
const freeze=Object.freeze,owned=new WeakSet();
const event=(type,frame,more={})=>freeze({type,frame,...more});
const emit=(s,events)=>{owned.add(s);return freeze({state:freeze(s),receipt:freeze({sourceFrame:s.frame,events:freeze(events)})});};
export const isStockRukiaShikaiHost=s=>owned.has(s);
export function applyStockRukiaShikaiPush(a,push){
 if(!owned.has(a)||!isStockRukiaPushForOwner(push,a))throw TypeError("Signed #952 body push required");
 return emit({...a,x:push.xA},[]).state;
}
export function createStockRukiaSelectedShikai({portrait,definition,x,y,facing}={}){
 if(!isVerifiedOriginalStockRukiaHudPortrait(portrait,"rukia_shijie")||!isOriginalStockRukiaShikaiDefinition(definition)||
   !Number.isFinite(x)||!Number.isFinite(y)||![1,-1].includes(facing))return null;
 // Mode40 TrainingCtrler has no sayIntro. initMc outside WanKai calls idle.
 return emit({id:"rukia_shijie",fighterId:"rukia_shijie",actorSymbol:952,outerFrame:3,x,y,facing,phase:"idle",pose:"idle",frame:1,
  actionLabel:"站立",actionState:0,vecX:0,vecY:0,vec2X:0,casterOnly:false,allowBeHit:true,bodyWarm:false,bodyCache:0,
  idleChildFrame:2,idleFacingTicks:0,guardGrace:6},[]);
}
export function acceptStockRukiaShikaiHandoff(old){
 if(!isStockRukiaWanKaiHandoff(old))return null;
 const {x,y,facing,vec2X}=old;
 return emit({id:"rukia",fighterId:"rukia",actorSymbol:952,outerFrame:3,x,y,facing,vecX:0,vec2X,vecY:0,
   pose:"opening",phase:"opening",frame:1035,actionLabel:"开场",actionState:50,casterOnly:true,allowBeHit:true,
   bodyWarm:false,bodyCache:0,idleChildFrame:null,idleFacingTicks:0},[event("shikai-start",1035,{actorSymbol:952,fromFrame:1097})]);
}
// F78 from the SAME #952 FighterMC; no new spawn, form grant, or #499 idle.
// Ghost externally advances the same owned #952 body while the duel is
// frozen. The source idle callback restores its normal in-match controller.
export function acceptStockRukiaShikaiGhostEnd(a){
 if(a.actorSymbol!==952||!isEndedStockGhost(a.ghostStep,952)||a.inAir)return null;
 return emit({...a,phase:"idle",pose:"idle",frame:1,actionState:0,actionLabel:"站立",
  vecX:0,vecY:0,casterOnly:false,allowBeHit:true,bodyWarm:true,bodyCache:(a.bodyCache??0)|1,
  idleChildFrame:3,idleFacingTicks:1,guardGrace:6},[]);
}
export function acceptStockRukiaShikaiJumpLanding(j){
 if(!isStockRukiaShikaiJumpLanding(j))return null;
 const {x,y,facing,vec2X,bodyCache,jumpBodyCache,platformContact}=j;
 return emit({id:j.id,fighterId:j.fighterId,actorSymbol:952,outerFrame:3,phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,
   x,y,facing,vecX:0,vecY:0,vec2X,casterOnly:false,allowBeHit:true,bodyWarm:true,bodyCache:bodyCache|1,jumpBodyCache,platformContact,
   idleChildFrame:3,idleFacingTicks:1,guardGrace:6},[event("shikai-jump-idle",1,{callbackFrame:78})]);
}
// Opening 1035–1095 has no bdmn. Once idle's #510 appears, getBounds
// transforms its source #4 using the body matrix and outer translation.
export function readStockRukiaShikaiBody(s){
 if(!owned.has(s)||!s.bodyWarm)return null;
 const left=(s.phase==="hurt"?-77:-227)/20,y=-890/20,width=1319*21528/65536/20,height=810*72356/65536/20;
 return freeze({x:s.x+(s.facing===1?left:-left-width),y:s.y+y,width,height});
}
export function enterStockRukiaShikaiHurt(p,contact){
 if(!owned.has(p)&&!isStockRukiaShikaiDash(p)&&!isStockRukiaShikaiGuard(p)&&!isStockRukiaShikaiNeutralAir(p)&&!(contact?.kind==="steel-break"&&ownsShikaiIncomingContact(contact,p))||!ownsShikaiIncomingContact(contact,p)&&!(isStockRukiaShikaiGuardContact(contact,p)&&contact.kind!=="block"))return null;
 const garra=isStockGarraStandingContact(contact)&&contact.targetActor===952&&ownsShikaiIncomingContact(contact,p);
 return emit({...p,burstHistory:contact.kind===undefined||garra?freeze([contact.hitVO]):null,phase:"hurt",pose:"hurt",frame:950,actionLabel:"被打",actionState:21,vecX:contact.hurtVelocity.x,vecY:contact.hurtVelocity.y,airHurt:contact.airHurt===true,...(contact.airHurt?{dampingX:.1,dampingY:.5,gravity:0}:{}),hurtAge:0,hurtHold:garra?contact.hurtCallbacks:contact.kind==="break"?43:13,defenseActive:false,defenseHiting:false,
   hitGap:4,steel:false,superSteel:false,casterOnly:false,allowBeHit:false,bodyWarm:!!(p.hurtCache&1),idleChildFrame:null,childFrame:null,cross:false,canBeHit:false,isApplyG:true},[event("shikai-hurt",950)]);
}
export function acceptStockRukiaShikaiBurstIdle(p,pack,burst){
 if(!owned.has(p)||p.phase!=="hurt"||!ownsStockEnergyBurst(pack,burst)||!burst.idleNow)return null;
 return emit({...p,burstHistory:null,phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,vecX:0,idleChildFrame:2,
   idleFacingTicks:0,justHurtResumed:true,allowBeHit:false,guardGrace:6,bodyWarm:!!(p.bodyCache&1)},[]);
}
export function stepStockRukiaShikaiHost(p,{animation=false,worldRan=true,paused=false,constrainedX,camera,speedPlus=.5,targetX,left=false,right=false,actionEnabled=true}={}){
 if(!owned.has(p))throw TypeError("Expected in-match Rukia Shikai host");
 if(paused||(!worldRan&&!p.casterOnly))return freeze({state:p,receipt:null});
 if(!Number.isFinite(speedPlus)||speedPlus<0||!Number.isFinite(constrainedX??p.x))throw TypeError("Invalid host world step");
 const s=p.airHurt?stepStockJumpPhysics(p,{camera,speedPlus}):{...p},events=[];s.guardGrace=Math.max(0,(s.guardGrace??0)-1);
 if(!p.casterOnly){
   if(!p.airHurt)s.x=(constrainedX??p.x)+(p.vecX+p.vec2X)*speedPlus;
   if(!p.airHurt)s.vec2X=Math.sign(p.vec2X)*Math.max(0,Math.abs(p.vec2X)-.9*speedPlus/.5);
   if(s.phase==="hurt"){
     if(!p.airHurt)s.vecX=Math.sign(p.vecX)*Math.max(0,Math.abs(p.vecX)-.1*speedPlus/.5);
     if(animation){
       s.hurtAge++;s.hitGap=Math.max(0,4-s.hurtAge);s.allowBeHit=!s.hitGap;
       if(s.hurtAge===(s.hurtHold??13)){
         // renderHurtAnimate runs after the MovieClip's renderChildren: unlike
         // F1096's in-MC callback, goFrame("站立",false) leaves #509 on 2 here.
         Object.assign(s,{burstHistory:null,airHurt:false,phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,vecX:0,vecY:0,idleChildFrame:2,idleFacingTicks:0,
           justHurtResumed:true,allowBeHit:false,guardGrace:6,bodyWarm:!!(s.bodyCache&1)});events.push(event("shikai-hurt-resume",1,{hurtAge:s.hurtAge}));
       }else{s.frame=950+Math.min(7,s.hurtAge);s.hurtCache=(s.hurtCache??0)|(1<<(s.frame-950));s.bodyWarm=true;}
     }
     return emit(s,events);
   }
   if(s.justHurtResumed&&animation){s.justHurtResumed=false;s.allowBeHit=true;}
   // FighterMC.setMc -> idle/setAllAct armed move even during the new
   // opening. endWanKai at 1085 re-enables ordinary world input.
   const direction=actionEnabled?Number(!!right)-Number(!!left):0;
   if(direction){
     if(s.phase!=="walk"){
       Object.assign(s,{phase:"walk",pose:"walk",frame:10,actionState:0,actionLabel:"走",idleChildFrame:null});
       events.push(event("shikai-walk",10));
     }
     s.facing=direction;s.vecX=9*direction;
   }else if(s.phase==="walk"){
     // goFrame("站立",false) advances the newly placed inner child to 2.
     Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionLabel:"站立",vecX:0,idleChildFrame:2,idleFacingTicks:0,guardGrace:6});
     events.push(event("shikai-stand",1));
   }
 }
 if(animation){
   if(s.phase==="opening"){
     ++s.frame;
     if(s.frame===1037)events.push(event("shikai-voice",1037,{sounds:freeze([330,651])}));
     if(s.frame===1085){s.casterOnly=false;events.push(event("wankai-end",1085));}
     if(s.frame===1096){
       // idle()->goFrame("站立",false) advances #509 1→2; renderAnimate()
       // resumes in that same new FighterMC and calls renderChildren 2→3.
       Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,bodyWarm:true,idleChildFrame:3,guardGrace:6});
       events.push(event("shikai-idle",1,{callbackFrame:1096}));
     }
   }else if(s.phase==="walk"){
     s.frame=s.frame===26?10:s.frame+1;
     if(s.frame===12||s.frame===20)events.push(event("shikai-step",s.frame));
   }else s.idleChildFrame=s.idleChildFrame%12+1;
   if(s.phase==="idle"&&++s.idleFacingTicks>5){
     if(Number.isFinite(targetX))s.facing=s.x<targetX?1:-1;
     s.idleFacingTicks=0;
   }
 }
 // findBodyArea runs after animation only. goFrame alone does not
 // populate a never-before-seen F1/10–26 in the new FighterMC cache.
 const bit=s.phase==="opening"?0:s.frame===1?1:1<<(s.frame-9);
 if(animation)s.bodyCache|=bit;
 s.bodyWarm=Boolean(s.bodyCache&bit);
 return emit(s,events);
}
