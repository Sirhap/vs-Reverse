// Ground J1/J2 against first-form Naruto's live 招3. Sample both directions
// before changing either actor (GameMainLogicCtrler.checkHit).
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readIchigoSecondJFrame,readIchigoSecondJHitVO,stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {isCpuNarutoZhao3Context,ownsCpuNarutoZhao3ForContext} from "./stock-cpu-naruto-zhao3.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpAfterDash,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
const withheld=Object.freeze({withheldDeathTrade:true});
const interrupted=new WeakSet(),steelStamina=Symbol("stamina spent by an admitted actor action");
export const markStockStaminaRecovery=actor=>({...actor,[steelStamina]:true});
const cap=(a,n)=>({...a,qi:Math.min(300,(a.qi??0)+n)});
export function sampleZhao3Counter(p1,p2,c){
  if(!isCpuNarutoZhao3Context(c)||!c.animation||c.timeoutHpLocked||c.suppressContacts||c.konOwnerBuff?.finished===false||
     p1.id!=="ichigo"||p1.slot!=="p1"||!p1.alive||!p1.grounded||p1.inAir||p1.active!=="attack"||p1.actionState!==10||
     p2.id!=="naruto"||p2.slot!=="p2"||!p2.alive||p2.active!=="zhao3"||p2.actionState!==11||
     !ownsCpuNarutoZhao3ForContext(p2.zhao3State,c)||p2.zhao3State.frame!==p2.frame||p2.zhao3Cell?.frame!==p2.frame||
     p1.cachedBodyFrame!==p1.frame||p2.cachedBodyFrame!==p2.frame||p2.hitGap>0||p2.canBeHit===false||p2.isAllowBeHit===false)return null;
  const first=p1.actionLabel==="砍1",second=p1.actionLabel==="砍2";
  if(!first&&!second)return null;
  const attack=(first?readStockFirstJFrame("ichigo",p1.frame):readIchigoSecondJFrame(p1.frame))?.attack;
  const box=stockSecondJIntersection(stockSecondJWorldRect(attack,p1),stockSecondJWorldRect(p2.zhao3Cell.body,p2));
  if(!box)return null;
  const vo=first?readStockFirstJHitVO("ichigo"):readIchigoSecondJHitVO(),power=vo.power;
  const steel=p2.steel===true&&!p2.energyOverLoad,damage=steel?power*.65:power;
  // A real opposing rectangle is not a miss just because its death or
  // wall-recoil path is outside this model. Do not release the other hit alone.
  if(p2.isTouchSide||!(p2.hp>damage)){
    if(c.mode===20)return {p1,p2,contacts:[Object.freeze({kind:"boundary",sourceAction:p2.isTouchSide?"naruto-zhao3-counter-wall":"naruto-zhao3-counter-fatal",
      attacker:"p1",target:"p2",sourceFrame:p1.frame})]};
    return c.samplingBoth?withheld:null;
  }
  const x=vo.hitx*p1.facing,y=vo.hity-(p2.inAir&&vo.hity<=0?3:0);
  let victim={...p2,hp:p2.hp-damage,hitGap:4,canBeHit:false,isAllowBeHit:false};
  if(steel){
    const left=victim.energy-power*.4;
    victim={...victim,energy:Math.max(0,left),energyMax:100,energyOverLoad:left<0,energyCooldown:24,[steelStamina]:true,
      steelContactFlash:true,vec2X:x,vec2Y:vo.hity,damping2X:Math.abs(x*.1)*3,damping2Y:Math.abs(vo.hity*.1)*3};
  }else{
    victim=startZhao3InterruptedHurt(victim,{x,y,hurtTime:vo.hurtTime});
  }
  const contact=Object.freeze({id:vo.id,hitVO:vo,sourceAction:"ichigo-j-vs-zhao3",kind:steel?"steel":"hit",
    attacker:"p1",target:"p2",sourceFrame:p1.frame,hitType:vo.hitType,rawDamage:power,hpLost:damage,
    hpBefore:p2.hp,hpAfter:victim.hp,hitRect:box,hitCenter:{x:box.x+box.width/2,y:box.y+box.height/2},
    effectSoundId:steel?31:27});
  return {p1:c.trackQi?cap(p1,power*.17):p1,p2:c.trackQi?cap(victim,power*.08):victim,contacts:[contact],freeze:steel?24:3};
}
export function combineZhao3Contacts(p1,p2,first,second){
  const boundary=[...(first?.contacts??[]),...(second?.contacts??[])].find(c=>c.kind==="boundary");
  if(boundary)return {p1,p2,contacts:[boundary]};
  if(first?.withheldDeathTrade||first&&second?.withheldDeathTrade)return {p1,p2,contacts:[]};
  if(!first||!second)return first??second;
  return {p1:cap(second.p1,(first.p1.qi??0)-(p1.qi??0)),p2:cap(first.p2,(second.p2.qi??0)-(p2.qi??0)),
    freeze:second.freeze,contacts:[...first.contacts,...second.contacts]};
}
export function stepSteelStamina(before,after,animation){
  if(!before[steelStamina]||!after.alive||!animation)return after;
  const alreadyAdvanced=before.energyCooldown!==after.energyCooldown||before.energy!==after.energy;
  const next=alreadyAdvanced||before.active==="guard"||after.active==="guard"?after:
    stepStockGuardEnergyAnimation({...after,actionState:before.actionState});
  return {...next,actionState:after.actionState,[steelStamina]:next.energyCooldown>0||next.energy<next.energyMax};
}
// Signed encounters share the authored #737 ordinary hurt and air-resume
// motion, while each host owns its admission, damage and opponent identity.
export const ownsZhao3InterruptedHurt=a=>interrupted.has(a?.zhao3Counter);
export function startZhao3InterruptedHurt(a,hit){
  const tag={};interrupted.add(tag);
  return beginNarutoAirHurt(a,hit,tag,"zhao3-interrupted");
}
// The same #737 F1033–1040 clock serves a normal airborne victim. Unlike a
// spent 招3 action, ordinary K must preserve its remaining original grants.
const ordinaryAirHurt=new WeakMap();
export const ownsStockNarutoOrdinaryAirHurt=a=>a?.active==="naruto-ordinary-air-hurt"&&ordinaryAirHurt.has(a.zhao3Counter);
export function startStockNarutoOrdinaryAirHurt(a,{hitVO:v,hurtVelocity:h}={}){
 const j=a?.move?.jumpState;
 if(a?.id!=="naruto"||a.actorSymbol!==737||a.slot!=="p1"||!a.alive||a.active!=="move"||a.pose!=="jump"||
    !a.inAir||a.grounded||a.cachedBodyFrame!==a.frame||a.canBeHit!==true||a.isAllowBeHit===false||(a.hitGap??0)>0||a.steel===true||
    a.defenseActive===true||!j||j.fighter!=="naruto"||j.frame!==a.frame||!["rise","midair","descent","fall","drop"].includes(j.phase)||
    !(a.hp>70)||v?.id!=="tk"||v.power!==70||v.hitType!==3||v.hitx!==3||v.hity!==3||v.hurtTime!==800||v.hurtType!==0||v.isBreakDef!==false||
    Math.abs(h?.x)!==3||h.y!==3)return null;
 return beginOrdinaryNarutoAirHurt(a,j,v,h);
}
// Real first-form K jump and original Type3 kj2: no fly-down, no made-up grants.
export function startStockNarutoUryuuSkill2Hurt(a,{hitVO:v,hurtVelocity:h}={}){
 const j=a?.move?.jumpState;
 if(a?.id!=="naruto"||a.actorSymbol!==737||a.slot!=="p1"||!a.alive||a.active!=="move"||a.pose!=="jump"||
    !a.inAir||a.grounded||a.cachedBodyFrame!==a.frame||a.canBeHit!==true||a.isAllowBeHit===false||(a.hitGap??0)>0||a.steel===true||
    a.defenseActive===true||!j||j.fighter!=="naruto"||j.frame!==a.frame||!["rise","midair","descent","fall","drop"].includes(j.phase)||
    !(a.hp>80)||v?.id!=="kj2"||v.power!==80||v.hitType!==3||v.hitx!==10||v.hity!==-8||v.hurtTime!==600||v.hurtType!==0||v.isBreakDef!==false||
    Math.abs(h?.x)!==10||h.y!==-11)return null;
 return beginOrdinaryNarutoAirHurt(a,j,v,h);
}
function beginOrdinaryNarutoAirHurt(a,j,v,h){
 const tag={};ordinaryAirHurt.set(tag,{jumpTimes:j.jumpTimes,airHitTimes:j.airHitTimes});
 return {...beginNarutoAirHurt(a,{x:h.x,y:h.y,hurtTime:v.hurtTime},tag,"naruto-ordinary-air-hurt"),
   hitGap:4,canBeHit:false,isAllowBeHit:false};
}
function beginNarutoAirHurt(a,{x,y,hurtTime},tag,active){
  return {...a,zhao3Counter:tag,zhao3State:null,zhao3Cell:null,steel:false,steelContactFlash:false,
    active,actionState:21,pose:"hurt",actionLabel:"被打",frame:1033,cachedBodyFrame:null,
    hurtAge:0,hurtHold:Math.max(4,Math.round(hurtTime/1000*30)+3),attackEvent:null,swingFrame:null,
    isFighter:true,isApplyG:true,vecX:x,vecY:y,dampingX:.1,dampingY:.5,
    gravity:a.gravity??4,vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0};
}
export function stepInterruptedZhao3(prior,context){
  return ownsZhao3InterruptedHurt(prior)?stepNarutoAirHurt(prior,context):null;
}
export function stepStockNarutoOrdinaryAirHurt(prior,context){
  return ownsStockNarutoOrdinaryAirHurt(prior)?stepNarutoAirHurt(prior,context,ordinaryAirHurt.get(prior.zhao3Counter)):null;
}
function stepNarutoAirHurt(prior,{animation,camera,tick,stage,speedPlus=.5}={},ordinary=null){
  const cam=camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera;
  const a=stepStockJumpPhysics(prior,{camera:cam,stage,speedPlus});
  a.grounded=!a.inAir;
  if(!animation)return a;
  const age=++a.hurtAge;
  if(a.hitGap>0&&--a.hitGap===0)a.isAllowBeHit=a.canBeHit=true;
  if(age<=a.hurtHold){a.frame=1033+Math.min(7,age);a.cachedBodyFrame=a.frame;return a;}
  let move=createJumpPreviewState(createStockWalk("naruto",{x:a.x,y:a.y,facing:a.facing}));
  if(a.inAir){
    if(ordinary){
      move=resumeJumpFromAction(prior.move,{...prior.move.jumpState,...a,fighter:"naruto",vecX:0,
        jumpTimes:ordinary.jumpTimes,airHitTimes:ordinary.airHitTimes},tick,{fromFrame:prior.frame,jumpTimes:ordinary.jumpTimes,event:"hurt-resume"});
    }else{
      move=resumeJumpAfterDash(move,createStockJump("naruto",{x:a.x,y:a.y,facing:a.facing,inAir:true}),tick);
      const vertical={gravity:a.gravity,vecY:a.vecY,dampingY:a.dampingY};
      move={...move,actor:{...move.actor,...vertical},jumpState:{...move.jumpState,...vertical},
        evidence:{...move.evidence,vecY:a.vecY,vy:a.vecY*.5,event:"hurt-resume"}};
    }
  }
  return {...a,...move.actor,move,zhao3Counter:null,active:"move",actionLabel:a.inAir?"落":"站立",actionState:0,
    canBeHit:false,isAllowBeHit:false,zhao3HurtResume:true,idleFrame:3,justDefenseFrames:6,cachedBodyFrame:move.actor.frame,grounded:!a.inAir,attackEvent:null,swingFrame:null};
}
