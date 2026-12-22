// Native stage rules sourced from MapMain.as, FloorVO.as, and GameLogic.as.
// Authored values independently checked in ZIP222 assets/map/xianshi.swf:
// SHA-256 720f18dce91cf6aa588ec058abe68ef54367d04c39c10a88fc7d872e20c32b34.
// SWF translations and shape bounds are in twips; placement scale is 16.16.
const px = twips => twips / 20;
const fixedScale = fraction => fraction / 65536;
const stageHeight = 600;
const rawBottom = px(7903);
const yShift = stageHeight - rawBottom; // MapMain.initlize
const tileWidth = px(16500) * fixedScale(23608); // #25 scale; source rectangle #24
const makeFloor = (xTwips, yTwips) => {
  const xFrom = px(5) + px(xTwips); // floor container #26, then child #25
  return Object.freeze({ xFrom, xTo: xFrom + tileWidth, y: px(5747) + px(yTwips) + yShift });
};
const spawn = xTwips => Object.freeze({ x: px(xTwips), y: px(7300) + yShift });

export const XIANSHI_STAGE = Object.freeze({
  id: "xianshi",
  left: px(0),
  right: px(20000),
  bottom: rawBottom + yShift,
  playerBottom: px(7303) + yShift,
  // Keep the historically measured local #9 width for native camera input.
  // The placed affine extent is known, but the original Flash width getter's
  // numeric result after the placement has not been independently observed.
  stageWidth: px(19997),
  placedStageWidthEstimate: px(19997) * fixedScale(65539),
  stageHeight,
  p1pos: spawn(7482),
  p2pos: spawn(12742),
  floors: Object.freeze([makeFloor(0, 20), makeFloor(14245, 0)]),
});

export const DEFAULT_STAGE_SPEED_PLUS = 30 / 60; // GameConfig.SPEED_PLUS_DEFAULT

// FloorVO.hitTest: the entire perimeter is excluded, without epsilon rounding.
export function stageFloorHitTest(platform, x, y, thickness) {
  return y > platform.y - thickness && y < platform.y + thickness &&
    x > platform.xFrom && x < platform.xTo;
}

// MapMain.getFloorHitTest: authoring/display-list order, not nearest platform.
export function findStageFloor(stage, x, y, thickness) {
  return stage.floors.find(platform => stageFloorHitTest(platform, x, y, thickness)) ?? null;
}

// GameLogic.fixGameSpritePosition. Supply the camera's untweened target values
// (getZoom()/getScreenRect() default overloads), not its rendered viewport.
// With no camera snapshot this implements the authored wall clamp only.
export function constrainStagePosition(stage, actor, camera) {
  let { x, y, isTouchSide = false } = actor;
  const {
    vecX = 0, isFighter = false, allowCrossMapXY = false,
    allowCrossMapBottom = false,
  } = actor;

  if (!allowCrossMapXY) {
    const wallInset = 10;
    let minX = stage.left + wallInset;
    let maxX = stage.right - wallInset;
    if (isFighter && vecX !== 0 && camera && camera.zoom === camera.autoZoomMin) {
      const cameraMinX = camera.screenRect.x / camera.zoom + wallInset;
      const cameraMaxX = cameraMinX + camera.screenRect.width - wallInset;
      minX = Math.max(minX, cameraMinX);
      maxX = Math.min(maxX, cameraMaxX);
    }

    isTouchSide = false;
    if (x <= minX) {
      x = minX;
      isTouchSide = true;
    }
    if (x >= maxX) {
      x = maxX;
      isTouchSide = true;
    }
  }
  if (!allowCrossMapBottom && y > stage.bottom) y = stage.bottom;
  return { ...actor, x, y, isTouchSide };
}

// GameLogic.isInAir. platformContact is the per-actor cached FloorVO (or
// null); preserve this result for the next tick. It is intentionally not
// cleared in the rising, fast descent, or main-floor branches.
export function resolveStageFloor(stage, actor, {
  speedPlusDefault = DEFAULT_STAGE_SPEED_PLUS,
  speedPlus = speedPlusDefault,
} = {}) {
  const { x, y, vecY = 0, platformContact = null } = actor;
  const result = { ...actor, inAir: true, isTouchBottom: false, platformContact };
  if (vecY < 0) return result;
  if (y > stage.playerBottom - 12) {
    return { ...result, y: stage.playerBottom, inAir: false, isTouchBottom: true };
  }
  if (!(vecY < 5 * speedPlus)) return result;

  const thickness = 10 * speedPlusDefault;
  if (platformContact) {
    if (stageFloorHitTest(platformContact, x, y, thickness)) {
      return { ...result, y: platformContact.y, inAir: false };
    }
    // A stale cache excludes a different-platform hit until the next callback.
    return { ...result, platformContact: null };
  }
  const contact = findStageFloor(stage, x, y, thickness);
  return contact ? { ...result, y: contact.y, inAir: false, platformContact: contact } : result;
}

// GameMainLogicCtrler.renderGameSprite does position fixing and air detection
// before gravity, velocity integration, and renderAnimate. This does not
// advance any of those later steps or modify velocity.
export function resolveStagePosition(actor, {stage=XIANSHI_STAGE,...options}={}) {
  const fixed = constrainStagePosition(stage, actor, options.camera);
  return resolveStageFloor(stage, fixed, options);
}

export const resolveXianshiStage=resolveStagePosition;

// Separate source predicates used by such callers as Bullet and ghost step.
// Neither is equivalent to isTouchBottom (the result of isInAir).
export function isPastStagePlayerBottom(stage, y) {
  return y > stage.playerBottom;
}

export function isOutOfStageRange(stage, x, y) {
  return x > stage.right + 20 || x < stage.left - 20 || y > stage.bottom + 20;
}
