import {stockFighterHpLimit} from "./stock-fighter-life.mjs";
// One unbuffed #107 against a living #737 already in front ground defense.
// Rear, airborne and roofs have distinct source branches.
import {applyStockGuardContact,readStockGuardBody,stepStockGuardEnergyAnimation,stockGuardRearHit} from "./stock-guard.mjs";
import {STOCK_ICHIGO_GROUND_U,isStockGroundProjectile,resolveStockGroundProjectileContact} from "./stock-ichigo-ground-u.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
import {STOCK_RUKIA_AIR_U_HIT} from "./stock-rukia-air-u-hit-spec.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";

const profile=STOCK_ICHIGO_GROUND_U.projectile;
const targets=new WeakSet(),hits=new WeakSet();
// Admission records the life once; only consume can turn it into survival.
const guardLife=Symbol("Naruto's local fighter life");
const extraChip=Symbol("the original Getsuga extra chip that Naruto survived");
const zeroReceipts=new WeakMap(),fatalReceipts=new WeakMap();
export const newGetsugaGuardLife=()=>({[guardLife]:Symbol()});
export function isGetsugaZeroHpSurvivor(actor){
  if(actor?.slot!=="p2"||actor.id!=="naruto"||actor.actorSymbol!==737||
     actor.alive!==true||actor.hp!==0||actor[guardLife]===undefined)return false;
  const issued=zeroReceipts.get(actor[extraChip]);
  return issued?.spent===true&&issued.life===actor[guardLife];
}
const recoveringStamina=Symbol("stamina spent by an owned Getsuga block");
const justRecoveredBreak=Symbol("Got to idle this guard-break callback");
export const isIchigoGroundUGuardHit=hit=>hits.has(hit);
export const isIchigoGroundUFatalChip=hit=>fatalReceipts.has(hit);

export function consumeIchigoGroundUFatalChip(victim,hit){
  const issued=fatalReceipts.get(hit);
  if(!issued||issued.spent||victim?.[guardLife]!==issued.target[guardLife])return false;
  const {target}=issued;
  for(const key of ["id","slot","alive","active","defenseActive","canBeHit","frame","cachedBodyFrame","x","y","facing","hp","energy","qi"])
    if(victim[key]!==target[key])return false;
  issued.spent=true;
  return true;
}
const heavyGuard=Object.freeze({symbolId:663,effectClass:"XG_mffyx",soundId:26,soundClass:"snd_defx",
  blendMode:"add",randomRotation:false,followAttackerFacing:true,freezeMs:400,
  shineAlpha:.15,shakeY:6,shakeMs:400});

const breakEffects=Object.freeze({symbolId:679,effectClass:"XG_mfdjx",soundId:6,soundClass:"snd_mfdjx",
  freezeMs:500,shakeX:6,shakeMs:400});

export function guardedNarutoGroundUTarget(actor,stage,{guardBreak=false,guardZeroHpBreak=false,guardChipKo=false}={}){
  if(stage!==XIANSHI_STAGE||actor?.id!=="naruto"||actor.slot!=="p2"||actor.actorSymbol!==737||
     actor.active!=="guard"||actor.actionState!==20||actor.pose!=="guard"||actor.actionLabel!=="防御"||
     !actor.alive||!actor.grounded||actor.inAir||actor.y!==stage.playerBottom||
     !(actor.x>stage.floors[0].xTo&&actor.x<stage.floors[1].xFrom)||actor.isTouchSide||
     (actor.facing!==-1&&actor.facing!==1)||actor.frame<1015||actor.frame>1018||
     !actor.isDefensing||!actor.defenseActive||actor.defenseHiting||actor.defenseType!==1||
     actor.steelBody||actor.hurtOverride||!actor.canBeHit||actor.hitGap!==0||actor.allowLoseHP!==true||
     actor.defenseRate!==1||actor.flatDefense!==0||actor.hpMax!==stockFighterHpLimit(actor)||!(actor.hp<=actor.hpMax&&actor.hp>0)||
     !Number.isFinite(actor.energy)||actor.energy<0||
     !(actor.qi>=0&&actor.qi+6.4<100))return null;
  // Initial chip death is tested before stamina, including would-be breaks.
  if(actor.hp<=4?!guardChipKo:actor.energy<16&&(!guardBreak||actor.hp<=12&&!guardZeroHpBreak))return null;
  const local=readStockGuardBody(actor.frame);
  if(!local)return null;
  const target=Object.freeze({...actor,body:stockSecondJWorldRect(local,actor)});
  targets.add(target);return target;
}

export function admitIchigoGroundUGuard(shot,target,owner,c){
  if(!isStockGroundProjectile(shot)||!targets.has(target)||shot.profile!==profile||(shot.powerRate??1)!==1||
     shot.owner!=="p1"||owner.slot!==shot.owner||owner.id!=="ichigo"||target.cachedBodyFrame!==target.frame||
     shot.facing!==-target.facing||stockGuardRearHit(target,shot)||!c.animation||c.mode!==22||!c.actionEnabled)return null;
  const found=resolveStockGroundProjectileContact(shot,target,c);
  if(!found.contact)return null;
  const {hitRect,hitVO}=found.contact;
  // FighterMcCtrler.doDefenseHit: 5% chip, then spend power/5 stamina.
  // HurtType 1 doubles the defense hit-gap and animation hold, but does not launch.
  const chip=hitVO.power*.05,energyCost=Math.trunc(hitVO.power/5);
  const meta={...found.contact,id:hitVO.id,attacker:"p1",target:"p2",
    sourceAction:"ground-u",sourceFrame:shot.frame,sourceActorFrame:owner.frame,hitType:hitVO.hitType,
    targetFrame:target.frame,victim:Object.freeze({x:target.x,y:target.y,facing:target.facing,
      frame:target.frame,cachedBodyFrame:target.cachedBodyFrame,pose:target.pose}),
    hitCenter:Object.freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    effectFacing:shot.facing};
  if(target.hp<=chip){
    if(c.allowOrdinaryGroundKo!==true||target[guardLife]===undefined)return null;
    // DIE from the chip locks HP loss before doHurt's second damage call.
    // The strong Type5 reaction still runs with no guard sounds or stamina.
    const effect=STOCK_RUKIA_AIR_U_HIT.effect;
    const hit=Object.freeze({...meta,kind:"ko",fatalGuardChip:true,rawDamage:hitVO.power,chip,
      hpBefore:target.hp,hpAfter:0,hpLost:target.hp,energyCost:0,
      energyBefore:target.energy,energyAfter:target.energy,targetQiDelta:hitVO.power*.08,
      hurtVelocity:Object.freeze({x:hitVO.hitx*shot.facing,y:hitVO.hity}),
      effect,freeze:effect.defaultFreezeCounter});
    fatalReceipts.set(hit,{target,spent:false});
    return Object.freeze({hit,projectile:found.projectile});
  }
  const broken=target.energy<energyCost;
  // loseHp clamps both deductions independently. Only the first checks DIE.
  const extraChip=broken?hitVO.power*.1:0;
  const hpAfter=Math.max(0,target.hp-chip-extraChip);
  if(hpAfter===0&&target[guardLife]===undefined)return null;
  const hit=Object.freeze({...meta,kind:broken?"break":"block",
    hpBefore:target.hp,hpAfter,hpLost:target.hp-hpAfter,chip,energyCost,
    energyBefore:target.energy,energyAfter:Math.max(0,target.energy-energyCost),victimQiGain:hitVO.power*.08,
    hitGap:broken?10:8,holdAnimation:broken?42:10,
    vectorX:(broken?Math.min(10,Math.max(5,hitVO.hitx)):hitVO.hitx)*shot.facing,dampingX:broken?.1:1,
    guardFx:heavyGuard,freeze:broken?30:24,
    ...(broken?{extraChip,breakFx:Object.freeze({...breakEffects,facing:target.facing})}:{})});
  if(hpAfter===0)zeroReceipts.set(hit,{life:target[guardLife],spent:false});
  hits.add(hit);return Object.freeze({hit,projectile:found.projectile});
}

export function applyIchigoGroundUGuard(victim,hit){
  if(!isIchigoGroundUGuardHit(hit))return null;
  if(hit.kind==="block"){
    const guarded=applyStockGuardContact(victim,hit);
    return guarded&&{...guarded,[recoveringStamina]:true};
  }
  if(victim.canBeHit!==true||victim.hp!==hit.hpBefore||victim.energy!==hit.energyBefore)return null;
  if(hit.hpAfter===0){
    const issued=zeroReceipts.get(hit);
    if(!issued||issued.spent||issued.life!==victim[guardLife])return null;
    issued.spent=true;
  }
  // FighterMcCtrler.doBreakDefense: clear defense, apply the second chip
  // without flying, and play seven next cels of the grounded hurt timeline.
  const next={...victim,[recoveringStamina]:true,active:"ground-u-guard-break",pose:"hurt",
    actionState:21,actionLabel:"被打",frame:1033,cachedBodyFrame:null,
    hp:hit.hpAfter,energy:hit.energyAfter,qi:Math.min(300,victim.qi+hit.victimQiGain),
    energyCooldown:24,energyOverLoad:false,canBeHit:false,hitGap:hit.hitGap,
    defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:hit.hitVO,
    guardAdvance:0,defenseDelay:0,recoveryDelay:0,justDefenseFrames:0,
    vecX:hit.vectorX,vecY:0,dampingX:hit.dampingX,dampingY:0,guardBreakHold:hit.holdAnimation};
  return hit.hpAfter===0?{...next,[extraChip]:hit}:next;
}

export function stepIchigoGroundUGuardBreak(actor,animation){
  // The world has spent the old velocity. BaseGameSprite then damps per
  // world callback; the hurt counter advances only on animation callbacks.
  const vecX=Math.sign(actor.vecX)*Math.max(0,Math.abs(actor.vecX)-actor.dampingX);
  if(!animation)return {...actor,vecX};
  const {guardBreakHold, ...rest}=actor;
  if(guardBreakHold===0)return {...rest,active:"move",canBeHit:false,
    [justRecoveredBreak]:true,defenseHit:null,dampingX:0};
  const frame=Math.min(1040,actor.frame+1),hitGap=Math.max(0,actor.hitGap-1);
  return {...actor,frame,cachedBodyFrame:frame,vecX,hitGap,canBeHit:hitGap===0,
    guardBreakHold:guardBreakHold-1};
}

export function beginIchigoGroundURecoveryCallback(actor,animation){
  if(!animation||!actor[justRecoveredBreak])return actor;
  const {[justRecoveredBreak]:completed,...recovered}=actor;
  return {...recovered,canBeHit:true};
}

// FighterMain.renderEnergy runs before the action animation, even after S
// release. A guard callback (also the callback entering or leaving guard)
// already runs that clock. No change to actors that did not take this block.
export function stepIchigoGroundUGuardEnergy(before,after,animation){
  if(!animation||!before[recoveringStamina]||!after.alive)return after;
  let next=after;
  if(before.active!=="guard"&&after.active!=="guard"){
    const actionState=after.active==="move"?before.actionState:after.actionState;
    next=stepStockGuardEnergyAnimation({...after,actionState});
    if(next.actionState!==after.actionState)next={...next,actionState:after.actionState};
  }
  if(next.energyCooldown>0||next.energy<next.energyMax)return next;
  const {[recoveringStamina]:completed,...released}=next;
  return released;
}
