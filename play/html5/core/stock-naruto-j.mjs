import {ichigoThrow2Body} from "./stock-ichigo-throw.mjs";
import {STOCK_NARUTO_J1_CUES} from "./stock-naruto-j1-cues.mjs";
export {STOCK_NARUTO_J1_CUES};
import {stockFighterHpLimit} from "./stock-fighter-life.mjs";
// BVN 3.3 first-form Naruto 砍1 / normal Ichigo contact only. The caller owns
// real opponent pairing, reverse-contact/trade arbitration and world timing.
import { isZeroHpGuardSurvivor } from "./stock-guard.mjs";
import { advanceStockWalkPosition } from "./stock-walk.mjs";
import { stockJAllowsCatch } from "./stock-j-action.mjs";
import { readStockFirstJFrame } from "./stock-first-j.mjs";
import { stockSecondJIntersection, stockSecondJWorldRect } from "./stock-second-j.mjs";

export const STOCK_NARUTO_J_ACTION = Object.freeze({
  fighterId: "naruto", actorSymbol: 737, label: "砍1", actionState: 10,
  start: 128, move: 130, firstActive: 132, lastActive: 133,
  swingFrame: 132, swingSoundId: 58, grant: 134, last: 139, idleCallback: 140,
  rawSpeed: 8, moveRatio: 0.25,
});
const J = STOCK_NARUTO_J_ACTION;
const noGrants = Object.freeze({});
const followGrants = Object.freeze({ attack: "砍2", zhao1: "招1", bisha: "必杀", bishaQi: 100 });
const validFacing = (direction) => direction === -1 || direction === 1;
const inRange = (frame, lo, hi) => Number.isInteger(frame) && lo <= frame && frame <= hi;

function normalPose(actor) {
  return actor?.id === "naruto" && (actor.actorSymbol === undefined || actor.actorSymbol === J.actorSymbol) &&
    (actor.actionState ?? 0) === 0 && validFacing(actor.facing) &&
    (actor.pose === "idle" && actor.frame === 1 || actor.pose === "walk" && inRange(actor.frame, 10, 23));
}

/**
 * Read one eligible grounded classic input poll. A directional catch attempt
 * must supply its genuine delayed-input receipt and cached bodies; undefined
 * does not invent a failed catch. Return catch-priority to defer that action.
 */
export function readNarutoJ1Action(actor, sample = {}, options = {}) {
  const {
    enabled = true, grounded = actor?.inAir === false,
    alive = actor?.isAlive === true || actor?.alive === true,
    preempted = false, catch1Granted = true, catchBuffered,
    attackerBody, targetBody, targetY, targetActionState,
  } = options;
  if (!normalPose(actor) || !enabled || !grounded || !alive || preempted) return null;
  if (catch1Granted && (sample.left || sample.right)) {
    if (typeof catchBuffered !== "boolean") return null;
    if (catchBuffered) {
      if (attackerBody === undefined || targetBody === undefined ||
          (attackerBody && targetBody && (!Number.isFinite(targetY) || !Number.isInteger(targetActionState)))) return null;
      if (stockJAllowsCatch(actor, { attackerBody, targetBody, targetY, targetActionState })) return "catch-priority";
    }
  }
  return sample.attack && !sample.up && !sample.down && !sample.jump ? J.label : null;
}

function stopPrimary(actor) {
  return { ...actor, vecX: 0, vecY: 0, dampingX: 0, dampingY: 0 };
}

/** Call only after readNarutoJ1Action admits 砍1. */
export function enterNarutoJ1Action(actor) {
  if (!normalPose(actor)) throw new TypeError("expected stock first-form Naruto standing or walking");
  return {
    ...stopPrimary(actor), actorSymbol: J.actorSymbol,
    pose: "attack", frame: J.start, actionLabel: J.label, actionState: J.actionState,
    actionGrants: noGrants, j1Active: false, swingFrame: null, swingSoundId: null, footstepFrame: null,
  };
}

/** Pay the preceding raw velocity once, after the caller's stage constraints. */
export function advanceNarutoJ1Position(actor, options) {
  return advanceStockWalkPosition(actor, options);
}

/** Apply one actual source animation callback; never sample or replay input. */
export function advanceNarutoJ1Action(actor, { animation = false } = {}) {
  if (actor?.id !== "naruto" || actor.actorSymbol !== J.actorSymbol || actor.pose !== "attack" ||
      actor.actionLabel !== J.label || actor.actionState !== J.actionState ||
      !inRange(actor.frame, J.start, J.last) || !validFacing(actor.facing)) {
    throw new TypeError("expected an admitted stock Naruto 砍1 frame");
  }
  if (!animation) return actor.swingFrame == null ? actor : { ...actor, swingFrame: null, swingSoundId: null };
  const frame = actor.frame + 1;
  if (frame === J.idleCallback) {
    // F140 calls idle() immediately. The real callback then sees standing and
    // increments the just-reset auto-facing counter once.
    return {
      ...stopPrimary(actor), pose: "idle", frame: 1, actionLabel: "站立", actionState: 0,
      idleFacingTicks: 1, actionGrants: noGrants, j1Active: false, swingFrame: null, swingSoundId: null,
    };
  }
  let next = actor;
  if (frame === J.move) next = { ...stopPrimary(actor), vecX: J.rawSpeed * J.moveRatio * actor.facing };
  else if (frame === J.grant) next = { ...stopPrimary(actor), actionGrants: followGrants };
  return {
    ...next, frame, j1Active: inRange(frame, J.firstActive, J.lastActive),
    swingFrame: frame === J.swingFrame ? J.swingFrame : null,
    swingSoundId: frame === J.swingFrame ? J.swingSoundId : null,
  };
}

export const STOCK_NARUTO_J1_ICHIGO_HURT = Object.freeze({
  actionState: 21, label: "被打", entryFrame: 777, firstWarmFrame: 778, lastFrame: 784,
  advanceCount: 7, initialHold: 12, resumeCallback: 13, initialHitGap: 4,
  damping: Object.freeze({ x: 0.1, y: 0.5 }),
  poses: Object.freeze({ 777: 454, 778: 454, 779: 456, 780: 456, 781: 458, 782: 458, 783: 458, 784: 458 }),
});
const H = STOCK_NARUTO_J1_ICHIGO_HURT;
const standingBody = readStockFirstJFrame("ichigo", 1).body;
const hurtBody = Object.freeze({ x: -7.3, y: -43.2, width: 24.127459716796874, height: 41.6865234375 });
const k1 = Object.freeze({
  id: "k1", power: 20, hitType: 2, hitx: 2, hity: 0, hurtTime: 300, hurtType: 0, isBreakDef: false,
});

/** Authored target geometry only; not an assertion that the frame is warm. */
export function readIchigoNarutoJ1TargetBody(frame) {
  // Raw #642 uses the exact standing placement throughout these visible runs.
  if (frame === 1 || inRange(frame, 10, 25) || inRange(frame, 127, 138) || inRange(frame, 144, 161) || inRange(frame,405,422)) return standingBody;
  if(inRange(frame,447,465))return ichigoThrow2Body;
  return inRange(frame, H.firstWarmFrame, H.lastFrame) ? hurtBody : null;
}

function targetActionMatches(victim) {
  const { frame, actionState: state, actionLabel: label } = victim;
  if (frame === 1) return state === 0 && label === "站立";
  if (inRange(frame, 10, 25)) return state === 0 && label === "走";
  if (inRange(frame, 127, 138)) return state === 10 && label === "砍1";
  if (inRange(frame, 144, 161)) return state === (frame < 160 ? 10 : 40) && label === "砍2";
  if(inRange(frame,405,422))return state===11&&label==="摔1"&&victim.active==="ichigo-throw";
  if(inRange(frame,447,465))return state===11&&label==="摔2"&&victim.active==="ichigo-throw";
  return inRange(frame, H.firstWarmFrame, H.lastFrame) && state === H.actionState && label === H.label;
}

function groundActor(actor, fighterId, actorSymbol) {
  return actor?.fighterId === fighterId && actor.actorSymbol === actorSymbol &&
    actor.alive === true && actor.grounded === true && validFacing(actor.facing) &&
    Number.isFinite(actor.x) && Number.isFinite(actor.y);
}

/**
 * One source-ordered opposing pair after both fighters animate and body push.
 * Require explicit known opposingPair and counterContact===false. A true or
 * unknown reverse contact does not become a guessed single hit. The caller
 * must also attest the exact current frame is cached and the target vulnerable.
 * No body push, global freeze, damage mutation or simultaneous trade here.
 */
export function resolveNarutoJ1Contact(input) {
  return resolveNarutoGroundNormalContact(input,{label:J.label,start:J.firstActive,end:J.lastActive,
    attack:readStockFirstJFrame("naruto",input?.attacker?.frame)?.attack,hitVO:k1});
}
// Shared ordinary #642 hurt semantics; the action consumer owns its exact
// original geometry/HitVO, not this pure contact kernel.
export function resolveNarutoGroundNormalContact(input,{label,start,end,attack,hitVO}){
  const { animationTick, opposingPair, counterContact, attacker, victim, allowLivingZeroHp=false } = input ?? {};
  if (animationTick !== true || opposingPair !== true || counterContact !== false ||
      !groundActor(attacker, "naruto", 737) || !groundActor(victim, "ichigo", 642) ||
      attacker.actionLabel !== label || attacker.actionState !== J.actionState || attacker.powerRate !== 1 ||
      !inRange(attacker.frame, start, end) || !targetActionMatches(victim) ||
      victim.cachedBodyFrame !== victim.frame || victim.canBeHit !== true || victim.hitGap !== 0 ||
      victim.defending !== false || victim.steel !== false || victim.hurtOverride !== false ||
      victim.allowLoseHP !== true || victim.defenseRate !== 1 || victim.flatDefense !== 0 ||
      victim.hpMax !== stockFighterHpLimit(victim) || !Number.isFinite(victim.hp) || (victim.hp < 0 || victim.hp === 0 && allowLivingZeroHp !== true && !isZeroHpGuardSurvivor(victim)) || victim.hp > victim.hpMax) return null;
  const target = readIchigoNarutoJ1TargetBody(victim.frame);
  const hitRect = stockSecondJIntersection(stockSecondJWorldRect(attack, attacker), stockSecondJWorldRect(target, victim));
  if (!hitRect) return null;
  const hpAfter = Math.max(0, victim.hp - hitVO.power);
  const hold=Math.max(4,Math.round(hitVO.hurtTime/1000*30)+3),hurt=hold===H.initialHold?H:Object.freeze({...H,initialHold:hold,resumeCallback:hold+1});
  return Object.freeze({
    hitVO, hitRect,
    hitCenter: Object.freeze({ x: hitRect.x + hitRect.width / 2, y: hitRect.y + hitRect.height / 2 }),
    rawDamage: hitVO.power, hpBefore: victim.hp, hpAfter, hpLost: victim.hp - hpAfter,
    hurtVelocity: Object.freeze({ x: hitVO.hitx * attacker.facing, y: hitVO.hity }),
    gapBefore: victim.hitGap, victimFrame: victim.frame,
    hurt, effect: STOCK_NARUTO_J1_CUES.hit,
  });
}
