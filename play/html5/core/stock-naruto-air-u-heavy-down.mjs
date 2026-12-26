import {isTrainingWhite2HeavyDownHit} from "./stock-white2-assist-contact.mjs";
import {isTrainingMinatoHeavyDownHit} from "./stock-minato-assist-contact.mjs";
import {isStockRukiaPracticeAirUContact} from "./stock-rukia-practice-air-u.mjs";
// Original #737 living heavy-down reaction to Gigai #499 tzatm on Xianshi's
// main floor. No bounce, quick-wake, KO, or unrelated hurt-fly branch.
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {isStockRukiaAirBishaHit} from "./stock-rukia-air-bisha-hit.mjs";
import {isStockRukiaPushForTarget} from "./stock-rukia-body-pair.mjs";
import {isStockRukiaAirUContact} from "./stock-rukia-air-u-contact.mjs";

export const STOCK_NARUTO_AIR_U_HEAVY_DOWN=Object.freeze({
  fighterId:"naruto",actorSymbol:737,beaten:1033,unusedFly:1046,land:1051,down:1070,
  getUp:1079,recoveryMove:1081,idleCallback:1086,downHold:30,hitGap:4,speed:8,
  dampingBeforeDown:Object.freeze({x:0,y:.5}),dampingWhileDown:Object.freeze({x:4,y:0}),
  floorEffects:Object.freeze([
    Object.freeze({id:"hit_floor_heavy",symbol:280,soundId:19}),
    Object.freeze({id:"hit_floor_yan",symbol:246,blendMode:"lighten"}),
  ]),
});
const H=STOCK_NARUTO_AIR_U_HEAVY_DOWN;
const states=new WeakSet(),receipts=new WeakSet(),consumed=new WeakSet();
const ev=(type,details={})=>Object.freeze({type,...details});
export const isStockNarutoAirUHeavyDownState=s=>states.has(s);
export const isStockNarutoAirUHeavyDownReceipt=r=>receipts.has(r);

function finish(data,events){
  const state=Object.freeze(data);states.add(state);
  const receipt=Object.freeze({type:"stock-naruto-air-u-heavy-down",tick:state.tick,
    phase:state.phase,frame:state.frame,sourceFrame:state.frame,actionState:state.actionState,
    x:state.x,y:state.y,facing:state.facing,hp:state.hp,vecX:state.vecX,vecY:state.vecY,inAir:state.inAir,
    hitGap:state.hitGap,canBeHit:state.canBeHit,cachedBodyFrame:state.cachedBodyFrame,
    acceptsInput:state.phase==="idle",events:Object.freeze(events)});
  receipts.add(receipt);
  return Object.freeze({state,receipt});
}

export function beginStockNarutoAirUHeavyDown(target,contact){
  if(!isStockRukiaAirUContact(contact)||consumed.has(contact)||!target||
     target.fighterId!==H.fighterId||target.actorSymbol!==H.actorSymbol||target.frame!==1||
     target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立"||
     target.grounded!==true||target.alive!==true||target.hitGap!==0||target.canBeHit!==true||
     target.y!==XIANSHI_STAGE.playerBottom||target.x!==contact.target.x||target.y!==contact.target.y||
     target.facing!==contact.target.facing||target.hp!==contact.hpBefore||contact.hpAfter<=0||
     contact.hpBefore-contact.hpAfter!==120||Math.abs(contact.hurtVelocity.x)!==6||contact.hurtVelocity.y!==6)return null;
  return startHeavy(target,contact);
}
export function beginStockNarutoPracticeAirUHeavyDown(target,contact){return isStockRukiaPracticeAirUContact(contact,target)&&contact.kind==="hit"&&!consumed.has(contact)?startHeavy(target,contact):null;}
export function beginStockNarutoAirBishaHeavyDown(target,contact){
  return isStockRukiaAirBishaHit(contact,target)&&!consumed.has(contact)?startHeavy(target,contact):null;
}
export function applyStockNarutoHeavyDownPush(s,push){
  if(!states.has(s)||!isStockRukiaPushForTarget(push,s))return null;
  const result=Object.freeze({...s,x:push.xB});states.add(result);return result;
}
export function beginStockNarutoMinatoHeavyDown(target,contact){
  return isTrainingMinatoHeavyDownHit(contact,target)&&!consumed.has(contact)?startHeavy(target,contact):null;
}
export function beginStockNarutoWhite2HeavyDown(target,contact){
  return isTrainingWhite2HeavyDownHit(contact,target)&&!consumed.has(contact)?startHeavy(target,contact):null;
}
function startHeavy(target,contact){
  consumed.add(contact);
  const {x,y}=target, vector=contact.hurtVelocity;
  return finish({
    id:H.fighterId,fighterId:H.fighterId,actorSymbol:H.actorSymbol,x,y,
    facing:vector.x===0?target.facing:vector.x>0?-1:1,hp:contact.hpAfter,hpMax:1000,alive:true,isAlive:true,isFighter:true,
    inAir:target.inAir===true,isTouchBottom:target.isTouchBottom??true,platformContact:target.platformContact??null,isApplyG:true,gravity:target.gravity??4,
    vecX:vector.x,vecY:vector.y,vec2X:0,vec2Y:0,
    dampingX:H.dampingBeforeDown.x,dampingY:H.dampingBeforeDown.y,damping2X:0,damping2Y:0,
    inflictedY:vector.y,yMin:y,phase:"beaten",pose:"hurt",frame:H.beaten,actionState:22,actionLabel:"被打",
    hitGap:H.hitGap,canBeHit:false,cachedBodyFrame:null,landAge:0,downLeft:0,tick:0,justHurtResume:false,
  },[ev("hurt-fly-voice",{soundId:1,voiceType:1,probability:1,frame:H.beaten})]);
}

export function stepStockNarutoAirUHeavyDown(prior,{animation=false,worldRan=true,camera,speedPlus=.5}={}){
  if(!states.has(prior))throw new TypeError("Expected owned Naruto heavy-down state");
  if(!worldRan)return Object.freeze({state:prior,receipt:null});
  const events=[];
  let s={...stepStockJumpPhysics(prior,{camera,speedPlus}),tick:prior.tick+1};
  if(!animation)return finish(s,events);
  if(s.hitGap>0&&--s.hitGap===0)s.canBeHit=true;
  if(s.phase==="beaten"||s.phase==="fly"){
    s.yMin=Math.min(s.yMin,s.y);
    // Grounded +6 reaches the heavy branch immediately; this cancels the
    // unused delayed F1046 and leaves F1051 on the first resumed callback.
    if(!s.inAir){
      Object.assign(s,{phase:"fly-land",frame:H.land,actionLabel:"击飞_落",landAge:0});
      events.push(ev("heavy-fly-land",{frame:H.land}));
    }else if(s.phase==="beaten"){
      s.cachedBodyFrame=1033;s.flyAge=(s.flyAge??0)+1;
      if(s.flyAge>=2){Object.assign(s,{phase:"fly",frame:H.unusedFly,childFrame:2,cachedBodyFrame:null,actionLabel:"击飞"});events.push(ev("heavy-fly",{frame:s.frame}));}
    }else s.childFrame=s.childFrame%10+1;
  }else if(s.phase==="fly-land"){
    if(s.landAge===0){s.frame=H.land+1;s.landAge=1;}
    else{
      Object.assign(s,{phase:"down",frame:H.down,actionState:23,actionLabel:"击飞_倒",downLeft:H.downHold,
        dampingX:H.dampingWhileDown.x,dampingY:H.dampingWhileDown.y});
      const strength=Math.max(2,Math.min(5,(s.y-s.yMin)/25*(1+s.inflictedY*.1)));
      events.push(ev("heavy-down",{frame:H.down}),ev("heavy-floor",{frame:H.down,x:s.x,y:s.y,
        shakeY:strength,effects:H.floorEffects}));
    }
  }else if(s.phase==="down"){
    if(--s.downLeft<=0){
      Object.assign(s,{phase:"get-up",frame:H.getUp,actionLabel:"击飞_起"});
      events.push(ev("heavy-get-up",{frame:H.getUp}));
    }
  }else if(s.phase==="get-up"){
    const frame=++s.frame;
    if(frame===H.recoveryMove)Object.assign(s,{vecX:H.speed*.5*s.facing,vecY:0,dampingX:0,dampingY:0});
    if(frame===H.idleCallback){
      Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionState:0,actionLabel:"站立",
        vecX:0,vecY:0,dampingX:0,dampingY:0,cachedBodyFrame:1,canBeHit:false,justHurtResume:true});
      events.push(ev("heavy-idle",{frame:1,callbackFrame:H.idleCallback}));
    }
  }else if(s.justHurtResume){
    s.justHurtResume=false;s.canBeHit=true;
  }
  return finish(s,events);
}
