import { intersectStockBodies, resolveStockBodyPush } from "./stock-body-push.mjs";
import { readStockFirstJFrame, resolveStockFirstJContact } from "./stock-first-j.mjs";
import { readIchigoSecondJFrame, readNarutoSecondJTargetBody, resolveStockSecondJContact } from "./stock-second-j.mjs";
import { readIchigoNarutoJ1TargetBody, resolveNarutoJ1Contact } from "./stock-naruto-j.mjs";
import { ICHIGO_GUARD_PROFILE, readStockGuardBody, resolveStockGuardContact, applyStockGuardContact } from "./stock-guard.mjs";
import { isGetsugaZeroHpSurvivor } from "./stock-ichigo-ground-u-guard.mjs";
import { beginStockNormalJKo } from "./stock-normal-j-ko.mjs";
import { applyLocalStockHurt, isStockIchigoGroundUAction } from "./local-duel-actors.mjs";
import { applyStockKonOwnerPower } from "./stock-kon-owner-power.mjs";

function body(actor) {
  if (actor.cachedBodyFrame !== actor.frame) return null;
  if (actor.active === "guard" && (actor.id === "naruto" || actor.guardProfile === ICHIGO_GUARD_PROFILE))
    return readStockGuardBody(actor.frame, actor.guardProfile);
  if (actor.id === "ichigo") {
    // First-form #642 bdmn uses exactly the F1 matrix throughout F274–298.
    if(isStockIchigoGroundUAction(actor)&&actor.frame>=274&&actor.frame<=298)
      return readStockFirstJFrame("ichigo",1).body;
    if (actor.active === "hurt") return readIchigoNarutoJ1TargetBody(actor.frame);
    if (actor.actionLabel === "砍2") return readIchigoSecondJFrame(actor.frame)?.body ?? null;
    return readStockFirstJFrame(actor.id, actor.frame)?.body ??
      (actor.pose === "walk" ? readStockFirstJFrame(actor.id, 1).body : null);
  }
  // For original #737, bdmn placement F35–48 is identical to F1.
  if (actor.dashCrossProof===true&&actor.active==="dash"&&actor.frame>=35&&actor.frame<=48)
    return readStockFirstJFrame(actor.id,1).body;
  if (actor.active === "hurt" || actor.active === "ground-u-guard-break") return readNarutoSecondJTargetBody(actor.frame);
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
    isTouchSide: actor.isTouchSide === true, powerRate: 1, defenseRate: 1, flatDefense: 0, hpMax: 1000,
    hitGap, canBeHit: hitGap === 0 && actor.canBeHit !== false, defending: actor.active === "guard",
    steel: false, hurtOverride: false, allowLoseHP: true };
}

export function pushLocalStockBodies(p1, p2, {onBodyPair}={}) {
  const a=sourceActor(p1),b=sourceActor(p2);
  const push = resolveStockBodyPush(a,b,{renderHit:true,gameSpeedPlus:.5});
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

function applyIchigoGuardJ1(result, contact, attacker, trackQi) {
  const { p1, p2 } = result;
  const broken = contact.kind === "break";
  const guarded = broken ? {
    ...applyLocalStockHurt(p1, { ...contact, hurtVelocity: { x: contact.vectorX, y: 0 } }),
    ...(contact.hpAfter === 0 ? {zeroHpGuardBreak: contact} : {}),
    energy: contact.energyAfter, energyCooldown: 24, energyOverLoad: false,
    qi: Math.min(300, (p1.qi ?? 0) + contact.victimQiGain),
    hurtHold: contact.holdAnimation, hitGap: contact.hitGap,
    dampingX: contact.dampingX, dampingY: 0, defenseHit: contact.hitVO,
  } : applyStockGuardContact(p1, contact);
  if (!guarded) return result;
  return {
    p1: guarded, p2: trackQi ? awardQi(p2, contact.attackerQiGain) : p2,
    // EffectCtrl.freeze replaces the 50ms guard contact with the 500ms
    // break cue's freeze; counters use the 60Hz outer world clock.
    freeze: broken ? 30 : 3,
    contacts: [Object.freeze({ ...contact, id: contact.hitVO.id, attacker: "p2", target: "p1",
      sourceFrame: attacker.frame, hitType: contact.hitVO.hitType })],
  };
}

export function resolveLocalStockContacts(p1, p2, { animation, mode = 21, allowOrdinaryGroundKo = false, konOwnerBuff = null,suppressContacts=false,trackQi=false,timeoutHpLocked=false }) {
  const result = { p1, p2, contacts: [] };
  if (!animation||suppressContacts) return result;
  const a = sourceActor(p1), b = sourceActor(p2);
  const ichigoActive = (a.actionLabel === "砍1" && a.frame >= 131 && a.frame <= 132) ||
    (a.actionLabel === "砍2" && a.frame >= 148 && a.frame <= 149);
  const narutoActive = b.actionLabel === "砍1" && b.frame >= 132 && b.frame <= 133;
  // Simultaneous active trades are outside this initial dual-session slice.
  if (ichigoActive && narutoActive) return result;
  if(timeoutHpLocked&&(!ichigoActive||a.frame!==131||a.actionLabel!=="砍1"||b.active!=="move"||
    b.pose!=="idle"||!a.alive||!b.alive||b.hp<=0||konOwnerBuff))return result;
  const boosted=ichigoActive&&konOwnerBuff?.finished===false;
  let hit;
  if (ichigoActive && b.active === "guard") {
    if(boosted)return result;
    const block = resolveStockGuardContact({ animationTick: true, attacker: a, victim: b });
    if (block?.kind === "block") {
      const guarded = applyStockGuardContact(b, block);
      if (guarded) return { p1:trackQi?{...p1,qi:Math.min(300,(p1.qi??0)+block.attackerQiGain)}:p1, p2: guarded, freeze: 3, contacts: [Object.freeze({
        ...block, id: block.hitVO.id, attacker: "p1", target: "p2",
        sourceFrame: a.frame, hitType: block.hitVO.hitType,
      })] };
    }
    if (mode !== 40 || block?.kind !== "unblocked") return result;
    hit = unblockedGuardHit(block,a,b);
  } else if (mode === 22 && narutoActive && a.active === "guard" && a.guardProfile === ICHIGO_GUARD_PROFILE) {
    const contact = resolveIchigoGuardJ1(a, b, allowOrdinaryGroundKo);
    if (!contact) return result;
    if (contact.kind === "block" || contact.kind === "break") return applyIchigoGuardJ1(result, contact, b, trackQi);
    hit = unblockedGuardHit(contact,b,a);
  } else hit = ichigoActive ? (a.actionLabel === "砍2" ? resolveStockSecondJContact : resolveStockFirstJContact)({
    animationTick: true, attacker: a, victim: b,
    allowLivingZeroHp:mode===22&&allowOrdinaryGroundKo&&isGetsugaZeroHpSurvivor(b),
  }) : narutoActive ? resolveNarutoJ1Contact({
    animationTick: true, opposingPair: true, counterContact: false, attacker: b, victim: a,
  }) : null;
  if(boosted)hit=applyStockKonOwnerPower(hit,konOwnerBuff);
  if (!hit) return result;
  // HP permission is already locked by the real timer receipt. This does
  // not suppress strict collision, ordinary hurt, freeze, or effects.
  if(timeoutHpLocked)hit={...hit,hpAfter:hit.hpBefore,hpLost:0,hpLocked:true};
  if (hit.hpAfter <= 0) {
    if (!allowOrdinaryGroundKo) return result;
    const attacker = ichigoActive ? a : b, victim = ichigoActive ? b : a;
    // In ordinary single modes a real lethal HP receipt during the active
    // world dispatches DIE before marking the actor as no longer alive.
    const ka = {...attacker, seat:ichigoActive?1:2}, kv={...victim, seat:ichigoActive?2:1};
    const death = beginStockNormalJKo({ mode, autoEndRoundAble:true, endLocked:false,
      isTimerOver:false, dieDispatched:true, singleOpposingNormalContact:true,
      allowLoseHPBefore:true, attacker:ka, victim:kv, hit });
    if (!death) return result;
    const renderLoser = { ...applyLocalStockHurt(victim, hit), alive:false, koDeath:death };
    return { p1:ichigoActive?p1:renderLoser, p2:ichigoActive?renderLoser:p2, freeze:0,
      ko:death, contacts:[Object.freeze({ ...hit, id:hit.hitVO.id, kind:"ko", hitType:hit.hitVO.hitType,
        attacker:ichigoActive?"p1":"p2",target:ichigoActive?"p2":"p1",sourceFrame:attacker.frame })] };
  }
  const aQi=hit.ownerQiDelta??Math.min(15,hit.hitVO.power*.17),bQi=hit.targetQiDelta??Math.min(20,hit.hitVO.power*.08);
  const d1=narutoActive?applyLocalStockHurt(p1,hit):p1,d2=ichigoActive?applyLocalStockHurt(p2,hit):p2;
  return {
    p1:trackQi||boosted||timeoutHpLocked?awardQi(d1,ichigoActive?aQi:bQi):d1,
    p2:trackQi||boosted||timeoutHpLocked?awardQi(d2,ichigoActive?bQi:aQi):d2,
    freeze: 3,
    contacts: [Object.freeze({ ...hit, id: hit.hitVO.id, kind: "hit",
      attacker: ichigoActive ? "p1" : "p2", target: ichigoActive ? "p2" : "p1",
      sourceFrame: ichigoActive ? a.frame : b.frame, hitType: hit.hitVO.hitType })],
  };
}
