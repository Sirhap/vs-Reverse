// Narrow proof lane: one grounded first-form Ichigo J versus planted Naruto.
// Not a full match, no alternate actions, guard, simultaneous attacks or KO.
import { createStockWalk } from "./stock-walk.mjs";
import { XIANSHI_STAGE, DEFAULT_STAGE_SPEED_PLUS, resolveXianshiStage } from "./xianshi-stage.mjs";
import { readStockFirstJFrame, resolveStockFirstJContact } from "./stock-first-j.mjs";

const STEP = DEFAULT_STAGE_SPEED_PLUS;
const ATTACK = "砍1";
const IDLE = "站立";

export function createFirstJPreview(range, guard = null) {
  if (range !== "close" && range !== "miss") throw new RangeError("Unsupported verification range");
  const { p1pos, p2pos, playerBottom } = XIANSHI_STAGE;
  const target = { ...createStockWalk("naruto", {
    x: range === "close" ? p1pos.x + 43 : p2pos.x, y: playerBottom, facing: -1,
  }), hp: 1000 };
  return {
    range,
    attacker: createStockWalk("ichigo", { x: p1pos.x, y: playerBottom, facing: 1 }),
    target: guard ? guard.createStockGuard(target) : target,
    used: false, freeze: 0, contact: null, admitted: false, admittedJ2: false,
  };
}

function combatant(actor, target = false) {
  return { ...actor, fighterId: actor.id, actorSymbol: target ? 737 : 642,
    actionState: actor.actionState ?? 0, actionLabel: actor.actionLabel ?? IDLE,
    grounded: !actor.inAir, alive: true, powerRate: 1,
    hitGap: hitGap(actor), canBeHit: hitGap(actor) === 0, cachedBodyFrame: actor.frame === 1 || (actor.pose === "hurt" && actor.hurtAge >= 1) ? actor.frame : null, defending: false, steel: false,
    hurtOverride: false, defenseRate: 1, flatDefense: 0, hpMax: 1000 };
}

function hitGap(actor) {
  return actor.pose === "hurt" ? Math.max(0, 4 - actor.hurtAge) : 0;
}

function bodyBounds(actor) {
  const body = readStockFirstJFrame(actor.id, actor.frame)?.body;
  if (!body) return null;
  return { x: (actor.facing === 1 ? body.x : -body.x - body.width) + actor.x,
    y: body.y + actor.y, width: body.width, height: body.height };
}

export function stepStockNarutoJ1Hurt(actor, animation, speedPlus = STEP) {
  if (actor.pose !== "hurt") return actor;
  const y = actor.y;
  const x = actor.x + actor.vecX * speedPlus;
  // Source setDamping(0.1, 0.5); dampingRate is 1 at normal speed.
  const vecX = Math.sign(actor.vecX) * Math.max(0, Math.abs(actor.vecX) - 0.1 * speedPlus / STEP);
  const hurtAge = actor.hurtAge + Number(animation);
  if (hurtAge > actor.hurtHold) {
    return { ...createStockWalk(actor.id, { x, y, facing: actor.facing }), hp: actor.hp };
  }
  return { ...actor, x, y, vecX, hurtAge, frame: 1033 + Math.min(hurtAge, 7) };
}

export function stepFirstJPreview(state, j, world, action, stageCamera, chain = null, guard = null, s = false) {
  const { animation } = world;
  let { attacker, target, used, freeze } = state;
  let contact = null;
  let admitted = false;
  let admittedJ2 = false;
  // EffectCtrl.renderFreeze runs before the game callback, then resumes on
  // the third outer wall. Neither held inputs nor hurt age advance in the two held walls.
  if (freeze > 0 && --freeze > 0) return { ...state, freeze, contact, admitted, admittedJ2 };
  attacker = resolveXianshiStage({ ...attacker, isFighter: true }, { camera: stageCamera });
  if (attacker.pose === "attack") {
    attacker = attacker.actionLabel === "砍2" ? chain.advanceStockJChainPosition(attacker) : action.advanceStockJPosition(attacker);
  }
  if (guard && target.pose !== "hurt") {
    target = resolveXianshiStage({ ...target, isFighter: true }, { camera: stageCamera });
    const x = target.x + target.vecX * STEP;
    const vecX = Math.sign(target.vecX) * Math.max(0, Math.abs(target.vecX) - (target.dampingX || 0));
    target = guard.pollStockGuard({ ...target, x, vecX, grounded: !target.inAir }, { down: s });
    if (animation) target = guard.stepStockGuardAnimation(target, { down: s });
  } else {
    const old = target;
    target = stepStockNarutoJ1Hurt(target, animation);
    if (guard && old.pose === "hurt" && target.pose === "idle") {
      target = guard.createStockGuard({ ...target, energy: old.energy }, { freshIdle: true });
    }
  }
  if (!used && action.readStockJAction(attacker, { attack: j, j }, {
    enabled: true, grounded: !attacker.inAir, alive: true, catch1Granted: true,
    attackerBody: bodyBounds(attacker), targetBody: bodyBounds(target),
    targetY: target.y, targetActionState: target.actionState ?? 0,
  }) === ATTACK) {
    attacker = action.enterStockJAction(attacker);
    used = true;
    admitted = true;
  }
  if (chain && chain.readStockJChainAction(attacker, { attack: j }, {
    grounded: !attacker.inAir, alive: true,
  }) === "砍2") {
    attacker = chain.enterStockJChainAction(attacker);
    admittedJ2 = true;
  }
  if (attacker.pose === "attack") {
    attacker = attacker.actionLabel === "砍2" ? chain.advanceStockJChainAction(attacker, { animation }) :
      action.advanceStockJAction(attacker, { animation });
  }
  const attackerHit = combatant(attacker);
  const victim = combatant(target, true);
  let hit;
  if (guard && target.actionState === 20) {
    const receipt = guard.resolveStockGuardContact({ animationTick: animation, attacker: attackerHit, victim: target });
    if (receipt?.kind === "block") {
      const guarded = guard.applyStockGuardContact(target, receipt);
      if (guarded) {
        contact = Object.freeze({ ...receipt, id: receipt.hitVO.id, hitType: receipt.hitVO.hitType });
        target = guarded;
        freeze = 3;
      }
    } else if (receipt?.kind === "unblocked") {
      const hitVO = receipt.hitVO;
      hit = { ...receipt, rawDamage: hitVO.power, hpBefore: target.hp, hpAfter: Math.max(0, target.hp - hitVO.power),
        hurtVelocity: Object.freeze({ x: hitVO.hitx * attacker.facing, y: hitVO.hity }) };
    }
  } else {
    hit = attacker.actionLabel === "砍2" && chain?.resolveSecondJ
      ? chain.resolveSecondJ({ animationTick: animation, attacker: attackerHit, victim })
      : target.pose !== "hurt" ? resolveStockFirstJContact({ animationTick: animation, attacker: attackerHit, victim }) : null;
  }
  if (hit) {
    contact = Object.freeze({ ...hit, id: hit.hitVO.id, hitType: hit.hitVO.hitType, gapBefore: victim.hitGap });
    target = { ...target, hp: hit.hpAfter, frame: 1033, pose: "hurt", hurtAge: 0,
      hurtHold: Math.max(4, Math.round(hit.hitVO.hurtTime / 1000 * 30) + 3),
      actionState: 21, actionLabel: "被打", vecX: hit.hurtVelocity.x, vecY: hit.hurtVelocity.y };
    freeze = 3;
  }

  return { ...state, attacker, target, used, freeze, contact, admitted, admittedJ2 };
}
