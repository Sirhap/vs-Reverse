import * as ichigoJ from "./stock-j-action.mjs";
import * as ichigoChain from "./stock-j-chain-action.mjs";
import * as guard from "./stock-guard.mjs";
import { createStockWalk, advanceStockWalkPosition } from "./stock-walk.mjs";
import { createJumpPreviewState, jumpPreviewDrawable, stepJumpPreview } from "./jump-preview-state.mjs";
import { DEFAULT_STAGE_SPEED_PLUS, resolveXianshiStage } from "./xianshi-stage.mjs";

const idleLabel = "站立";
const attackLabel = "砍1";
const primaryStop = { vecX: 0, vecY: 0 };

export function createLocalStockActor(id, position) {
  const current = createStockWalk(id, position);
  return { ...current, slot: position.slot, hp: 1000, energy: 100, actionState: 0,
    cachedBodyFrame: 1, actionLabel: idleLabel, alive: true, grounded: true,
    active: "move", move: createJumpPreviewState(current), idleFrame: 2, justDefenseFrames: 0, attackEvent: null };
}

function neutralActor(actor, animation) {
  const current = createStockWalk(actor.id, { x: actor.x, y: actor.y, facing: actor.facing });
  return { ...actor, ...current, ...primaryStop, grounded: true, active: "move",
    move: createJumpPreviewState(current), actionState: 0, cachedBodyFrame: 1,
    actionLabel: idleLabel, idleFrame: animation ? 3 : 2, justDefenseFrames: 6, attackEvent: null };
}

function bakeMove(actor, moved, animation) {
  const { actor: displayActor, evidence } = moved;
  const frame = displayActor.frame;
  const idleFrame = displayActor.pose === "idle" ? actor.pose !== "idle"
    ? animation ? 3 : 2 : animation ? (actor.idleFrame % 12) + 1 : actor.idleFrame : actor.idleFrame;
  return { ...actor, ...displayActor, move: moved, cachedBodyFrame: animation ? frame :
    actor.cachedBodyFrame, actionLabel: displayActor.pose === "idle" ? idleLabel :
    displayActor.pose === "walk" ? "走" : "跳", actionState: evidence.action ?? 0,
    grounded: !displayActor.inAir, idleFrame,
    justDefenseFrames: displayActor.pose === "idle" && actor.pose !== "idle" ? 6 : Math.max(0, (actor.justDefenseFrames ?? 0)-1),
    attackEvent: null };
}

function stageCamera(camera) {
  return { zoom: camera.zoom, autoZoomMin: 1, screenRect: camera.targetRect };
}

function decay(v, d) {
  return Math.sign(v) * Math.max(0, Math.abs(v) - Math.max(0,d));
}

function stockAttack(args, maybeNaruto) {
  const { actor, sample, animation } = args;
  if (actor.id === "ichigo") {
    const next = ichigoChain.readStockJChainAction(actor, sample, { alive: true, grounded: actor.grounded }) === "砍2"
      ? ichigoChain.enterStockJChainAction(actor) : actor;
    const advanced = next.actionLabel === "砍2"
      ? ichigoChain.advanceStockJChainAction(next, { animation })
      : ichigoJ.advanceStockJAction(next, { animation });
    return { ...advanced, attackEvent: next === actor ? null : 144 };
  }
  if (!maybeNaruto) throw new TypeError("Naruto attack cannot run without an approved controller");
  return { ...maybeNaruto.advanceNarutoJ1Action(actor, { animation }), attackEvent: null };
}

/** Create the source control adapter for the signed role capabilities.
 * Narrowly supports actual source idle/walk/first jump, grounded J, Naruto
 * block and normal hurt. Never paints a state the asset catalog didn't admit. */
export function makeLocalStockStep({ narutoJ = null, capabilities }) {
  return (actor, opponent, sample, context) => {
    const { animation, camera, tick } = context;
    const accepted = capabilities[actor.slot];
    const fixed = resolveXianshiStage({ ...actor, isFighter: true }, { camera: stageCamera(camera) });
    const moved = advanceStockWalkPosition(fixed);
    const grounded = !moved.inAir;
    const now = { ...moved, grounded, attackEvent: null };

    if (actor.active === "hurt") {
      const hurtAge = actor.hurtAge + Number(animation);
      if (hurtAge > actor.hurtHold) return neutralActor(now, animation);
      const frame = (actor.id === "ichigo" ? 777 : 1033) + Math.min(hurtAge, 7);
      return { ...now, frame, hurtAge, actionState: 21, actionLabel: "被打",
        vecX: decay(now.vecX, 0.1), hitGap: Math.max(0, 4 - hurtAge),
        cachedBodyFrame: animation ? frame : now.cachedBodyFrame };
    }

    if (actor.active === "attack") {
      const next = stockAttack({
        actor: now,
        sample: accepted.includes("ground-j2") ? sample : {},
        animation,
      }, narutoJ);
      return next.pose === "idle" ? neutralActor(next, animation) :
        { ...next, active: "attack", cachedBodyFrame: animation ? next.frame : now.cachedBodyFrame };
    }

    // Only the grounded branch can begin a normal attack/guard. Existing
    // natural K animation, including landing, retains ownership until idle.
    const free = !actor.move.jumpState && grounded;
    if (free && accepted.includes("ground-j1") && sample.attack && !sample.up && !sample.down && !sample.jump) {
      const api = actor.id === "ichigo" ? ichigoJ : narutoJ;
      const read = actor.id === "ichigo" ? api?.readStockJAction : api?.readNarutoJ1Action;
      const enter = actor.id === "ichigo" ? api?.enterStockJAction : api?.enterNarutoJ1Action;
      if (read?.(now, sample, { alive: true, grounded, enabled: true,
      ...(actor.slot==="p2"&&context.cpuP2CatchVerified?{catchBuffered:false}:{}) }) === attackLabel) {
        const entered = enter(now);
        const next = stockAttack({ actor: entered, sample: {}, animation }, narutoJ);
        return { ...next, active: "attack", cachedBodyFrame: animation ? next.frame : now.cachedBodyFrame,
          attackEvent: actor.id === "ichigo" ? 127 : 128 };
      }
    }

    if (actor.active === "guard" || (free && actor.id === "naruto" && accepted.includes("guard") && sample.down && !sample.jump)) {
      const seed = actor.active === "guard" ? now :
        { ...now, ...guard.createStockGuard(now), justDefenseFrames: now.justDefenseFrames ?? 0 };
      const base = { ...seed, vecX: decay(seed.vecX, seed.dampingX ?? 0), grounded };
      const polled = guard.pollStockGuard(base, sample);
      const next = animation ? guard.stepStockGuardAnimation(polled, sample) : polled;
      return next.pose === "idle" ? neutralActor(next, animation) :
        { ...next, active: "guard", cachedBodyFrame: animation ? next.frame : now.cachedBodyFrame };
    }

    // The jump/world adapter spends movement itself. Reconcile the previous
    // post-body-push x/y without spending this callback's vectors twice.
    const priorMove = { ...actor.move, actor: { ...actor.move.actor, x: actor.x, y: actor.y },
      jumpState: actor.move.jumpState ? { ...actor.move.jumpState, x: actor.x, y: actor.y } : null };
    const next = stepJumpPreview(priorMove, sample, { world: tick, animation, targetX: opponent.x,
      camera: stageCamera(camera), enabled:context.actionEnabled!==false, jumpEnabled: accepted.includes("jump") });
    return bakeMove(actor, next, animation);
  };
}

export function localStockDrawable(actor) {
  if (actor.active === "move") return { ...jumpPreviewDrawable(actor.move, actor.idleFrame), x: actor.x, y: actor.y };
  const timeline = actor.active === "attack" && actor.actionLabel === "砍2" ? "chain" : actor.active;
  return { ...actor, timeline, visualFrame: actor.frame };
}

export function applyLocalStockHurt(actor, hit) {
  const frame = actor.id === "ichigo" ? 777 : 1033;
  return { ...actor, hp: hit.hpAfter, actionState: 21, actionLabel: "被打", active: "hurt",
    pose: "hurt", frame, cachedBodyFrame: null, hurtAge: 0, hitGap: 4,
    hurtHold: Math.max(4, Math.round(hit.hitVO.hurtTime / 1000 * 30) + 3),
    vecX: hit.hurtVelocity.x, vecY: hit.hurtVelocity.y };
}
