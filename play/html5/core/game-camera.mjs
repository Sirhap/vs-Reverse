// BVN 3.3 dual-fighter camera geometry. Source: GameCamera.as, GameState.as
// (initCamera, render), GameConfig.as (GAME_SIZE, FPS_GAME, SPEED_PLUS_DEFAULT).
// Call step once per original game-render callback (60 Hz by default), not
// once per fighter animation callback or variable-rate browser paint.

export const BATTLE_CAMERA_VIEWPORT = Object.freeze({ width: 800, height: 600 });
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = BATTLE_CAMERA_VIEWPORT;
const ZOOM_MIN = 1;
const ZOOM_MAX = 2.5;
const BOUNDS_Y = -1000;

function clamp(value, min, max) {
  // The original checks lower and upper bounds in sequence, even when a
  // narrow stage makes upper < lower. Do not reorder or widen the bounds.
  return Math.min(Math.max(value, min), max);
}

function targetRect(stageWidth, stageHeight, zoom, x, y) {
  const width = SCREEN_WIDTH / zoom;
  const height = SCREEN_HEIGHT / zoom;
  return {
    x: clamp(x, 0, stageWidth - width),
    y: clamp(y, BOUNDS_Y * zoom, stageHeight - height),
    width,
    height,
  };
}

function toward(old, next, tweenDivisor) {
  return tweenDivisor > 1 ? old + (next - old) / tweenDivisor : next;
}

function number(value, name) {
  if (!Number.isFinite(value)) throw new TypeError(`${name} must be finite`);
  return value;
}

/**
 * Stage width is the authored map layer width, not its fighter collision
 * boundary. mapBottom/playerBottom are the normalized map marker coordinates.
 * rect is the smoothed world-space scrollRect; targetRect is the no-tween
 * rectangle. The initial returned rect has not yet been applied to the stage.
 */
export function createBattleCamera({
  stageWidth,
  stageHeight = SCREEN_HEIGHT,
  mapBottom = SCREEN_HEIGHT,
  playerBottom,
  fps = 60,
}) {
  if (number(stageWidth, "stageWidth") <= 0 || number(stageHeight, "stageHeight") <= 0 ||
      number(fps, "fps") <= 0) {
    throw new RangeError("stage dimensions and camera fps must be positive");
  }
  const offsetY = number(mapBottom, "mapBottom") - number(playerBottom, "playerBottom");
  // tweenSpd is int in the AS3, including the integer conversion at 30 Hz.
  const tweenDivisor = (2.5 / (30 / fps)) >> 0;
  const zoom = 2;
  const target = targetRect(stageWidth, stageHeight, zoom, -(stageWidth / 2 * 2 - 350), -(mapBottom - 200));

  // initialize: setZoom alters the target only, setX/Y tween from zero, and
  // updateNow returns from render before any fighter focus has been assigned.
  return {
    stageWidth,
    stageHeight,
    offsetY,
    tweenDivisor,
    zoom,
    scale: 1,
    targetRect: target,
    rect: {
      x: toward(0, target.x, tweenDivisor),
      y: toward(0, target.y, tweenDivisor),
      width: SCREEN_WIDTH,
      height: SCREEN_HEIGHT,
    },
    applied: false,
  };
}

/**
 * Advance the dual-camera using the two actual fighter display anchors.
 * Coordinates are in map space, before camera transforms or CSS scaling.
 * Neither the supplied camera state nor the fighter snapshots are mutated.
 */
export function stepBattleCamera(camera, p1, p2) {
  const left = Math.min(number(p1.x, "p1.x"), number(p2.x, "p2.x"));
  const right = Math.max(p1.x, p2.x);
  const top = Math.min(number(p1.y, "p1.y"), number(p2.y, "p2.y"));
  const bottom = Math.max(p1.y, p2.y);
  const dx = right - left;
  const dy = bottom - top;
  // Division by zero deliberately yields Infinity, then the other axis or
  // the max zoom wins, just as in GameCamera.renderTwo/renderAutoZoom.
  const zoom = clamp(Math.min(SCREEN_WIDTH / dx * 0.8, SCREEN_HEIGHT / dy * 0.8), ZOOM_MIN, ZOOM_MAX);
  return stepFocus(camera,left+dx/2,top+dy/2,zoom);
}

/** Original GameState.cameraFocusOne: one display anchor, not two colocated fighters. */
export function stepBattleCameraOne(camera,actor) {
  return stepFocus(camera,number(actor.x,"actor.x"),number(actor.y,"actor.y"),3.5);
}
function stepFocus(camera,x,y,zoom) {
  const target=targetRect(camera.stageWidth,camera.stageHeight,zoom,
    x-SCREEN_WIDTH/2/zoom,y-(SCREEN_HEIGHT/2/zoom+camera.offsetY));
  const { rect, tweenDivisor } = camera;
  const zoomChanged = camera.scale !== zoom;
  const scale = zoomChanged ? toward(camera.scale, zoom, tweenDivisor) : camera.scale;
  return {
    ...camera,
    zoom,
    scale,
    targetRect: target,
    rect: {
      x: toward(rect.x, target.x, tweenDivisor),
      y: toward(rect.y, target.y, tweenDivisor),
      // AS3 uses +1 then >>0, and updates these only if renderZoom runs.
      width: zoomChanged ? (SCREEN_WIDTH / scale + 1) >> 0 : rect.width,
      height: zoomChanged ? (SCREEN_HEIGHT / scale + 1) >> 0 : rect.height,
    },
    applied: true,
  };
}
