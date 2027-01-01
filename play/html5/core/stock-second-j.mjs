import {stockFighterHpLimit} from "./stock-fighter-life.mjs";
// Stock Ichigo #642 砍2 vs Naruto #737 standing or warmed standing hurt.
// Bounds are composed from original outer F2 and SWF marker matrices, not art.
import { readStockFirstJFrame } from "./stock-first-j.mjs";

const fixed = 65536;
const twips = 20;

function markerRect([oa, od, ox, oy], [a, d, x, y]) {
  return Object.freeze({
    x: (ox + oa * x / fixed) / twips,
    y: (oy + od * y / fixed) / twips,
    width: (oa * a * 1319) / (fixed * fixed * twips),
    height: (od * d * 810) / (fixed * fixed * twips),
  });
}

const ichigoOuter = [65536, 65536, 20, -479];
const ichigoBody = readStockFirstJFrame("ichigo", 1).body; // same bdmn placement throughout F144–161
const k2 = markerRect(ichigoOuter, [66328, 103888, -46, -968]);
const k2VO = Object.freeze({
  id: "k2", power: 50, hitType: 1, hitx: 2, hity: 0, hurtTime: 400, hurtType: 0, isBreakDef: false,
});
const windupOrTail = Object.freeze({ body: ichigoBody, attack: null });
const active = Object.freeze({ body: ichigoBody, attack: k2 });
const narutoIdle = readStockFirstJFrame("naruto", 1).body;
const narutoHurt = markerRect([65536, 65582, -13, -478], [27927, 84608, -295, -537]);

// #737 canonical SWF SHA 73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad:
// F1033 bdmn depth24 -> sprite #9, same actual MATRIX (27927,0,0,84608,-295,-537)
// as F1015–18/1021/1034–40. Cold gotoAndStop entry still has no usable cache.
// Type11 goFrame("被打",false) can warm this exact stopped frame on later callbacks.
export const NARUTO_STOPPED_HURT_BODY=narutoHurt;

export const readIchigoSecondJHitVO = () => k2VO;

/** Read actor-local bounds; the F162 callback immediately switches to idle. */
export function readIchigoSecondJFrame(frame) {
  if (!Number.isInteger(frame) || frame < 144 || frame > 161) return null;
  return frame === 148 || frame === 149 ? active : windupOrTail;
}

/**
 * Source target body geometry for this lane, not a vulnerability verdict.
 * F1033 is deliberately not admitted: the normal first entry is visible but
 * its exact frame cache is cold. F1034–1040 still require the caller's cache hit.
 */
export function readNarutoSecondJTargetBody(frame) {
  if (frame === 1) return narutoIdle;
  return Number.isInteger(frame) && frame >= 1034 && frame <= 1040 ? narutoHurt : null;
}

/** Source FighterCtrler.getCurrentRect. World anchors are already post-push. */
export function stockSecondJWorldRect(local, actor) {
  if (!local || !actor || (actor.facing !== 1 && actor.facing !== -1) ||
      ![local.x, local.y, local.width, local.height, actor.x, actor.y].every(Number.isFinite)) return null;
  const left = local.x * actor.facing + actor.x - (actor.facing < 0 ? local.width : 0);
  const top = local.y + actor.y;
  const right = left + local.width;
  const bottom = top + local.height;
  if (![left, top, right, bottom].every(Number.isFinite) || !(right > left && bottom > top)) return null;
  return { left, top, right, bottom };
}

/** Positive area only, as for Flash Rectangle.intersection().isEmpty(). */
export function stockSecondJIntersection(a, b) {
  if (!a || !b) return null;
  const x = Math.max(a.left, b.left);
  const y = Math.max(a.top, b.top);
  const width = Math.min(a.right, b.right) - x;
  const height = Math.min(a.bottom, b.bottom) - y;
  return width > 0 && height > 0 && [x, y, width, height].every(Number.isFinite)
    ? Object.freeze({ x, y, width, height }) : null;
}

function groundActor(actor, fighterId, actorSymbol) {
  return actor?.fighterId === fighterId && actor.actorSymbol === actorSymbol &&
    actor.alive === true && actor.grounded === true &&
    Number.isFinite(actor.x) && Number.isFinite(actor.y);
}

/**
 * Resolve one canonical opposing pair after both fighters render and body push.
 * canBeHit, hitGap and cachedBodyFrame are the live post-animation values.
 * A confirmed hurt pose may be struck again when the gap actually reaches zero.
 * Does not handle guard, steel, hitstop, wall recoil, or recovery/KO side effects.
 */
export function resolveStockSecondJContact(input) {
  const { animationTick, attacker, victim, allowLivingZeroHp = false, allowReciprocalFirstJ = false } = input ?? {};
  if (animationTick !== true || !groundActor(attacker, "ichigo", 642) ||
      !groundActor(victim, "naruto", 737) || attacker.actionLabel !== "砍2" ||
      attacker.actionState !== 10 || attacker.powerRate !== 1 ||
      victim.canBeHit !== true || victim.hitGap !== 0 ||
      victim.cachedBodyFrame !== victim.frame || victim.defending !== false ||
      victim.steel !== false || victim.hurtOverride !== false ||
      victim.defenseRate !== 1 || victim.flatDefense !== 0 ||
      victim.hpMax !== stockFighterHpLimit(victim) || !Number.isFinite(victim.hp) || victim.hp < 0 || (victim.hp === 0 && allowLivingZeroHp !== true) || victim.hp > victim.hpMax) return null;

  // The living Mode40 reciprocal lane owns both samples. Use the signed
  // current J1 body, including its change at F133, not the standing body.
  const reciprocal = allowReciprocalFirstJ === true && victim.actionState === 10 &&
    victim.actionLabel === "砍1" && (victim.frame === 132 || victim.frame === 133);
  if (!reciprocal && (victim.frame === 1
    ? victim.actionState !== 0 || victim.actionLabel !== "站立"
    : victim.actionState !== 21 || victim.actionLabel !== "被打")) return null;
  const attack = readIchigoSecondJFrame(attacker.frame)?.attack;
  const body = reciprocal ? readStockFirstJFrame("naruto",victim.frame)?.body : readNarutoSecondJTargetBody(victim.frame);
  const hitRect = stockSecondJIntersection(stockSecondJWorldRect(attack, attacker), stockSecondJWorldRect(body, victim));
  if (!hitRect) return null;

  const hpAfter = Math.max(0, victim.hp - k2VO.power);
  return Object.freeze({
    hitVO: k2VO,
    hitRect,
    hitCenter: Object.freeze({ x: hitRect.x + hitRect.width / 2, y: hitRect.y + hitRect.height / 2 }),
    rawDamage: k2VO.power,
    hpBefore: victim.hp,
    hpAfter,
    hpLost: victim.hp - hpAfter,
    hurtVelocity: Object.freeze({ x: k2VO.hitx * attacker.facing, y: k2VO.hity }),
    gapBefore: victim.hitGap,
    victimFrame: victim.frame,
  });
}
