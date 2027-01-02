// FighterMcCtrler.doHurt, FighterMC.playHurtFly/renderHurtFly; #642 and signed #472 fly.
import {isOriginalRenjiReactions} from "./original-stock-renji.mjs";
import {isOriginalLeeEncounter} from "./original-stock-lee.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpAfterDash} from "./jump-preview-state.mjs";
const F=Object.freeze({beaten:777,fly:790,land:795,bounce:805,down:814,getup:823,idle:832});
const leeFrames=Object.freeze({beaten:987,fly:1000,land:1005,bounce:1015,down:1024,getup:1033,idle:1038});
const renjiFrames=Object.freeze({beaten:1035,fly:1048,land:1053,bounce:1063,down:1072,getup:1081,idle:1089});
export function stockTeamSasukeVictimProfile(encounter,a){
  if(a?.slot!=="p1")return null;
  if(a.id==="lee"&&(a.actorSymbol==null||a.actorSymbol===472)&&isOriginalLeeEncounter(encounter))return "lee";
  if(a.id==="renji"&&(a.actorSymbol==null||a.actorSymbol===696)&&isOriginalRenjiReactions(encounter))return "renji";
  return null;
}
// Only the two original Sasuke ordinary super HitVOs give this Lee
// nonlethal trajectory. Their minimum damage exceeds the 240 breakfall limit.
export const beginStockLeeSuperHeavyVictim=(encounter,a,hit)=>beginStockCandidateSuperHeavyVictim(encounter,a,hit,"lee");
export const beginStockRenjiSuperHeavyVictim=(encounter,a,hit)=>beginStockCandidateSuperHeavyVictim(encounter,a,hit,"renji");
function beginStockCandidateSuperHeavyVictim(encounter,a,hit,role){
  const vo=hit?.hitVO,x=hit?.hurtVelocity?.x;
  if(stockTeamSasukeVictimProfile(encounter,a)!==role||
     !a.alive||hit?.attacker!=="p2"||hit.target!=="p1"||hit.kind!=="hit"||hit.detachedSymbol!==401||
     hit.hpBefore!==a.hp||hit.hpAfter!==a.hp-280||hit.hpAfter<=0||vo?.id!=="cbs"||vo.power!==280||
     vo.hurtType!==1||vo.hitType!==7||Math.abs(x)!==30||hit.hurtVelocity.y!==20||![a.x,a.y].every(Number.isFinite))return null;
  return beginFly({...a,candidateJ:null,xzAirHurt:false,leeSuperHurtSource:null,renjiSuperHurtSource:null,sasukeSuperHurtHit:null,...(role==="renji"?{renjiDownU:null}:{})},hit,role==="lee",role==="renji");
}
export const beginStockLeeBishaVictim=(encounter,a,hit)=>beginStockCandidateBishaVictim(encounter,a,hit,"lee");
export const beginStockRenjiBishaVictim=(encounter,a,hit)=>beginStockCandidateBishaVictim(encounter,a,hit,"renji");
function beginStockCandidateBishaVictim(encounter,a,hit,role){
  const vo=hit?.hitVO,x=hit?.hurtVelocity?.x;
  if(stockTeamSasukeVictimProfile(encounter,a)!==role||
     !a.alive||!a.grounded||a.inAir||hit?.attacker!=="p2"||hit.target!=="p1"||hit.kind!=="hit"||
     ![a.hp,a.x,a.y,x].every(Number.isFinite)||hit.hpBefore!==a.hp||hit.hpAfter!==a.hp-vo?.power||hit.hpAfter<=0||
     vo?.hitType!==9||vo.hurtType!==1||
     !(vo.id==="bs"&&vo.power===300&&Math.abs(x)===15&&hit.hurtVelocity.y===0||
       ["sbs","sbs2"].includes(vo.id)&&vo.power===250&&Math.abs(x)===10&&hit.hurtVelocity.y===-16))return null;
  return beginFly({...a,candidateJ:null,...(role==="renji"?{renjiDownU:null}:{})},hit,role==="lee",role==="renji");
}
const owns=new WeakSet(),empty=Object.freeze([]);
export const ownsStockNarutoZhao3Victim=a=>owns.has(a?.zhao3Victim);
// Both signed Naruto ordinary lift contacts leave hurt through the same native
// fall/landing state. The action-specific receipt is checked by each owner.
export function isStockNarutoOrdinaryHurtAirRecovery(a){
 const j=a?.move?.jumpState;
 return a?.active==="move"&&a.actionState===0&&j?.fighter==="ichigo"&&j.frame===a.frame&&["fall","landing"].includes(j.phase)&&a.pose==="jump";
}
const action=(phase,props={})=>{const s=Object.freeze({phase,...props});owns.add(s);return s;};
// FighterMain.beHit records HitVO.getDamage() while in states 21/22; idle clears the chain.
// Unknown prior hurt state must not grant a recovery on a guessed damage total.
export function appendStockHurtDamage(a,hit){
  const prior=[21,22,23,24].includes(a.actionState)?a.currentHurtDamage:0;
  const power=hit?.hitVO?.power,rate=hit?.hitVO?.powerRate??1;
  return Number.isFinite(prior)&&Number.isFinite(power)&&Number.isFinite(rate)?prior+Math.trunc(power*rate):null;
}
export function beginNarutoZhao3Victim(a,c){return beginFly(a,c,false);}
// The live #629 I host must claim the real opposing-pair hit first. Same
// original #642 ordinary 500ms hold and heavy hurtFly, but separate exact VO.
const sakuraBishaLight=(vo,v)=>vo?.id==="bs1"&&vo.power===30&&vo.hitType===4&&vo.hitx===0&&vo.hity===0&&vo.hurtType===0&&vo.hurtTime===500&&!vo.isBreakDef&&v?.x===0&&v?.y===0;
const sakuraBishaHeavy=(vo,v)=>vo?.id==="bs"&&vo.power===200&&vo.hitType===5&&vo.hitx===10&&vo.hity===-4&&vo.hurtType===1&&vo.hurtTime===0&&vo.isBreakDef===true&&Math.abs(v?.x)===10&&v?.y===-10;
export function beginStockSakuraBishaVictim(a,c){
 const vo=c?.hitVO,v=c?.hurtVelocity;
 if(a?.id!=="ichigo"||a.actorSymbol!==642||a.slot!=="p1"||!a.alive||!a.grounded||a.inAir||
   c?.kind!=="hit"||c.sourceAction!=="sakura-bisha"||c.attacker!=="p2"||c.target!=="p1"||c.hpBefore!==a.hp||c.hpAfter!==a.hp-vo?.power||c.hpAfter<=0)return null;
 const light=sakuraBishaLight(vo,v),heavy=sakuraBishaHeavy(vo,v);
 return light||heavy?beginFly(a,c,false,false,light):null;
}
// The signed #629 host owns the same-cast fatal window. Light bs1 still
// enters ordinary hurt on DIE; the final heavy bs enters hurtFly immediately.
export function beginStockSakuraBishaFatalVictim(a,c){
 const vo=c?.hitVO,v=c?.hurtVelocity;
 if(a?.id!=="ichigo"||a.actorSymbol!==642||a.slot!=="p1"||!a.alive||a.allowLoseHP===false||!a.grounded||a.inAir||
    !a.isTouchBottom||!a.isTouchSide||a.active!=="zhao3-hurt"||a.actionState!==21||a.cachedBodyFrame!==a.frame||a.hitGap!==0||!a.isAllowBeHit||
    !(a.hp>0&&a.hp<=vo?.power)||c?.kind!=="ko"||c.sourceAction!=="sakura-bisha"||c.attacker!=="p2"||c.target!=="p1"||
    c.hpBefore!==a.hp||c.hpAfter!==0)return null;
 const light=c.frame===608&&a.frame===781&&a.zhao3Victim?.age===4&&ownsStockNarutoZhao3Victim(a)&&
   sakuraBishaLight(vo,v);
 const heavy=Number.isInteger(c.frame)&&c.frame>=616&&c.frame<=619&&sakuraBishaHeavy(vo,v);
 if(!light&&!heavy)return null;
 const n=beginFly(a,c,false,false,light);
 return {...n,alive:false,isAlive:false,allowLoseHP:false,hurtHit:vo,qi:Math.min(300,a.qi+vo.power*.08)};
}
// After a signed early fatal the original beHit still resets the corpse's
// ordinary/flight state, while the global end-round HP lock prevents debits.
export function refreshStockSakuraBishaLockedVictim(a,c){
 const vo=c?.hitVO,v=c?.hurtVelocity;
 if(a?.id!=="ichigo"||a.actorSymbol!==642||a.slot!=="p1"||a.alive!==false||a.hp!==0||a.allowLoseHP!==false||
    !a.grounded||a.inAir||!a.isTouchBottom||!a.isTouchSide||a.active!=="zhao3-hurt"||a.actionState!==21||a.frame!==781||
    a.cachedBodyFrame!==781||a.hitGap!==0||!a.isAllowBeHit||!ownsStockNarutoZhao3Victim(a)||a.zhao3Victim.age!==4||
    c?.kind!=="hit"||c.hpLocked!==true||c.sourceAction!=="sakura-bisha"||c.attacker!=="p2"||c.target!=="p1"||
    c.hpBefore!==0||c.hpAfter!==0||!Number.isFinite(a.currentHurtDamage)||!Number.isFinite(a.qi))return null;
 const light=c.frame===612&&sakuraBishaLight(vo,v),heavy=c.frame===616&&sakuraBishaHeavy(vo,v);
 if(!light&&!heavy)return null;
 // Suppress the living hurtFly voice. Native death voice for the final
 // heavy VO is emitted once by its authenticated runtime receipt.
 return {...beginFly(a,{...c,kind:"ko"},false,false,light),alive:false,isAlive:false,allowLoseHP:false,hurtHit:vo,
   hp:0,qi:Math.min(300,a.qi+vo.power*.08),pose:"ko-hurt"};
}
// Exact ordinary #548 neutral ground I, after the candidate host proves the
// original F577 bdmn overlap and issues its separate KO lease.
export function beginStockSasukeBishaFatalVictim(a,c){
 const vo=c?.hitVO,v=c?.hurtVelocity;
 if(a?.id!=="ichigo"||a.actorSymbol!==642||a.slot!=="p1"||!a.alive||a.allowLoseHP===false||!a.grounded||a.inAir||
    !a.isTouchBottom||a.isTouchSide!==false||a.active!=="move"||a.actionState!==0||a.frame!==1||a.cachedBodyFrame!==1||a.hitGap!==0||
    !a.isAllowBeHit||a.defending||a.steel||a.hurtOverride||!(a.hp>0&&a.hp<=300)||c?.kind!=="ko"||
    c.sourceAction!=="sasuke-bisha"||c.attacker!=="p2"||c.target!=="p1"||c.hpBefore!==a.hp||c.hpAfter!==0||
    c.frame!==577||c.wall!==false||c.recoil!==null||vo?.id!=="bs"||vo.power!==300||vo.hitType!==9||
    vo.hitx!==15||vo.hity!==0||vo.hurtType!==1||vo.hurtTime!==0||vo.isBreakDef!==false||Math.abs(v?.x)!==15||v?.y!==0)return null;
 const n=beginFly(a,c,false);
 return {...n,alive:false,isAlive:false,allowLoseHP:false,hurtHit:vo,qi:Math.min(300,a.qi+20)};
}
// Original #737 k4 is hurtType0 even though its contact is Type3. The
// grounded hity=-7 receives the source -6 offset and stays ordinary state21
// for the original 500ms clock; living expiration uses idle/fall, not hurtFly.
export function beginStockNarutoJ4Victim(a,c){
  const vo=c?.hitVO,v=c?.hurtVelocity;
  if(a?.id!=="ichigo"||a.slot!=="p1"||!a.alive||!a.grounded||a.inAir||
     c?.kind!=="hit"||c.sourceAction!=="naruto-ground-j4"||c.attacker!=="p2"||c.target!=="p1"||
     c.hpBefore!==a.hp||c.hpAfter!==a.hp-50||c.hpAfter<=0||vo?.id!=="k4"||vo.power!==50||vo.hitType!==3||
     vo.hitx!==5||vo.hity!==-7||vo.hurtTime!==500||vo.hurtType!==0||vo.isBreakDef!==false||
     Math.abs(v?.x)!==5||v?.y!==-13)return null;
  return beginFly(a,c,false,false,true);
}
// Original #249 kj25 has the same grounded -7/hurtType0/500ms ordinary
// #642 launch clock as k4, but different raw power, velocity and detached credit.
export function beginStockNarutoUpJCloneVictim(a,c){
 const vo=c?.hitVO,v=c?.hurtVelocity;
 if(a?.id!=="ichigo"||a.slot!=="p1"||!a.alive||!a.grounded||a.inAir||
    c?.kind!=="hit"||c.sourceAction!=="naruto-cpu-up-j"||c.attacker!=="p2"||c.target!=="p1"||c.cloneSymbol!==249||![15,16,17].includes(c.sourceFrame)||
    c.hpBefore!==a.hp||c.hpAfter!==a.hp-40||c.hpAfter<=0||vo?.id!=="kj25"||vo.power!==40||vo.hitType!==3||
    vo.hitx!==4||vo.hity!==-7||vo.hurtTime!==500||vo.hurtType!==0||vo.isBreakDef!==false||Math.abs(v?.x)!==4||v?.y!==-13)return null;
 return beginFly(a,c,false,false,true);
}
function beginFly(a,c,lee,renji=false,ordinaryJ4=false){
  const frames=lee?leeFrames:renji?renjiFrames:F;
  const heavyY=c.hitVO?.hurtType===1&&c.hurtVelocity?.y>5?c.hurtVelocity.y:0;
  const broken=c.kind==="break",mid=ordinaryJ4||c.id==="zh3"&&c.hitVO?.hurtType!==1||broken,v=broken?{x:c.vectorX,y:0}:c.hurtVelocity;
  return {...a,active:mid?"zhao3-hurt":"zhao3-fly",pose:"hurt",frame:frames.beaten,childFrame:null,
    zhao3Victim:action(broken?"guard-break":mid?"hurt":"beaten",{age:0,yMin:a.y,flyLeft:heavyY?0:15,...(heavyY?{heavyY}:{}),...(lee?{lee:true}:renji?{renji:true}:{})}),
    zhao3Events:mid||c.kind==="ko"?empty:[Object.freeze({type:"victim-voice",voiceType:1,soundId:lee||renji?1:2})],
    currentHurtDamage:appendStockHurtDamage(a,c),hurtDownFrame:0,breakfallWitness:null,
    hp:c.hpAfter,actionState:mid?21:22,actionLabel:"被打",facing:mid?a.facing:(v.x>0?-1:1),
    vecX:v.x,vecY:v.y,dampingX:mid?.1:0,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,
    isApplyG:true,isFighter:true,gravity:a.gravity??4,inAir:a.inAir===true,
    hitGap:broken?c.hitGap:4,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,
    defenseActive:false,isDefensing:false,defenseHiting:false,defenseHit:broken?c.hitVO:null,attackEvent:null,swingFrame:null,
    ...(broken?{energy:0,energyOverLoad:false,energyCooldown:24,dampingY:0,defenseHold:0,
      vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0}:{}),
  };
}
function resume(a){
  const walk=createStockWalk(a.id,{x:a.x,y:a.y,facing:a.facing});
  let move=createJumpPreviewState(walk);
  if(a.inAir){
    const physical=createStockJump(a.id,{x:a.x,y:a.y,facing:a.facing,inAir:true,controllerOnFloor:false});
    move=resumeJumpAfterDash(move,physical,a.zhao3Victim.age);
    const vertical={gravity:a.gravity,vecY:a.vecY,dampingY:a.dampingY};
    move={...move,actor:{...move.actor,...vertical},jumpState:{...move.jumpState,...vertical},
      evidence:{...move.evidence,vecY:a.vecY,vy:a.vecY*.5,event:"hurt-resume"}};
  }
  return {...a,...move.actor,move,active:"move",frame:move.actor.frame,actionState:0,actionLabel:a.inAir?"落":"站立",
    hitGap:0,canBeHit:false,isAllowBeHit:false,zhao3HurtResume:true,cachedBodyFrame:move.actor.frame,grounded:!a.inAir,
    currentHurtDamage:0,hurtDownFrame:0,breakfallWitness:null,idleFrame:3,justDefenseFrames:6,defenseHit:null,zhao3Victim:null,zhao3Events:empty,childFrame:null};
}
// idle() protects the victim until the next 30 Hz fighter callback.
export function releaseNarutoZhao3HurtResume(a,animation){
  return a.zhao3HurtResume&&animation?{...a,zhao3HurtResume:false,canBeHit:true,isAllowBeHit:true}:a;
}
// FighterMcCtrler.renderHurtAnimate consumes getVec2(), not getVec(), at
// expiration. goFrame("击飞",false) advances its visible child immediately.
export function readExpiredIchigoZhao3Hurt(a){
  const voice={type:"death-voice",soundId:4};
  if(a.inAir){
    const x=a.vec2X*a.facing;
    return {phase:"fly",frame:F.fly,childFrame:2,actionState:22,actionLabel:"击飞",flyLeft:15,
      vecX:x,vecY:a.vec2Y,facing:x>0?-1:x<0?1:a.facing,dampingX:0,dampingY:.5,events:[voice]};
  }
  return {phase:"direct-down",frame:F.bounce,childFrame:null,actionState:21,actionLabel:"击飞_弹",
    vecX:a.vecX,vecY:a.vecY,dampingX:2,dampingY:0,events:[{type:"low-floor",symbol:261,soundId:22,x:a.x,y:a.y,shakeY:2},voice]};
}
export function stepNarutoZhao3Victim(prior,{animation,worldRan=true,camera,stage,speedPlus=.5,dashJump=false}={}){
  if(!owns.has(prior.zhao3Victim))return null;
  if(!worldRan)return prior;
  const sc=camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera;
  let a={...stepStockJumpPhysics(prior,{camera:sc,stage,speedPlus}),zhao3Events:empty};
  a.grounded=!a.inAir;
  let {phase,age,yMin,flyLeft,heavyY,lee,renji}=prior.zhao3Victim;
  const frames=lee?leeFrames:renji?renjiFrames:F;
  // renderHurtFlying runs after movement at 60 Hz, before animation/energy at 30 Hz.
  if(prior.alive===true&&a.hp>0&&a.allowLoseHP!==false&&["beaten","fly","fly-land","bounce","down","getup"].includes(phase)){
    let counter=prior.actionState===24?1:a.hurtDownFrame??0;
    if(counter>0)counter++;
    const window=counter>0&&counter<20,attempt=window&&dashJump;
    const admitted=attempt&&Number.isFinite(a.currentHurtDamage)&&a.currentHurtDamage<=240&&a.energy>=30;
    a.hurtDownFrame=attempt?0:counter;
    a.breakfallWitness={counter,window,requested:dashJump,admitted,sourceFrame:prior.frame,
      damage:a.currentHurtDamage,energyBefore:a.energy};
    if(admitted){
      phase="breakfall";age=0;a.frame=841;a.childFrame=null;a.actionLabel="起身";a.hitGap=0;
      a.canBeHit=a.isAllowBeHit=false;a.vecY=0;a.dampingY=0;a.dampingX=a.vecX*.1;
      a.energy-=30;a.energyCooldown=24;a.cachedBodyFrame=null;
      a.zhao3Events=[{type:"breakfall-sound",soundId:485}];
      a.zhao3Victim=action(phase,{age,yMin,flyLeft});
    }
  }
  if(!animation)return a;
  a=stepStockGuardEnergyAnimation({...a,energyMax:a.energyMax??100});
  age++;
  if(a.hitGap>0&&--a.hitGap===0)a.canBeHit=a.isAllowBeHit=true;
  if(phase==="breakfall"){
    if(++a.frame===852)return resume(a);
    if(a.frame===851)a.zhao3Events=[{type:"breakfall-sound",soundId:495}];
    a.zhao3Victim=action(phase,{age,yMin,flyLeft});return a;
  }
  if(phase==="dead")return {...a,zhao3Victim:prior.zhao3Victim};
  if(phase==="hurt"||phase==="guard-break"){
    if(age>(phase==="guard-break"?42:18)){
      if(a.alive!==false)return resume(a);
      const {phase:next,events,flyLeft:left,...fields}=readExpiredIchigoZhao3Hurt(a);
      Object.assign(a,fields,{active:"zhao3-fly",zhao3Events:events});
      phase=next;age=0;flyLeft=left??0;yMin=a.y;
    }else a.frame=frames.beaten+Math.min(7,age);
  }else if(phase==="beaten"||phase==="fly"){
    yMin=Math.min(yMin,a.y);
    if(--flyLeft<=0&&!a.inAir){
      phase="fly-land";age=1;a.frame=frames.land;a.childFrame=null;a.actionLabel="击飞_落";
    }else if(phase==="beaten"&&age===2){
      phase="fly";age=0;a.frame=frames.fly;a.childFrame=lee?null:2;a.actionLabel="击飞";
    }else if(phase==="fly"&&!lee)a.childFrame=a.childFrame%10+1;
  }else if(phase==="fly-land"){
    if(age<3)a.frame++;
    else if(heavyY){
      phase="down";age=0;a.frame=frames.down;a.actionState=23;a.actionLabel="击飞_倒";a.dampingX=4;a.dampingY=0;
      a.zhao3Events=[{type:"heavy-floor",symbol:280,soundId:19,x:a.x,y:a.y,shakeY:Math.max(2,Math.min(5,(a.y-yMin)/25*(1+heavyY*.1)))}];
    }else{
      phase="bounce";age=1;a.frame=frames.bounce;a.actionState=24;a.actionLabel="击飞_弹";
      a.vecY=-Math.max(3,Math.min(8,(a.y-yMin)/25));a.zhao3Events=[{type:"normal-floor",soundId:16,symbol:543,shakeY:Math.max(.5,Math.min(3,-a.vecY)),x:a.x,y:a.y}];
    }
  }else if(phase==="bounce"){
    if(age>=3&&!a.inAir){
      phase="down";age=0;a.frame=frames.down;a.actionState=23;a.actionLabel="击飞_倒";a.dampingX=2;a.dampingY=0;
      a.zhao3Events=[{type:"low-floor",soundId:22,symbol:261,shakeY:1,x:a.x,y:a.y}];
    }
  }else if(phase==="direct-down"){
    // _goFrameDelay.delay-- <= 0 on delay 2 fires on its third real callback.
    if(age===3){phase="down";age=0;a.frame=frames.down;a.actionState=23;a.actionLabel="击飞_倒";}
  }else if(phase==="down"){
    if(a.alive===false){phase="dead";a.actionState=30;}
    else if(age>=(heavyY?30:15)){phase="getup";age=0;a.frame=frames.getup;a.actionLabel="击飞_起";}
  }else if(phase==="getup"&&++a.frame===frames.idle)return resume(a);
  a.zhao3Victim=action(phase,{age,yMin,flyLeft,...(heavyY?{heavyY}:{}),...(lee?{lee:true}:renji?{renji:true}:{})});a.cachedBodyFrame=a.frame;
  return a;
}
