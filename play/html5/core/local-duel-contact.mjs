import { resolveStockBodyPush } from "./stock-body-push.mjs";
import { readStockFirstJFrame, resolveStockFirstJContact } from "./stock-first-j.mjs";
import { readIchigoSecondJFrame, readNarutoSecondJTargetBody, resolveStockSecondJContact } from "./stock-second-j.mjs";
import { readIchigoNarutoJ1TargetBody, resolveNarutoJ1Contact } from "./stock-naruto-j.mjs";
import { readStockGuardBody, resolveStockGuardContact, applyStockGuardContact } from "./stock-guard.mjs";
import { beginStockNormalJKo } from "./stock-normal-j-ko.mjs";
import { applyLocalStockHurt } from "./local-duel-actors.mjs";
import { applyStockKonOwnerPower } from "./stock-kon-owner-power.mjs";

function body(actor) {
  if (actor.cachedBodyFrame !== actor.frame) return null;
  if (actor.id === "ichigo") {
    if (actor.active === "hurt") return readIchigoNarutoJ1TargetBody(actor.frame);
    if (actor.actionLabel === "砍2") return readIchigoSecondJFrame(actor.frame)?.body ?? null;
    return readStockFirstJFrame(actor.id, actor.frame)?.body ??
      (actor.pose === "walk" ? readStockFirstJFrame(actor.id, 1).body : null);
  }
  if (actor.active === "hurt") return readNarutoSecondJTargetBody(actor.frame);
  if (actor.active === "guard") return readStockGuardBody(actor.frame);
  return readStockFirstJFrame(actor.id, actor.frame)?.body ??
    (actor.pose === "walk" ? readStockFirstJFrame(actor.id, 1).body : null);
}

function sourceActor(actor) {
  const local = body(actor);
  const worldBody = local ? { ...local,
    x: actor.x + (actor.facing > 0 ? local.x : -local.x - local.width), y: actor.y + local.y } : null;
  const hitGap = actor.hitGap ?? 0;
  return { ...actor, fighterId: actor.id, actorSymbol: actor.id === "ichigo" ? 642 : 737,
    body: worldBody, heavy: 3, speedPlus: 0.5, isCross: false, destroyed: false,
    isTouchSide: actor.isTouchSide === true, powerRate: 1, defenseRate: 1, flatDefense: 0, hpMax: 1000,
    hitGap, canBeHit: hitGap === 0 && actor.canBeHit !== false, defending: actor.active === "guard",
    steel: false, hurtOverride: false, allowLoseHP: true };
}

export function pushLocalStockBodies(p1, p2) {
  const push = resolveStockBodyPush(sourceActor(p1), sourceActor(p2), { renderHit: true, gameSpeedPlus: 0.5 });
  return push ? { p1: { ...p1, x: push.xA }, p2: { ...p2, x: push.xB } } : { p1, p2 };
}

export function resolveLocalStockContacts(p1, p2, { animation, allowOrdinaryGroundKo = false, konOwnerBuff = null,suppressContacts=false,trackQi=false,timeoutHpLocked=false }) {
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
    return result;
  }
  let hit = ichigoActive ? (a.actionLabel === "砍2" ? resolveStockSecondJContact : resolveStockFirstJContact)({
    animationTick: true, attacker: a, victim: b,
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
    // In GameLogic mode 21 a real lethal HP receipt during the active
    // world dispatches DIE before marking the actor as no longer alive.
    const ka = {...attacker, seat:ichigoActive?1:2}, kv={...victim, seat:ichigoActive?2:1};
    const death = beginStockNormalJKo({ mode:21, autoEndRoundAble:true, endLocked:false,
      isTimerOver:false, dieDispatched:true, singleOpposingNormalContact:true,
      allowLoseHPBefore:true, attacker:ka, victim:kv, hit });
    if (!death) return result;
    const renderLoser = { ...applyLocalStockHurt(victim, hit), alive:false, koDeath:death };
    return { p1:ichigoActive?p1:renderLoser, p2:ichigoActive?renderLoser:p2, freeze:0,
      ko:death, contacts:[Object.freeze({ ...hit, id:hit.hitVO.id, kind:"ko", hitType:hit.hitVO.hitType,
        attacker:ichigoActive?"p1":"p2",target:ichigoActive?"p2":"p1",sourceFrame:attacker.frame })] };
  }
  const award=(actor,n)=>({...actor,qi:Math.min(300,(actor.qi??0)+n)});
  const aQi=hit.ownerQiDelta??Math.min(15,hit.hitVO.power*.17),bQi=hit.targetQiDelta??Math.min(20,hit.hitVO.power*.08);
  const d1=narutoActive?applyLocalStockHurt(p1,hit):p1,d2=ichigoActive?applyLocalStockHurt(p2,hit):p2;
  return {
    p1:trackQi||boosted||timeoutHpLocked?award(d1,ichigoActive?aQi:bQi):d1,
    p2:trackQi||boosted||timeoutHpLocked?award(d2,ichigoActive?bQi:aQi):d2,
    freeze: 3,
    contacts: [Object.freeze({ ...hit, id: hit.hitVO.id, kind: "hit",
      attacker: ichigoActive ? "p1" : "p2", target: ichigoActive ? "p2" : "p1",
      sourceFrame: ichigoActive ? a.frame : b.frame, hitType: hit.hitVO.hitType })],
  };
}
