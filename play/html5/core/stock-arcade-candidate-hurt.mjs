// A surviving, grounded J1 or original stamina break whose target still owns the receipt.
// Authoritative caller orders world/animation ticks *after* effect freeze, constraint and push.
import {readArcadeTieredSurface} from "./stock-arcade-tiered-movement.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {claimArcadeCandidateHit,ownsArcadeCandidateHit,ownsArcadeSakuraZhao1InterruptionHit,ownsArcadeSakuraZhao2InterruptionHit,ownsArcadeSakuraSkill2InterruptionHit,ownsArcadeSasukeJ2Strike,ownsArcadeSasukeJ3Strike,ownsArcadeSasukeUpJ} from "./stock-arcade-candidate-strike.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
import {ICHIGO_GUARD_PROFILE,stockGuardRearHit,stockHitWallRecoil} from "./stock-guard.mjs";
const resumeOwners=new WeakMap(),interruptionOwners=new WeakMap(),sasukeJ2WallHurtOwners=new WeakMap(),sasukeUpperHurtOwners=new WeakMap();
export function isArcadeSakuraInterruptedHurt(a,mission){
 const own=interruptionOwners.get(a?.hurt);if(!own||own.mission!==mission||!isOriginalArcadeCandidateEntry(own.entry,"sakura"))return false;
 const r=a.hurt.read();return a.retainedGrant===own.grant&&a.retainedGrantFrame===own.frame&&a.id==="sakura"&&a.slot==="p2"&&a.actorSymbol===629&&a.alive&&a.grounded&&!a.inAir&&a.isTouchBottom&&
  a.hp===r.hp&&a.frame===r.frame&&a.cachedBodyFrame===r.cachedBodyFrame&&a.age===r.age&&a.hitGap===r.hitGap&&a.actionState===r.actionState&&a.isAllowBeHit===r.isAllowBeHit&&!r.finished&&
  (a.pose==="hurt"&&r.actionState===21||a.pose==="idle"&&r.actionState===0&&r.justHurtResume);
}
export function isArcadeSakuraZhao1InterruptedHurt(a,mission){return a?.retainedGrant==="sakura-zhao1-prethrow"&&isArcadeSakuraInterruptedHurt(a,mission);}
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
// This continuation needs the still-live source hurt from the same J2
// body's paid windows, not an arbitrary warm state21 snapshot.
function signedSasukePair({resources,receipts,mission,entry,victim:v,attacker:a},rear=false,wall=true){
 return resources?.mode===20&&resources.mission===mission&&resources.p2?.candidate===entry&&
   ownsStockBattleLoadingReceipts(resources,receipts)&&isOriginalArcadeCandidateEntry(entry,"sasuke")&&
   a?.id==="sasuke"&&a.actorSymbol===548&&a.slot==="p2"&&a.active==="attack"&&a.actionState===10&&a.alive===true&&
   a.grounded===true&&!a.inAir&&a.isTouchBottom===true&&a.isTouchSide===false&&a.cachedBodyFrame===a.frame&&
   v?.id==="ichigo"&&v.actorSymbol===642&&v.slot==="p1"&&v.alive===true&&v.grounded===true&&!v.inAir&&
   v.isTouchBottom===true&&v.isTouchSide===wall&&a.y===resources.map.stage.playerBottom&&v.y===a.y&&
   [1,-1].includes(a.facing)&&(rear?a.facing===1&&v.facing===1:v.facing===-a.facing)&&Math.sign(v.x-a.x)===a.facing&&
   (!wall||Math.abs(v.x-(a.facing===1?resources.map.stage.right-10:resources.map.stage.left+10))<=3);
}
// The original normal-hurt state does not turn a fighter toward the hit
// owner.  The witnessed right-wall rear sequence still needs its two
// actual J2 payments, same strike, and the live ordinary hurt controller.
function liveSasukeJ2Hurt(v){
 if(v.active!=="hurt"||v.pose!=="hurt"||v.actionState!==21||
   v.frame<778||v.frame>784||v.hitGap!==0||v.isAllowBeHit!==true||v.cachedBodyFrame!==v.frame||
   v.defending!==false||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||!v.hurt)return false;
 const r=v.hurt.read();
 return !r.finished&&!r.justHurtResume&&r.actionState===21&&r.hp===v.hp&&r.frame===v.frame&&
   r.cachedBodyFrame===v.cachedBodyFrame&&r.age===v.age&&r.hitGap===v.hitGap&&r.isAllowBeHit===true;
}
function sameFacingRightWallHurt(args){return signedSasukePair(args,true)&&liveSasukeJ2Hurt(args.victim);}
export function readArcadeSasukeJ3WallRehit(args={}){
 const {hit,mission,entry,victim:v,attacker:a,sampleWall}=args,prior=sasukeJ2WallHurtOwners.get(v?.hurt);
 if(!prior||prior.mission!==mission||prior.entry!==entry||prior.strike!==a?.strike||prior.facing!==a.facing||prior.window!==198||prior.open&&a.facing!==-1||
   !(prior.rear?sameFacingRightWallHurt(args):signedSasukePair(args))||a.pose!=="j3"||a.actionLabel!=="砍3"||!ownsArcadeSasukeJ3Strike(a.strike,mission,a.frame)||
   v.active!=="hurt"||v.pose!=="hurt"||v.actionState!==21||v.frame!==784||v.cachedBodyFrame!==784||v.hitGap!==0||v.isAllowBeHit!==true||
   v.defending!==false||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||
   hit?.sourceAction!=="sasuke-j3"||hit.wall!==true||hit.frame!==a.frame||![230,231,232].includes(hit.frame)||hit.attacker!=="sasuke"||hit.target!=="ichigo"||
   hit.power!==80||hit.hitVO?.id!=="k3"||hit.hitVO.hitType!==6||hit.hitVO.hitx!==8||hit.hitVO.hity!==0||hit.hitVO.hurtType!==0||
   hit.hurtTime!==500||hit.hpBefore!==v.hp||hit.hpAfter!==v.hp-80||hit.hpAfter<=0||hit.pushX!==8*a.facing||
   !Number.isInteger(sampleWall)||sampleWall<=prior.sampleWall||!ownsArcadeCandidateHit(hit,mission,entry,v,sampleWall,a.strike))return null;
 const r=v.hurt.read();
 if(r.finished||r.justHurtResume||r.actionState!==21||r.hp!==v.hp||r.frame!==v.frame||r.cachedBodyFrame!==v.cachedBodyFrame||
   r.age!==v.age||r.hitGap!==v.hitGap||r.isAllowBeHit!==v.isAllowBeHit||r.x!==v.x)return null;
 const recoil=stockHitWallRecoil(a,v,hit.hitVO);
 return recoil&&hit.recoil===recoil.x?recoil:null;
}
// Only the three actually paid light windows of this live cast may
// provide the final Type9 hurt-chain total.  An old or unrelated hurt is not proof.
function matchingUpperPair({resources,receipts,mission,entry,victim:v,attacker:a,hit,sampleWall}){
 const stage=resources?.map?.stage;
 return resources?.mode===20&&resources.mission===mission&&resources.p2?.candidate===entry&&
   ownsStockBattleLoadingReceipts(resources,receipts)&&isOriginalArcadeCandidateEntry(entry,"sasuke")&&
   ownsArcadeSasukeUpJ(a,mission)&&a.slot==="p2"&&a.actorSymbol===548&&a.grounded===true&&!a.inAir&&a.isTouchBottom===true&&
   a.isTouchSide===false&&a.actionState===11&&a.cachedBodyFrame===a.frame&&a.y===stage.playerBottom&&
   v?.id==="ichigo"&&v.actorSymbol===642&&v.slot==="p1"&&v.alive===true&&v.grounded===true&&!v.inAir&&
   v.isTouchBottom===true&&v.y===a.y&&v.facing===-a.facing&&Math.sign(v.x-a.x)===a.facing&&
   v.hitGap===0&&v.isAllowBeHit===true&&v.cachedBodyFrame===v.frame&&
   v.defending===false&&v.steel===false&&v.hurtOverride===false&&v.defenseRate===1&&v.flatDefense===0&&
   hit?.sourceAction==="sasuke-up-j"&&hit.frame===a.frame&&hit.hpBefore===v.hp&&hit.hpAfter>0&&
   Number.isInteger(sampleWall)&&ownsArcadeCandidateHit(hit,mission,entry,v,sampleWall,a.sasukeUpJ);
}
function upperPrior(args){
 const {victim:v,attacker:a,mission,entry,sampleWall}=args,prior=sasukeUpperHurtOwners.get(v?.hurt);
 if(!prior||prior.mission!==mission||prior.entry!==entry||prior.cast!==a?.sasukeUpJ||prior.facing!==a?.facing||
   prior.sampleWall>=sampleWall||!matchingUpperPair(args)||v.active!=="hurt"||v.pose!=="hurt"||v.frame!==784||
   v.actionState!==21)return null;
 const r=v.hurt.read();
 return !r.finished&&!r.justHurtResume&&r.actionState===21&&r.hp===v.hp&&r.frame===v.frame&&r.age===v.age&&
   r.hitGap===v.hitGap&&r.cachedBodyFrame===v.cachedBodyFrame&&r.isAllowBeHit===v.isAllowBeHit?prior:null;
}
function upperLightReceipt(args){
 const {hit,victim:v,attacker:a,mission,entry,sampleWall}=args;
 if(!matchingUpperPair(args)||hit.hitVO?.id!=="kj21"||hit.hitVO.hitType!==1||hit.hitVO.hurtType!==0||
   hit.power!==30||hit.hitVO.hitx!==1||hit.hitVO.hity!==0||hit.hurtTime!==400||hit.hpAfter!==v.hp-30)return null;
 if(hit.window===312&&!hit.wall&&["idle","walk"].includes(v.pose)&&v.actionState===0)
   return {mission,entry,cast:a.sasukeUpJ,facing:a.facing,window:312,damage:30,sampleWall};
 const prior=upperPrior(args),followWall=hit.wall;
 // Preserve the witnessed first-open→two-wall chain; a distinct all-open
 // continuation has no wall vector. Do not infer mixed later windows.
 const admittedSurface=followWall===true||followWall===false&&v.isTouchSide===false&&hit.recoil===null&&hit.recoilDamping===undefined;
 if(admittedSurface&&prior&&(hit.window===320&&prior.window===312||
   hit.window===329&&prior.window===320&&prior.followWall===followWall))
   return {...prior,followWall,window:hit.window,damage:prior.damage+30,sampleWall};
 return null;
}
export function readArcadeSasukeUpJFinish(args={}){
 const {hit,victim:v,attacker:a,resources}=args,prior=upperPrior(args),stage=resources?.map?.stage;
 if(!prior||prior.window!==329||prior.damage!==90||hit.window!==341||![341,342,343].includes(hit.frame)||
   hit.hitVO?.id!=="kj2"||hit.hitVO.hitType!==9||hit.hitVO.hurtType!==1||hit.hitVO.hitx!==10||hit.hitVO.hity!==0||
   hit.hitVO.isBreakDef!==false||hit.hurtTime!==0||hit.power!==80||hit.hpAfter!==v.hp-80||hit.pushX!==10*a.facing||
   hit.wall!==prior.followWall||v.isTouchSide!==hit.wall)return null;
 const recoil=stockHitWallRecoil(a,v,hit.hitVO);
 if(hit.wall===false)return recoil===null&&hit.recoil===null&&hit.recoilDamping===undefined&&a.vec2X===0&&a.vec2Y===0&&
   Math.abs(v.x-(stage.left+10))>3&&Math.abs(v.x-(stage.right-10))>3?f({damage:prior.damage,recoil:null}):null;
 return hit.wall===true&&Math.abs(v.x-(a.facing===1?stage.right-10:stage.left+10))<=3&&
   recoil&&hit.recoil===recoil.x&&hit.recoilDamping===recoil.dampingX?f({damage:prior.damage,recoil}):null;
}
export function beginArcadeCandidateHurt(args={}){
 if(args.hit?.sourceAction==="sasuke-j3"&&args.hit.wall&&!readArcadeSasukeJ3WallRehit(args))return null;
 return startHurt(args,false);
}
export function beginArcadeForestHurt(args={}){
 const {resources,receipts,mission,entry,victim}=args,fl=victim?.platformContact,tiered=[3,4,5,6].includes(mission?.index);
 if(!isOriginalArcadeSecondFighter(entry,mission?.p2?.fighter)||resources?.p2?.stageTwo!==entry||resources.mission!==mission||
   !ownsStockBattleLoadingReceipts(resources,receipts)||!(tiered?readArcadeTieredSurface(victim,resources.map):fl&&resources.map.stage.floors.includes(fl)&&victim.y===fl.y&&victim.isTouchBottom===false&&victim.inAir===false))return null;
 return startHurt(args,true);
}
function startHurt({hit,victim,entry,mission,guardBreak=false,attacker,resources,receipts,sampleWall},forest){
  const chip=hit?.power*.05,extra=hit?.power*.1,cost=Math.min(Math.trunc(hit?.power/5),50);
  if(guardBreak&&(!attacker||victim?.id!=="ichigo"||victim.active!=="guard"||victim.guardProfile!==ICHIGO_GUARD_PROFILE||
    victim.defenseActive!==true||stockGuardRearHit(victim,attacker)||hit?.attacker!==attacker.id||hit.hitVO?.hitType!==2||
    !(victim.energy>=0&&victim.energy<cost&&victim.hp>chip+extra)))return null;
  const prethrow=!forest&&!guardBreak&&hit?.sourceAction==="sakura-zhao1-interruption"&&ownsArcadeSakuraZhao1InterruptionHit(hit,mission,entry,victim);
  const guardStartup=!forest&&!guardBreak&&hit?.sourceAction==="sakura-zhao2-interruption"&&ownsArcadeSakuraZhao2InterruptionHit(hit,mission,entry,victim);
  const skill2Startup=!forest&&!guardBreak&&hit?.sourceAction==="sakura-skill2-interruption"&&ownsArcadeSakuraSkill2InterruptionHit(hit,mission,entry,victim);
  if(hit?.sourceAction==="sakura-zhao1-interruption"&&!prethrow||hit?.sourceAction==="sakura-zhao2-interruption"&&!guardStartup||hit?.sourceAction==="sakura-skill2-interruption"&&!skill2Startup)return null;
  const sourceJ2=!forest&&!guardBreak&&hit?.sourceAction==="sasuke-j2"&&
    [192,198].includes(hit.window)&&[hit.window,hit.window+1].includes(hit.frame)&&hit.hitVO?.id==="k2"&&
    hit.hitVO.hitType===2&&hit.power===30&&hit.hitVO.hitx===6&&hit.hitVO.hity===0&&hit.hurtTime===500&&hit.hpAfter>0&&
    attacker?.pose==="j2"&&ownsArcadeSasukeJ2Strike(attacker.strike,mission,attacker.frame)&&
    hit.frame===attacker.frame&&Number.isInteger(sampleWall)&&ownsArcadeCandidateHit(hit,mission,entry,victim,sampleWall,attacker.strike);
  const sourceJ2Wall=sourceJ2&&hit.wall===true;
  const priorArgs={resources,receipts,mission,entry,victim,attacker},firstRear=sasukeJ2WallHurtOwners.get(victim?.hurt);
  const rearWall=sourceJ2Wall&&sameFacingRightWallHurt(priorArgs)&&
    (hit.window===192||firstRear?.rear===true&&firstRear.window===192&&firstRear.strike===attacker.strike&&
     firstRear.mission===mission&&firstRear.entry===entry&&firstRear.facing===attacker.facing&&sampleWall>firstRear.sampleWall);
  const priorSasukeWall=sourceJ2Wall&&(rearWall||hit.window===198&&signedSasukePair(priorArgs));
  // Two consecutive, actually paid open leftward J2 hits may carry the
  // target into the left wall at J3. Do not infer this from the current
  // warm hurt alone or from a mixed/other strike.
  const priorSasukeOpen=sourceJ2&&hit.wall===false&&hit.recoil===null&&attacker.facing===-1&&signedSasukePair(priorArgs,false,false)&&
    liveSasukeJ2Hurt(victim)&&(hit.window===192||firstRear?.open===true&&firstRear.window===192&&
     firstRear.strike===attacker.strike&&firstRear.mission===mission&&firstRear.entry===entry&&firstRear.facing===attacker.facing&&sampleWall>firstRear.sampleWall);
  const upper=!forest&&!guardBreak&&hit?.sourceAction==="sasuke-up-j"?upperLightReceipt({hit,victim,entry,mission,attacker,resources,receipts,sampleWall}):null;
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
  },retire(){retired=true;resumeOwners.delete(controller);interruptionOwners.delete(controller);sasukeJ2WallHurtOwners.delete(controller);sasukeUpperHurtOwners.delete(controller);}});
  if(!forest&&!guardBreak&&victim.id==="sakura"&&victim.actorSymbol===629&&victim.slot==="p2"&&hit.attacker==="ichigo"&&hit.frame===131&&hit.hitVO.id==="k1"&&hit.power===40&&((victim.pose==="idle"&&victim.frame===1)||(victim.pose==="hurt"&&victim.retainedGrant==="idle"&&victim.retainedGrantFrame===1)))resumeOwners.set(controller,{mission,entry});
  if(prethrow||guardStartup||skill2Startup)interruptionOwners.set(controller,{mission,entry,frame:hit.interruptedFrame,grant:skill2Startup?"sakura-skill2-startup":guardStartup?"sakura-zhao2-guard-startup":"sakura-zhao1-prethrow"});
  if(upper)sasukeUpperHurtOwners.set(controller,upper);
  if(priorSasukeWall||priorSasukeOpen)sasukeJ2WallHurtOwners.set(controller,{mission,entry,strike:attacker.strike,facing:attacker.facing,sampleWall,window:hit.window,rear:!!rearWall,open:!!priorSasukeOpen});
  return controller;
}
