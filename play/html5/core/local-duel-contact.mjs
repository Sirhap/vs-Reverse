import {isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import {readStockArcadeCpuNarutoUpJBody} from "./stock-arcade-naruto-up-j.mjs";
import {readStockArcadeCpuNarutoChainBody,sampleStockArcadeCpuNarutoChain,sampleStockArcadeCpuNarutoChainCounter,rememberStockArcadeCpuNarutoJ3,applyStockArcadeCpuNarutoJ4} from "./stock-arcade-naruto-j-chain.mjs";
import {ownsLocalNarutoGroundBisha,readLocalNarutoGroundBishaBody} from "./local-naruto-ground-bisha.mjs";
import {readLocalNarutoAirJBody,ownsLocalNarutoAirJ} from "./local-naruto-air-j.mjs";
import {isOriginalNarutoGroundU} from "./original-naruto-ground-u.mjs";
import {readIchigoAirUBody} from "./stock-ichigo-air-u.mjs";
import {readIchigoAirJBody,resolveIchigoAirJHit,beginIchigoAirJHurt} from "./stock-ichigo-air-j.mjs";
import {readIchigoSuperBishaBody} from "./stock-ichigo-super-bisha.mjs";
import {readIchigoUpperBishaBody} from "./stock-ichigo-upper-bisha.mjs";
import {isIchigoGroundBishaAction} from "./stock-ichigo-ground-bisha.mjs";
import {readIchigoUpUBody,resolveIchigoUpUCounter,resolveOriginalNarutoJOnIchigoBody} from "./stock-ichigo-up-u.mjs";
import {readIchigoDownUBody,resolveIchigoDownUHit,resolveIchigoDownUCounter,beginIchigoDownUAirHurt} from "./stock-ichigo-down-u.mjs";
import {readIchigoUpJBody,resolveIchigoUpJHit,resolveIchigoUpJCounter,beginIchigoUpJAirHurt} from "./stock-ichigo-up-j.mjs";
import {readIchigoDownJBody,resolveIchigoDownJHit,resolveIchigoDownJCounter} from "./stock-ichigo-down-j.mjs";
import {beginStockNarutoIchigoDownJFly} from "./stock-naruto-ground-u-fly.mjs";
import {readIchigoThirdJBody,resolveIchigoThirdJHit,beginIchigoThirdJHurt} from "./stock-ichigo-third-j.mjs";
import {beginStockNarutoIchigoThrow2Fly} from "./stock-naruto-ground-u-fly.mjs";
import {ichigoThrowBody,throwHeldBody,resolveIchigoThrowHit,beginIchigoThrowHeld} from "./stock-ichigo-throw.mjs";
import {narutoTrainingThrow1Body,sampleNarutoTrainingThrow1} from "./stock-naruto-training-throw1.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {ownsCpuNarutoZhao3} from "./stock-cpu-naruto-zhao3.mjs";
import { intersectStockBodies, resolveStockBodyPush } from "./stock-body-push.mjs";
import { readStockFirstJFrame, resolveStockFirstJContact } from "./stock-first-j.mjs";
import { readIchigoSecondJFrame, NARUTO_STOPPED_HURT_BODY, readNarutoSecondJTargetBody, resolveStockSecondJContact } from "./stock-second-j.mjs";
import { readIchigoNarutoJ1TargetBody, resolveNarutoJ1Contact } from "./stock-naruto-j.mjs";
import { ICHIGO_GUARD_PROFILE, readStockGuardBody, resolveStockGuardContact, applyStockGuardContact, stockHitWallRecoil } from "./stock-guard.mjs";
import { isGetsugaZeroHpSurvivor } from "./stock-ichigo-ground-u-guard.mjs";
import { beginStockNormalJKo, beginStockReciprocalJ1Ko } from "./stock-normal-j-ko.mjs";
import { applyLocalStockHurt, isStockIchigoGroundUAction } from "./local-duel-actors.mjs";
import { applyStockKonOwnerPower } from "./stock-kon-owner-power.mjs";

function body(actor) {
  if (actor.cachedBodyFrame !== actor.frame) return null;
  if(actor.active==="naruto-up-j")return readStockArcadeCpuNarutoUpJBody(actor);
  if(actor.active==="naruto-j-chain")return readStockArcadeCpuNarutoChainBody(actor);
  if(actor.active==="naruto-throw1")return narutoTrainingThrow1Body(actor);
  if(actor.active==="ichigo-throw")return ichigoThrowBody(actor);
  if(actor.active==="throw-held")return throwHeldBody(actor);
  if(ownsLocalNarutoGroundBisha(actor))return readLocalNarutoGroundBishaBody(actor);
  if(ownsLocalNarutoAirJ(actor))return readLocalNarutoAirJBody(actor);
  if(actor.id==="naruto"&&actor.active==="naruto-u"&&isOriginalNarutoGroundU(actor.uPack))return actor.uPack.body;
  if(actor.active==="zhao3"&&ownsCpuNarutoZhao3(actor.zhao3State))return actor.zhao3Cell?.body??null;
  if (actor.active === "guard" && (actor.id === "naruto" || actor.guardProfile === ICHIGO_GUARD_PROFILE))
    return readStockGuardBody(actor.frame, actor.guardProfile);
  if (actor.id === "ichigo") {
    if(actor.active==="ichigo-super-bisha"&&actor.ichigoBisha?.frame===actor.frame)return readIchigoSuperBishaBody(actor.ichigoBisha);
    if(actor.active==="ichigo-upper-bisha"&&actor.ichigoBisha?.frame===actor.frame)return readIchigoUpperBishaBody(actor.ichigoBisha);
    if(actor.active==="ichigo-ground-bisha"&&isIchigoGroundBishaAction(actor.ichigoBisha)&&actor.frame===actor.ichigoBisha.frame)return readStockFirstJFrame("ichigo",1).body;
    if(actor.dashCrossProof===true&&actor.active==="dash"&&actor.frame>=34&&actor.frame<=48)return readStockFirstJFrame("ichigo",1).body;
    // First-form #642 bdmn uses exactly the F1 matrix throughout F274–298.
    if(isStockIchigoGroundUAction(actor)&&actor.frame>=274&&actor.frame<=298)
      return readStockFirstJFrame("ichigo",1).body;
    if((actor.active==="zhao3-hurt"||actor.active==="zhao3-fly")&&actor.frame>=777&&actor.frame<=789)
      return readIchigoNarutoJ1TargetBody(778);
    if (actor.active === "hurt"||actor.active==="shikamaru-bind") return readIchigoNarutoJ1TargetBody(actor.frame);
    if (actor.active === "ichigo-air-u")return readIchigoAirUBody(actor.frame);
    if (actor.active === "ichigo-air-j") return readIchigoAirJBody(actor.frame);
    if (actor.active === "ichigo-up-u") return readIchigoUpUBody(actor.frame);
    if (actor.active === "ichigo-down-u") return readIchigoDownUBody(actor.frame);
    if (actor.active === "ichigo-up-j") return readIchigoUpJBody(actor.frame);
    if (actor.active === "ichigo-down-j") return readIchigoDownJBody(actor.frame);
    if (actor.actionLabel === "砍3") return readIchigoThirdJBody(actor.frame);
    if (actor.actionLabel === "砍2") return readIchigoSecondJFrame(actor.frame)?.body ?? null;
    return readStockFirstJFrame(actor.id, actor.frame)?.body ??
      (actor.pose === "walk" ? readStockFirstJFrame(actor.id, 1).body : null);
  }
  // Original #737 bdmn depth32 remains the exact F1 matrix F54–78.
  if(actor.id==="naruto"&&actor.active==="move"&&actor.pose==="jump"&&actor.move?.jumpState?.fighter==="naruto"&&
     actor.move.jumpState.frame===actor.frame&&[54,59,64,69,74,75,76,77,78].includes(actor.frame))
    return readStockFirstJFrame("naruto",1).body;
  // For original #737, bdmn placement F35–48 is identical to F1.
  if (actor.dashCrossProof===true&&actor.active==="dash"&&actor.frame>=35&&actor.frame<=48)
    return readStockFirstJFrame(actor.id,1).body;
  if(actor.active==="shikamaru-bind"&&actor.id==="naruto"&&actor.frame===1033)return NARUTO_STOPPED_HURT_BODY;
  if (actor.active === "hurt" || actor.active==="ichigo-air-j-hurt" || actor.active==="ichigo-j3-hurt" || actor.active==="ichigo-up-j-hurt" || actor.active==="ichigo-down-u-hurt" || actor.active==="suigetsu-hurt" || actor.active === "zhao3-interrupted" || actor.active === "ground-u-guard-break") return readNarutoSecondJTargetBody(actor.frame);
  return readStockFirstJFrame(actor.id, actor.frame)?.body ??
    (actor.pose === "walk" ? readStockFirstJFrame(actor.id, 1).body : null);
}

function sourceActor(actor) {
  const local = body(actor);
  const worldBody = local ? { ...local,
    x: actor.x + (actor.facing > 0 ? local.x : -local.x - local.width), y: actor.y + local.y } : null;
  const hitGap = actor.hitGap ?? 0;
  return { ...actor, fighterId: actor.id, actorSymbol: actor.id === "ichigo" ? 642 : 737,
    body: worldBody, heavy: 3, speedPlus: 0.5, isCross: actor.dashCrossProof===true&&actor.isCross===true, destroyed: false,
    isTouchSide: actor.isTouchSide === true, powerRate: 1, defenseRate: 1, flatDefense: 0, hpMax: actor.hpMax ?? 1000,
    hitGap, canBeHit: hitGap === 0 && actor.canBeHit !== false, defending: actor.active === "guard",
    steel: actor.active==="ichigo-down-j"&&actor.steelBody===true, hurtOverride: false, allowLoseHP: true };
}

export const localStockWorldBody=actor=>sourceActor(actor).body;

// Direction+J may precede ordinary attack with a buffered catch. With both
// source bodies warmed, a geometric failure makes that earlier action a no-op
// regardless of the six-callback buffer. Unknown body data stays unadmitted.
export function localStockCatchKnownFailed(attacker,target){
  if(attacker.id!=="naruto"||target.id!=="ichigo"||target.alive!==true)return false;
  const a=sourceActor(attacker),b=sourceActor(target);
  return !!(a.body&&b.body&&Number.isInteger(b.actionState)&&Number.isFinite(b.y))&&
    !stockJAllowsCatch(a,{attackerBody:a.body,targetBody:b.body,targetY:b.y,targetActionState:b.actionState});
}

// First-form P1 training: the original floor poll attempts 摔1 before 砍1.
// Entry precedence uses the current source geometry. A separate authenticated
// host decides whether the actual successful throw is available.
export function ichigoTrainingCatchRelation(attacker,target){
  if(attacker?.id!=="ichigo"||attacker.slot!=="p1"||target?.id!=="naruto"||target.slot!=="p2"||
    !attacker.alive||!target.alive)return "unknown";
  // Source FighterMcCtrler.allowCatch rejects actionState21 before bdmn.
  if(target.actionState===21)return "failed";
  const a=sourceActor(attacker),b=sourceActor(target);
  if(!a.body||!b.body||!Number.isInteger(b.actionState)||!Number.isFinite(b.y))return "unknown";
  return stockJAllowsCatch(a,{attackerBody:a.body,targetBody:b.body,targetY:b.y,targetActionState:b.actionState})?"eligible":"failed";
}

export function pushLocalStockBodies(p1, p2, {onBodyPair,speedPlus=.5}={}) {
  const a={...sourceActor(p1),speedPlus},b={...sourceActor(p2),speedPlus};
  const push = resolveStockBodyPush(a,b,{renderHit:true,gameSpeedPlus:speedPlus});
  if(onBodyPair){
    const pinned=box=>box?Object.freeze(box):null;
    onBodyPair(Object.freeze({a:pinned(a.body),b:pinned(b.body),
      overlap:pinned(intersectStockBodies(a.body,b.body)),cross:a.isCross||b.isCross,pushed:!!push}));
  }
  return push ? { p1: { ...p1, x: push.xA }, p2: { ...p2, x: push.xB } } : { p1, p2 };
}

const awardQi=(actor,n)=>({...actor,qi:Math.min(300,(actor.qi??0)+n)});

function resolveIchigoGuardJ1(victim, attacker, allowOrdinaryGroundKo) {
  if (victim.cachedBodyFrame !== victim.frame || attacker.cachedBodyFrame !== attacker.frame ||
      !victim.body || victim.steel || victim.hurtOverride) return null;
  return resolveStockGuardContact({ animationTick: true, attacker, victim,
    allowZeroHpBreak: allowOrdinaryGroundKo && attacker.y === 570 && victim.y === 570 });
}

// An unguarded hit uses the current guard body's sampled overlap, not the
// neutral J target frame; then it follows the ordinary grounded hurt path.
function unblockedGuardHit(contact, attacker, victim) {
  const {hitVO}=contact;
  const hpAfter=Math.max(0,victim.hp-hitVO.power);
  return {...contact,rawDamage:hitVO.power,hpBefore:victim.hp,hpAfter,hpLost:victim.hp-hpAfter,
    hurtVelocity:Object.freeze({x:hitVO.hitx*attacker.facing,y:hitVO.hity})};
}

function applyGuardStrike(result, contact, attacker, trackQi) {
  const attackerSeat=attacker.slot, defenderSeat=attackerSeat==="p1"?"p2":"p1";
  const defender=result[defenderSeat];
  const broken = contact.kind === "break";
  const guarded = broken ? {
    ...applyLocalStockHurt(defender, { ...contact, hurtVelocity: { x: contact.vectorX, y: 0 } }),
    ...(contact.hpAfter === 0 ? {zeroHpGuardBreak: contact} : {}),
    energy: contact.energyAfter, energyCooldown: 24, energyOverLoad: false,
    qi: Math.min(300, (defender.qi ?? 0) + contact.victimQiGain),
    hurtHold: contact.holdAnimation, hitGap: contact.hitGap,
    dampingX: contact.dampingX, dampingY: 0, defenseHit: contact.hitVO,
  } : applyStockGuardContact(defender, contact);
  if (!guarded) return result;
  return {
    [defenderSeat]: guarded, [attackerSeat]: trackQi ? awardQi(result[attackerSeat], contact.attackerQiGain) : result[attackerSeat],
    // EffectCtrl.freeze replaces the 50ms guard contact with the 500ms
    // break cue's freeze; counters use the 60Hz outer world clock.
    freeze: broken ? 30 : 3,
    contacts: [Object.freeze({ ...contact, id: contact.hitVO.id, attacker: attackerSeat, target: defenderSeat,
      sourceFrame: attacker.frame, hitType: contact.hitVO.hitType })],
  };
}

// GameMainLogicCtrler.checkHit obtains both getHitObj results first. Only
// after that snapshot does each victim's beHit and attacker's hit run.
function applySurvivingStrike(result, hit, attacker, trackQi) {
  const owner=attacker.slot, target=owner==="p1"?"p2":"p1";
  let struck=applyLocalStockHurt(result[target],hit);
  if(trackQi){
    struck=awardQi(struck,hit.targetQiDelta??Math.min(20,hit.hitVO.power*.08));
    result[owner]=awardQi(result[owner],hit.ownerQiDelta??Math.min(15,hit.hitVO.power*.17));
  }
  result[target]=struck;
  result.freeze=3;
  result.contacts.push(Object.freeze({...hit,id:hit.hitVO.id,kind:"hit",hitType:hit.hitVO.hitType,
    attacker:owner,target,sourceFrame:attacker.frame}));
  return result;
}

export function resolveLocalStockContacts(p1,p2,opts){
  // The authentic jump body is now present for body-push; do not silently
  // swallow an actual overlapping ground J whose aerial hurt is not admitted.
  if(opts.mode===20&&opts.animation&&!opts.suppressContacts&&isStockArcadeNarutoFirstStage(opts.arcadeMission)&&
     p2.id==="naruto"&&p2.slot==="p2"&&p2.active==="move"&&p2.pose==="jump"&&p2.move?.jumpState?.fighter==="naruto"&&
     p2.alive&&p2.canBeHit!==false&&p2.isAllowBeHit!==false&&!(p2.hitGap>0)&&p1.id==="ichigo"&&p1.slot==="p1"&&p1.active==="attack"&&p1.cachedBodyFrame===p1.frame){
    const marker=p1.actionLabel==="砍1"?readStockFirstJFrame("ichigo",p1.frame)?.attack:p1.actionLabel==="砍2"?readIchigoSecondJFrame(p1.frame)?.attack:null;
    const hit=marker?intersectStockBodies({...marker,x:p1.x+(p1.facing===1?marker.x:-marker.x-marker.width),y:p1.y+marker.y},localStockWorldBody(p2)):null;
    if(hit)return {p1,p2,contacts:[Object.freeze({kind:"boundary",sourceAction:"naruto-jump-incoming-j",attacker:"p1",target:"p2",sourceFrame:p1.frame})]};
  }
  if(p2.active==="naruto-j-chain"){
    const a=sourceActor(p1),b=sourceActor(p2),hit=sampleStockArcadeCpuNarutoChain(b,a,opts),
      counter=sampleStockArcadeCpuNarutoChainCounter(a,b,opts),result={p1,p2,contacts:[]},source=b.actionLabel==="砍4"?"naruto-j4":b.actionLabel==="砍3"?"naruto-j3":"naruto-j2";
    if(hit?.boundary)return {...result,contacts:[Object.freeze({kind:"boundary",sourceAction:hit.boundary,attacker:"p2",target:"p1",sourceFrame:b.frame})]};
    // Both intersections are sampled before HP/hurt. Do not turn an
    // unverified simultaneous or terminal result into a fabricated win.
    if(hit&&counter||hit?.hpAfter===0||counter?.hpAfter===0)return {...result,contacts:[Object.freeze({kind:"boundary",
      sourceAction:source+(hit&&counter?"-reciprocal":hit?"-fatal":"-counter-fatal"),
      attacker:hit?"p2":"p1",target:hit?"p1":"p2",sourceFrame:hit?b.frame:a.frame})]};
    if(hit&&source==="naruto-j4")return applyStockArcadeCpuNarutoJ4(result,hit,b,a,opts)??{...result,contacts:[Object.freeze({kind:"boundary",sourceAction:"naruto-j4-contact-owner",attacker:"p2",target:"p1",sourceFrame:b.frame})]};
    if(hit){const paid=applySurvivingStrike(result,hit,b,opts.trackQi);return source==="naruto-j3"?rememberStockArcadeCpuNarutoJ3(paid,hit,b,a,opts):paid;}
    return counter?applySurvivingStrike(result,counter,a,opts.trackQi):result;
  }
  const admitted=opts.mode===40&&opts.animation&&!opts.suppressContacts&&!opts.konOwnerBuff&&p2.active==="naruto-throw1";
  const a=admitted?sourceActor(p1):null,b=admitted?sourceActor(p2):null;
  const reverse=admitted?sampleNarutoTrainingThrow1(b,a,opts):null;
  const guard=reverse?.hitType===3&&a.active==="guard"?resolveStockGuardContact({animationTick:true,attacker:b,victim:a,allowZeroHpBreak:true}):null;
  const result=resolveForwardStockContacts(p1,p2,opts);
  if(!reverse)return result;
  const recoil=reverse.hitType===3?stockHitWallRecoil(b,a,reverse.hitVO):null;
  const pay=actor=>recoil?{...actor,vec2X:recoil.x,vec2Y:0,damping2X:recoil.dampingX,damping2Y:0}:actor;
  if(guard?.kind==="block"||guard?.kind==="break"){
    const settled=applyGuardStrike(result,guard,b,opts.trackQi);
    return settled===result?result:{...result,...settled,p2:pay(settled.p2),contacts:[...result.contacts,...settled.contacts]};
  }
  if(reverse.hitType===3&&a.active==="guard"&&a.defenseActive===true&&!guard)return result;
  if(reverse.hitType===11){
    result.p1=beginIchigoThrowHeld(result.p1,{exactResume:true});
    if(result.contacts.some(c=>c.type==="stock-ichigo-throw-hit"&&c.attacker==="p1"&&c.hitType===11))result.p2=beginIchigoThrowHeld(result.p2,{exactResume:true});
  }else{
    result.p1={...applyLocalStockHurt(result.p1,reverse),canBeHit:true};
    if(opts.trackQi){result.p2=awardQi(result.p2,reverse.ownerQiDelta);result.p1=awardQi(result.p1,reverse.targetQiDelta);}
  }
  result.p2=pay(result.p2);result.freeze=24;result.contacts.push(reverse);return result;
}

function resolveForwardStockContacts(p1, p2, { animation, mode = 21, allowOrdinaryGroundKo = false, arcadeMission=null, konOwnerBuff = null,suppressContacts=false,trackQi=false,timeoutHpLocked=false,ichigoThirdJ=false,ichigoDownJ=false,ichigoUpJ=false,ichigoDownU=false,ichigoUpU=false,ichigoAirJ=false,teamResources=null }) {
  const result = { p1, p2, contacts: [] };
  if (!animation||suppressContacts) return result;
  const a = sourceActor(p1), b = sourceActor(p2);
  if(mode===40&&a.active==="ichigo-throw"&&!konOwnerBuff){
    const hit=resolveIchigoThrowHit(a,b);
    const reverse=resolveNarutoJ1Contact({animationTick:true,opposingPair:true,counterContact:false,attacker:b,victim:a,allowLivingZeroHp:true});
    if(hit){
      if(hit.hitType===11)result.p2=beginIchigoThrowHeld(p2);
      else {
        if(hit.hitType===6){
          const fly=beginStockNarutoIchigoThrow2Fly(b,hit);
          if(!fly)return result;
          result.p2={...p2,...fly.state,active:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,defenseActive:false,isDefensing:false,defenseHiting:false};
        }else result.p2={...applyLocalStockHurt(p2,hit),canBeHit:true};
        if(trackQi){result.p1=awardQi(p1,hit.ownerQiDelta);result.p2=awardQi(result.p2,hit.targetQiDelta);}
      }
      result.freeze=24;result.contacts.push(hit);
    }
    if(reverse)applySurvivingStrike(result,reverse,b,trackQi);
    return result;
  }
  if(mode===40&&ichigoAirJ&&a.active==="ichigo-air-j"&&!konOwnerBuff){
    const hit=resolveIchigoAirJHit(a,b);
    if(hit?.kind==="block"||hit?.kind==="break"){const g=applyGuardStrike(result,hit,a,trackQi);Object.assign(result,g);}
    else if(hit?.kind==="hit"){const hurt=beginIchigoAirJHurt(p2,hit);if(hurt){result.p2=trackQi?awardQi(hurt,2.4):hurt;if(trackQi)result.p1=awardQi(p1,5.1);result.freeze=3;result.contacts.push(hit);}}
    // Original FighterMcCtrler.beHit pays owner wall recoil before
    // selecting normal/guard/steel hurt; admitted guard contacts also pay.
    if(hit?.wallRecoil&&result.contacts.length)result.p1={...result.p1,vec2X:hit.wallRecoil.x,vec2Y:0,damping2X:hit.wallRecoil.dampingX,damping2Y:0};
    return result;
  }
  if(mode===40&&["ichigo-ground-bisha","ichigo-upper-bisha","ichigo-super-bisha"].includes(a.active)&&!konOwnerBuff){
    const counter=resolveOriginalNarutoJOnIchigoBody(b,a,body(a));if(counter)applySurvivingStrike(result,counter,b,trackQi);return result;
  }
  if(mode===40&&ichigoUpU&&a.active==="ichigo-up-u"&&!konOwnerBuff){
    const counter=resolveIchigoUpUCounter(b,a);if(counter)applySurvivingStrike(result,counter,b,trackQi);return result;
  }
  if(mode===40&&ichigoDownU&&a.active==="ichigo-down-u"&&!konOwnerBuff){
    const hit=resolveIchigoDownUHit(a,b),counter=resolveIchigoDownUCounter(b,a);
    if(hit){
      if(hit.kind==="hit"){
        const hurt=beginIchigoDownUAirHurt(p2,hit);if(hurt){result.p2=hurt;result.freeze=24;result.contacts.push(hit);}
      }else{const guarded=applyGuardStrike(result,hit,a,trackQi);result.p1=guarded.p1;result.p2=guarded.p2;result.freeze=hit.kind==="break"?30:24;result.contacts=guarded.contacts;}
    }
    if(counter){const freeze=result.freeze;applySurvivingStrike(result,counter,b,trackQi);result.freeze=Math.max(result.freeze,freeze??0);}
    return result;
  }
  if(mode===40&&ichigoUpJ&&a.active==="ichigo-up-j"&&!konOwnerBuff){
    const hit=resolveIchigoUpJHit(a,b),counter=resolveIchigoUpJCounter(b,a);
    if(hit){
      if(hit.kind==="hit"){
        if(hit.id==="kj2"){
          const hurt=beginIchigoUpJAirHurt(p2,hit);if(hurt){result.p2=hurt;result.freeze=3;result.contacts.push(hit);}
        }else applySurvivingStrike(result,hit,a,trackQi);
      }else{const guarded=applyGuardStrike(result,hit,a,trackQi);result.p1=guarded.p1;result.p2=guarded.p2;result.freeze=guarded.freeze;result.contacts=guarded.contacts;}
    }
    if(counter){const freeze=result.freeze;applySurvivingStrike(result,counter,b,trackQi);result.freeze=Math.max(result.freeze,freeze??0);}
    return result;
  }
  if(mode===40&&ichigoDownJ&&a.active==="ichigo-down-j"&&!konOwnerBuff){
    // Both intersections are sampled before either hit mutates its target.
    const hit=resolveIchigoDownJHit(a,b),counter=resolveIchigoDownJCounter(b,a);
    if(hit){
      if(hit.kind==="hit"){
        const fly=beginStockNarutoIchigoDownJFly(b,hit);
        if(fly){result.p2={...p2,...fly.state,...(p2.active==="naruto-throw1"?{narutoThrow1:null,narutoThrow1Pack:null}:{}),active:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,defenseActive:false,isDefensing:false,defenseHiting:false};
          result.freeze=24;result.contacts.push(hit);}
      }else{
        const guarded=applyGuardStrike(result,hit,a,trackQi);
        result.p1=guarded.p1;result.p2=hit.kind==="break"?{...guarded.p2,downJGuardBreak:true}:guarded.p2;result.freeze=hit.kind==="break"?30:24;result.contacts=guarded.contacts;
      }
    }
    if(counter){
      if(counter.kind==="steel"){
        result.p1={...result.p1,hp:counter.hpAfter,energy:counter.energyAfter,energyMax:100,energyCooldown:24,energyOverLoad:counter.energyOverLoad,downJEnergyRecovery:true,hitGap:4,canBeHit:false,isAllowBeHit:false,vec2X:counter.hurtVelocity.x,damping2X:Math.abs(counter.hurtVelocity.x*.1)};
        if(trackQi){result.p1=awardQi(result.p1,counter.targetQiDelta);result.p2=awardQi(result.p2,counter.ownerQiDelta);}
        result.contacts.push(counter);result.freeze=Math.max(result.freeze??0,24);
      }else{const freeze=result.freeze;applySurvivingStrike(result,counter,b,trackQi);result.freeze=Math.max(result.freeze,freeze??0);}
    }
    return result;
  }
  if(mode===40&&ichigoThirdJ&&a.actionLabel==="砍3"&&!konOwnerBuff){
    const hit=resolveIchigoThirdJHit(a,b);
    if(hit){
      const victim=beginIchigoThirdJHurt(p2,hit);
      if(victim){
        result.p1=trackQi?awardQi(p1,Math.min(15,70*.17)):p1;
        result.p2=trackQi?awardQi(victim,Math.min(20,70*.08)):victim;
        result.freeze=24;result.contacts.push(hit);return result;
      }
    }
  }
  const ichigoActive = (a.actionLabel === "砍1" && a.frame >= 131 && a.frame <= 132) ||
    (a.actionLabel === "砍2" && a.frame >= 148 && a.frame <= 149);
  const narutoActive = b.actionLabel === "砍1" && b.frame >= 132 && b.frame <= 133;
  if (ichigoActive && narutoActive) {
    const mixed=a.actionLabel==="砍2",training=mode===40;
    const formal=(mode===21||mode===22)&&!mixed&&a.id==="ichigo"&&b.id==="naruto"&&
      a.y===570&&b.y===570&&a.grounded===true&&b.grounded===true&&!a.inAir&&!b.inAir;
    if((!training&&!formal)||konOwnerBuff||timeoutHpLocked||
       a.isTouchSide||b.isTouchSide||a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame)return result;
    const sample=(attacker,victim)=>resolveStockFirstJContact({animationTick:true,attacker,victim,allowLivingZeroHp:training});
    const forward=mixed?resolveStockSecondJContact({animationTick:true,attacker:a,victim:b,allowLivingZeroHp:true,allowReciprocalFirstJ:true}):sample(a,b);
    const reverse=mixed?resolveNarutoJ1Contact({animationTick:true,opposingPair:true,counterContact:false,attacker:b,victim:a,allowLivingZeroHp:true}):sample(b,a);
    if(training){
      // Training checkFighterDie() is false even at zero.
      if(forward)applySurvivingStrike(result,forward,a,trackQi);
      if(reverse)applySurvivingStrike(result,reverse,b,trackQi);
      return result;
    }
    const reciprocal=!!(forward&&reverse);
    const death=reciprocal&&allowOrdinaryGroundKo?beginStockReciprocalJ1Ko({mode,p1:a,p2:b}):null;
    for(const [hit,attacker,victim] of [[forward,a,b],[reverse,b,a]]){
      if(!hit)continue;
      const marked=reciprocal?{...hit,reciprocalGroundJ:true}:hit;
      if(result.ko){
        // DIE invoked GameEndCtrl synchronously. The reverse geometry was
        // already captured, so doHurt/hit still runs; only loseHp is locked.
        applySurvivingStrike(result,{...marked,hpAfter:hit.hpBefore,hpLost:0,hpLocked:true},attacker,trackQi);
      }else if(hit.hpAfter===0){
        if(!allowOrdinaryGroundKo)continue;
        const owner=attacker.slot,target=victim.slot,seat=owner==="p1"?1:2;
        const terminal=reciprocal?death:beginStockNormalJKo({mode,autoEndRoundAble:true,endLocked:false,
          isTimerOver:false,dieDispatched:true,singleOpposingNormalContact:true,allowLoseHPBefore:true,
          attacker:{...attacker,seat},victim:{...victim,seat:3-seat},hit});
        if(!terminal||terminal.result.winner!==seat)continue;
        applySurvivingStrike(result,marked,attacker,trackQi);
        result[target]={...result[target],alive:false,koDeath:terminal};
        result.ko=terminal;
        result.contacts[result.contacts.length-1]=Object.freeze({...result.contacts.at(-1),kind:"ko"});
      }else applySurvivingStrike(result,marked,attacker,trackQi);
    }
    if(result.ko)result.freeze=0; // inherited terminal KO-show world gate
    return result;
  }
  if(timeoutHpLocked&&(!ichigoActive||a.frame!==131||a.actionLabel!=="砍1"||b.active!=="move"||
    b.pose!=="idle"||!a.alive||!b.alive||b.hp<=0||konOwnerBuff))return result;
  const boosted=ichigoActive&&konOwnerBuff?.finished===false;
  let hit;
  if (ichigoActive && b.active === "guard") {
    if(boosted)return result;
    const formalChip=mode===21&&allowOrdinaryGroundKo&&!timeoutHpLocked&&a.actionLabel==="砍1";
    const block = resolveStockGuardContact({ animationTick: true, attacker: a, victim: b,allowNarutoJ1FatalChip:formalChip });
    if (block?.kind === "block" || (mode === 40 && block?.kind === "break"))
      return applyGuardStrike(result,block,a,trackQi);
    if ((mode !== 40&&!(formalChip&&block?.firstChip===2&&block.reason==="lethal-chip")) || block?.kind !== "unblocked") return result;
    hit = unblockedGuardHit(block,a,b);
  } else if ((mode===22||mode===40) && narutoActive && a.active === "guard" && a.guardProfile === ICHIGO_GUARD_PROFILE) {
    const contact = resolveIchigoGuardJ1(a, b, allowOrdinaryGroundKo);
    if (!contact) return result;
    if (contact.kind === "block" || contact.kind === "break") return applyGuardStrike(result, contact, b, trackQi);
    hit = unblockedGuardHit(contact,b,a);
  } else hit = ichigoActive ? (a.actionLabel === "砍2" ? resolveStockSecondJContact : resolveStockFirstJContact)({
    animationTick: true, attacker: a, victim: b,
    allowLivingZeroHp:mode===40||(a.actionLabel==="砍1"&&mode===22&&allowOrdinaryGroundKo&&isGetsugaZeroHpSurvivor(b)),
  }) : narutoActive ? resolveNarutoJ1Contact({
    animationTick: true, opposingPair: true, counterContact: false, attacker: b, victim: a,allowLivingZeroHp:mode===40,
  }) : null;
  if(boosted)hit=applyStockKonOwnerPower(hit,konOwnerBuff);
  if (!hit) return result;
  // HP permission is already locked by the real timer receipt. This does
  // not suppress strict collision, ordinary hurt, freeze, or effects.
  if(timeoutHpLocked)hit={...hit,hpAfter:hit.hpBefore,hpLost:0,hpLocked:true};
  if (hit.hpAfter <= 0) {
    // Mode40 checkFighterDie() deliberately returns false. Unguarded
    // ordinary J1/J2 still apply hurt/effect and restart recovery.
    if(mode===40&&((narutoActive&&!ichigoActive)||(ichigoActive&&b.active!=="guard"&&!boosted)))
      return applySurvivingStrike(result,hit,ichigoActive?a:b,trackQi);
    if (!allowOrdinaryGroundKo) return result;
    const attacker = ichigoActive ? a : b, victim = ichigoActive ? b : a;
    // In ordinary single modes a real lethal HP receipt during the active
    // world dispatches DIE before marking the actor as no longer alive.
    const ka = {...attacker, seat:ichigoActive?1:2}, kv={...victim, seat:ichigoActive?2:1};
    const death = beginStockNormalJKo({ mode,mission:arcadeMission,teamResources, autoEndRoundAble:true, endLocked:false,
      isTimerOver:false, dieDispatched:true, singleOpposingNormalContact:true,
      allowLoseHPBefore:true, attacker:ka, victim:kv, hit });
    if (!death) return result;
    // First guard chip killed before stamina use, then original doHurt ran
    // under the end lock. The normal raw attack still pays both qi gains.
    const chipDeath=hit.firstChip===2&&mode===21&&ichigoActive;
    let renderLoser = { ...applyLocalStockHurt(victim, hit), alive:false, koDeath:death };
    if(chipDeath){
      renderLoser={...renderLoser,canBeHit:false,isAllowBeHit:false};
      if(trackQi)renderLoser=awardQi(renderLoser,hit.victimQiGain);
    }
    return { p1:ichigoActive?(chipDeath&&trackQi?awardQi(p1,hit.attackerQiGain):p1):renderLoser, p2:ichigoActive?renderLoser:p2, freeze:0,
      ko:death, contacts:[Object.freeze({ ...hit, id:hit.hitVO.id, kind:"ko", hitType:hit.hitVO.hitType,
        attacker:ichigoActive?"p1":"p2",target:ichigoActive?"p2":"p1",sourceFrame:attacker.frame })] };
  }
  return applySurvivingStrike(result,hit,ichigoActive?a:b,trackQi||boosted||timeoutHpLocked);
}
