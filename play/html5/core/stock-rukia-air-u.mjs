import {stepStockRukiaUpJ} from "./stock-rukia-up-j.mjs";
import {readStockRukiaFreeAirSource} from "./stock-rukia-free-air-source.mjs";
// Canonical Gigai #499 far neutral Air U. Motion, authored cues and cyan
// shine receipt only: no tzatm collision, target mutation, hurt fly or roster.
import {stepStockRukiaJump,STOCK_RUKIA_JUMP as K} from "./stock-rukia-jump.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";

export const STOCK_RUKIA_AIR_U=Object.freeze({
  actorSymbol:499,entry:111,last:132,idleCallback:133,fall:63,
  qiFrame:112,qiGain:5,firstSoundFrame:114,firstSoundId:77,
  kickFrame:116,kickSoundId:82,vx:-5,vy:-7,dampingX:.5,dampingY:.5,
  shineColor:0x28e0f8,shineAlpha:.2,
});
const U=STOCK_RUKIA_AIR_U;
const owners=new WeakSet(),receipts=new WeakSet();
const blocked=["left","right","up","down","jump","attack","dash","super","assist"];
const tag=(type,data={})=>Object.freeze({type,...data});
export const isStockRukiaAirUState=s=>owners.has(s);
export const isStockRukiaAirUReceipt=r=>receipts.has(r);

function seal(s){const state=Object.freeze(s);owners.add(state);return state;}
export function sealStockRukiaPracticeAirU(prior,next){return owners.has(prior)&&prior.practice===true?seal(next):null;}
function finish(s,events){
  const state=seal(s);
  const receipt=Object.freeze({type:"stock-rukia-air-u-motion",tick:s.tick,frame:s.frame,sourceFrame:s.frame,phase:s.phase,
    x:s.x,y:s.y,facing:s.facing,vecX:s.vecX,vecY:s.vecY,gravity:s.gravity,inAir:s.inAir,
    actionState:s.actionState,qi:s.qi,jumpTimes:s.jumpTimes,airHitTimes:s.airHitTimes,events:Object.freeze(events)});
  receipts.add(receipt);
  return Object.freeze({state,receipt});
}

function animate(s,events){
  if(s.phase==="air-u"){
    const frame=s.frame+1;
    s={...s,frame,...(s.practice?{bodyWarm:true}:{})};
    if(frame===U.qiFrame){
      const before=s.qi;
      s.qi=Math.min(300,before+U.qiGain);
      events.push(tag("qi",{frame,gain:U.qiGain,before,after:s.qi}));
    }
    if(frame===U.firstSoundFrame)events.push(tag("swing",{frame,soundId:U.firstSoundId}));
    if(frame===U.kickFrame){
      Object.assign(s,{vecX:U.vx*s.facing,vecY:U.vy,dampingX:U.dampingX,dampingY:U.dampingY});
      events.push(tag("swing",{frame,soundId:U.kickSoundId}),
        tag("air-u-shine",{frame,color:U.shineColor,alpha:U.shineAlpha}));
    }
    if(frame===U.idleCallback){
      // _isTouchFloor stayed false while protected _doingAirAction was
      // polled. idle() clears it, so fall() redirects synchronously to F63.
      Object.assign(s,{phase:"fall",pose:"fall",frame:U.fall,actionLabel:"落",actionState:0,vecX:0});
      events.push(tag("air-u-fall",{frame:U.fall,callbackFrame:U.idleCallback}));
    }
  }else if(s.phase==="landing"){
    if(!s.landingAttackGranted)s.landingAttackGranted=s.landingAttackDelay--<=0;
    if(++s.frame===K.landIdleCallback){
      Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,
        jumpGranted:true,landingAttackGranted:false,landingAttackDelay:0});
      events.push(tag("idle",{frame:1,callbackFrame:K.landIdleCallback}));
    }
  }
  return s;
}

/** Consume this world, after physically spending the prior K vectors.
 * Only a genuinely airborne prior K, still airborne after correction, can
 * enter. Null leaves the original owned K to the caller for that wall. */
export function enterStockRukiaAirU(k,held={},{
  animation=false,worldRan=true,enabled=true,preempted=false,camera,qi=0,practice=false,speedPlus=.5,
}={}){
  if(!worldRan||!enabled||preempted||held.skill!==true||!k||(!practice&&blocked.some(key=>held[key]))||
     !Number.isFinite(qi)||qi<0||qi>300)return null;
  let from;
  if(practice&&k.phase==="up-j"&&k.frame>=317&&k.frame<324&&k.actionGrants?.skillAIR==="跳招"){
    try{stepStockRukiaUpJ(k,{worldRan:false});}catch{return null;}from="up-j";
  }else if(practice){from=readStockRukiaFreeAirSource(k);if(!from||k.airHitTimes===0)return null;}
  else if(k.inAir===true&&["rise","midair","descent"].includes(k.phase)){
    try{if(stepStockRukiaJump(k,{}, {worldRan:false}).state!==k)return null;}catch{return null;}from="jump";
  }else return null;
  const physical=stepStockJumpPhysics(k,{camera,speedPlus});
  if(from!=="up-j"&&!physical.inAir)return null;
  let s={...physical,...(practice?{fighterId:"rukia",actorSymbol:499,practice:true,bodyWarm:false,from}:{}),phase:"air-u",pose:"air-u",frame:U.entry,actionLabel:"跳招",actionState:11,
    vecX:0,vecY:0,dampingX:0,dampingY:0,airHitTimes:0,jumpTimes:0,jumpGranted:false,
    jumpRegrantDelay:0,quickJumpGranted:false,qi,tick:(k.tick??0)+1};
  const events=[tag("air-u-request",{frame:U.entry,...(practice?{from,grantFrame:k.frame}:{})})];
  if(animation)s=animate(s,events);
  return finish(s,events);
}

export function stepStockRukiaAirU(prior,{animation=false,worldRan=true,camera,speedPlus=.5,held={}}={}){
  if(!owners.has(prior)||prior.phase==="idle")throw new TypeError("Expected owned Rukia Air U or its recovery");
  if(!worldRan)return Object.freeze({state:prior,receipt:null});
  let s=stepStockJumpPhysics(prior,{camera,speedPlus});
  const events=[];
  // Unlike Air J, Air U never sets touchFloorBreakAct. A physical floor
  // observation cannot cut through the authored active U root by itself.
  if(prior.phase==="fall"&&!s.inAir){
    s={...s,phase:"landing",pose:"landing",frame:K.land,actionLabel:"落地",vecX:0,vecY:0,dampingX:0,dampingY:0,
      jumpTimes:K.capacity,airHitTimes:1,landingAttackDelay:1,landingAttackGranted:false};
    events.push(tag("land",{frame:K.land,soundId:K.landSoundId,effectId:K.landEffectId}));
  }else if(prior.practice&&prior.phase==="fall"&&s.inAir)s.x+=(Number(!!held.right)-Number(!!held.left))*6*speedPlus;
  s.tick=prior.tick+1;
  if(animation)s=animate(s,events);
  return finish(s,events);
}
