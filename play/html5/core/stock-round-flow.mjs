// BVN 3.3 fight UI BinaryData #226 -> game_start_mc #194 and nummc #162.
// This kernel starts at FightUI.showStart, after any first-round intro.
// Drivers supply real GameUI animation and native child-timeline callbacks;
// no countdown, timer scheduling, art, character intro, or result is generated.

const NUMBER = Object.freeze({
  1: Object.freeze({ start: 10, soundFrame: 16, soundId: 150, stop: 17 }),
  2: Object.freeze({ start: 27, soundFrame: 33, soundId: 153, stop: 34 }),
  3: Object.freeze({ start: 44, soundFrame: 50, soundId: 156, stop: 51 }),
  4: Object.freeze({ start: 61, soundFrame: 66, soundId: 159, stop: 67 }),
});
const ROOT = Object.freeze({
  start: 10, final: 95, finalJumpLabel: 140,
  numberInitial: 27, numberReset: 28, fightIn: 55, fight: 58, complete: 88,
});
const rootSound = Object.freeze({ 12: 143, 58: 165, 97: 172 });

export const STOCK_ROUND_FLOW_SOURCE = Object.freeze({
  sourceSha256: "5f0f85cb7ef3b7b03864c316e4522a42e14164457e07785ed671c4777239e010",
  binaryDataId: 226, hudSymbol: 195, rootSymbol: 194, numberSymbol: 162,
  rootY: -50, normalUiFps: 30, nativeChildDefaultFps: 60,
  root: ROOT, rootSound, number: NUMBER,
});

const owned = new WeakSet();
function own(state) {
  const value = Object.freeze(state);
  owned.add(value);
  return value;
}
function check(state) {
  if (!owned.has(state)) throw new TypeError("expected a stock round-flow state");
}
function receipt(state, events = []) {
  return Object.freeze({ state, events: Object.freeze(events.map(Object.freeze)) });
}

/** Enter exact showStart label and lock actions, HP loss and battle time. */
export function createStockRoundFlow({ round = 1 } = {}) {
  if (!Number.isInteger(round) || round < 1 || round > 0x7fffffff) throw new RangeError("invalid source round");
  const variant = round < 5 ? "normal" : "final";
  return own({
    round, variant, rootFrame: variant === "normal" ? ROOT.start : ROOT.final,
    numberFrame: null, numberPlaying: false, completePending: false, opened: false,
  });
}

/**
 * One actual GameUI.renderAnimate, before the world update. This divider is
 * separate from fighter simulation and can still run on a frozen world wall.
 * F140 is displayed for its own callback; its label jumps on the next update.
 */
export function advanceStockRoundUi(state, { uiAnimation = true } = {}) {
  check(state);
  if (!uiAnimation || state.opened || state.completePending) return receipt(state);
  const rootFrame = state.rootFrame === ROOT.finalJumpLabel ? ROOT.fightIn : state.rootFrame + 1;
  let { numberFrame, numberPlaying } = state;
  const events = [];
  if (rootFrame === ROOT.numberInitial || rootFrame === ROOT.numberReset) {
    // Both source frame scripts really call gotoAndPlay; F28 does not merely
    // keep advancing from F27. This does not change native child cadence.
    numberFrame = NUMBER[state.round].start;
    numberPlaying = true;
    events.push({ type: "number-play", rootFrame, frame: numberFrame, label: "r" + state.round });
  } else if (rootFrame === ROOT.fightIn) {
    numberFrame = null;
    numberPlaying = false;
    events.push({ type: "fight_in", rootFrame });
  } else if (rootFrame === ROOT.fight) {
    events.push({ type: "fight", rootFrame });
  } else if (rootFrame === ROOT.complete) {
    events.push({ type: "complete", rootFrame });
  }
  const soundId = rootSound[rootFrame];
  if (soundId !== undefined) events.push({ type: "sound", track: "root", sourceFrame: rootFrame, soundId });
  return receipt(own({
    ...state, rootFrame, numberFrame, numberPlaying, completePending: rootFrame === ROOT.complete,
  }), events);
}

/**
 * One actual native stage tick for the independently playing number child.
 * The caller orders this event relative to any same-wall root callback;
 * no simulated 30 Hz render step silently advances the 60 Hz number.
 */
export function advanceStockRoundNumber(state, { nativeAnimation = true } = {}) {
  check(state);
  if (!nativeAnimation || !state.numberPlaying || state.opened || state.completePending) return receipt(state);
  const spec = NUMBER[state.round];
  const numberFrame = state.numberFrame + 1;
  const events = numberFrame === spec.soundFrame ?
    [{ type: "sound", track: "number", sourceFrame: numberFrame, soundId: spec.soundId }] : [];
  return receipt(own({ ...state, numberFrame, numberPlaying: numberFrame < spec.stop }), events);
}

/**
 * Consume GameStartCtrl's completed showStart only after this wall's world
 * work. That wall never receives enabled inputs or a battle-clock decrement.
 * Set worldRan=false on a paused/frozen world, and startControllerReady=false
 * if the real 1v1 intro still reports an authored state-60 fighter/hold.
 */
export function finishStockRoundWorld(state, { worldRan = false, startControllerReady = true } = {}) {
  check(state);
  if (worldRan !== true || startControllerReady !== true || !state.completePending || state.opened) return receipt(state);
  return receipt(own({ ...state, completePending: false, opened: true }),
    [{ type: "round-open", rootFrame: ROOT.complete, appliesToNextWall: true }]);
}

/** Read paint/source slots and world gates without mutating any timeline. */
export function readStockRoundFlow(state) {
  check(state);
  const { round, variant, rootFrame, numberFrame, completePending, opened } = state;
  return Object.freeze({
    round, variant, rootFrame, numberFrame, rootY: STOCK_ROUND_FLOW_SOURCE.rootY,
    rootIntentionalBlank: rootFrame === ROOT.finalJumpLabel || rootFrame === ROOT.complete,
    startComplete: completePending || opened,
    starting: !opened, actionEnabled: opened, timerEnabled: opened, allowLoseHP: opened,
  });
}
