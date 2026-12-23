// Source mode-21 winner focus and common_ui transition timing. This layer
// only translates verified logic cues and timeline tags; no transition art,
// stage navigation, winner pose, KO, or synthetic title screen is supplied.
import { BATTLE_CAMERA_VIEWPORT, stepBattleCamera } from "./game-camera.mjs";

export const STOCK_WINNER_CAMERA_ZOOM = 3.5;
export const STOCK_SETTLEMENT_TRANSITION = Object.freeze({
  mainBinaryId: 225,
  sourceSha256: "c1f865c30b219b4b9687df32e7933fd1facf0bb8f6565101ba1ee550c260faf7",
  symbolId: 5, // linked class trans_mc, canonical CWS15 common_ui.swf
  incoming: Object.freeze({ label: "fadin", start: 10, stop: 26 }),
  outgoing: Object.freeze({ label: "fadout", start: 45, stop: 61 }),
});

const { width: SCREEN_W, height: SCREEN_H } = BATTLE_CAMERA_VIEWPORT;
const record = (previous, fields) => Object.freeze({ ...previous, ...fields });
const result = (state, events = []) => Object.freeze({ state, events: Object.freeze(events) });
const event = type => Object.freeze({ type });
const validFps = fps => Number.isInteger(fps) && fps > 0 && fps <= 0x7fffffff;

function gameFps(value) {
  if (!validFps(value)) throw new RangeError("positive original stage fps is required");
  return value;
}

function div(fps) {
  // GameCamera.tweenSpd is AS3 int.
  return (2.5 / (30 / fps)) >> 0;
}

function finitePoint(point) {
  return point && Number.isFinite(point.x) && Number.isFinite(point.y);
}

function scrollRect(rect) {
  return finitePoint(rect) && Number.isFinite(rect.width) && rect.width > 0 &&
    Number.isFinite(rect.height) && rect.height > 0;
}

function validCamera(camera) {
  return camera && scrollRect(camera.rect) && scrollRect(camera.targetRect) &&
    Number.isFinite(camera.stageWidth) && camera.stageWidth > 0 &&
    Number.isFinite(camera.stageHeight) && camera.stageHeight > 0 &&
    Number.isFinite(camera.offsetY) && Number.isFinite(camera.scale) && camera.scale > 0 &&
    Number.isFinite(camera.zoom) && camera.zoom > 0;
}

export function createStockSettlementCamera(camera, { fps = 60 } = {}) {
  if (!validCamera(camera)) throw new TypeError("expected an active original battle camera snapshot");
  return record({}, { camera, fps: gameFps(fps), focusSeat: null, scene: "battle" });
}

/**
 * Apply real stock-series-result events after the current camera step.
 * GameState.cameraFocusOne immediately calls setZoom (updates raw width/
 * height) but render/movement still wait another GameState render. Source
 * setup and return-select never force a visual cut to a dummy title.
 */
export function applyStockSettlementCameraCue(state, cue) {
  if (cue?.type === "select-built" && state.scene === "awaiting-select-build") {
    return record(state, { scene: "select-built" });
  }
  if (state.scene !== "battle") return state;
  if (cue?.type === "camera-focus-winner" && (cue.seat === 1 || cue.seat === 2)) {
    const camera=beginStockSingleFocus(state.camera,state.fps);
    return record(state, { camera, focusSeat: cue.seat });
  }
  if (cue?.type === "start-next-round") {
    // GameState.resetFight already publishes reset actor display anchors.
    // cameraResume changes focus/tween only, never snaps zoom/position.
    return record(state, {
      camera: record(state.camera, { tweenDivisor: div(state.fps) }), focusSeat: null,
    });
  }
  if (cue?.type === "return-select") {
    return record(state, { scene: "awaiting-select-build" });
  }
  return state;
}

export function beginStockSingleFocus(camera,fps=60){
    const zoom = STOCK_WINNER_CAMERA_ZOOM;
    return record(camera, {
      zoom, tweenDivisor: div(gameFps(fps)),
      targetRect: record(camera.targetRect, { width: SCREEN_W / zoom, height: SCREEN_H / zoom }),
    });
}

const clamp = (value, lower, upper) => Math.min(Math.max(value, lower), upper);
const toward = (old, next, divisor) => divisor > 1 ? old + (next - old) / divisor : next;

/**
 * One GameState.render before FightUI.render and actor world. The caller
 * supplies previous displayed anchors (not physical X pushed after render).
 * World freeze alone does not gate the camera; an explicit pause does.
 */
export function stepStockSettlementCamera(state, { p1, p2, paused = false } = {}) {
  if (paused || state.scene !== "battle") return state;
  const camera = state.camera;
  if (state.focusSeat === null) return record(state, { camera: stepBattleCamera(camera, p1, p2) });
  const point = state.focusSeat === 1 ? p1 : p2;
  return record(state,{camera:stepStockSingleFocus(camera,point)});
}

export function stepStockSingleFocus(camera,point){
  if (!finitePoint(point)) throw new TypeError("winner's actual display anchor is required");

  const { zoom, offsetY, stageWidth, stageHeight, tweenDivisor } = camera;
  const width = SCREEN_W / zoom;
  const height = SCREEN_H / zoom;
  // GameCamera.renderTwo() isn't entered with one focus. Fixed 3.5 ignores
  // its dual autoZoomMax=2.5; raw/painted geometry remains independent.
  const x = clamp(point.x - SCREEN_W / 2 / zoom, 0, stageWidth - width);
  const y = clamp(point.y - (SCREEN_H / 2 / zoom + offsetY), -1000 * zoom, stageHeight - height);
  const changed = camera.scale !== zoom;
  const scale = changed ? toward(camera.scale, zoom, tweenDivisor) : camera.scale;
  const rect = record(camera.rect, {
    x: toward(camera.rect.x, x, tweenDivisor), y: toward(camera.rect.y, y, tweenDivisor),
    width: changed ? (SCREEN_W / scale + 1) >> 0 : camera.rect.width,
    height: changed ? (SCREEN_H / scale + 1) >> 0 : camera.rect.height,
  });
  return record(camera, {
    targetRect: Object.freeze({ x, y, width, height }), rect, scale, applied: true,
  });
}

export function createStockResultTransition({ fps = 60, enabled = true } = {}) {
  return record({}, {
    fps: gameFps(fps), enabled: enabled === true,
    scene: "battle", direction: null, frame: null, divider: 0,
    attached: false, running: false, callbackPending: false,
  });
}

/**
 * Map source result commands to StateCtrl.transIn(back,false) or the next
 * GameStartCtrl.startNextRound transOut(null,true) callback. Character select
 * uses StateCtrl.clearTrans on build, NOT transOut and not a title transition.
 */
export function applyStockResultTransitionCue(state, cue) {
  if (cue?.type === "select-built" && state.scene === "awaiting-select-build") {
    return result(record(state, { scene: "select-built", attached: false }),
      state.attached ? [event("detach-transition")] : []);
  }
  if (state.scene !== "battle") return result(state);
  if (cue?.type === "return-select" && !(state.direction === "in" && state.callbackPending)) {
    return result(record(state, { scene: "awaiting-select-build" }));
  }
  if (cue?.type === "transition-in") {
    if (state.direction === "in") return result(state);
    if (!state.enabled) return result(state, [event("transition-complete")]);
    return result(record(state, {
      direction: "in", frame: STOCK_SETTLEMENT_TRANSITION.incoming.start, divider: 0,
      attached: true, running: true, callbackPending: true,
    }), [event("attach-transition")]);
  }
  if (cue?.type === "start-next-round" && !(state.direction === "in" && state.callbackPending)) {
    if (!state.enabled) return result(state);
    return result(record(state, {
      direction: "out", frame: STOCK_SETTLEMENT_TRANSITION.outgoing.start, divider: 0,
      attached: true, running: true, callbackPending: true,
    }), state.attached ? [] : [event("attach-transition")]);
  }
  return result(state);
}

/**
 * One source GameRender callback for TransUI. At 60 FPS the first F10→F11
 * occurs on its second callback. The physical stop-label frame is visible
 * for a separate 30 Hz tick BEFORE its callback fires. This is independent
 * of the fighter-world/animation clock and has no invented wall timer.
 */
export function advanceStockResultTransition(state, { renderEnabled = true } = {}) {
  if (!renderEnabled || !state.running) return result(state);
  const gap = Math.ceil(state.fps / 30) - 1;
  if (state.divider < gap) return result(record(state, { divider: state.divider + 1 }));
  const terminal = state.direction === "in" ? STOCK_SETTLEMENT_TRANSITION.incoming.stop : STOCK_SETTLEMENT_TRANSITION.outgoing.stop;
  if (state.frame !== terminal) return result(record(state, { divider: 0, frame: state.frame + 1 }));
  if (!state.callbackPending) return result(record(state, { divider: 0, running: false }));
  if (state.direction === "in") {
    // StateCtrl.transIn(...,false) retains the overlay at terminal frame.
    return result(record(state, { divider: 0, callbackPending: false }), [event("transition-complete")]);
  }
  // transOut(null,true) creates a non-null removeSelf callback. Retain
  // TransUI.render until it observes the same terminal again and unregisters.
  return result(record(state, { divider: 0, callbackPending: false, attached: false }),
    [event("detach-transition")]);
}
