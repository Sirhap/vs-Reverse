import {isStockRukiaMode40IncomingGuardPair} from "./stock-rukia-naruto-practice.mjs";
import {isStockRukiaPushForTarget} from "./stock-rukia-body-pair.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
// Private standing Gigai Guard versus one physical first-form Naruto J1.
// The private lab retains its one block example; only the signed shared pair
// admits cold/rear ordinary hurt and original stamina break.
import {createStockWalk} from "./stock-walk.mjs";
import {readStockRukiaWalkBody,STOCK_RUKIA_WALK as W} from "./stock-rukia-walk.mjs";
import {readNarutoJ1Action,enterNarutoJ1Action,advanceNarutoJ1Position,advanceNarutoJ1Action}
  from "./stock-naruto-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {STOCK_NARUTO_LIGHT_GUARD_FX,stockGuardRearHit} from "./stock-guard.mjs";
import {STOCK_NARUTO_J_RUKIA_HURT as N} from "./stock-naruto-j-rukia-hurt-source.mjs";
import {XIANSHI_STAGE,constrainStagePosition} from "./xianshi-stage.mjs";

const stage=XIANSHI_STAGE;
const lab=new WeakSet(),ownedAttack=new WeakSet(),receipts=new WeakSet(),guardPoses=new WeakSet(),guardContacts=new WeakMap(),appliedContacts=new WeakSet();
const frozen=Object.freeze;
function own(set,value){frozen(value);set.add(value);return value;}
const ev=(type,values={})=>frozen({type,...values});
export const STOCK_RUKIA_GUARD=frozen({actorSymbol:499,defenseType:1,start:830,last:833,recovery:836,
  firstDelay:1,advanceCount:3,recoveryDelay:1,initialGrace:6,guardBody:N.hurt.body,
  hitVO:N.hitVO,hitGap:4,hold:5,chip:1,energyCost:4,dampingX:1,energyCooldown:24,fx:STOCK_NARUTO_LIGHT_GUARD_FX});

const G=STOCK_RUKIA_GUARD;
const stageX=(a,camera)=>constrainStagePosition(stage,{...a,isFighter:true},camera).x;

export function createStockRukiaGuard({range="near",idleChildFrame=1,freshIdle=false}={}){
  if((range!=="near"&&range!=="far")||!Number.isInteger(idleChildFrame)||idleChildFrame<1||idleChildFrame>16)
    throw new TypeError("Expected fixed Rukia guard sample");
  const y=stage.playerBottom,x=stage.p1pos.x;
  const target=frozen({id:"rukia",actorSymbol:499,defenseType:1,x,y,facing:1,pose:"idle",frame:1,idleChildFrame,
    actionState:0,hp:1000,energy:100,qi:0,energyCooldown:0,vecX:0,dampingX:0,hitGap:0,canBeHit:true,
    justDefenseFrames:freshIdle?G.initialGrace:0,defenseActive:false,defenseHiting:false,
    defenseHold:0,defenseDelay:0,guardAdvance:0,recoveryDelay:0,cachedBodyFrame:null});
  const attacker=frozen({...createStockWalk("naruto",{x:range==="near"?x+N.nearGap:stage.p2pos.x,y,facing:-1}),
    alive:true,inAir:false,actionState:0,actionLabel:"站立"});
  return own(lab,{range,target,attacker,used:false,tick:0,freeze:0});
}

export const isStockRukiaGuardReceipt=receipt=>receipts.has(receipt);
export const isStockRukiaGuardPose=value=>guardPoses.has(value);
export const ownsStockGuardNarutoJ1=value=>ownedAttack.has(value);

function advanceTarget(prior,{animation,down,enabled,camera,events}){
  const x=stageX(prior,camera)+prior.vecX*.5;
  const vecX=Math.sign(prior.vecX)*Math.max(0,Math.abs(prior.vecX)-prior.dampingX);
  let a={...prior,x,vecX,justDefenseFrames:Math.max(0,prior.justDefenseFrames-1)};
  if(a.pose==="idle"&&enabled&&down){
    a={...a,pose:"guard",frame:G.start,actionState:20,defenseDelay:G.firstDelay,guardAdvance:G.advanceCount,
      defenseActive:a.justDefenseFrames>0,idleChildFrame:null,cachedBodyFrame:null,dampingX:6};
    events.push(ev("guard-enter",{frame:G.start}));
    if(a.defenseActive)events.push(ev("guard-active",{frame:G.start,immediate:true}));
  }
  if(!animation)return frozen(a);
  a=stepStockGuardEnergyAnimation({...a,energyMax:100});
  if(a.hitGap>0&&--a.hitGap===0)a.canBeHit=true;
  if(a.pose==="idle"){
    a.idleChildFrame=a.idleChildFrame%16+1;a.cachedBodyFrame=1;
  }else if(a.pose==="guard"){
    if(a.guardAdvance>0){a.guardAdvance--;a.frame++;}
    a.cachedBodyFrame=a.frame;
    if(a.defenseHiting){
      if(a.defenseHold>0){a.defenseHold--;return frozen(a);}
      if(a.vecX!==0)return frozen(a);
      a.defenseHiting=false;
      events.push(ev("guard-hit-resume",{frame:a.frame}));
    }
    if(a.defenseDelay-->0)return frozen(a);
    if(enabled&&down){
      if(!a.defenseActive)events.push(ev("guard-active",{frame:a.frame,immediate:false}));
      a.defenseActive=true;
    }else if(a.defenseDelay<=-5){
      // Current animation cached the previous frame; F836 is warmed next.
      a={...a,pose:"guard-recovery",frame:G.recovery,recoveryDelay:G.recoveryDelay,guardAdvance:0};
      events.push(ev("guard-recovery",{frame:G.recovery}));
    }
  }else if(a.pose==="guard-recovery"){
    a.cachedBodyFrame=G.recovery;
    if(a.recoveryDelay--<=0){
      a={...a,frame:1,pose:"idle",idleChildFrame:1,actionState:0,vecX:0,dampingX:0,defenseActive:false,
        defenseDelay:0,recoveryDelay:0,justDefenseFrames:G.initialGrace};
      events.push(ev("guard-idle",{frame:1}));
    }
  }
  return frozen(a);
}

function guardBlock(attacker,target,animation,heldGuard,training=false){
  if(!ownedAttack.has(attacker)||attacker.frame!==N.sourceContactFrame||animation!==true||heldGuard!==true||
     target.frame!==G.last||target.cachedBodyFrame!==G.last||target.pose!=="guard"||!target.defenseActive||
     stockGuardRearHit(target,attacker)||!target.canBeHit||target.hitGap!==0||target.hp<0||(!training&&target.hp<=G.chip)||target.energy<G.energyCost)
    return null;
  const hitRect=stockSecondJIntersection(stockSecondJWorldRect(readStockFirstJFrame("naruto",attacker.frame).attack,attacker),
    stockSecondJWorldRect(G.guardBody,target));
  if(!hitRect)return null;
  return frozen({kind:"block",hitVO:G.hitVO,hitType:2,sourceFrame:attacker.frame,targetFrame:target.frame,
    hitRect,hitCenter:frozen({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hpBefore:target.hp,hpAfter:Math.max(0,target.hp-G.chip),hpLost:Math.min(target.hp,G.chip),chip:G.chip,energyBefore:target.energy,
    energyAfter:target.energy-G.energyCost,energyCost:G.energyCost,hitGap:G.hitGap,holdAnimation:G.hold,
    recoilX:G.hitVO.hitx*attacker.facing,dampingX:G.dampingX,victimQiGain:1.6,attackerQiGain:3.4,
    effectFacing:attacker.facing,guardFx:G.fx,effect:G.fx,freezeMs:G.fx.freezeMs});
}

// Shared source-authorized bench seam. No arbitrary guard-frame ingestion.
export function enterStockRukiaGuardPose(walk,{hp,energy,qi=0,energyCooldown=0,energyOverLoad=false,justDefenseFrames=0,movingDownJ=false,guardFacing=walk.facing}={}){
  readStockRukiaWalkBody(walk);
  const moving=movingDownJ&&walk.pose==="walk"&&Math.abs(walk.vecX)===W.speed;
  if((!moving&&(walk.pose!=="idle"||walk.vecX!==0))||!Number.isFinite(hp)||!Number.isFinite(energy))return null;
  return own(guardPoses,{...walk,pose:"idle",facing:moving?guardFacing:walk.facing,actorSymbol:499,defenseType:1,actionState:0,hp,energy,qi,energyCooldown,energyOverLoad,
    justDefenseFrames,vecX:moving?walk.vecX:0,dampingX:0,hitGap:0,canBeHit:true,defenseActive:false,defenseHiting:false,
    defenseHold:0,defenseDelay:0,guardAdvance:0,recoveryDelay:0,cachedBodyFrame:1});
}
export function stepStockRukiaGuardPose(pose,{animation=false,down=false,enabled=true,camera,hp=pose.hp}={}){
  if(!guardPoses.has(pose))throw new TypeError("Expected owned Rukia guard pose");
  const events=[];
  const state=advanceTarget({...pose,hp},{animation,down,enabled,camera,events});
  guardPoses.add(state);
  return frozen({state,events:frozen(events)});
}
export function enterStockGuardNarutoJ1(actor,{enabled=true}={}){
  if(readNarutoJ1Action(actor,{attack:true},{enabled,grounded:true,alive:true})!=="砍1")return null;
  return own(ownedAttack,enterNarutoJ1Action(actor));
}
export function pushStockGuardNarutoJ1(action,push){
  if(!ownedAttack.has(action)||!isStockRukiaPushForTarget(push,action))throw TypeError("Expected a signed body push");
  return own(ownedAttack,{...action,x:push.xB});
}
export function stepStockGuardNarutoJ1(action,{animation=false,camera}={}){
  if(!ownedAttack.has(action))throw new TypeError("Expected admitted Naruto ground J");
  return own(ownedAttack,advanceNarutoJ1Action(advanceNarutoJ1Position({...action,x:stageX(action,camera)}),{animation}));
}
export const isStockRukiaGuardPoseContact=contact=>guardContacts.has(contact);
export function resolveStockRukiaGuardPoseContact(attacker,pose,{animation=false}={}){
  if(!guardPoses.has(pose)||!ownedAttack.has(attacker)||!animation||!attacker.j1Active||
     ![N.sourceContactFrame,N.sourceContactFrame+1].includes(attacker.frame)||
     !["guard","guard-recovery"].includes(pose.pose)||pose.cachedBodyFrame!==pose.frame||
     !pose.canBeHit||pose.hitGap!==0||pose.hp<0||pose.energy<0)return null;
  const hitRect=stockSecondJIntersection(stockSecondJWorldRect(readStockFirstJFrame("naruto",attacker.frame).attack,attacker),
    stockSecondJWorldRect(G.guardBody,pose));
  if(!hitRect)return null;
  const block=pose.defenseActive&&!stockGuardRearHit(pose,attacker),broken=block&&pose.energy<G.energyCost,
    kind=broken?"break":block?"block":"hit",damage=broken?3:block?G.chip:N.hitVO.power;
  if(pose.hp<=damage&&!isStockRukiaMode40IncomingGuardPair(attacker,pose))return null;
  const contact=frozen({kind,sourceActor:737,targetActor:499,sourceFrame:attacker.frame,targetFrame:pose.frame,hitVO:G.hitVO,hitType:2,
    hitRect,hitCenter:frozen({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hpBefore:pose.hp,hpAfter:Math.max(0,pose.hp-damage),hpLost:Math.min(pose.hp,damage),victimQiGain:1.6,attackerQiGain:3.4,
    effectFacing:attacker.facing,effect:block?G.fx:N.effect,hurtVelocity:frozen({x:(broken?5:G.hitVO.hitx)*attacker.facing,y:0}),
    ...(block?{chip:G.chip,energyBefore:pose.energy,energyAfter:Math.max(0,pose.energy-G.energyCost),energyCost:G.energyCost,
      hitGap:G.hitGap,holdAnimation:broken?42:G.hold,recoilX:(broken?5:G.hitVO.hitx)*attacker.facing,dampingX:broken?.1:G.dampingX,
      guardFx:G.fx,freezeMs:G.fx.freezeMs}:{}),
    ...(broken?{extraChip:2,breakFx:frozen({effectClass:"XG_mfdjx",symbolId:679,soundClass:"snd_mfdjx",soundId:6,blendMode:"add",freezeMs:500,shakeX:6,shakeMs:400,facing:pose.facing})}:{})});
  guardContacts.set(contact,pose);
  return contact;
}
export function applyStockRukiaGuardPoseContact(pose,contact){
  if(!guardPoses.has(pose)||guardContacts.get(contact)!==pose||contact.kind!=="block"||appliedContacts.has(contact))return null;
  appliedContacts.add(contact);
  return own(guardPoses,{...pose,hp:contact.hpAfter,energy:contact.energyAfter,qi:Math.min(300,pose.qi+contact.victimQiGain),
    energyCooldown:G.energyCooldown,vecX:contact.recoilX,dampingX:G.dampingX,
    hitGap:G.hitGap,canBeHit:false,defenseHold:G.hold,defenseHiting:true});
}

/** The caller owns physical input and rate. Unadmitted contacts are silent. */
export function stepStockRukiaGuard(prior,{down=false,attack=false}={},{
  animation=false,worldRan=true,enabled=true,camera,
}={}){
  if(!lab.has(prior))throw new TypeError("Expected owned guard practice state");
  let {attacker,target,used,freeze}=prior;
  const events=[];
  if(worldRan&&freeze>0)freeze--;
  const running=worldRan&&freeze===0;
  let contact=null,swingSoundId=null;
  if(running){
    target=advanceTarget(target,{animation,down:down===true,enabled,camera,events});
    if(!used&&attack===true&&readNarutoJ1Action(attacker,{attack:true},{enabled,grounded:true,alive:true})==="砍1"){
      attacker=own(ownedAttack,enterNarutoJ1Action(attacker));
      used=true;
      events.push(ev("attack-request",{frame:attacker.frame}));
    }
    if(ownedAttack.has(attacker)&&attacker.pose==="attack"){
      attacker=own(ownedAttack,advanceNarutoJ1Action(advanceNarutoJ1Position({...attacker,x:stageX(attacker,camera)}),{animation}));
      swingSoundId=attacker.swingSoundId??null;
      if(swingSoundId)events.push(ev("swing",{frame:attacker.frame,soundId:swingSoundId}));
      contact=guardBlock(attacker,target,animation,enabled&&down===true);
      if(contact){
        freeze=Math.trunc(contact.freezeMs/1000*60);
        target=frozen({...target,hp:contact.hpAfter,energy:contact.energyAfter,qi:Math.min(300,target.qi+contact.victimQiGain),
          energyCooldown:G.energyCooldown,vecX:contact.recoilX,dampingX:G.dampingX,
          hitGap:G.hitGap,canBeHit:false,defenseHold:G.hold,defenseHiting:true});
        events.push(ev("block",{...contact,soundId:G.fx.soundId}));
      }
    }
  }
  const state=own(lab,{range:prior.range,attacker,target,used,freeze,tick:prior.tick+1});
  const receipt=own(receipts,{type:"stock-rukia-guard",tick:state.tick,worldRan:running,freeze,
    attackerFrame:attacker.frame,attackerX:attacker.x,targetX:target.x,targetY:target.y,targetFrame:target.frame,
    targetHp:target.hp,targetEnergy:target.energy,defenseActive:target.defenseActive,defenseHiting:target.defenseHiting,
    cachedBodyFrame:target.cachedBodyFrame,hitGap:target.hitGap,swingSoundId,contact,events:frozen(events)});
  return frozen({state,receipt});
}
