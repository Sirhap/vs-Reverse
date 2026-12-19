// BVN 3.3 first-form Ichigo, 砍1 -> 砍2. Authoritative callbacks:
// 一护全动作_1.as F135/F146/F152/F160/F162; canonical CWS #642 FrameLabel
// F144 + k2atm F148–149 + StartSound73 F148. FighterMcCtrler.as:520–526,
// 764–846,1199–1221,1499–1503; FighterKeyCtrl.as:21–31,70–73;
// FighterMC.as:138–151,215–240. No collision, FX, guard, or J3 here.
import { advanceStockWalkPosition } from "./stock-walk.mjs";

export const STOCK_J_CHAIN_ACTION = Object.freeze({
  fighterId: "ichigo", actorSymbol: 642, priorLabel: "砍1", priorGrant: 135, priorLast: 138,
  label: "砍2", actionState: 10, endState: 40,
  start: 144, move: 146, firstActive: 148, lastActive: 149,
  swingFrame: 148, swingSoundId: 73, grant: 152, end: 160, last: 161, idleCallback: 162,
  rawSpeed: 6, moveRatio: 0.5,
});
const J = STOCK_J_CHAIN_ACTION;
const NO_GRANTS = Object.freeze({});
const FOLLOW_GRANTS = Object.freeze({
  skill2: "砍技2", attack: "砍3", bishaSUPER: "超必杀", bishaSUPERQi: 300, zhao2: "招2",
});

function isValidFacing(actor) {
  return actor.facing === 1 || actor.facing === -1;
}

function hasJ1Grant(actor) {
  return actor?.id === J.fighterId && actor.pose === "attack" &&
    actor.actionState === J.actionState && actor.actionLabel === J.priorLabel &&
    Number.isInteger(actor.frame) && actor.frame >= J.priorGrant && actor.frame <= J.priorLast &&
    actor.actionGrants?.attack === J.label && isValidFacing(actor);
}

/**
 * Poll an eligible floor actor after spending its previous movement, before
 * that callback's animation. This is a true held-level read, not a queued tap.
 * preempted means an earlier source action actually succeeded (not just that
 * it was attempted); e.g. an affordable neutral I beats J after the first
 * grant. Catch is not granted alongside this continuation in the source.
 */
export function readStockJChainAction(actor, sample = {}, {
  enabled = true, grounded = actor?.inAir === false, alive = actor?.isAlive === true || actor?.alive === true,
  preempted = false,
} = {}) {
  if (!enabled || !grounded || !alive || preempted || !hasJ1Grant(actor)) return null;
  return sample.attack && !sample.up && !sample.down && !sample.jump ? J.label : null;
}

function stopPrimary(actor) {
  // FighterMain.setVelocity(0,0) clears primary damping, not the second chain.
  return { ...actor, vecX: 0, vecY: 0, dampingX: 0, dampingY: 0 };
}

/** Enter only after readStockJChainAction returns 砍2. */
export function enterStockJChainAction(actor) {
  if (!hasJ1Grant(actor)) throw new TypeError("expected Ichigo 砍1 with a live 砍2 grant");
  return {
    ...stopPrimary(actor),
    frame: J.start, pose: "attack", actionLabel: J.label, actionState: J.actionState,
    actionGrants: NO_GRANTS, j1Active: false, j2Active: false,
    swingFrame: null, swingSoundId: null, footstepFrame: null,
  };
}

/** Pay the old raw primary horizontal vector exactly once after stage checks. */
export function advanceStockJChainPosition(actor, options) {
  return advanceStockWalkPosition(actor, options);
}

/**
 * Advance one actual animation callback after movement and input. Pending hit
 * geometry belongs to the collision driver. F152 opens true source follow
 * grants, but this slice deliberately does not perform those actions.
 */
export function advanceStockJChainAction(actor, { animation = false } = {}) {
  if (actor?.id !== J.fighterId || actor.pose !== "attack" || actor.actionLabel !== J.label ||
      !Number.isInteger(actor.frame) || actor.frame < J.start || actor.frame > J.last ||
      actor.actionState !== (actor.frame < J.end ? J.actionState : J.endState) ||
      !isValidFacing(actor)) {
    throw new TypeError("expected an admitted first-form Ichigo 砍2 root");
  }
  if (!animation) return actor.swingFrame == null ? actor : { ...actor, swingFrame: null, swingSoundId: null };
  const frame = actor.frame + 1;
  if (frame === J.idleCallback) {
    // F162 invokes idle() synchronously; FighterMcCtrler.renderAnimate then
    // sees standing and advances that fresh idle-facing counter once.
    return {
      ...stopPrimary(actor), frame: 1, pose: "idle", actionLabel: "站立", actionState: 0,
      idleFacingTicks: 1, actionGrants: NO_GRANTS, j2Active: false, swingFrame: null, swingSoundId: null,
    };
  }
  let next = actor;
  if (frame === J.move) {
    next = { ...stopPrimary(actor), vecX: J.rawSpeed * J.moveRatio * actor.facing };
  } else if (frame === J.grant) {
    next = { ...stopPrimary(actor), actionGrants: FOLLOW_GRANTS };
  } else if (frame === J.end) {
    // endAct() clears grants and enters actionState40; it does not goto idle
    // or spend/change primary velocity. F160 and F161 are still rendered.
    next = { ...actor, actionGrants: NO_GRANTS, actionState: J.endState };
  }
  return {
    ...next, frame, j2Active: frame >= J.firstActive && frame <= J.lastActive,
    swingFrame: frame === J.swingFrame ? frame : null,
    swingSoundId: frame === J.swingFrame ? J.swingSoundId : null,
  };
}
