// First-form Ichigo's ordinary grounded 砍1 only. Source: FighterKeyCtrl.as
// :55–78,129–132; FighterMcCtrler.as:764–846,1199–1221,1499–1503,2063–2101;
// FighterMC.as:138–151,215–240; and canonical ZIP222 Ichigo DefineSprite #642
// with 一护全动作_1.as frame129, frame135 and frame139 callbacks. Collision,
// hurt, freeze, audio, and continuation actions are not simulated here.

import { advanceStockWalkPosition } from "./stock-walk.mjs";

export const STOCK_J_ACTION = Object.freeze({
  fighterId: "ichigo", actorSymbol: 642, label: "砍1", actionState: 10,
  start: 127, move: 129, firstActive: 131, lastActive: 132,
  swingFrame: 131, swingSoundId: 73, grant: 135, last: 138, idleCallback: 139,
  rawSpeed: 6, moveRatio: 0.25,
});
const J = STOCK_J_ACTION;
const NO_GRANTS = Object.freeze({});
const FOLLOW_GRANTS = Object.freeze({ attack: "砍2", zhao1: "招1", bisha: "必杀", bishaQi: 100 });

function normalPose(actor) {
  return actor?.id === J.fighterId && (actor.pose === "idle" || actor.pose === "walk") &&
    (actor.actionState ?? 0) === 0 && (actor.facing === -1 || actor.facing === 1);
}

const knownBody = body => body && Number.isFinite(body.x) && Number.isFinite(body.width) && body.width > 0;

/**
 * Source allowCatch() for a genuine opposing fighter. Body rectangles are
 * already world-facing cached bdmn geometry, not rasters or sprite anchors.
 * The original compares body-left ordering and anchor-Y difference.
 */
export function stockJAllowsCatch(actor, {
  attackerBody, targetBody, targetY, targetActionState,
} = {}) {
  if (targetActionState === 21 || !knownBody(attackerBody) || !knownBody(targetBody) ||
      !Number.isFinite(actor?.y) || !Number.isFinite(targetY) || Math.abs(actor.y - targetY) >= 1) return false;
  if (attackerBody.x < targetBody.x) {
    return actor.facing === 1 && targetBody.x - (attackerBody.x + attackerBody.width) < 2;
  }
  return actor.facing === -1 && attackerBody.x - (targetBody.x + targetBody.width) < 2;
}

/**
 * Poll one eligible original floor input callback (after the prior movement).
 * Neutral J uses held attack, with the W/S/K vetoes. Direction+J can instead
 * select the earlier catch branch, but only from the caller's genuine
 * attack-delay input receipt and current world-body snapshots. Returning
 * catch-priority explicitly hands off an unsupported action, not a hit.
 */
export function readStockJAction(actor, sample = {}, {
  enabled = true, grounded = actor?.inAir === false, alive = actor?.isAlive === true || actor?.alive === true,
  preempted = false, catch1Granted = true, catchBuffered = false,
  attackerBody, targetBody, targetY, targetActionState,
} = {}) {
  if (!normalPose(actor) || !enabled || !grounded || !alive || preempted) return null;
  if (catch1Granted && catchBuffered && (sample.left || sample.right)) {
    // Explicit null is known lack of a cached source marker. Undefined is
    // missing caller evidence and must not invent success or fallback.
    if (attackerBody === undefined || targetBody === undefined ||
        (attackerBody && targetBody && (!Number.isFinite(targetY) || !Number.isInteger(targetActionState)))) return null;
    if (stockJAllowsCatch(actor, { attackerBody, targetBody, targetY, targetActionState })) {
      return "catch-priority";
    }
  }
  return sample.attack && !sample.up && !sample.down && !sample.jump ? J.label : null;
}

function stopPrimary(actor) {
  // setVelocity(0,0) also clears primary damping; secondary velocity belongs
  // to the world and is not overwritten by FighterMcCtrler.doAction/stopMove.
  return { ...actor, vecX: 0, vecY: 0, dampingX: 0, dampingY: 0 };
}

/** Enter only the action returned by readStockJAction; retain existing facing. */
export function enterStockJAction(actor) {
  if (!normalPose(actor)) throw new TypeError("expected first-form grounded idle/walk Ichigo");
  return {
    ...stopPrimary(actor),
    pose: "attack", actionLabel: J.label, actionState: J.actionState, frame: J.start,
    actionGrants: NO_GRANTS, j1Active: false, swingFrame: null, swingSoundId: null,
    footstepFrame: null,
  };
}

/**
 * Pay the preceding raw primary horizontal vector after stage constraints.
 * Do not also pay this vector through shared actor physics.
 */
export function advanceStockJPosition(actor, options) {
  return advanceStockWalkPosition(actor, options);
}

/**
 * One actual FighterMC animation callback. Call after the world pays the
 * actor's preceding raw velocity; neither this function nor enter moves x/y.
 * If F135 authorizes another move, the host can arbitrate from actionGrants
 * on the next input poll. No unsupported follow-up visuals are generated.
 */
export function advanceStockJAction(actor, { animation = false } = {}) {
  if (actor?.id !== J.fighterId || actor.pose !== "attack" || actor.actionLabel !== J.label ||
      actor.actionState !== J.actionState || !Number.isInteger(actor.frame) ||
      actor.frame < J.start || actor.frame > J.last || (actor.facing !== -1 && actor.facing !== 1)) {
    throw new TypeError("expected an admitted first-form Ichigo 砍1 root");
  }
  if (!animation) return actor.swingFrame == null ? actor : { ...actor, swingFrame: null, swingSoundId: null };
  const frame = actor.frame + 1;
  if (frame === J.idleCallback) {
    // F139 runs idle() synchronously (F1). The same renderAnimate pass sees
    // standing after the callback and increments the reset facing counter.
    return {
      ...stopPrimary(actor), frame: 1, pose: "idle", actionLabel: "站立", actionState: 0,
      idleFacingTicks: 1, actionGrants: NO_GRANTS, j1Active: false, swingFrame: null, swingSoundId: null,
    };
  }
  let next = actor;
  if (frame === J.move) {
    next = { ...stopPrimary(actor), vecX: J.rawSpeed * J.moveRatio * actor.facing };
  } else if (frame === J.grant) {
    next = { ...stopPrimary(actor), actionGrants: FOLLOW_GRANTS };
  }
  return {
    ...next, frame, j1Active: frame >= J.firstActive && frame <= J.lastActive,
    swingFrame: frame === J.swingFrame ? frame : null,
    swingSoundId: frame === J.swingFrame ? J.swingSoundId : null,
  };
}
