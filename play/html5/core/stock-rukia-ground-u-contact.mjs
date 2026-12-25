import {isStockNarutoPracticeGuard,isStockNarutoGuardResumed} from "./stock-rukia-j1-guard.mjs";
import {isStockRukiaMode40GroundUPair} from "./stock-rukia-naruto-practice.mjs";
// BVN 3.3 neutral ground U on a warm standing Naruto. Diagnostic positions
// remain separately pinned; the live match supplies actual positions and HP.
import {STOCK_RUKIA_GROUND_U,isStockRukiaGroundUState,isStockRukiaGroundUReceipt,isStockRukiaPracticeGroundUMotion} from "./stock-rukia-ground-u.mjs";
import {STOCK_RUKIA_AIR_U_HIT} from "./stock-rukia-air-u-contact.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {isStockNarutoAirUHeavyDownState} from "./stock-naruto-air-u-heavy-down.mjs";

export const STOCK_RUKIA_GROUND_U_HIT=Object.freeze({
  hitVO:Object.freeze({id:"zh1",power:100,hitType:5,hitx:10,hity:0,hurtTime:0,hurtType:1,
    isBreakDef:false,checkDirect:true}),
  effect:STOCK_RUKIA_AIR_U_HIT.effect,
  ownerQiDelta:15,targetQiDelta:8,
});
const {p1pos,p2pos,playerBottom}=XIANSHI_STAGE;
const targetBody=readStockFirstJFrame("naruto",1).body;
const contacts=new WeakSet(),guardContacts=new WeakMap(),guardOwners=new WeakMap();
const guardEffect=Object.freeze({symbolId:663,effectClass:"XG_mffyx",soundId:26,soundClass:"snd_defx",blendMode:"add",followFacing:true,freezeMs:400,shine:Object.freeze({color:0xffffff,alpha:.15}),shake:Object.freeze({x:0,y:6,durationMs:400})});
export const isStockRukiaGroundUGuardContact=(c,v)=>guardContacts.has(c)&&(v===undefined||guardContacts.get(c)===v);
export const stockRukiaGroundUGuardWallRecoil=(a,v,c)=>guardOwners.get(c)===a&&isStockRukiaGroundUGuardContact(c,v)&&v.isTouchSide&&Math.abs(a.x-v.x)<100?-10*a.facing*1.4:null;
export const isStockRukiaGroundUContact=value=>contacts.has(value);
export const readStockRukiaGroundUMarker=frame=>Number.isInteger(frame)?
  STOCK_RUKIA_GROUND_U.marker[frame]??null:null;

function matchesBirthPath(a,r){
  if(a.proof!==r.proof)return false;
  if(a.proof==="from-spawn")return a.x===p1pos.x;
  const third=a.proof==="from-spawn-j3";
  if(!third&&a.proof!=="from-spawn-j1")return false;
  const origin=a.chainOrigin;
  return !!origin&&origin===r.chainOrigin&&Object.isFrozen(origin)&&origin.birthX===p1pos.x&&
    origin.birthY===playerBottom&&origin.birthFacing===1&&origin.grantFrame===a.grantFrame&&
    (!third||origin.firstOverlapFrame===344)&&a.grantFrame===r.grantFrame&&Number.isInteger(a.grantFrame)&&
    a.grantFrame>=(third?223:157)&&a.grantFrame<=(third?235:162)&&
    Number.isFinite(origin.priorX)&&Number.isFinite(origin.postSpendX)&&origin.postSpendX===a.x&&
    Number.isFinite(origin.chainEntrySpend)&&origin.chainEntrySpend>=0&&
    origin.chainEntrySpend===a.chainEntrySpend&&a.chainEntrySpend===r.chainEntrySpend&&
    origin.postSpendX-origin.priorX===origin.chainEntrySpend;
}

function matchesAirLinksPath(a,r,victim,owner){
  const origin=a.linkOrigin;
  return r.proof==="after-air-links"&&!!origin&&Object.isFrozen(origin)&&origin===r.linkOrigin&&
    origin.attackerX===a.x&&a.x===546.35&&origin.firstOverlapFrame===342&&
    origin.target===owner&&isStockNarutoAirUHeavyDownState(owner)&&owner.phase==="idle"&&
    owner.frame===1&&owner.cachedBodyFrame===1&&owner.alive===true&&owner.inAir===false&&
    owner.justHurtResume===false&&owner.hitGap===0&&owner.canBeHit===true&&owner.vecX===0&&owner.vecY===0&&
    origin.targetX===owner.x&&owner.x===659.35&&origin.targetY===owner.y&&owner.y===playerBottom&&
    origin.targetFacing===owner.facing&&owner.facing===-1&&origin.targetHp===owner.hp&&owner.hp===840&&
    victim?.hp===owner.hp;
}

function matchesMotion(a,r,victim,owner){
  return isStockRukiaGroundUState(a)&&isStockRukiaGroundUReceipt(r)&&
    (a.proof==="after-air-links"?matchesAirLinksPath(a,r,victim,owner):matchesBirthPath(a,r))&&
    a.targetBirth===r.targetBirth&&
    a.targetBirth?.x===(a.proof==="after-air-links"?owner.x:p2pos.x)&&
    a.targetBirth.y===playerBottom&&a.targetBirth.facing===-1&&
    a.targetBirth.fighterId==="naruto"&&a.targetBirth.actorSymbol===737&&a.targetBirth.frame===1&&
    a.fighterId==="rukia"&&a.actorSymbol===499&&a.phase==="ground-u"&&a.actionLabel==="招1"&&
    a.actionState===11&&a.y===playerBottom&&a.facing===1&&a.vecX===0&&a.vecY===0&&
    r.sourceFrame===a.frame&&["tick","phase","x","y","facing","vecX","vecY","actionState","qi"].every(k=>r[k]===a[k]);
}

// Canonical #737 depth 24 bdmn #9 on F1033–1040 has the same matrix as
// F1018, not F1: (27927,0,0,84608,-295,-537). Only use the warmed frames.
const hurtBody=readStockGuardBody(1018);
const warmStanding=v=>v.frame===1&&v.cachedBodyFrame===1&&v.actionLabel==="站立"&&v.actionState===0;
function cleanTarget(v,livingZero=false){
  return v?.fighterId==="naruto"&&v.actorSymbol===737&&v.alive===true&&v.grounded===true&&
    Number.isFinite(v.x)&&v.y===playerBottom&&(v.facing===1||v.facing===-1)&&
    v.hitGap===0&&v.canBeHit===true&&v.allowLoseHP===true&&
    v.defending===false&&v.steel===false&&v.hurtOverride===false&&v.defenseRate===1&&v.flatDefense===0&&
    v.hpMax===1000&&Number.isFinite(v.hp)&&v.hp>=0&&(v.hp>STOCK_RUKIA_GROUND_U_HIT.hitVO.power||livingZero)&&v.hp<=v.hpMax;
}

export function readStockRukiaGroundUContact({
  attacker,receipt,victim,victimOwner,animationTick,opposingPair,counterContact,
}={}){
  if(animationTick!==true||opposingPair!==true||counterContact!==false||!matchesMotion(attacker,receipt,victim,victimOwner)||
     !cleanTarget(victim)||!warmStanding(victim)||victim.x!==attacker.targetBirth.x||victim.facing!==-1||
     victim.hp!==(attacker.proof==="after-air-links"?attacker.linkOrigin.targetHp:1000))return null;
  const firstContact=attacker.proof==="after-air-links"?342:attacker.proof==="from-spawn-j3"?344:345;
  return attacker.frame===firstContact?intersectContact(attacker,victim):null;
}

/** Distinct from the tightly bounded reproducibility fixtures above. The
 * caller supplies its own warm live target, never substitutes a birth state. */
export function readStockRukiaPracticeGroundUContact({attacker,receipt,victim,animationTick,opposingPair,counterContact}={}){
  if(animationTick!==true||opposingPair!==true||counterContact!==false||
     !isStockRukiaPracticeGroundUMotion(attacker,receipt)||!cleanTarget(victim,isStockRukiaMode40GroundUPair(attacker,victim)))return null;
  const livingZero=isStockRukiaMode40GroundUPair(attacker,victim)&&victim.hp<=STOCK_RUKIA_GROUND_U_HIT.hitVO.power;
  if(warmStanding(victim))return intersectContact(attacker,victim,targetBody,livingZero);
  if(attacker.grantFrame===undefined||victim.actionState!==21||victim.actionLabel!=="被打"||
     victim.cachedBodyFrame!==victim.frame||!Number.isInteger(victim.frame)||victim.frame<1034||victim.frame>1040)return null;
  return intersectContact(attacker,victim,hurtBody,livingZero);
}

export function resolveStockRukiaGroundUGuardContact({attacker,receipt,victim:v,animationTick,opposingPair,counterContact,allowBreak=false}={}){
  const resumed=isStockNarutoGuardResumed(v);
  if(animationTick!==true||opposingPair!==true||counterContact!==false||
     !isStockRukiaPracticeGroundUMotion(attacker,receipt)||!isStockNarutoPracticeGuard(v)||
     (!resumed&&v.actionState!==20)||v.defenseType!==1||!v.grounded||v.y!==playerBottom||!v.alive||!v.canBeHit||v.hitGap!==0&&!resumed||
     v.cachedBodyFrame!==v.frame||!v.allowLoseHP||v.steel!==false||v.hurtOverride!==false||v.flatDefense!==0||v.defenseRate!==1||
     v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000||!Number.isFinite(v.energy)||v.energy<0)return null;
  const block=!resumed&&v.defenseActive&&!stockGuardRearHit(v,attacker);
  const broken=block&&v.energy<20,damage=broken?15:block?5:100,kind=broken?"break":block?"block":"hit";
  const livingZero=v.hp<=damage&&isStockRukiaMode40GroundUPair(attacker,v);
  if(v.hp<=damage&&!livingZero||broken&&!allowBreak)return null;
  const reason=resumed?"released":!v.defenseActive?"startup":block?"front":"rear";
  const c=intersectContact(attacker,v,resumed?targetBody:readStockGuardBody(v.frame),livingZero,{kind,reason,damage,
    ...(block?{guardFx:guardEffect,chip:5,energyCost:20,energyBefore:v.energy,energyAfter:Math.max(0,v.energy-20),
      victimQiGain:8,holdAnimation:broken?42:10,hitGap:broken?10:8,vectorX:10*attacker.facing,dampingX:broken?.1:1,
      ...(broken?{extraChip:10,breakFx:Object.freeze({symbolId:679,soundId:6,freezeMs:500,shakeX:6,shakeMs:400,facing:v.facing})}:{})}:{} )});
  if(c){guardContacts.set(c,v);guardOwners.set(c,attacker);}return c;
}

function intersectContact(attacker,victim,body=targetBody,livingZero=false,guard=null){
  const attackRect=stockSecondJWorldRect(readStockRukiaGroundUMarker(attacker.frame),attacker);
  const bodyRect=stockSecondJWorldRect(body,victim);
  const hitRect=stockSecondJIntersection(attackRect,bodyRect);
  if(!hitRect)return null;
  const {hitVO,effect,ownerQiDelta,targetQiDelta}=STOCK_RUKIA_GROUND_U_HIT;
  const damage=guard?.damage??hitVO.power;
  const snapshot=a=>Object.freeze({
    fighterId:a.fighterId,actorSymbol:a.actorSymbol,x:a.x,y:a.y,facing:a.facing,frame:a.frame,
  });
  const contact=Object.freeze({
    type:"stock-rukia-ground-u-contact",kind:guard?.kind??"hit",tick:attacker.tick,sourceFrame:attacker.frame,
    victimFrame:victim.frame,attacker:Object.freeze({...snapshot(attacker),tick:attacker.tick}),target:snapshot(victim),
    attackRect:Object.freeze(attackRect),bodyRect:Object.freeze(bodyRect),hitRect,
    hitCenter:Object.freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hitVO,hitType:hitVO.hitType,rawDamage:hitVO.power,
    hpBefore:victim.hp,hpAfter:Math.max(0,victim.hp-damage),hpLost:Math.min(victim.hp,damage),
    ...(livingZero?{trainingLivingZero:true}:{}),
    hurtVelocity:Object.freeze({x:hitVO.hitx*attacker.facing,y:hitVO.hity}),
    ownerQiDelta,targetQiDelta,effect:guard?.guardFx??effect,
    ...(guard?{...guard,effectFacing:attacker.facing}:{}),
    ...(attacker.chainOrigin?{proof:attacker.proof,chainOrigin:attacker.chainOrigin}:{}),
    ...(attacker.linkOrigin?{proof:attacker.proof,linkOrigin:attacker.linkOrigin}:{}),
  });
  contacts.add(contact);
  return contact;
}
