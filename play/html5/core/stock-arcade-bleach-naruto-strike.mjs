import {isStockArcadeKenpachiFourthStage,isStockArcadeFullHollowFifthStage,isStockArcadeToushirouSixthStage,isStockArcadeYinSeventhStage,isStockArcadeAizenEighthStage,readStockArcadeBleachOrdinaryRoundRole} from "./stock-arcade-bleach-ordinary-round-role.mjs";
import {ownsArcadeRenjiZhao3Actor,readArcadeRenjiZhao3Body} from "./stock-arcade-renji-zhao3.mjs";
import {advanceArcadeRenjiSecondCpuWallRecoil} from "./stock-arcade-bleach-second-round-enrollment.mjs";
import {isStockArcadeBankaiThirdStage,STOCK_ARCADE_BANKAI_ORDINARY} from "./stock-arcade-bleach-third-ordinary.mjs";
import {isRenjiGuardLive,stepRenjiGuard} from "./stock-renji-guard.mjs";
import {stockGuardRearHit,stockLightGuardLoss,applyStockGuardContact,STOCK_NARUTO_LIGHT_GUARD_FX,URYUU_GUARD_PROFILE,createStockGuard,pollStockGuard,stepStockGuardAnimation} from "./stock-guard.mjs";
import {readOneTailNativeAirJ,readOneTailNativeAirU} from "./stock-arcade-naruto-one-tail-native-air.mjs";
import {ownsArcadeOneTailKon} from "./stock-arcade-one-tail-kon.mjs";
import {readStockKonAttackRect} from "./stock-kon-assist-contact.mjs";
import {STOCK_KON_ASSIST_HIT} from "./stock-kon-assist-state.mjs";
import {isOneTailUpperAction,ownsOneTailAirI} from "./stock-arcade-naruto-one-tail-air-i.mjs";
import {startOneTailSIFly,startOneTailWIFly,startOneTailIFly} from "./stock-arcade-ground-u-fly.mjs";
import {enterChadAir,stepChadAir,resumeChadAir} from "./stock-chad-air.mjs";
import {isOriginalChadAir} from "./original-stock-chad.mjs";
import {readFourTailAirUHit} from "./stock-arcade-naruto-four-tail-air-u.mjs";
import {readFourTailAirJHit} from "./stock-arcade-naruto-four-tail-air-j.mjs";
import {isFourTailIBullet,sampleFourTailIBullet} from "./stock-arcade-naruto-four-tail-i.mjs";
import {isFourTailClaw,sampleFourTailClaw} from "./stock-arcade-naruto-four-tail-wj.mjs";
import {isFourTailGroundShot,sampleFourTailGroundShot} from "./stock-arcade-naruto-four-tail-u.mjs";
import {isFourTailHand,sampleFourTailHand} from "./stock-arcade-naruto-four-tail-j4.mjs";
import {sampleNarutoDownBishaBody,sampleNarutoDownBishaChild} from "./stock-arcade-naruto-down-bisha-clock.mjs";
import {isNarutoUpperClone,sampleNarutoUpperClone} from "./stock-arcade-naruto-upper-bisha.mjs";
import {isArcadeNarutoDownShot,isNarutoDownShotActive,sampleNarutoDownShot,claimNarutoDownArrowClash} from "./stock-arcade-naruto-down-u.mjs";
import {sampleNarutoClone,isArcadeNarutoClone} from "./stock-arcade-naruto-up-j.mjs";
import {startArcadeNarutoFormThrow2Fly,startArcadeNarutoFourTailSIFly,startArcadeNarutoFourTailIFly,startArcadeNarutoFourTailWIFly,startArcadeNarutoFourTailSJFly,startArcadeNarutoFourTailWUFly,startArcadeNarutoFourTailWJFly,startArcadeNarutoFourTailUFly,startArcadeNarutoFourTailDownUFly,startArcadeNarutoOneTailUpJFly,startArcadeNarutoOneTailDownJFly,startArcadeNarutoOneTailDownUFly,startArcadeNarutoDownBishaFly,startArcadeNarutoDownJFly,startArcadeNarutoZhao3Fly,startArcadeNarutoBishaFly,startArcadeNarutoUpperBishaFly,startArcadeNarutoThrow2Fly,startArcadeNarutoAirUHeavy,advanceArcadeNarutoAirUHeavy,advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
// Original Naruto 砍1 contact against a separately signed original
// Bleach-faction first-stage actor. The same source contact/target ownership
// used by the normal battle must also be used by component acceptance.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {ownsRenderedGroundKoVictim} from "./local-duel-ko-runtime.mjs";
import {sampleNarutoGroundShot} from "./stock-arcade-naruto-ground-u.mjs";
import {claimArcadeChadAirContact,claimArcadeUryuuSkill1Credit,claimArcadeUryuuSkill2Credit,readArcadeNarutoPlayerJ,readArcadeNarutoPlayerZhao3Hit,readArcadeNarutoPlayerAirJHit,readArcadeNarutoPlayerAirUHit,isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {createStockJump,pollStockJump,stepStockJumpAnimation,stepStockJumpPhysics,STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {stepStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {isStockArcadeOppositeWinnerSecondStage} from "./stock-arcade-winner-flow.mjs";
import {enterRenjiFirstJ,stepRenjiFirstJ} from "./stock-renji-first-j.mjs";
import {enterChadFirstJ,stepChadFirstJ} from "./stock-chad-first-j.mjs";
import {enterIchigoZeroFirstJ,stepIchigoZeroFirstJ} from "./stock-ichigo-zero-first-j.mjs";
import {enterUryuuFirstJ,stepUryuuFirstJ,spawnUryuuFirstArrow,spawnUryuuGroundArrow,stepUryuuFirstArrow,isOwnedUryuuFirstArrow} from "./stock-uryuu-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {isOriginalUryuuEncounter,isOriginalUryuuGroundU,isOriginalUryuuGroundArrow,isOriginalUryuuDownJ,isOriginalUryuuUpJ} from "./original-stock-uryuu.mjs";
import {enterUryuuGroundU,stepUryuuGroundU,ownsUryuuGroundUState,enterUryuuDownJ,stepUryuuDownJ,ownsUryuuDownJState,enterUryuuUpJ,stepUryuuUpJ,ownsUryuuUpJState,seedUryuuUpJFallJump} from "./stock-uryuu-ground.mjs";
const f=Object.freeze,actors=f({renji:f({symbol:696,hurt:1035,heavy:3,energy:100,enter:enterRenjiFirstJ,step:stepRenjiFirstJ}),uryuu:f({symbol:387,hurt:985,heavy:2,energy:150,enter:enterUryuuFirstJ,step:stepUryuuFirstJ}),chad:f({symbol:541,hurt:859,heavy:5,energy:100,enter:enterChadFirstJ,step:stepChadFirstJ}),ichigo_zero:f({symbol:270,hurt:604,heavy:3,energy:100,enter:enterIchigoZeroFirstJ,step:stepIchigoZeroFirstJ})});
const nativeJumpOwners=new WeakMap(),fallOwners=new WeakMap(),lockedHits=new WeakMap(),terminal=new WeakMap(),targetOwners=new WeakMap();
export const isArcadeBleachJ4Fall=(a,mission)=>fallOwners.get(a)===mission&&a.active==="j4-fall"&&a.j4Jump?.fighter===a.id&&a.j4Jump.frame===a.frame;
export const isArcadeBleachNativeJump=(a,mission)=>nativeJumpOwners.get(a)===mission&&a.active==="native-jump"&&a.nativeJump?.fighter===a.id&&a.nativeJump.frame===a.frame;
export function ownsBleachArcadeTarget(actor,{mission,entry,resources,receipts}={}){const v=targetOwners.get(actor);return !!v&&v.mission===mission&&v.entry===entry&&(!resources||v.resources===resources)&&(!receipts||v.receipts===receipts)&&ownsStockBattleLoadingReceipts(v.resources,v.receipts);}
// First-stage guard authority remains bound to the actual signed lane actor, not
// the training guard or a copied snapshot. Original Uryuu #387 F961..967.
export function isArcadeUryuuGuard(a,mission){
 const owner=targetOwners.get(a);
 return !!owner&&owner.mission===mission&&isStockArcadeBleachFirstStage(mission)&&owner.entry.id==="uryuu"&&
  isOriginalUryuuEncounter(owner.entry.reactions)&&ownsStockBattleLoadingReceipts(owner.resources,owner.receipts)&&
  a.actorSymbol===387&&a.active==="uryuu-arcade-guard"&&a.guardProfile===URYUU_GUARD_PROFILE&&a.actionState===20&&
  (a.pose==="guard"&&a.frame>=961&&a.frame<=964||a.pose==="guard-recovery"&&a.frame===967);
}
export function isArcadeUryuuZhao1(a,mission){
 const o=targetOwners.get(a);
 return !!o&&o.mission===mission&&isStockArcadeBleachFirstStage(mission)&&o.entry.id==="uryuu"&&
  ownsStockBattleLoadingReceipts(o.resources,o.receipts)&&a.active==="uryuu-arcade-ground-u"&&
  a.actorSymbol===387&&a.frame===a.uryuuGroundU?.frame&&ownsUryuuGroundUState(o.entry.uryuuGroundU,a.uryuuGroundU);
}
export function isArcadeUryuuSkill1(a,mission){
 const o=targetOwners.get(a);
 return !!o&&o.mission===mission&&isStockArcadeBleachFirstStage(mission)&&o.entry.id==="uryuu"&&
  ownsStockBattleLoadingReceipts(o.resources,o.receipts)&&a.active==="uryuu-arcade-skill1"&&a.actorSymbol===387&&
  a.frame===a.uryuuDownJ?.frame&&ownsUryuuDownJState(o.entry.uryuuDownJ,a.uryuuDownJ);
}
export function isArcadeUryuuSkill2(a,mission){
 const o=targetOwners.get(a);
 return !!o&&o.mission===mission&&isStockArcadeBleachFirstStage(mission)&&o.entry.id==="uryuu"&&
  ownsStockBattleLoadingReceipts(o.resources,o.receipts)&&a.active==="uryuu-arcade-skill2"&&a.actorSymbol===387&&
  a.frame===a.uryuuUpJ?.frame&&ownsUryuuUpJState(o.entry.uryuuUpJ,a.uryuuUpJ);
}
const leaveUryuuGuard=()=>({guardProfile:null,isDefensing:false,defenseActive:false,defending:false,defenseHiting:false,defenseHold:0,defenseHit:null});
export function readOwnedBleachArcadeTargetBody(a,authority){return ownsBleachArcadeTarget(a,authority)?targetOwners.get(a).body():null;}
export function claimBleachNarutoFatal(hit,{mission,entry,resources,receipts,attacker,victim,clone,downShot}={}){const v=terminal.get(hit);if(v?.mission!==mission||v.entry!==entry||v.resources!==resources||v.receipts!==receipts||v.attacker!==attacker||v.victim!==victim||v.clone!==clone||v.downShot!==downShot)return false;terminal.delete(hit);return true;}
export function claimBleachNarutoLockedHit(hit,death,attacker,victim){
 const v=lockedHits.get(hit);if(!v||v.death!==death||v.attacker!==attacker||v.victim!==victim||!ownsRenderedGroundKoVictim(victim,death))return false;
 lockedHits.delete(hit);return true;
}
const toRect=b=>b?{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height}:null;
export function createArcadeBleachNarutoStrike({resources,receipts}={}){
 const mission=resources?.mission,entry=resources?.p2?.stageTwo,stage=resources?.map?.stage;
 const fourth=isStockArcadeKenpachiFourthStage(mission),fifth=isStockArcadeFullHollowFifthStage(mission),sixth=isStockArcadeToushirouSixthStage(mission),seventh=isStockArcadeYinSeventhStage(mission),eighth=isStockArcadeAizenEighthStage(mission),enrolled=fourth||fifth||sixth||seventh||eighth?readStockArcadeBleachOrdinaryRoundRole({mission,entry,resources,receipts}):null;
 const profile=entry?.id==="ichigo_wanjie"?STOCK_ARCADE_BANKAI_ORDINARY:fourth||fifth||sixth||seventh||eighth?enrolled?.motion:actors[entry?.id];
 const second=isStockArcadeOppositeWinnerSecondStage(mission)&&mission.p2.fighter==="renji",third=isStockArcadeBankaiThirdStage(mission);
 if(!profile||!(isStockArcadeBleachFirstStage(mission)||second||third||fourth||fifth||sixth||seventh||eighth)||!isOriginalArcadeSecondFighter(entry,mission.p2.fighter)||!ownsStockBattleLoadingReceipts(resources,receipts)||resources.map.scene!==(eighth?"shuangji":seventh?"jingyantin":sixth?"shuangji":fifth?"shihunjietongdao":fourth?"zoulang":third?"liuhunjie":second?"xianshi":"jianchang"))return null;
 const targets=new WeakSet(),hits=new WeakMap(),spent=new WeakSet();
 const live=()=>ownsStockBattleLoadingReceipts(resources,receipts)&&isOriginalArcadeSecondFighter(entry);
 const own=a=>{const v=f(a);targets.add(v);targetOwners.set(v,{mission,entry,resources,receipts,body:()=>body(v)});if(v.active==="j4-fall")fallOwners.set(v,mission);if(v.active==="native-jump")nativeJumpOwners.set(v,mission);return v;};
 const valid=a=>live()&&targets.has(a)&&a.id===entry.id&&a.actorSymbol===profile.symbol;
 const floor=a=>a.y===stage.playerBottom&&!a.inAir&&a.x>stage.left&&a.x<stage.right;
 function beginTarget({x,y,facing,hp=1000}={}){
  if(!live()||![x,y,hp].every(Number.isFinite)||hp<=0||![1,-1].includes(facing)||!floor({x,y}))return null;
  return own({id:entry.id,slot:"p2",actorSymbol:profile.symbol,heavy:profile.heavy,x,y,facing,hp,hpMax:hp,energy:profile.energy,energyMax:profile.energy,fzqi:100,qi:0,attackRate:mission.attackRate,actionState:0,frame:1,child:2,pose:"idle",active:"move",idleFacingTicks:0,alive:true,isAlive:true,isFighter:true,inAir:false,grounded:true,isTouchBottom:true,isTouchSide:false,cachedBodyFrame:1,hitGap:0,canBeHit:true,isAllowBeHit:true,vecX:0,vecY:0});
 }
 function body(a){
  if(!valid(a)||a.cachedBodyFrame!==a.frame)return null;
  if(isArcadeUryuuZhao1(a,mission))return toRect(entry.uryuuGroundU.bodyArea(a.frame,a.x,a.y,a.facing));
  if(isArcadeUryuuSkill1(a,mission))return toRect((a.uryuuDownJ.phase==="attack"?entry.uryuuDownJ:entry.movement).bodyArea(a.frame,a.x,a.y,a.facing));
  if(isArcadeUryuuSkill2(a,mission))return toRect((a.uryuuUpJ.phase==="attack"?entry.uryuuUpJ:entry.movement).bodyArea(a.frame,a.x,a.y,a.facing));
  if(second&&a.active==="renji-ground-u")return readArcadeRenjiZhao3Body(a,{resources,receipts});
  return toRect(a.pose==="hurt"||isArcadeUryuuGuard(a,mission)||second&&isRenjiGuardLive(a)||["down-j-fly","zhao3-fly","throw2-fly","bisha-fly","upper-bisha-fly","air-u-heavy-down"].includes(a.active)?entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing):a.active==="native-air-j"?entry.arcadeChadAir.bodyArea(a.frame,a.x,a.y,a.facing):a.pose==="j1"?entry.firstJ.bodyArea(a.frame,a.x,a.y,a.facing):a.pose==="dash"?entry.dash.body(a):entry.body(a));
 }
 function sampleKon(kon,target){
  if(!ownsArcadeOneTailKon(kon,resources,receipts)||!kon.hitActive||!valid(target)||!target.alive||!target.canBeHit||target.hitGap!==0||!floor(target)||target.isTouchSide||!["idle","walk","hurt","j1"].includes(target.pose))return null;
  const r=readStockKonAttackRect(kon.frame);if(!r)return null;
  const left=kon.x+(kon.direct===1?r.x:-r.x-r.width),top=kon.y+r.y,contact=stockSecondJIntersection({left,top,right:left+r.width,bottom:top+r.height},body(target));if(!contact)return null;
  if(target.hp<=10)return f({boundary:"naruto-one-tail-kon-fatal"});
  const hit=f({attacker:"kon",target:entry.id,frame:kon.frame,hitVO:STOCK_KON_ASSIST_HIT,power:10,hpBefore:target.hp,hpAfter:target.hp-10,hitRect:contact,pushX:kon.direct,hurtTime:300});
  hits.set(hit,{attacker:kon,target});return hit;
 }
 function sample(attacker,target,{animation=false,opposingPair=false,earlierContact=false,simultaneous=false}={}){
  // Native one-tail J4 k3 keeps the signed victim airborne and hittable during its fall.
  const oneUTarget=!!(target?.inAir&&isArcadeBleachJ4Fall(target,mission)&&target.lastHurtId==="k3"&&attacker?.inAir&&attacker.active==="naruto-yw-air-u");
  if(!valid(target)||!animation||!opposingPair||earlierContact||simultaneous||target.isTouchSide||attacker?.isTouchSide||
    target.alive!==true||target.canBeHit!==true||target.hitGap!==0||!["idle","walk","hurt","j1","dash"].includes(target.pose)&&!isArcadeUryuuZhao1(target,mission)&&!isArcadeUryuuSkill1(target,mission)&&!isArcadeUryuuSkill2(target,mission)&&!(second&&(isRenjiGuardLive(target)||ownsArcadeRenjiZhao3Actor(target,{resources,receipts})))&&!isArcadeUryuuGuard(target,mission)&&!oneUTarget||!(target.hp>0)||spent.has(attacker))return null;
  if(attacker.active==="naruto-down-bisha"&&isArcadeNarutoPlayer(attacker,mission)){
   const r=sampleNarutoDownBishaBody(attacker.bishaState,body(target));if(!r)return null;const vo=r.vo,hit=f({attacker:"naruto",target:entry.id,frame:attacker.frame,hitVO:vo,power:vo.power,hpBefore:target.hp,hpAfter:Math.max(0,target.hp-vo.power),hitRect:r.rect,pushX:vo.hitx*attacker.facing,hurtTime:vo.hurtTime});
   hits.set(hit,{attacker,target});if(hit.hpAfter===0)terminal.set(hit,{mission,entry,resources,receipts,attacker,victim:target});return hit;
  }
  const zhao=readArcadeNarutoPlayerZhao3Hit(attacker,mission),air=readOneTailNativeAirJ(attacker,mission)??readFourTailAirJHit(attacker,mission)??readArcadeNarutoPlayerAirJHit(attacker,mission,resources.p1.narutoAirJ),dive=readOneTailNativeAirU(attacker,mission)??readFourTailAirUHit(attacker,mission)??readArcadeNarutoPlayerAirUHit(attacker,mission,resources.p1.narutoAirU),attack=zhao??air??dive??readArcadeNarutoPlayerJ(attacker,mission);
  if(!attack)return null;
  // During tk ordinary hurt, source is grounded but its live +8 Y channel
  // still places the rendered body below the floor between corrections.
  // The authorized dive must sample that exact signed body, not snap it.
  const oneUAfterJ4=oneUTarget&&!!dive;
  const formAirPair=oneUAfterJ4||!!(target.inAir&&target.j4Launch&&target.lastHurtId==="sh12"&&target.pose==="hurt"&&target.actionState===21&&((attacker.active==="naruto-sw-air-j"&&air)||(attacker.active==="naruto-sw-air-u"&&dive)||attacker.inAir&&attacker.active==="naruto-yw-air-j"&&air));
  const airJFollow=!!(dive&&target.airJGroundImpact&&target.grounded&&!target.inAir&&target.isTouchBottom&&target.x>stage.left&&target.x<stage.right&&target.y>=stage.playerBottom&&target.y<=stage.playerBottom+4);
  if(["naruto-sw-wu","naruto-yw-up-u"].includes(attacker.active)){if(!floor(attacker)||!floor(target)&&!(target.inAir&&target.j4Launch&&(target.lastHurtId==="zh3"||attacker.active==="naruto-yw-up-u"&&target.lastHurtId==="k3")))return null;}
  else if(zhao){if(!floor(target)&&!(attack.hitVO.id==="zh32"&&target.inAir&&target.j4Launch&&target.zhao3FirstLaunch))return null;}
  else if(!floor(target)&&!airJFollow&&!formAirPair||!air&&!dive&&!ownsOneTailAirI(attacker,mission)&&!floor(attacker))return null;
  const contact=stockSecondJIntersection(attack.rect,body(target));if(!contact)return null;
  const vo=attack.hitVO,power=Math.trunc(vo.power*(attacker.attackRate??1)),hit=f({attacker:"naruto",target:entry.id,frame:attack.frame,hitVO:vo,power,hpBefore:target.hp,hpAfter:Math.max(0,target.hp-power),hitRect:contact,pushX:vo.hitx*attacker.facing,hurtTime:vo.hurtTime,...(airJFollow?{airJFollow:true,victimYBefore:target.y}:{}),...(formAirPair?{airborneVictim:true,victimYBefore:target.y,attackerInAir:attacker.inAir}:{} )});
  hits.set(hit,{attacker,target});if(hit.hpAfter===0)terminal.set(hit,{mission,entry,resources,receipts,attacker,victim:target});return hit;
 }
 function airborneContact(attacker,target,shots,{skipBody=false}={}){
  if(!valid(target)||!target.inAir&&!["native-jump","native-air-j"].includes(target.active)||!(["native-jump","native-air-j"].includes(target.active)||isArcadeUryuuSkill1(target,mission)||isArcadeUryuuSkill2(target,mission)||target.j4Launch||target.active==="j4-fall"||["down-j-fly","zhao3-fly","throw2-fly","bisha-fly","upper-bisha-fly"].includes(target.active))||!target.canBeHit||target.hitGap!==0)return false;
  const b=body(target),j=readOneTailNativeAirJ(attacker,mission)??readOneTailNativeAirU(attacker,mission)??readFourTailAirJHit(attacker,mission)??readFourTailAirUHit(attacker,mission)??(["native-jump","native-air-j"].includes(target.active)?(readArcadeNarutoPlayerZhao3Hit(attacker,mission)??readArcadeNarutoPlayerAirJHit(attacker,mission,resources.p1.narutoAirJ)??readArcadeNarutoPlayerAirUHit(attacker,mission,resources.p1.narutoAirU)):null)??readArcadeNarutoPlayerJ(attacker,mission);
  return !!(!skipBody&&j&&stockSecondJIntersection(j.rect,b)||shots.some(s=>(s.phase==="flight"||isNarutoDownShotActive(s))&&stockSecondJIntersection((isFourTailIBullet(s,mission)?resources.p1.narutoFourI:isFourTailGroundShot(s)?resources.p1.narutoFourU:isArcadeNarutoDownShot(s)?resources.p1.narutoDownU:resources.p1.narutoGroundU).bulletArea(s.x,s.y,s.facing),b)));
 }
 function sampleShot(attacker,target,shot) {
  if(!valid(target)||!isArcadeNarutoPlayer(attacker,mission)||target.alive!==true||!target.canBeHit||target.hitGap!==0||!floor(target)||target.isTouchSide)return null;
  const fourI=isFourTailIBullet(shot,mission),four=isFourTailGroundShot(shot),isDown=isArcadeNarutoDownShot(shot),pack=fourI?resources.p1.narutoFourI:four?resources.p1.narutoFourU:isDown?resources.p1.narutoDownU:resources.p1.narutoGroundU,r=fourI?sampleFourTailIBullet(pack,shot,mission,body(target)):four?sampleFourTailGroundShot(pack,shot,body(target)):isDown?sampleNarutoDownShot(pack,shot,body(target)):sampleNarutoGroundShot(pack,shot,body(target));if(!r)return null;
  const vo=fourI?r.vo:pack.hitVO,hit=f({attacker:"naruto",target:entry.id,...(fourI?{bulletSymbol:1644}:{}),frame:fourI?shot.originFrame:four?389:isDown?445:408,hitVO:vo,power:vo.power,hpBefore:target.hp,hpAfter:Math.max(0,target.hp-vo.power),hitRect:r.contact,pushX:vo.hitx*shot.facing,hurtTime:vo.hurtTime,detached:true});
  hits.set(hit,{attacker:shot,target});if(hit.hpAfter===0)terminal.set(hit,{mission,entry,resources,receipts,attacker,victim:target,...(isDown?{downShot:r.updated}:{})});return {hit,shot:r.updated};
 }
 function sampleClone(attacker,target,clone){
  if(clone?.symbol===581){
   if(!valid(target)||!isArcadeNarutoPlayer(attacker,mission)||!target.alive||!target.canBeHit||target.hitGap!==0||target.isTouchSide)return null;
   const r=sampleNarutoDownBishaChild(clone,body(target));if(!r)return null;
   const vo=r.vo,hit=f({attacker:"naruto",target:entry.id,frame:clone.frame,cloneSymbol:581,hitVO:vo,power:vo.power,hpBefore:target.hp,hpAfter:Math.max(0,target.hp-vo.power),hitRect:r.rect,pushX:vo.hitx*clone.facing,hurtTime:vo.hurtTime,detached:true});
   hits.set(hit,{attacker:clone,target});if(hit.hpAfter===0)terminal.set(hit,{mission,entry,resources,receipts,attacker,victim:target,clone});return hit;
  }
  const wj=resources.p1.narutoFourWJ,isWJ=isFourTailClaw(wj,clone),four=resources.p1.narutoFourJ4,isFour=isFourTailHand(four,clone);
  const upper=resources.p1.narutoUpperBisha,isUpper=isNarutoUpperClone(upper,clone),pack=isUpper?upper:resources.p1.narutoUpJ;
  const pushed=isUpper&&target.upperFloorImpact&&target.grounded&&!target.inAir&&target.isTouchBottom&&target.y>=stage.playerBottom&&target.y<=stage.playerBottom+1;
  if(!valid(target)||!isArcadeNarutoPlayer(attacker,mission)||!(isWJ||isFour||isUpper||isArcadeNarutoClone(pack,clone))||target.alive!==true||!target.canBeHit||target.hitGap!==0||!floor(target)&&!pushed||target.isTouchSide)return null;
  const r=isWJ?sampleFourTailClaw(wj,clone,body(target)):isFour?sampleFourTailHand(four,clone,body(target)):(isUpper?sampleNarutoUpperClone:sampleNarutoClone)(pack,clone,body(target));if(!r)return null;
  const vo=r.hitVO,hit=f({attacker:"naruto",target:entry.id,frame:clone.frame,cloneSymbol:clone.symbol,hitVO:vo,power:vo.power,hpBefore:target.hp,hpAfter:Math.max(0,target.hp-vo.power),hitRect:r.contact,pushX:vo.hitx*clone.facing,hurtTime:vo.hurtTime,detached:true});
  hits.set(hit,{attacker:clone,target});if(hit.hpAfter===0)terminal.set(hit,{mission,entry,resources,receipts,attacker,victim:target,clone});return hit;
 }
 function sampleLockedShot(attacker,target,shot,death){
  if(!live()||!isArcadeNarutoPlayer(attacker,mission)||!ownsRenderedGroundKoVictim(target,death)||death.mission!==mission||death.candidateEntry!==entry||death.phase!=="beaten"||target.id!==entry.id||
     target.hp!==0||target.alive!==false||target.hitGap!==0||target.canBeHit!==true||target.isAllowBeHit!==true||target.isTouchSide||!floor(target))return null;
  const isDown=isArcadeNarutoDownShot(shot),pack=isDown?resources.p1.narutoDownU:resources.p1.narutoGroundU,body=toRect(entry.reactions.bodyArea(target.frame,target.x,target.y,target.facing));
  const r=isDown?sampleNarutoDownShot(pack,shot,body):sampleNarutoGroundShot(pack,shot,body);if(!r)return null;
  const vo=pack.hitVO,hit=f({attacker:"naruto",target:entry.id,frame:isDown?445:408,hitVO:vo,power:vo.power,hpBefore:0,hpAfter:0,hitRect:r.contact,pushX:vo.hitx*shot.facing,hurtTime:vo.hurtTime,detached:true});
  lockedHits.set(hit,{death,attacker,victim:target});return {hit,shot:r.updated};
 }
 function beginGuardContact(hit,target){
  const a=hits.get(hit)?.attacker;
  const firstGuard=isArcadeUryuuGuard(target,mission);
  if(!valid(target)||hits.get(hit)?.target!==target||!a||spent.has(a)||!(firstGuard||second&&isRenjiGuardLive(target))||
    !target.defenseActive||stockGuardRearHit(target,a))return null;
  if(hit.hitVO.id!=="k1"||hit.hitVO.hitType!==2||a.actorSymbol!==737)return firstGuard?f({boundary:"uryuu-guard-other-contact"}):null;
  const loss=stockLightGuardLoss(hit.power,target.hp,target.energy);
  if(!loss||target.hp<=loss.chip+loss.extraChip)return f({boundary:firstGuard?"uryuu-guard-lethal":"r2-guard-lethal"});
  const {breakGuard,...damage}=loss,vectorX=(breakGuard?Math.max(5,Math.min(10,hit.hitVO.hitx)):hit.hitVO.hitx)*a.facing,rect=hit.hitRect;
  const row=f({...damage,kind:breakGuard?"break":"block",attacker:"p1",target:"p2",frame:hit.frame,hitVO:hit.hitVO,hitType:2,
   hpBefore:target.hp,energyBefore:target.energy,hitGap:4,holdAnimation:breakGuard?42:5,vectorX,dampingX:breakGuard?.1:1,
   victimQiGain:Math.min(20,hit.power*.08),hitCenter:f({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),effectFacing:a.facing,
   guardFx:STOCK_NARUTO_LIGHT_GUARD_FX,breakFx:breakGuard?f({symbolId:679,soundId:6,facing:target.facing}):null});
  const n=breakGuard?{...target,hp:row.hpAfter,energy:row.energyAfter,energyCooldown:24,energyOverLoad:false,qi:Math.min(300,target.qi+row.victimQiGain),active:"hurt",pose:"hurt",actionState:21,actionLabel:"被打",
   frame:profile.hurt,child:0,age:0,hurtHold:42,hitGap:4,canBeHit:false,cachedBodyFrame:null,vecX:vectorX,vecY:0,
   guardProfile:null,renjiGuard:null,isDefensing:false,defenseActive:false,defending:false,defenseHiting:false,defenseHold:0,...(firstGuard?{...leaveUryuuGuard(),lastHurtId:hit.hitVO.id,dampingX:.1,dampingY:0}:{})}:applyStockGuardContact(target,row);
  if(!n)return f({boundary:firstGuard?"uryuu-guard-source":"r2-guard-source"});
  hits.delete(hit);spent.add(a);return f({actor:own({...n,isAllowBeHit:false}),row});
 }
 function beginHurt(hit,target){const n=beginHurtRaw(hit,target);return n&&hit.power!==hit.hitVO.power&&n.hp!==hit.hpAfter?own({...n,hp:hit.hpAfter}):n;}
 function beginHurtRaw(hit,target){
  const authority=hits.get(hit);if(!valid(target)||authority?.target!==target||spent.has(authority.attacker)||!(hit.hpAfter>0))return null;
  hits.delete(hit);spent.add(authority.attacker);
  if(isArcadeUryuuGuard(target,mission))target=own({...target,...leaveUryuuGuard()});
  if(isArcadeUryuuZhao1(target,mission))target=own({...target,uryuuGroundU:null});
  if(isArcadeUryuuSkill1(target,mission))target=own({...target,uryuuDownJ:null,uryuuSkill1Hit:false});
  if(isArcadeUryuuSkill2(target,mission))target=own({...target,uryuuUpJ:null,uryuuSkill2Hit:false});
  if(authority.attacker.active==="naruto-yw-si"){const a=startOneTailSIFly(target,hit);return a?own(a):null;}
  if(isOneTailUpperAction(authority.attacker)){const a=startOneTailWIFly(target,hit);return a?own(a):null;}
  if(authority.attacker.active==="naruto-yw-i"&&hit.hitVO.id==="bs2"){const a=startOneTailIFly(target,hit);return a?own(a):null;}
  if(authority.attacker.active==="naruto-sw-si"&&hit.hitVO.id==="cbs3"){const a=startArcadeNarutoFourTailSIFly(target,hit);return a?own(a):null;}
  if(isFourTailIBullet(authority.attacker,mission)&&hit.hitVO.id==="bs1"){const a=startArcadeNarutoFourTailIFly(target,hit);return a?own(a):null;}
  if(authority.attacker.active==="naruto-sw-wi"){const a=startArcadeNarutoFourTailWIFly(target,hit);return a?own(a):null;}
  if(authority.attacker.active==="naruto-sw-sj"){const a=startArcadeNarutoFourTailSJFly(target,hit);return a?own(a):null;}
  if(authority.attacker.active==="naruto-sw-wu"&&hit.hitVO.id==="zh33"){const a=startArcadeNarutoFourTailWUFly(target,hit);return a?own(a):null;}
  if(isFourTailClaw(resources.p1.narutoFourWJ,authority.attacker)){const a=startArcadeNarutoFourTailWJFly(target,hit);return a?own(a):null;}
  if(isFourTailGroundShot(authority.attacker)){const a=startArcadeNarutoFourTailUFly(target,hit);return a?own(a):null;}
  if(authority.attacker.actorSymbol===1302&&authority.attacker.active==="naruto-yw-down-u"){const a=startArcadeNarutoOneTailDownUFly(target,hit);return a?own(a):null;}
  if(authority.attacker.actorSymbol===1858&&authority.attacker.active==="naruto-sw-down-u"){const a=startArcadeNarutoFourTailDownUFly(target,hit);return a?own(a):null;}
  if(hit.hitVO.id==="cbs"){const a=startArcadeNarutoDownBishaFly(target,hit);return a?own(a):null;}
  const fourAirU=["naruto-sw-air-u","naruto-yw-air-u"].includes(authority.attacker.active)&&hit.hitVO.id==="tz";
  if(hit.hitVO.id==="tz"&&!fourAirU){const a=startArcadeNarutoAirUHeavy(target,hit);return a?own(a):null;}
  if(hit.hitVO.id==="sbs2"){const a=startArcadeNarutoUpperBishaFly(target,hit);return a?own(a):null;}
  if(hit.hitVO.id==="bs"&&!isFourTailIBullet(authority.attacker,mission)){const a=startArcadeNarutoBishaFly(target,hit);return a?own(a):null;}
  if(["naruto-sw-throw2","naruto-yw-throw2"].includes(authority.attacker.active)&&hit.hitVO.id==="sh22"){const a=startArcadeNarutoFormThrow2Fly(target,hit);return a?own(a):null;}
  if(hit.hitVO.id==="sh22"){const a=startArcadeNarutoThrow2Fly(target,hit);return a?own(a):null;}
  if(hit.hitVO.id==="zh32"){const a=startArcadeNarutoZhao3Fly(target,hit);return a?own(a):null;}
  if(authority.attacker.active==="naruto-yw-up-j"&&hit.hitVO.id==="kj21"){const a=startArcadeNarutoOneTailUpJFly(target,hit);return a?own(a):null;}
  if(authority.attacker.active==="naruto-yw-down-j"){const a=startArcadeNarutoOneTailDownJFly(target,hit);return a?own(a):null;}
  if(hit.hitVO.id==="kj1"){const a=startArcadeNarutoDownJFly(target,hit);return a?own(a):null;}
  const airJ=hit.hitVO.id==="tk",upperFloorImpact=hit.hitVO.id==="sbs",positiveGround=airJ||fourAirU||upperFloorImpact||hit.hitVO.id==="cbs3"||hit.hitVO.id==="cbs4",catchHeld=["sh1","sh2"].includes(hit.hitVO.id)||authority.attacker.active==="naruto-yw-up-j"&&hit.hitVO.id==="kj2";
  return own({...target,...(second&&ownsArcadeRenjiZhao3Actor(target,{resources,receipts})?{renjiGroundU:null,steelBody:false}:{}),...(second&&isRenjiGuardLive(target)?{guardProfile:null,renjiGuard:null,defenseActive:false,isDefensing:false,defenseHiting:false,defending:false,defenseHold:0}:{}),lastHurtId:hit.hitVO.id,candidateJ:null,hp:hit.hpAfter,frame:profile.hurt,child:0,active:"hurt",pose:"hurt",actionState:21,actionLabel:"被打",age:0,catchHeld,hitGap:4,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,vecX:hit.pushX,vecY:hit.hitVO.hity<0?hit.hitVO.hity-(["naruto-sw-wu","naruto-yw-up-u"].includes(authority.attacker.active)&&target.inAir?3:6):positiveGround?hit.hitVO.hity:0,airJGroundImpact:airJ||fourAirU||hit.hitVO.id==="cbs3"||hit.hitVO.id==="cbs4",upperFloorImpact,
   ...(hit.hitVO.hity<0?{j4Launch:true,zhao3FirstLaunch:hit.hitVO.id==="zh3",isApplyG:true,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:4}:positiveGround?{j4Launch:false,zhao3FirstLaunch:false,isApplyG:true,dampingX:.1,dampingY:.5,vec2X:target.vec2X??0,vec2Y:target.vec2Y??0,damping2X:target.damping2X??0,damping2Y:target.damping2Y??0,gravity:hit.airborneVictim?target.gravity??4:4}:{}),hurtHold:Math.max(4,Math.round(hit.hurtTime/1000*30)+3)});
 }
 function stepHurt(a,{animation=false,worldRan=true,camera,tick,speedPlus=.5}={}){
  if(!valid(a)||a.active!=="hurt")return null;if(!worldRan)return a;
  if(a.airJGroundImpact||a.upperFloorImpact){
   // Source grounded tk has +8 primary Y. FixFloor runs before each
   // velocity step, so the rendered victim briefly sits below the plane;
   // clamping the contact to zero Y erases the original impulse.
   const cam=camera?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:undefined,s=stepStockJumpPhysics(a,{stage,camera:cam,speedPlus}),age=a.age+Number(animation),gap=Math.max(0,4-age);
   if(animation&&age>a.hurtHold)return own({...s,age,frame:1,child:2,actionState:0,actionLabel:"站立",cachedBodyFrame:null,canBeHit:false,isAllowBeHit:false,justHurtResume:true,airJGroundImpact:false,upperFloorImpact:false,vecX:0,vecY:0,grounded:!s.inAir});
   const frame=profile.hurt+Math.min(age,7);return own({...s,age,frame,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,grounded:!s.inAir,cachedBodyFrame:animation?frame:a.cachedBodyFrame});
  }
  if(a.j4Launch){
   const cam=camera?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:undefined,s=stepStockJumpPhysics(a,{stage,camera:cam,speedPlus}),age=a.age+Number(animation),gap=Math.max(0,4-age);
   if(animation&&age>a.hurtHold&&s.inAir){
    const jump=createStockJump(a.id,{...s,frame:STOCK_JUMP_PROFILES[a.id].frames.fall,phase:"fall",falling:true,jumping:false,controllerOnFloor:false,horizontalAirGrant:true,landingGrant:true,jumpGranted:true,vecX:0,actionState:0,frameCallbacks:0});
    return own({...s,...jump,age,active:"j4-fall",pose:"j4-fall",actionLabel:"落",actionState:0,grounded:false,child:0,j4Jump:jump,j4Launch:false,justHurtResume:true,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,hitGap:0});
   }
   if(animation&&age>a.hurtHold)return own({...s,frame:1,child:2,age,actionState:0,actionLabel:"站立",cachedBodyFrame:null,canBeHit:false,isAllowBeHit:false,justHurtResume:true,j4Launch:false,vecX:0,vecY:0,grounded:true});
   const frame=profile.hurt+Math.min(age,7);return own({...s,age,frame,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,grounded:!s.inAir,cachedBodyFrame:animation?frame:a.cachedBodyFrame});
  }
  const x=Math.max(stage.left,Math.min(stage.right,a.x+a.vecX*speedPlus)),vecX=Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1*speedPlus/.5);
  if(!animation)return own({...a,x,vecX});
  const age=a.age+1;const hitGap=Math.max(0,4-age);
  if(a.justHurtResume)return own({...a,frame:1,child:3,age,pose:"idle",active:"move",actionState:0,actionLabel:"站立",cachedBodyFrame:1,canBeHit:true,isAllowBeHit:true,hitGap:0,vecX:0,justHurtResume:false});
  if(age>a.hurtHold)return own({...a,x,vecX:0,catchHeld:false,frame:1,child:2,age,actionState:0,actionLabel:"站立",cachedBodyFrame:null,canBeHit:false,isAllowBeHit:false,justHurtResume:true});
  const frame=profile.hurt+(a.catchHeld?0:Math.min(age,7));return own({...a,x,vecX,age,frame,hitGap,cachedBodyFrame:frame,canBeHit:hitGap===0,isAllowBeHit:hitGap===0});
 }
 function retainGauges(a,values){return valid(a)?own({...a,...values}):null;}
 function capture(a){return valid(a)?own({...a,renderX:a.x,renderY:a.y}):null;}
 function push(a,x){return valid(a)&&Number.isFinite(x)?own({...a,x}):null;}
 function advanceNativeJump(a,prior,command,{animation,actionEnabled,tick,speedPlus}){
  const controls={jump:command.action==="jump",left:command.left,right:command.right};
  const polled=pollStockJump(prior,controls,{enabled:actionEnabled,speedPlus}),s=animation?stepStockJumpAnimation(polled):polled;
  const launch=animation&&polled.jumpDelay>0&&s.jumpDelay===0&&s.frame===STOCK_JUMP_PROFILES[a.id].frames.launch;
  const event=launch?(polled.inAir?"air-launch":"launch"):prior.phase!=="landing"&&polled.phase==="landing"?"land":null;
  const child=s.frame===a.frame?a.child+Number(animation):0;const ready=animation||!a.justHurtResume;
  if(s.phase==="idle")return own({...a,...s,active:"move",pose:"idle",nativeJump:null,chadAirSpent:false,nativeAirHit:false,...(a.uryuuSkill2Jump?{uryuuSkill2Jump:false}:{}),move:null,actionLabel:"站立",grounded:true,child:3,cachedBodyFrame:1});
  return own({...a,...s,active:"native-jump",pose:"jump",nativeJump:f(s),grounded:!s.inAir,actionLabel:s.phase==="landing"?"落地":s.phase==="fall"?"落":"跳",child,cachedBodyFrame:animation?s.frame:a.cachedBodyFrame,canBeHit:ready,isAllowBeHit:ready,justHurtResume:!ready,move:event?{evidence:{tick,event}}:null});
 }
 function projectChadAir(a,s,tick,animation){
  if(s.phase==="fall"){
   const out=resumeChadAir(a,s,tick),k=out.move.jumpState;
   return own({...out,active:"native-jump",pose:"jump",nativeJump:f(k),child:0,cachedBodyFrame:null,canBeHit:false,isAllowBeHit:false,justHurtResume:true});
  }
  return own({...a,...s,active:"native-air-j",pose:"attack",nativeJump:null,chadAir:s,chadAirSpent:true,grounded:!s.inAir,child:s.childTick,cachedBodyFrame:animation?s.frame:a.cachedBodyFrame,qi:Math.min(300,a.qi+s.qiDelta),move:null});
 }
 function chadAirContact(a,hit){return valid(a)&&a.active==="native-air-j"&&!a.nativeAirHit&&claimArcadeChadAirContact(hit,a,mission,entry)?own({...a,nativeAirHit:true,qi:Math.min(300,a.qi+70*.17)}):null;}
 function skill1Contact(a,hit){return valid(a)&&isArcadeUryuuSkill1(a,mission)&&!a.uryuuSkill1Hit&&claimArcadeUryuuSkill1Credit(hit,a,mission,entry)?own({...a,uryuuSkill1Hit:true,qi:Math.min(300,a.qi+13)}):null;}
 function skill2Contact(a,hit){return valid(a)&&isArcadeUryuuSkill2(a,mission)&&!a.uryuuSkill2Hit&&claimArcadeUryuuSkill2Credit(hit,a,mission,entry)?own({...a,uryuuSkill2Hit:true,qi:Math.min(300,a.qi+13.6)}):null;}
 function advance(a,target,command,{animation=false,camera,actionEnabled=true,tick,speedPlus=.5,...ctx}={}){
  if(!valid(a)||second&&a.vec2X&&!["idle","walk","j1"].includes(a.pose))return null;
  if(a.active==="air-u-heavy-down"){
   const events=[],next=advanceArcadeNarutoAirUHeavy(a,{animation,speedPlus,camera},stage,(actor,shakeY)=>events.push({x:actor.x,y:actor.y,shakeY}));
   return own({...next,airUFloorEvents:f(events)});
  }
  if(["down-j-fly","zhao3-fly","throw2-fly","bisha-fly","upper-bisha-fly"].includes(a.active)){
   const floorEvents=[],next=advanceArcadeGroundUFly(a,{animation,speedPlus,camera:camera??{zoom:1,targetRect:{x:0,width:stage.stageWidth}}},stage,(symbol,actor,sound)=>floorEvents.push({symbol,x:actor.x,y:actor.y,sound}));
   return own({...next,canBeHit:next.hitGap===0,downJFloorEvents:f(floorEvents)});
  }
  if(a.active==="hurt")return stepHurt(a,{animation,camera,tick,speedPlus});
  if(a.active==="native-air-j"){
   const cam={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect};
   return projectChadAir(a,stepChadAir(entry.arcadeChadAir,a.chadAir,{},{animation,stage,camera:cam,speedPlus,x:a.x,y:a.y}),tick,animation);
  }
  if(actionEnabled&&command.action==="jump"&&isArcadeUryuuSkill2(a,mission)&&a.uryuuUpJ.phase==="fall"&&a.frame===63&&a.inAir){
   const cam={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect};
   const seed=seedUryuuUpJFallJump(entry.uryuuUpJ,a.uryuuUpJ,{x:a.x,y:a.y});if(!seed)return null;
   const prior=stepStockJumpPhysics(seed,{stage,camera:cam,speedPlus});
   return advanceNativeJump({...a,uryuuUpJ:null,uryuuSkill2Hit:false,uryuuSkill2Jump:true,candidateJ:null,chadAirSpent:false,nativeAirHit:false},prior,command,{animation,actionEnabled,tick,speedPlus});
  }
  if(a.active==="native-jump"){
   const cam={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect},prior=stepStockJumpPhysics({...a.nativeJump,x:a.x,y:a.y},{stage,camera:cam,speedPlus});
   if(actionEnabled&&command.action==="attackAIR"&&entry.id==="chad"&&isOriginalChadAir(entry.arcadeChadAir)&&!a.chadAirSpent){
    const air=enterChadAir(entry.arcadeChadAir,{...a,active:"move",move:{jumpState:a.nativeJump}},{attack:true},{animation,stage,camera:cam,speedPlus});
    if(air)return projectChadAir(a,air,tick,animation);return null;
   }
   return advanceNativeJump(a,prior,command,{animation,actionEnabled,tick,speedPlus});
  }
  if(a.active==="j4-fall"){
   const cam=camera?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:undefined;
   const prior=a.j4Jump,physics=stepStockJumpPhysics({...prior,x:a.x,y:a.y},{stage,camera:cam,speedPlus}),polled=pollStockJump(physics,{left:command.left,right:command.right},{enabled:actionEnabled});
   const land=prior.phase==="fall"&&polled.phase==="landing",s=animation?stepStockJumpAnimation(polled):polled;
   const ready=animation||!a.justHurtResume,child=s.frame===prior.frame?a.child+Number(animation):0;
   if(s.phase==="idle")return own({...a,...s,active:"move",pose:"idle",actionState:0,actionLabel:"站立",child:3,grounded:true,j4Jump:null,move:null,canBeHit:true,isAllowBeHit:true,hitGap:0,cachedBodyFrame:1});
   return own({...a,...s,j4Jump:s,grounded:!s.inAir,active:"j4-fall",pose:"j4-fall",actionLabel:s.phase==="landing"?"落地":"落",child,canBeHit:ready,isAllowBeHit:ready,justHurtResume:!ready,cachedBodyFrame:animation?s.frame:a.cachedBodyFrame,move:land?{evidence:{tick,event:"land"}}:null});
  }
  const cam={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect},clamped=resolveStagePosition({...a,isFighter:true},{stage,camera:cam,speedPlus}),
   fixed=second?advanceArcadeRenjiSecondCpuWallRecoil(clamped,speedPlus):clamped,moved=advanceStockWalkPosition(fixed,{speedPlus});
  const priorSkill2=isArcadeUryuuSkill2(a,mission),allowSkill2=isStockArcadeBleachFirstStage(mission)&&entry.id==="uryuu"&&actionEnabled&&command.action==="skill2";
  if(priorSkill2||allowSkill2){
   if(!isOriginalUryuuUpJ(entry.uryuuUpJ))return null;
   const prior=priorSkill2?a.uryuuUpJ:null,src=prior??enterUryuuUpJ(entry.uryuuUpJ,moved,{up:true,attack:true},{enabled:actionEnabled});
   if(!src)return null;
   const n=stepUryuuUpJ(entry.uryuuUpJ,src,{animation,stage,camera:cam,speedPlus,constrainedX:prior?fixed.x:src.x,constrainedY:prior?fixed.y:src.y});
   const idle=n.pose==="idle",gap=animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0;
   return own({...moved,...n,candidateJ:null,uryuuUpJ:idle?null:n,uryuuSkill2Hit:prior&&!idle?!!a.uryuuSkill2Hit:false,
    active:idle?"move":"uryuu-arcade-skill2",qi:Math.min(300,a.qi+n.qiDelta),child:idle?3:n.childFrame,
    hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:idle?1:animation?n.frame:a.cachedBodyFrame});
  }
  const priorSkill1=isArcadeUryuuSkill1(a,mission),allowSkill1=isStockArcadeBleachFirstStage(mission)&&entry.id==="uryuu"&&actionEnabled&&command.action==="skill1";
  if(priorSkill1||allowSkill1){
   if(!isOriginalUryuuDownJ(entry.uryuuDownJ))return null;
   const prior=priorSkill1?a.uryuuDownJ:null,defense=isArcadeUryuuGuard(a,mission);
   const src=prior??enterUryuuDownJ(entry.uryuuDownJ,moved,{down:true,attack:true},{enabled:actionEnabled,arcadeDefense:defense});
   if(!src)return null;
   const n=stepUryuuDownJ(entry.uryuuDownJ,src,{animation,stage,camera:cam,speedPlus,target,constrainedX:prior?fixed.x:src.x,constrainedY:prior?fixed.y:src.y});
   const idle=n.pose==="idle",gap=animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0;
   return own({...moved,...n,...(defense?leaveUryuuGuard():{}),candidateJ:null,uryuuDownJ:idle?null:n,uryuuSkill1Hit:prior&&!idle?!!a.uryuuSkill1Hit:false,
    active:idle?"move":"uryuu-arcade-skill1",qi:Math.min(300,a.qi+n.qiDelta),child:idle?3:n.childFrame,
    hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:idle?1:animation?n.frame:a.cachedBodyFrame});
  }
  const sourceUryuuU=isArcadeUryuuZhao1(a,mission),admitUryuuU=isStockArcadeBleachFirstStage(mission)&&entry.id==="uryuu"&&actionEnabled&&command.action==="zhao1";
  if(sourceUryuuU||admitUryuuU){
   if(!isOriginalUryuuGroundU(entry.uryuuGroundU)||!isOriginalUryuuGroundArrow(entry.uryuuGroundArrow))return null;
   const prior=sourceUryuuU?a.uryuuGroundU:null,src=prior??enterUryuuGroundU(entry.uryuuGroundU,moved,{skill:true},{enabled:actionEnabled});
   if(!src)return null;
   const n=stepUryuuGroundU(entry.uryuuGroundU,src,{animation,constrainedX:prior?fixed.x:src.x});
   let arrows=a.uryuuArrows??[];
   if(n.fire){const arrow=spawnUryuuGroundArrow(entry.uryuuGroundU,entry.uryuuGroundArrow,n);if(!arrow)return null;arrows=[...arrows,arrow];}
   return own({...moved,...n,uryuuArrows:f(arrows),candidateJ:null,uryuuGroundU:n.pose==="idle"?null:n,
    active:n.pose==="idle"?"move":"uryuu-arcade-ground-u",qi:Math.min(300,a.qi+n.qiDelta),
    child:n.pose==="idle"?3:0,cachedBodyFrame:animation?n.frame:a.cachedBodyFrame});
  }
  const uryuuFirst=isStockArcadeBleachFirstStage(mission)&&entry.id==="uryuu"&&isOriginalUryuuEncounter(entry.reactions),uryuuGuard=uryuuFirst&&isArcadeUryuuGuard(a,mission);
  if(uryuuFirst&&(uryuuGuard||command.action==="defense")){
   if(!uryuuGuard&&!(actionEnabled&&command.defense===true&&a.active==="move"&&["idle","walk"].includes(a.pose)&&a.grounded&&!a.inAir))return null;
   const seed=uryuuGuard?moved:{...moved,...createStockGuard(moved,{profile:URYUU_GUARD_PROFILE}),justDefenseFrames:a.justDefenseFrames??0};
   const damped={...seed,vecX:Math.sign(seed.vecX)*Math.max(0,Math.abs(seed.vecX)-(seed.dampingX??0))};
   const input={down:command.defense===true,left:command.left,right:command.right};
   let next=pollStockGuard(damped,input,{enabled:actionEnabled});
   if(animation)next=stepStockGuardAnimation(next,input,{enabled:actionEnabled});
   // The first-stage host owns renderEnergy outside the guard before entry.
   // On entry itself it has already run; subsequent guard frames own it here.
   if(!uryuuGuard)next={...next,energy:a.energy,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad??false};
   if(next.pose==="idle")return own({...next,...leaveUryuuGuard(),active:"move",child:3,cachedBodyFrame:1,isAllowBeHit:next.canBeHit});
   return own({...next,active:"uryuu-arcade-guard",child:0,defending:next.defenseActive,cachedBodyFrame:animation?next.frame:a.cachedBodyFrame,isAllowBeHit:next.canBeHit});
  }
  if(second&&(isRenjiGuardLive(a)||command.action==="defense")){
   const next=stepRenjiGuard(entry.renjiGuard,a,{down:command.defense===true,left:command.left,right:command.right},
    {...ctx,mode:20,arcadeMission:mission,resources,receipts,stage,camera,animation,actionEnabled},fixed);
   if(!next)return null;
   return own({...next,child:next.pose==="idle"?3:0,cachedBodyFrame:next.pose==="idle"?1:next.cachedBodyFrame,isAllowBeHit:next.canBeHit});
  }
  if(actionEnabled&&command.action==="jump"&&["idle","walk"].includes(a.pose)){
   const prior=createStockJump(a.id,{x:moved.x,y:moved.y,facing:moved.facing,vecX:moved.vecX,isTouchBottom:moved.isTouchBottom,platformContact:moved.platformContact,frame:moved.frame});
   return advanceNativeJump(moved,prior,command,{animation,actionEnabled,tick,speedPlus});
  }
  let j=a.candidateJ;
  if(!j&&actionEnabled&&command.action==="attack")j=profile.enter(moved,{attack:true},{alive:true,grounded:true,fromWalk:moved.pose==="walk"});
  if(j){const next=profile.step(j,{animation,speedPlus,constrainedX:a.candidateJ?fixed.x:moved.x});let arrows=a.uryuuArrows??[];if(entry.id==="uryuu"&&next.fire){const arrow=spawnUryuuFirstArrow(entry.firstJ,entry.arrowCombat.arrow,next);if(arrow)arrows=[...arrows,arrow];}
   return own({...moved,...next,uryuuArrows:f(arrows),candidateJ:next.pose==="idle"?null:next,pose:next.pose==="idle"?"idle":"j1",active:next.pose==="idle"?"move":"candidate-j",child:next.pose==="idle"?2:0,cachedBodyFrame:animation?next.frame:a.cachedBodyFrame});}
  const v=stepStockWalk(moved,{left:command.left,right:command.right,actionEnabled,animate:animation,targetX:target.x});
  return own({...v,child:v.pose==="idle"?(a.child??1)%entry.idleFrames+1:0,actionLabel:v.pose==="walk"?"走":"站立",cachedBodyFrame:animation?v.frame:a.cachedBodyFrame});
 }
 function moveArrows(a,animation,speedPlus=.5){if(valid(a)&&entry.id!=="uryuu")return a;return valid(a)?own({...a,uryuuArrows:f((a.uryuuArrows??[]).map(v=>stepUryuuFirstArrow(v.kind==="zh1"?entry.uryuuGroundArrow:entry.arrowCombat.arrow,v,{animation,stage,speedPlus})).filter(Boolean))}):null;}
 function replaceArrow(a,index,old,arrow,receipt){if(!valid(a)||entry.id!=="uryuu"||a.uryuuArrows?.[index]!==old||!isOwnedUryuuFirstArrow(entry.arrowCombat.arrow,arrow)||!claimNarutoDownArrowClash(receipt,old,arrow))return null;const list=[...a.uryuuArrows];list[index]=arrow;return own({...a,uryuuArrows:f(list)});}
 function arrowContact(a,index,arrow){if(!valid(a)||!a.uryuuArrows?.[index])return null;const list=[...a.uryuuArrows];list[index]=arrow;return own({...a,uryuuArrows:f(list),qi:Math.min(300,a.qi+(a.uryuuArrows[index].kind==="zh1"?13:2))});}
 return f({beginTarget,body,justHit:(a,id)=>valid(a)&&a.active==="hurt"&&a.lastHurtId===id,sample,sampleKon,airborneContact,sampleShot,sampleClone,sampleLockedShot,beginGuardContact,beginHurt,stepHurt,retainGauges,capture,push,advance,chadAirContact,moveArrows,replaceArrow,arrowContact,skill1Contact,skill2Contact});
}
