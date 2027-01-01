import {narutoTrainingThrow1Body} from "./stock-naruto-training-throw1.mjs";
import {stockFighterHpLimit} from "./stock-fighter-life.mjs";
// First-form BVN 3.3 砍1 only. Verified against canonical ZIP222 SWF display
// lists and first-form MainTimeline.as. The independent source fixture lives
// in tests, not in the browser dependency graph.
const label = "砍1";
const standing = "站立";
const fixed = 65536;
const twips = 20;
const shapeW = 1319;
const shapeH = 810;

function stockProfile({
  actorSymbol, outer, start, end, firstActive, lastActive, hitMatrix,
  idleMatrix, firstBodyMatrix, lastBodyMatrix, tailBodyStart, power, hitType, hitx,
}) {
  // The original marker's inner shape starts at the origin and has the
  // identity transform. Compose its parent and outer F2 "mc" placements.
  const [oa, od, ox, oy] = outer;
  const bounds = ([a, d, x, y]) => Object.freeze({
    x: (ox + oa * x / fixed) / twips,
    y: (oy + od * y / fixed) / twips,
    width: oa * a * shapeW / (fixed * fixed * twips),
    height: od * d * shapeH / (fixed * fixed * twips),
  });
  const idle = Object.freeze({ body: bounds(idleMatrix), attack: null });
  const firstBody = bounds(firstBodyMatrix);
  const lastBody = bounds(lastBodyMatrix);
  const attack = bounds(hitMatrix);
  const frames = new Map([[1, idle]]);
  for (let frame = start; frame <= end; frame++) {
    frames.set(frame, Object.freeze({
      body: frame < tailBodyStart ? firstBody : lastBody,
      attack: frame >= firstActive && frame <= lastActive ? attack : null,
    }));
  }
  return Object.freeze({
    actorSymbol,
    frames,
    hitVO: Object.freeze({
      id: "k1", power, hitType, hitx, hity: 0, hurtTime: 300, hurtType: 0, isBreakDef: false,
    }),
  });
}

const profiles = Object.freeze({
  ichigo: stockProfile({
    actorSymbol: 642, outer: [65536, 65536, 20, -479],
    start: 127, end: 138, firstActive: 131, lastActive: 132,
    hitMatrix: [62403, 45476, -392, -201], idleMatrix: [19817, 72356, -231, -406],
    firstBodyMatrix: [19817, 72356, -231, -406], lastBodyMatrix: [19817, 72356, -231, -406],
    tailBodyStart: 139, power: 40, hitType: 1, hitx: 3,
  }),
  naruto: stockProfile({
    actorSymbol: 737, outer: [65536, 65582, -13, -478],
    start: 128, end: 139, firstActive: 132, lastActive: 133,
    hitMatrix: [38192, 40426, 93, -416], idleMatrix: [26443, 72356, -245, -416],
    firstBodyMatrix: [26944, 72356, -205, -416], lastBodyMatrix: [25460, 72356, -136, -416],
    tailBodyStart: 133, power: 20, hitType: 2, hitx: 2,
  }),
});

function profileFor(fighterId) {
  return typeof fighterId === "string" && Object.hasOwn(profiles, fighterId) ? profiles[fighterId] : null;
}

/** Authored actor-local, right-facing bounds; null outside the verified slice. */
export function readStockFirstJFrame(fighterId, frame) {
  return profileFor(fighterId)?.frames.get(frame) ?? null;
}

/** Shared source HitVO, without granting ordinary hurt authority. */
export function readStockFirstJHitVO(fighterId) {
  return profileFor(fighterId)?.hitVO ?? null;
}

function sampledActor(actor) {
  if (!actor || actor.grounded !== true || actor.alive !== true ||
      (actor.facing !== 1 && actor.facing !== -1) ||
      !Number.isFinite(actor.x) || !Number.isFinite(actor.y)) return null;
  const role = profileFor(actor.fighterId);
  if (!role || actor.actorSymbol !== role.actorSymbol) return null;
  // Naruto #737: F35–48 use the same authored bdmn placement as idle.
  // Only sample the target after dashStop has restored hurt permission.
  if (actor.fighterId==="naruto" && actor.dashCrossProof===true && actor.active==="dash" &&
      actor.frame>=44 && actor.frame<=48 && actor.cachedBodyFrame===actor.frame &&
      actor.actionState===0 && actor.isCross===false && actor.isAllowBeHit===true)
    return {role,frame:role.frames.get(1)};
  const frame = role.frames.get(actor.frame);
  if (!frame) return null;
  if (actor.frame === 1
    ? actor.actionState !== 0 || actor.actionLabel !== standing
    : actor.actionState !== 10 || actor.actionLabel !== label) return null;
  return { role, frame };
}

function worldRect(local, { x, y, facing }) {
  // FighterCtrler.getCurrentRect: mirror the left bound, then subtract width.
  const left = local.x * facing + x - (facing < 0 ? local.width : 0);
  const top = local.y + y;
  const right = left + local.width;
  const bottom = top + local.height;
  if (![left, top, right, bottom].every(Number.isFinite) || !(right > left && bottom > top)) return null;
  return { left, top, right, bottom };
}

function intersection(a, b) {
  if (!a || !b) return null;
  const x = Math.max(a.left, b.left);
  const y = Math.max(a.top, b.top);
  const width = Math.min(a.right, b.right) - x;
  const height = Math.min(a.bottom, b.bottom) - y;
  // GameMainLogicCtrler.getHitObj uses Rectangle.intersection().isEmpty().
  return width > 0 && height > 0 ? Object.freeze({ x, y, width, height }) : null;
}

/**
 * Resolve one opposing pair after actor animation/geometry updates. The caller
 * owns admission to the genuine scene and is responsible for sourcing opponent
 * snapshots, live canBeHit, and animationTick from the original-order world step.
 * Only base-power, no-reduction, unguarded grounded damage is admitted. This pure
 * function does not mutate HP, arbitrate trades, apply hurt, or control hitstop.
 */
export function resolveStockFirstJContact(input) {
  const { animationTick, attacker, victim, allowLivingZeroHp = false } = input ?? {};
  if (animationTick !== true || attacker === victim) return null;
  const source = sampledActor(attacker);
  const throwBody=allowLivingZeroHp===true?narutoTrainingThrow1Body(victim):null;
  const target=sampledActor(victim)??(throwBody?{frame:{body:throwBody}}:null);
  if (!source?.frame.attack || !target || attacker.powerRate !== 1 ||
      victim.canBeHit !== true || victim.defending !== false ||
      victim.steel !== false || victim.hurtOverride !== false ||
      victim.defenseRate !== 1 || victim.flatDefense !== 0 || victim.hpMax !== stockFighterHpLimit(victim) ||
      !Number.isFinite(victim.hp) || victim.hp < 0 || (victim.hp === 0 && allowLivingZeroHp !== true) ||
      victim.hp > victim.hpMax) return null;

  const hitRect = intersection(worldRect(source.frame.attack, attacker), worldRect(target.frame.body, victim));
  if (!hitRect) return null;
  const hitVO = source.role.hitVO;
  const hpAfter = Math.max(0, victim.hp - hitVO.power);
  return Object.freeze({
    hitVO,
    hitRect,
    hitCenter: Object.freeze({ x: hitRect.x + hitRect.width / 2, y: hitRect.y + hitRect.height / 2 }),
    rawDamage: hitVO.power,
    hpBefore: victim.hp,
    hpAfter,
    hpLost: victim.hp - hpAfter,
    hurtVelocity: Object.freeze({ x: hitVO.hitx * attacker.facing, y: hitVO.hity }),
  });
}
