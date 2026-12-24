// Canonical first-form Rukia #499, ordinary in-place grounded K on the
// central Xianshi floor. Signed training also admits the remaining vertical air K.
import {readStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";

export const STOCK_RUKIA_JUMP=Object.freeze({
  fighter:"rukia",symbolId:499,capacity:2,jumpPower:15,speed:6,
  idle:1,windup:48,launch:53,midair:58,drop:63,land:68,landIdleCallback:76,
  launchSoundId:7,landSoundId:17,launchEffectId:181,landEffectId:196,
});
const J=STOCK_RUKIA_JUMP;
const states=new WeakSet(),receipts=new WeakSet();
function own(data){const result=Object.freeze(data);states.add(result);return result;}

export function createStockRukiaJump({x=XIANSHI_STAGE.p1pos.x,y=XIANSHI_STAGE.playerBottom,facing=1}={}){
  // A platform must not intercept this deliberately bounded motion test.
  if(!Number.isFinite(x)||x<=XIANSHI_STAGE.floors[0].xTo||x>=XIANSHI_STAGE.floors[1].xFrom||
     y!==XIANSHI_STAGE.playerBottom||(facing!==1&&facing!==-1))throw new TypeError("Rukia grounded K needs central main floor");
  return own({id:J.fighter,frame:J.idle,phase:"idle",actionState:0,facing,x,y,
    vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,
    gravity:4,inAir:false,isTouchBottom:true,isFighter:true,isApplyG:true,isAlive:true,platformContact:null,
    jumpTimes:J.capacity,jumpGranted:true,jumpDelay:0,jumpRegrantDelay:0,landingAttackDelay:0,
    landingAttackGranted:false,quickJumpGranted:false,frameCallbacks:0,tick:0,apex:y});
}

export function isStockRukiaJumpReceipt(receipt){return receipts.has(receipt);}

export function stepStockRukiaJump(prior,input={},{
  animation=false,worldRan=true,enabled=true,preempted=false,allowAirJump=false,
}={}){
  if(!states.has(prior))throw new TypeError("Expected owned Rukia grounded K");
  if(!worldRan)return Object.freeze({state:prior,receipt:null});
  let s=stepStockJumpPhysics(prior);
  const events=[];
  if(prior.inAir&&!s.inAir&&prior.phase==="descent"){
    Object.assign(s,{phase:"landing",frame:J.land,frameCallbacks:0,vecY:0,dampingY:0,
      jumpTimes:J.capacity,jumpGranted:false,quickJumpGranted:false,jumpRegrantDelay:0,
      landingAttackDelay:1,landingAttackGranted:false});
    events.push(Object.freeze({type:"land",frame:J.land,soundId:J.landSoundId,effectId:J.landEffectId}));
  }
  if(s.phase==="idle"&&enabled&&!preempted&&s.jumpGranted&&input.jump===true&&
     !["left","right","up","down","attack","dash","skill","super","assist"].some(key=>input[key])){
    Object.assign(s,{phase:"windup",frame:J.windup,frameCallbacks:0,jumpDelay:2,jumpGranted:false,actionState:14,apex:s.y});
    events.push(Object.freeze({type:"jump-request",frame:J.windup}));
  }
  if(allowAirJump&&s.inAir&&readStockJump(s,input,{enabled,preempted})==="air"){
    // FighterMcCtrler.doAirJump: air re-entry keeps its timeline until the
    // next animation callback, unlike the original two-callback ground startup.
    Object.assign(s,{jumpGranted:false,quickJumpGranted:false,jumpDelay:1});
  }
  if(animation){
    s.frameCallbacks++;
    if(s.jumpRegrantDelay>0&&--s.jumpRegrantDelay===0)s.jumpGranted=true;
    if(s.jumpDelay>0&&--s.jumpDelay===0){
      Object.assign(s,{phase:"rise",frame:J.launch,frameCallbacks:0,gravity:0,
        vecX:0,vecY:-J.jumpPower,dampingX:0,dampingY:.5,jumpTimes:s.jumpTimes-1});
      events.push(Object.freeze({type:s.inAir?"air-launch":"launch",frame:J.launch,soundId:J.launchSoundId,effectId:s.inAir?172:J.launchEffectId}));
    }else if(s.phase==="rise"||s.phase==="midair"){
      if(s.frameCallbacks===2)s.quickJumpGranted=true;
      if(s.frame!==J.midair&&s.vecY>-.35*J.jumpPower){
        Object.assign(s,{phase:"midair",frame:J.midair,frameCallbacks:0,jumpRegrantDelay:5});
      }
      if(s.vecY>=0)s.phase="descent";
    }else if(s.phase==="landing"){
      if(!s.landingAttackGranted)s.landingAttackGranted=s.landingAttackDelay--<=0;
      if(++s.frame===J.landIdleCallback){
        Object.assign(s,{phase:"idle",frame:J.idle,frameCallbacks:0,actionState:0,jumpGranted:true,
          landingAttackGranted:false,landingAttackDelay:0});
        events.push(Object.freeze({type:"idle",frame:J.idle,callbackFrame:J.landIdleCallback}));
      }
    }
  }
  s=own({...s,tick:prior.tick+1,apex:Math.min(s.apex,s.y)});
  const receipt=Object.freeze({type:"stock-rukia-ground-k",tick:s.tick,sourceFrame:s.frame,phase:s.phase,
    x:s.x,y:s.y,vecY:s.vecY,jumpTimes:s.jumpTimes,apex:s.apex,events:Object.freeze(events)});
  receipts.add(receipt);
  return Object.freeze({state:s,receipt});
}
