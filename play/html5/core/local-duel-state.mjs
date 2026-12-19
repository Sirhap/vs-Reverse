// Original-order local pair world shared by independent capabilities. Each
// actor controller receives exactly one sampled input and one world callback.
// Offscreen phase ordering is explicit so a second player's input is not
// processed as a follow-up to the first player's collision.
import { createBattleClock } from "./battle-clock.mjs";
import { createBattleCamera, stepBattleCamera } from "./game-camera.mjs";
import { XIANSHI_STAGE } from "./xianshi-stage.mjs";

const STAGE = XIANSHI_STAGE;
const emptyInput = Object.freeze({ left: false, right: false, up: false, down: false, jump: false, attack: false });

export function createLocalDuel({ createActor, fightTime = 60 }) {
  const p1 = createActor("ichigo", { ...STAGE.p1pos, facing: 1, slot: "p1" });
  const p2 = createActor("naruto", { ...STAGE.p2pos, facing: -1, slot: "p2" });
  return {
    p1, p2,
    camera: createBattleCamera({ stageWidth: STAGE.stageWidth, stageHeight: STAGE.stageHeight,
      mapBottom: STAGE.bottom, playerBottom: STAGE.playerBottom }),
    clock: createBattleClock({ fightTime }),
    tick: 0, outerTick: 0, animation: false, freeze: 0, phase: "battle", contacts: Object.freeze([]), result: null,
  };
}

/** Advance effect/thaw wall, camera, clock, both renders, body and then the
 * opposing contacts. The supplied hooks are trusted source-specific kernels.
 * No witness is written here; the browser publishes only after real paint. */
export function stepLocalDuel(state, inputs = [], world = {}) {
  const { stepActor, pushBodies, resolveContacts, starting = false, allowOrdinaryGroundKo = false } = world;
  if (typeof stepActor !== "function" || typeof pushBodies !== "function" ||
      typeof resolveContacts !== "function") throw new TypeError("duel needs all original world phases");
  const outerTick = state.outerTick + 1;
  if (state.phase !== "battle") return { ...state, outerTick, animation: false, contacts: Object.freeze([]) };
  const freeze = Math.max(0, state.freeze - 1);
  if (freeze > 0) return { ...state, outerTick, animation: false, freeze, contacts: Object.freeze([]) };
  const displayed = a => ({ x: a.renderX ?? a.x, y: a.renderY ?? a.y });
  const camera = stepBattleCamera(state.camera, displayed(state.p1), displayed(state.p2));
  const result = state.clock.tick({ p1Hp: state.p1.hp, p2Hp: state.p2.hp, starting, actionEnabled: !starting });
  if (result.timeOver) {
    return { ...state, outerTick, camera, animation: false, freeze: 0, phase: "time-over",
      contacts: Object.freeze([]), result: Object.freeze(result.timeOver) };
  }
  const tick = state.tick + 1;
  const context = Object.freeze({ camera, stage: STAGE, tick, outerTick, allowOrdinaryGroundKo, animation: result.animation });
  const a = stepActor(state.p1, state.p2, starting ? emptyInput : inputs[0] ?? emptyInput, context);
  const p1 = { ...a, renderX: a.x, renderY: a.y };
  // Original render P1 then P2; pair resolution still waits for both.
  const b = stepActor(state.p2, p1, starting ? emptyInput : inputs[1] ?? emptyInput, context);
  const p2 = { ...b, renderX: b.x, renderY: b.y };
  const pushed = starting ? { p1, p2 } : pushBodies(p1, p2, context);
  const pair = starting ? pushed : resolveContacts(pushed.p1, pushed.p2, context);
  return { ...state, tick, outerTick, camera, animation: result.animation, p1: pair.p1, p2: pair.p2,
    freeze: pair.freeze ?? 0, contacts: Object.freeze(pair.contacts ?? []),
    ...(pair.ko ? {phase:"ko-result",ko:pair.ko} : {}) };
}

/** Source time-over draw back: reset actors at actual stage births while
 * preserving the same GameCtrl clock divider and its residue. */
export function restartLocalDuelRound(state, { createActor, verifiedDraw = false, verifiedWinnerTransfer = false }) {
  if (!(state.phase === "time-over" || state.phase === "ko-result") ||
      (state.result?.outcome?.draw === true ? !verifiedDraw : !verifiedWinnerTransfer)) {
    throw new Error("Expected original time-over return event");
  }
  state.clock.nextRound();
  const reset = createLocalDuel({ createActor });
  return { ...reset, clock: state.clock, tick: state.tick, outerTick: state.outerTick };
}
