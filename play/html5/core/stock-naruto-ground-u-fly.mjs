import {isFirstIchigoBurstFlyHit} from "./stock-ichigo-first-burst.mjs";
import {isBankaiBurstFlyHit} from "./stock-ichigo-bankai-burst.mjs";
import {claimMode22SasukeUFly} from "./stock-mode22-sasuke-player.mjs";
import {isBankaiSuperBishaHit} from "./stock-ichigo-wanjie-super-bisha.mjs";
import {isRukiaBurstContact} from "./stock-rukia-burst-lane.mjs";
import {isBankaiUpperBishaHit} from "./stock-ichigo-wanjie-upper-bisha.mjs";
import {isBankaiThrowFlyHit} from "./stock-ichigo-wanjie-throw.mjs";
import {isBankaiGroundBishaHit} from "./stock-ichigo-wanjie-ground-bisha.mjs";
import {isBankaiUpUHit} from "./stock-ichigo-wanjie-up-u.mjs";
import {isBankaiDownUHit} from "./stock-ichigo-wanjie-down-u.mjs";
import {isBankaiAirUHit} from "./stock-ichigo-wanjie-air-u.mjs";
import {isIchigoAirUHit,ichigoAirUHitStage} from "./stock-ichigo-air-u.mjs";
import {isIchigoUpUHit} from "./stock-ichigo-up-u.mjs";
import {isIchigoDownJHit} from "./stock-ichigo-down-j.mjs";
import {isStockRukiaShikaiSuperBishaHit} from "./stock-rukia-shikai-super-bisha.mjs";
import {isStockRukiaShikaiUpperBishaHit} from "./stock-rukia-shikai-upper-bisha.mjs";
import {isStockRukiaShikaiGroundBishaHit} from "./stock-rukia-shikai-ground-bisha.mjs";
import {isStockRukiaShikaiUpUContact} from "./stock-rukia-shikai-up-u.mjs";
import {isStockRukiaShikaiBulletHit} from "./stock-rukia-shikai-ground-u.mjs";
import {isIchigoThrow2Hit} from "./stock-ichigo-throw.mjs";
import {isStockRukiaThrowHit} from "./stock-rukia-throw-hit.mjs";
import {isStockRukiaSuperBishaHit} from "./stock-rukia-super-bisha-hit.mjs";
// Original living #737 ordinary hurt-fly from the signed warm birth-position
// #499 ground U / #642 neutral U projectile. Not heavy-down, KO or quick-wake.
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {isStockRukiaGroundUContact,isStockRukiaGroundUGuardContact} from "./stock-rukia-ground-u-contact.mjs";
import {isStockRukiaPushForTarget} from "./stock-rukia-body-pair.mjs";
import {isStockRukiaGroundBishaHit} from "./stock-rukia-ground-bisha-hit.mjs";
import {isStockRukiaUpUContact} from "./stock-rukia-up-u.mjs";
import {isIchigoGroundUHit,ichigoGroundUHitStage} from "./stock-ichigo-ground-u-hit.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {claimArcadeNarutoUryuuFly} from "./stock-arcade-naruto-player.mjs";

export const STOCK_NARUTO_GROUND_U_FLY=Object.freeze({
  beaten:1033,fly:1046,land:1051,bounce:1061,down:1070,getUp:1079,
  recoveryMove:1081,idleCallback:1086,flyChildCount:10,flyHold:15,downHold:15,hitGap:4,speed:8,
  normalFloor:Object.freeze({id:"hit_floor",symbol:543,soundId:16,blendMode:"normal"}),
  lowFloor:Object.freeze({id:"hit_floor_low",symbol:261,soundId:22,blendMode:"normal"}),
});
import {isTrainingItachiAssistFlyHit} from "./stock-itachi-assist-contact.mjs";
import {isTrainingYinFlyHit} from "./stock-yin-assist-contact.mjs";
import {isTrainingSoifonFlyHit} from "./stock-soifon-assist-contact.mjs";
import {isTrainingYamamotoFlyHit} from "./stock-yamamoto-assist-contact.mjs";
import {isTrainingPadipataFlyHit} from "./stock-padipata-assist-contact.mjs";
import {isTrainingHalibelFlyHit} from "./stock-halibel-assist-contact.mjs";
import {isTrainingJiraiyaFlyHit} from "./stock-jiraiya-assist-contact.mjs";
import {isTrainingTsuchikageFlyHit} from "./stock-tsuchikage-assist-contact.mjs";
import {isTrainingMadaraFlyHit} from "./stock-madara-assist-contact.mjs";
import {isTrainingShishioFlyHit} from "./stock-shishio-assist-contact.mjs";
import {isTrainingStakeFlyHit} from "./stock-stake-assist-contact.mjs";
import {isTrainingGrimmjowFlyHit} from "./stock-grimmjow-assist-contact.mjs";
import {isTrainingKenpachiFlyHit} from "./stock-kenpachi-assist-contact.mjs";
import {isTrainingTsunateFlyHit} from "./stock-tsunate-assist-contact.mjs";
import {isTrainingTentenHeavyHit} from "./stock-tenten-heavy-contact.mjs";
const F=STOCK_NARUTO_GROUND_U_FLY;
const states=new WeakSet(),receipts=new WeakSet(),consumed=new WeakSet();
const flyStage=Symbol("Original reaction stage");
const event=(type,details={})=>Object.freeze({type,...details});
const limit=(v,min,max)=>Math.max(min,Math.min(v,max));
export const isStockNarutoGroundUFlyState=s=>states.has(s);
export const isStockNarutoGroundUFlyReceipt=r=>receipts.has(r);

function finish(data,events){
  const state=Object.freeze(data);
  states.add(state);
  const receipt=Object.freeze({
    type:"stock-naruto-ground-u-fly",tick:state.tick,sourceFrame:state.frame,
    phase:state.phase,frame:state.frame,childFrame:state.childFrame,actionState:state.actionState,
    x:state.x,y:state.y,facing:state.facing,hp:state.hp,vecX:state.vecX,vecY:state.vecY,inAir:state.inAir,
    hitGap:state.hitGap,canBeHit:state.canBeHit,cachedBodyFrame:state.cachedBodyFrame,
    acceptsInput:state.phase==="idle",events:Object.freeze(events),
  });
  receipts.add(receipt);
  return Object.freeze({state,receipt});
}

export function beginStockNarutoGroundUFly(target,contact){
  const ichigo=isIchigoGroundUHit(contact,target);
  if(!ichigo&&(!isStockRukiaGroundUContact(contact)||contact.kind!=="hit"))return null;
  const guard=isStockRukiaGroundUGuardContact(contact,target);
  const victim=ichigo?contact.victim:contact.target;
  const stage=ichigo?ichigoGroundUHitStage(contact,target):XIANSHI_STAGE;
  const livingZero=contact.trainingLivingZero===true&&contact.hpAfter===0;
  if(consumed.has(contact)||!target||
     target.fighterId!=="naruto"||target.actorSymbol!==737||
     target.frame!==victim.frame||target.cachedBodyFrame!==victim.frame||
     (ichigo?(target.actionState!==0&&target.actionState!==21):
       (victim.frame===1?target.actionState!==0||target.actionLabel!=="站立":guard?target.actionState!==20:target.actionState!==21||target.actionLabel!=="被打"))||
     target.grounded!==true||target.alive!==true||target.hitGap!==0&&!(guard&&contact.reason==="released")||target.canBeHit!==true||
     (!ichigo&&target.y!==stage.playerBottom)||!stage||target.x!==victim.x||target.y!==victim.y||
     target.facing!==victim.facing||target.hp!==contact.hpBefore||(!livingZero&&contact.hpAfter<=0)||
     contact.hpBefore-contact.hpAfter!==(livingZero?Math.min(contact.rawDamage,target.hp):ichigo?contact.rawDamage:100)||contact.hurtVelocity.x!==(ichigo?-3*victim.facing:10*contact.attacker.facing)||contact.hurtVelocity.y!==0)return null;
  return startOrdinaryFly(target,contact,stage);
}
// Separate exact-contact binding; the established zh1/Ichigo gates above
// still require their original grounded target / raw horizontal vector.
export function applyStockNarutoFlyBodyPush(v,push){
  if(!states.has(v)||!isStockRukiaPushForTarget(push,v))return null;
  const state=Object.freeze({...v,x:push.xB});states.add(state);return state;
}
export function beginStockNarutoUpUFly(target,contact){
  if(!target||!isStockRukiaUpUContact(contact,target)||contact.kind!=="hit"||consumed.has(contact))return null;
  return startOrdinaryFly(target,contact);
}
export function beginStockNarutoGroundBishaFly(target,contact){
  if(!target||!isStockRukiaGroundBishaHit(contact,target)||consumed.has(contact))return null;
  return startOrdinaryFly(target,contact);
}
export function beginStockNarutoSuperBishaFly(target,contact){
  if(!isStockRukiaSuperBishaHit(contact,target)||contact.kind!=="hit"||contact.hitVO.id!=="cbs"||consumed.has(contact))return null;
  return startOrdinaryFly(target,contact);
}
export function beginStockNarutoThrowFly(target,c){
  if(!isStockRukiaThrowHit(c,target)||c.hitVO.id!=="sh22"||consumed.has(c))return null;
  return startOrdinaryFly(target,c);
}
export function beginStockNarutoIchigoAirUFly(target,contact){
 const stage=ichigoAirUHitStage(contact,target);if(!stage||!isIchigoAirUHit(contact,target)||contact.kind!=="hit"||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact,stage);
}
export function beginStockNarutoIchigoUpUFly(target,contact){
 if(!isIchigoUpUHit(contact,target)||contact.kind!=="hit"||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoIchigoDownJFly(target,contact){
 if(!isIchigoDownJHit(contact,target)||contact.kind!=="hit"||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoIchigoThrow2Fly(target,contact){
  if(!isIchigoThrow2Hit(contact,target)||consumed.has(contact))return null;
  return startOrdinaryFly(target,contact);
}
export function beginStockNarutoShikaiSuperBishaFly(target,c){
 if(!isStockRukiaShikaiSuperBishaHit(c,target)||c.superCel!==3||consumed.has(c))return null;
 return startOrdinaryFly(target,c);
}
export function beginStockNarutoShikaiUpperBishaFly(target,c){
 if(!isStockRukiaShikaiUpperBishaHit(c,target)||consumed.has(c))return null;
 return startOrdinaryFly(target,c);
}
export function beginStockNarutoShikaiGroundBishaFly(target,c){
 if(!isStockRukiaShikaiGroundBishaHit(c,target)||consumed.has(c))return null;
 return startOrdinaryFly(target,c);
}
export function beginStockNarutoShikaiUpUFly(target,c){
 if(!isStockRukiaShikaiUpUContact(c,target)||c.upUCel!==2||consumed.has(c))return null;
 return startOrdinaryFly(target,c);
}
export function beginStockNarutoShikaiGroundUFly(target,c){
 if(!isStockRukiaShikaiBulletHit(c,target)||consumed.has(c))return null;
 return startOrdinaryFly(target,c);
}
export function beginStockNarutoTentenFly(target,contact){
  if(!isTrainingTentenHeavyHit(contact,target)||consumed.has(contact))return null;
  return startOrdinaryFly(target,contact);
}
export function beginStockNarutoItachiAssistFly(target,contact){
  if(!isTrainingItachiAssistFlyHit(contact,target)||consumed.has(contact))return null;
  return startOrdinaryFly(target,contact);
}
export function beginStockNarutoTsunateFly(target,contact){
  if(!isTrainingTsunateFlyHit(contact,target)||consumed.has(contact))return null;
  return startOrdinaryFly(target,contact);
}
export function beginStockNarutoKenpachiFly(target,contact){
 if(!isTrainingKenpachiFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoGrimmjowFly(target,contact){
 if(!isTrainingGrimmjowFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoYinFly(target,contact){
 if(!isTrainingYinFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoJiraiyaFly(target,contact){
 if(!isTrainingJiraiyaFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoTsuchikageFly(target,contact){
 if(!isTrainingTsuchikageFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoMadaraFly(target,contact){
 if(!isTrainingMadaraFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoShishioFly(target,contact){
 if(!isTrainingShishioFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}

export function beginStockNarutoStakeFly(target,contact){
 if(!isTrainingStakeFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoSoifonFly(target,contact){
 if(!isTrainingSoifonFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoYamamotoFly(target,contact){
 if(!isTrainingYamamotoFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoPadipataFly(target,contact){
 if(!isTrainingPadipataFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoHalibelFly(target,contact){
 if(!isTrainingHalibelFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
import {isIchigoSuperBishaHit} from "./stock-ichigo-super-bisha.mjs";
import {isIchigoUpperBishaHit} from "./stock-ichigo-upper-bisha.mjs";
import {isIchigoGroundBishaHit} from "./stock-ichigo-ground-bisha.mjs";
export function beginStockNarutoIchigoGroundBishaFly(target,hit){
 if((!isIchigoGroundBishaHit(hit,target)&&!isIchigoUpperBishaHit(hit,target)&&!isIchigoSuperBishaHit(hit,target))||hit.kind!=="hit"||hit.hitVO.hurtType!==1||consumed.has(hit))return null;
 return startOrdinaryFly(target,hit);
}
export function beginStockNarutoBankaiAirUFly(target,h){
 if(!target||(!isBankaiAirUHit(h,target)&&!isBankaiDownUHit(h,target)&&!isBankaiUpUHit(h,target)&&!isBankaiGroundBishaHit(h,target)&&!isBankaiThrowFlyHit(h,target)&&!isBankaiUpperBishaHit(h,target)&&!isBankaiSuperBishaHit(h,target)&&!isBankaiBurstFlyHit(h,target))||consumed.has(h)||h.hitVO.hurtType!==1||!target.alive||h.hpBefore!==target.hp||h.hpAfter!==Math.max(0,target.hp-h.hitVO.power))return null;
 return startOrdinaryFly(target,h);
}
export function beginStockNarutoFirstIchigoBurstFly(target,contact){
 if(!isFirstIchigoBurstFlyHit(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoRukiaBurstFly(target,contact){
 if(!isRukiaBurstContact(contact,target)||consumed.has(contact))return null;
 return startOrdinaryFly(target,contact);
}
export function beginStockNarutoMode22SasukeU(target,contact){
 if(consumed.has(contact)||!claimMode22SasukeUFly(target,contact))return null;
 return startOrdinaryFly(target,contact);
}
// Exact source-certified #88 first-stage arrow or original #387 melee, using the same Naruto
// ordinary fly callback world, authored art and recovery as Getsuga.
export function beginStockNarutoArcadeUryuuFly(target,contact,stage){
 if(!stage||consumed.has(contact)||!claimArcadeNarutoUryuuFly(target,contact,stage))return null;
 return startOrdinaryFly(target,contact,stage);
}
export function moveStockNarutoArcadeUryuuFly(state,x){
 if(!states.has(state)||!Number.isFinite(x))return null;
 const next=Object.freeze({...state,x});states.add(next);return next;
}
function startOrdinaryFly(target,contact,stage=XIANSHI_STAGE){
  consumed.add(contact);
  const {x,y}=target;
  return finish({
    [flyStage]:stage,id:"naruto",fighterId:"naruto",actorSymbol:737,x,y,facing:contact.hurtVelocity.x===0?target.facing:-Math.sign(contact.hurtVelocity.x),
    hp:contact.hpAfter,hpMax:target.hpMax??1000,alive:true,isAlive:true,isFighter:true,grounded:!target.inAir,
    inAir:target.inAir===true,isTouchBottom:target.isTouchBottom??true,platformContact:target.platformContact??null,isApplyG:true,gravity:target.gravity??4,
    vecX:contact.hurtVelocity.x,vecY:contact.hurtVelocity.y,vec2X:0,vec2Y:0,dampingX:0,dampingY:.5,damping2X:0,damping2Y:0,
    yMin:y,phase:"beaten",pose:"hurt",frame:F.beaten,childFrame:null,actionState:22,actionLabel:"被打",
    hitGap:F.hitGap,canBeHit:false,cachedBodyFrame:null,flyLeft:F.flyHold,frameCallbacks:0,downLeft:0,tick:0,
    justHurtResume:false,
  },[event("hurt-fly-voice",{soundId:1,voiceType:1,probability:1,frame:F.beaten})]);
}

export function stepStockNarutoGroundUFly(prior,options={}){
  if(!states.has(prior))throw new TypeError("Expected owned Naruto ordinary ground-U fly state");
  return advanceNarutoLivingFly(prior,options,prior[flyStage],finish);
}
// Shared mechanics, not a source of signed combat states: the caller owns
// validation and receipts. This avoids making ordinary reactions load arcade.
export function advanceNarutoLivingFly(prior,{animation=false,worldRan=true,camera,speedPlus=.5},stage,finish){
  if(!worldRan)return Object.freeze({state:prior,receipt:null});
  const events=[];
  let s={...stepStockJumpPhysics(prior,{camera,speedPlus,stage}),tick:prior.tick+1};
  s.grounded=!s.inAir;
  if(!animation)return finish(s,events);
  if(s.hitGap>0&&--s.hitGap===0)s.canBeHit=true;
  if(s.phase==="beaten"||s.phase==="fly"){
    s.cachedBodyFrame=s.phase==="beaten"?F.beaten:null;
    s.yMin=Math.min(s.yMin,s.y);
    if(--s.flyLeft<=0&&!s.inAir){
      // goFrame("击飞_落") resets the local counter; the same
      // renderAnimate invocation then increments it to one.
      Object.assign(s,{phase:"fly-land",frame:F.land,childFrame:null,actionLabel:"击飞_落",frameCallbacks:1});
      events.push(event("fly-land",{frame:F.land}));
    }else if(s.phase==="beaten"&&++s.frameCallbacks>=2){
      // _goFrameDelay.delay-- <= 0: delay 1 fires on callback 2,
      // and isPlay=false means F1047's timeline StartSound is never reached.
      Object.assign(s,{phase:"fly",frame:F.fly,childFrame:2,actionLabel:"击飞",frameCallbacks:0});
      events.push(event("fly",{frame:F.fly,childFrame:s.childFrame}));
    }else if(s.phase==="fly"){
      // F1046 is a stopped parent with one ordinary nested MovieClip.
      // The delayed goFrame starts it at child 2 via renderChildren();
      // subsequent actual FighterMC animation callbacks step it once.
      s.childFrame=s.childFrame%F.flyChildCount+1;
    }
  }else if(s.phase==="fly-land"){
    if(s.frameCallbacks<2){
      s.frame++;s.frameCallbacks++;
    }else{
      const bounce=limit((s.y-s.yMin)/25,3,8);
      Object.assign(s,{phase:"bounce",frame:F.bounce,actionState:24,actionLabel:"击飞_弹",
        vecY:-bounce,frameCallbacks:1});
      events.push(event("normal-bounce",{frame:F.bounce,vecY:s.vecY}),
        event("normal-floor",{frame:F.bounce,x:s.x,y:s.y,shakeY:limit(bounce,.5,3),effects:Object.freeze([F.normalFloor])}));
    }
  }else if(s.phase==="bounce"){
    if(s.frameCallbacks>=2&&!s.inAir){
      Object.assign(s,{phase:"down",frame:F.down,actionState:23,actionLabel:"击飞_倒",
        dampingX:2,dampingY:0,downLeft:F.downHold});
      events.push(event("normal-down",{frame:F.down}),
        event("low-floor",{frame:F.down,x:s.x,y:s.y,shakeY:1,effects:Object.freeze([F.lowFloor])}));
    }else s.frameCallbacks++;
  }else if(s.phase==="down"){
    if(--s.downLeft<=0){
      Object.assign(s,{phase:"get-up",frame:F.getUp,actionLabel:"击飞_起"});
      events.push(event("get-up",{frame:F.getUp}));
    }
  }else if(s.phase==="get-up"){
    const frame=++s.frame;
    if(frame===F.recoveryMove)Object.assign(s,{vecX:F.speed*.5*s.facing,vecY:0,dampingX:0,dampingY:0});
    if(frame===F.idleCallback){
      Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionState:0,actionLabel:"站立",
        vecX:0,vecY:0,dampingX:0,dampingY:0,cachedBodyFrame:1,canBeHit:false,justHurtResume:true});
      events.push(event("idle",{frame:1,callbackFrame:F.idleCallback}));
    }
  }else if(s.justHurtResume){
    s.justHurtResume=false;s.canBeHit=true;
  }
  return finish(s,events);
}
