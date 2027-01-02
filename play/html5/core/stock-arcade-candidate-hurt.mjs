// A surviving, grounded J1 or original stamina break whose target still owns the receipt.
// Authoritative caller orders world/animation ticks *after* effect freeze, constraint and push.
import {readArcadeTieredSurface} from "./stock-arcade-tiered-movement.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {claimArcadeCandidateHit,ownsArcadeSakuraZhao1InterruptionHit} from "./stock-arcade-candidate-strike.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
import {ICHIGO_GUARD_PROFILE,stockGuardRearHit} from "./stock-guard.mjs";
const resumeOwners=new WeakMap(),interruptionOwners=new WeakMap();
export function isArcadeSakuraZhao1InterruptedHurt(a,mission){
 const own=interruptionOwners.get(a?.hurt);if(!own||own.mission!==mission||!isOriginalArcadeCandidateEntry(own.entry,"sakura"))return false;
 const r=a.hurt.read();return a.retainedGrant==="sakura-zhao1-prethrow"&&a.retainedGrantFrame===own.frame&&a.id==="sakura"&&a.slot==="p2"&&a.actorSymbol===629&&a.alive&&a.grounded&&!a.inAir&&a.isTouchBottom&&
  a.hp===r.hp&&a.frame===r.frame&&a.cachedBodyFrame===r.cachedBodyFrame&&a.age===r.age&&a.hitGap===r.hitGap&&a.actionState===r.actionState&&a.isAllowBeHit===r.isAllowBeHit&&!r.finished&&
  (a.pose==="hurt"&&r.actionState===21||a.pose==="idle"&&r.actionState===0&&r.justHurtResume);
}
export function isArcadeSakuraIdleHurtResume(a,mission,entry){
 const owner=resumeOwners.get(a?.hurt);if(!owner)return false;
 const r=a.hurt.read();
 return owner.mission===mission&&(!entry||owner.entry===entry)&&isOriginalArcadeCandidateEntry(owner.entry,"sakura")&&
  a.id==="sakura"&&a.slot==="p2"&&a.actorSymbol===629&&a.alive===true&&a.grounded===true&&!a.inAir&&a.isTouchBottom===true&&
  a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.child===2&&a.actionState===0&&a.retainedGrant==="idle"&&a.retainedGrantFrame===1&&
  a.hp===r.hp&&a.hitGap===0&&a.cachedBodyFrame===null&&a.isAllowBeHit===false&&a.justHurtResume===true&&r.justHurtResume&&!r.finished;
}
export function takeArcadeSakuraIdleHurtResume(a,mission,entry){
 if(!entry||resumeOwners.get(a?.hurt)?.entry!==entry||!isArcadeSakuraIdleHurtResume(a,mission,entry))return false;
 a.hurt.retire();return true;
}
const f=Object.freeze,starts=f({madara:935,pain:1151,konan:946,naruto_xianren:1091,jiraiya:1001,orochimaru:1022,itachi:968,karin:989,sasuke_xz:1312,juggo:1085,temari:978,killerbee:1018,gaara:1005,ichigo:777,sakura:932,sasuke:798,kakashi:1164,lee:987,neji:962});
export function beginArcadeCandidateHurt(args={}){return startHurt(args,false);}
export function beginArcadeForestHurt(args={}){
 const {resources,receipts,mission,entry,victim}=args,fl=victim?.platformContact,tiered=[3,4,5,6].includes(mission?.index);
 if(!isOriginalArcadeSecondFighter(entry,mission?.p2?.fighter)||resources?.p2?.stageTwo!==entry||resources.mission!==mission||
   !ownsStockBattleLoadingReceipts(resources,receipts)||!(tiered?readArcadeTieredSurface(victim,resources.map):fl&&resources.map.stage.floors.includes(fl)&&victim.y===fl.y&&victim.isTouchBottom===false&&victim.inAir===false))return null;
 return startHurt(args,true);
}
function startHurt({hit,victim,entry,mission,guardBreak=false,attacker},forest){
  const chip=hit?.power*.05,extra=hit?.power*.1,cost=Math.min(Math.trunc(hit?.power/5),50);
  if(guardBreak&&(!attacker||victim?.id!=="ichigo"||victim.active!=="guard"||victim.guardProfile!==ICHIGO_GUARD_PROFILE||
    victim.defenseActive!==true||stockGuardRearHit(victim,attacker)||hit?.attacker!==attacker.id||hit.hitVO?.hitType!==2||
    !(victim.energy>=0&&victim.energy<cost&&victim.hp>chip+extra)))return null;
  const interrupted=!forest&&!guardBreak&&hit?.sourceAction==="sakura-zhao1-interruption"&&ownsArcadeSakuraZhao1InterruptionHit(hit,mission,entry,victim);
  if(hit?.sourceAction==="sakura-zhao1-interruption"&&!interrupted)return null;
  const hpAfter=guardBreak?victim.hp-chip-extra:hit?.hpAfter;
  const owns=forest?isOriginalArcadeSecondFighter:isOriginalArcadeCandidateEntry;
  const sakuraJ3=!forest&&!guardBreak&&hit?.sourceAction==="sakura-j3"&&isOriginalArcadeCandidateEntry(entry,"sakura")&&victim?.id==="ichigo"&&victim.actorSymbol===642&&victim.slot==="p1"&&
    victim.grounded===true&&!victim.inAir&&["idle","walk","hurt"].includes(victim.pose)&&hit.attacker==="sakura"&&[220,221].includes(hit.frame)&&hit.power===60&&hit.hitVO?.id==="k3"&&hit.hitVO.hitType===3&&hit.hitVO.hitx===5&&hit.hitVO.hity===0&&hit.hurtTime===600;
  const sasukeJ3=!forest&&!guardBreak&&hit?.sourceAction==="sasuke-j3"&&isOriginalArcadeCandidateEntry(entry,"sasuke")&&victim?.id==="ichigo"&&victim.actorSymbol===642&&victim.slot==="p1"&&victim.grounded===true&&!victim.inAir&&["idle","walk","hurt"].includes(victim.pose)&&hit.attacker==="sasuke"&&[230,231,232].includes(hit.frame)&&hit.power===80&&hit.hitVO?.id==="k3"&&hit.hitVO.hitType===6&&hit.hitVO.hitx===8&&hit.hitVO.hity===0&&hit.hurtTime===500;
  if(hit?.target!==victim?.id||!(hpAfter>0)||hit.hpBefore!==victim.hp||hit.hitVO?.hurtType!==0||!([1,2].includes(hit.hitVO.hitType)||sakuraJ3||sasukeJ3)||
     (!forest&&(victim.y!==570||victim.isTouchBottom!==true))||victim.isTouchSide!==hit?.wall||!owns(entry)||
     victim.id==="sakura"&&!entry.actor.reactions||!claimArcadeCandidateHit(hit,mission,entry,victim))return null;
  const start=starts[victim.id],limit=guardBreak?42:Math.max(4,Math.round(hit.hurtTime/1000*30)+3);
  let age=0,state=21,justResumed=false,gap=4,x=victim.x,vecX=guardBreak?Math.min(10,Math.max(5,hit.hitVO.hitx))*attacker.facing:hit.pushX,child=0,frame=start,cached=null,finished=false,retired=false;
  const read=()=>f({id:victim.id,x,y:victim.y,vecX,frame,child,age,hp:hpAfter,actionState:state,hitGap:gap,cachedBodyFrame:cached,
    isAllowBeHit:!gap&&!justResumed,justHurtResume:justResumed,finished,...(guardBreak?{guardBreakHold:Math.max(0,limit-age)}:{})});
  const body=()=>{
    if(retired||!owns(entry)||state!==21||cached!==frame)return null;
    if(forest&&victim.id===entry.id)return entry.reactions.bodyArea(frame,x,victim.y,victim.facing);
    if(victim.id==="sakura")return entry.actor.reactions.body({frame,child,x,y:victim.y,facing:victim.facing});
    if(victim.id==="sasuke")return entry.actor.bodyArea(frame,x,victim.y,victim.facing);
    const r=stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(frame),{x,y:victim.y,facing:victim.facing});
    return r?{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top}:null;
  };
  const controller=f({read,body,step({animation,worldRan,constrainedX=x}={}){
    if(retired||!owns(entry)||typeof animation!=="boolean"||typeof worldRan!=="boolean"||!Number.isFinite(constrainedX))return null;
    if(finished||!worldRan)return read();
    x=constrainedX+vecX*.5;vecX=Math.sign(vecX)*Math.max(0,Math.abs(vecX)-.1);
    if(animation){
      if(justResumed){justResumed=false;finished=true;child=3;cached=1;return read();}
      age++;gap=Math.max(0,gap-1);
      if(age>limit){frame=1;child=2;cached=null;state=0;vecX=0;justResumed=true;}
      else{frame=start+Math.min(age,7);cached=frame;}
    }
    return read();
  },retire(){retired=true;resumeOwners.delete(controller);interruptionOwners.delete(controller);}});
  if(!forest&&!guardBreak&&victim.id==="sakura"&&victim.actorSymbol===629&&victim.slot==="p2"&&hit.attacker==="ichigo"&&hit.frame===131&&hit.hitVO.id==="k1"&&hit.power===40&&((victim.pose==="idle"&&victim.frame===1)||(victim.pose==="hurt"&&victim.retainedGrant==="idle"&&victim.retainedGrantFrame===1)))resumeOwners.set(controller,{mission,entry});
  if(interrupted)interruptionOwners.set(controller,{mission,entry,frame:hit.interruptedFrame});
  return controller;
}
