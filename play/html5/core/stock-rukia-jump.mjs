import {isEndedStockGhost} from "./stock-first-ghost-step.mjs";
import {readStockRukiaFreeAirSource} from "./stock-rukia-free-air-source.mjs";
// Canonical first-form Rukia #499, ordinary in-place grounded K on the
// central Xianshi floor. Signed training also admits the air K and mapped-floor movement.
import {readStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {findStageFloor,XIANSHI_STAGE} from "./xianshi-stage.mjs";

export const STOCK_RUKIA_JUMP=Object.freeze({
  fighter:"rukia",symbolId:499,capacity:2,jumpPower:15,speed:6,
  idle:1,windup:48,launch:53,midair:58,drop:63,land:68,landIdleCallback:76,
  launchSoundId:7,landSoundId:17,launchEffectId:181,landEffectId:196,
});
const J=STOCK_RUKIA_JUMP;
const states=new WeakSet(),receipts=new WeakSet();
function own(data){const result=Object.freeze(data);states.add(result);return result;}

export function admitsStockRukiaJumpFloor(x,y,stageTraining=false){
  if(!Number.isFinite(x)||!Number.isFinite(y)||x<XIANSHI_STAGE.left+10||x>XIANSHI_STAGE.right-10)return false;
  if(y===XIANSHI_STAGE.playerBottom)return stageTraining||x>XIANSHI_STAGE.floors[0].xTo&&x<XIANSHI_STAGE.floors[1].xFrom;
  return stageTraining&&findStageFloor(XIANSHI_STAGE,x,y,5)?.y===y;
}
export function createStockRukiaJump({x=XIANSHI_STAGE.p1pos.x,y=XIANSHI_STAGE.playerBottom,facing=1,stageTraining=false,vecX=0}={}){
  if(!admitsStockRukiaJumpFloor(x,y,stageTraining)||(facing!==1&&facing!==-1)||!(vecX===0||stageTraining&&Math.abs(vecX)===J.speed))throw new TypeError("Rukia grounded K needs an admitted stage floor");
  return own({id:J.fighter,frame:J.idle,phase:"idle",actionState:0,facing,x,y,
    vecX,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,
    gravity:4,inAir:false,isTouchBottom:y===XIANSHI_STAGE.playerBottom,isFighter:true,isApplyG:true,isAlive:true,platformContact:findStageFloor(XIANSHI_STAGE,x,y,5),
    jumpTimes:J.capacity,jumpGranted:true,jumpDelay:0,jumpRegrantDelay:0,landingAttackDelay:0,
    landingAttackGranted:false,quickJumpGranted:false,frameCallbacks:0,tick:0,apex:y});
}

// endGhostStep calls idle() with the remembered controller floor, then
// restores upward velocity. Only the next real world selects fall; an air
// ghost instead immediately grants the source F63 fall without refilling.
export function acceptStockRukiaGhostFall(a){
 const g=a.ghostStep;
 if(a.actorSymbol!==499||!isEndedStockGhost(g,499)||g.type==="ground")return null;
 return own({...a,id:"rukia",phase:g.fromFloor?"ghost-idle":"descent",frame:g.fromFloor?1:J.drop,
  actionState:0,actionLabel:g.fromFloor?"站立":"落",pose:g.fromFloor?"idle":"jump",jumpTimes:g.endJumps,
  jumpGranted:true,jumpDelay:0,jumpRegrantDelay:0,quickJumpGranted:false,frameCallbacks:0,
  landingAttackDelay:0,landingAttackGranted:false,controllerOnFloor:g.fromFloor,isApplyG:true,
  falling:!g.fromFloor,jumping:false,horizontalAirGrant:true,landingGrant:!g.fromFloor,tick:0,apex:a.y});
}

export const isStockRukiaNeutralAir=s=>states.has(s)&&s.inAir&&s.frameCallbacks>0&&["rise","midair","descent"].includes(s.phase)&&[53,58].includes(s.frame);

export function isStockRukiaJumpReceipt(receipt){return receipts.has(receipt);}

export function stepStockRukiaJump(prior,input={},{
  animation=false,worldRan=true,enabled=true,preempted=false,allowAirJump=false,camera,speedPlus=.5,
}={}){
  if(!states.has(prior))throw new TypeError("Expected owned Rukia grounded K");
  if(!worldRan)return Object.freeze({state:prior,receipt:null});
  let s=stepStockJumpPhysics(prior,{camera,speedPlus});
  const events=[];
  if(prior.phase==="ghost-idle"){
    Object.assign(s,{phase:"descent",pose:"jump",actionLabel:"落",frame:J.drop,frameCallbacks:0,
      controllerOnFloor:false,falling:true,landingGrant:true,horizontalAirGrant:true,vecX:0});
  }
  // Ghost-down may physically reach the main floor during its exclusive
  // render while the FighterMC still remembers an air controller. The
  // following eligible ordinary wall must deliver the original land action.
  if(!s.inAir&&(prior.inAir||prior.landingGrant&&!prior.controllerOnFloor)&&["descent","drop","ghost-idle"].includes(prior.phase)){
    Object.assign(s,{phase:"landing",frame:J.land,frameCallbacks:0,vecY:0,dampingY:0,
      jumpTimes:J.capacity,jumpGranted:false,quickJumpGranted:false,jumpRegrantDelay:0,
      landingAttackDelay:1,landingAttackGranted:false});
    events.push(Object.freeze({type:"land",frame:J.land,soundId:J.landSoundId,effectId:J.landEffectId}));
  }
  if(allowAirJump&&s.phase==="idle"&&enabled&&!preempted&&!s.inAir&&!s.isTouchBottom&&input.down&&input.jump){
    // Native doJumpDown: one-pixel step and +5 velocity avoid re-catching the platform.
    Object.assign(s,{phase:"drop",frame:J.drop,y:s.y+1,vecY:5,dampingY:1,jumpTimes:0,jumpGranted:false,quickJumpGranted:false});
    events.push(Object.freeze({type:"jump-drop",frame:J.drop}));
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
  }else if(allowAirJump&&enabled&&!preempted&&s.inAir&&!s.jumpDelay&&["rise","midair","descent","drop"].includes(s.phase)){
    s.x+=(Number(!!input.right)-Number(!!input.left))*J.speed*speedPlus;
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

// A genuine original F63 fall after walking off a roof or ending W+J
// retains its unused jump count (unlike airborne shunpo/down-drop).
export function enterStockRukiaFreeFallJump(prior,held,{enabled=true,animation=false,camera,speedPlus=.5}={}){
 if(!enabled||held.jump!==true||held.attack||!["platform-fall","up-j-fall"].includes(readStockRukiaFreeAirSource(prior))||prior.jumpTimes<=0)return null;
 if(!stepStockJumpPhysics(prior,{camera,speedPlus}).inAir)return null;
 const start=own({...prior,id:"rukia",phase:"descent",pose:"jump",jumpGranted:true,jumpDelay:0,jumpRegrantDelay:0,quickJumpGranted:false,frameCallbacks:0,
   landingAttackDelay:0,landingAttackGranted:false,tick:prior.tick??0,apex:prior.y,actionState:14});
 return stepStockRukiaJump(start,{jump:true},{enabled,animation,camera,speedPlus,allowAirJump:true});
}
