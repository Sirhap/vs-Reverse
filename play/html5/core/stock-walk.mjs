// BVN 3.3, stock first forms, classic held-direction walking on the ground.
// Original order: GameMainLogicCtrler.as:276–298 (clamp/ground, render, animate),
// BaseGameSprite.as:233–242,250–260,351–390 (spend previous raw velocity),
// FighterMcCtrler.as:764–777,831–850,1224–1269 (write next velocity/facing).
// Master clock is normally 60 Hz; GameCtrl.as:523–527,561–581 interleaves the
// 30 Hz FighterMC.as:138–152 timeline only after that callback's input poll.

export const STOCK_WALK_SPEED_PLUS = 30 / 60;
const IDLE_ROOT_FRAME = 1;
const WALK_ROOT_FRAME = 10;

// Pinned canonical CWS DefineSprite #642 (一护全动作_1) / #737 (鸣人全动作_1)
// FrameLabel tags verify 站立 F1 and 走 F10 for both first forms. Source AS3
// MainTimeline.frame2 sets the raw speeds below. Each loop-control frame
// immediately goes back to F10 and must not be selected as a visible cel.
export const STOCK_WALK_PROFILES = Object.freeze({
  kenshin_bdz:Object.freeze({speed:14,sprite:1411,walkStart:10,loopFrame:23,stopFrame:22,footstepFrames:Object.freeze([])}),
  kenshin:Object.freeze({speed:12,sprite:618,walkStart:10,loopFrame:21,stopFrame:20,footstepFrames:Object.freeze([])}),
  ichigo_neixu_wanjie:Object.freeze({speed:11,sprite:1055,walkStart:10,loopFrame:19,footstepFrames:Object.freeze([11,15])}),
  ichigo_neixu:Object.freeze({speed:9,sprite:729,walkStart:10,loopFrame:26,footstepFrames:Object.freeze([12,20])}),
  ichigo_xuhua:Object.freeze({speed:14,sprite:2310,walkStart:10,loopFrame:18,footstepFrames:Object.freeze([11,15])}),
  ichigo_xuhua_half:Object.freeze({speed:12,sprite:1855,walkStart:10,loopFrame:18,footstepFrames:Object.freeze([11,15])}),
  ichigo_wanjie:Object.freeze({speed:12,sprite:1168,walkStart:10,loopFrame:18,footstepFrames:Object.freeze([11,15])}),
  ichigo_zero:Object.freeze({speed:7,sprite:270,walkStart:10,loopFrame:26,footstepFrames:Object.freeze([12,20])}),
  madara:Object.freeze({speed:14,sprite:906,walkStart:10,loopFrame:17,footstepFrames:Object.freeze([11,14])}),
  byakuya_wanjie:Object.freeze({speed:13,sprite:1054,walkStart:10,loopFrame:17,footstepFrames:Object.freeze([])}),
  kakashi_sw:Object.freeze({speed:12,sprite:551,walkStart:10,loopFrame:26,footstepFrames:Object.freeze([12,20])}),
  soifon:Object.freeze({speed:12,sprite:492,walkStart:10,loopFrame:26,footstepFrames:Object.freeze([13,16,20,24])}),
  ulquiorra_guiren:Object.freeze({speed:14,sprite:814,walkStart:10,loopFrame:20,footstepFrames:Object.freeze([])}),
  ulquiorra:Object.freeze({speed:12,sprite:373,walkStart:10,loopFrame:17,stopFrame:16,footstepFrames:Object.freeze([])}),
  mayuri:Object.freeze({speed:6,sprite:474,walkStart:10,loopFrame:27,footstepFrames:Object.freeze([14,22])}),
  byakuya:Object.freeze({speed:10,sprite:640,walkStart:10,loopFrame:27,footstepFrames:Object.freeze([12,21])}),
  kenpachi:Object.freeze({speed:10,sprite:503,walkStart:10,loopFrame:19,footstepFrames:Object.freeze([12,16])}),
  aizen:Object.freeze({speed:13,sprite:638,walkStart:10,loopFrame:27,footstepFrames:Object.freeze([])}),
  didala:Object.freeze({speed:10,sprite:524,walkStart:10,loopFrame:27,footstepFrames:Object.freeze([14,22])}),
  grimmjow:Object.freeze({speed:12,sprite:515,walkStart:10,loopFrame:18,footstepFrames:Object.freeze([11])}),
  ikkaku:Object.freeze({speed:11,sprite:437,walkStart:10,loopFrame:22,footstepFrames:Object.freeze([12,18])}),
  toushirou:Object.freeze({speed:8,sprite:612,walkStart:10,loopFrame:27,footstepFrames:Object.freeze([13,20])}),
  toushirou_wanjie:Object.freeze({speed:10,sprite:894,walkStart:10,loopFrame:15,footstepFrames:Object.freeze([12])}),
  yin:Object.freeze({speed:10,sprite:435,walkStart:10,loopFrame:23,footstepFrames:Object.freeze([14,19])}),
  orihime:Object.freeze({speed:6.5,sprite:503,walkStart:10,loopFrame:26,footstepFrames:Object.freeze([13,21])}),
  naruto_sw:Object.freeze({speed:10,sprite:1858,walkStart:10,loopFrame:26,footstepFrames:Object.freeze([18,24])}),
  naruto_yw:Object.freeze({speed:10,sprite:1302,walkStart:10,loopFrame:26,footstepFrames:Object.freeze([18,22])}),
  obito:Object.freeze({speed:12,sprite:449,walkStart:10,loopFrame:30,footstepFrames:Object.freeze([13,22])}),
  renji:Object.freeze({speed:8,sprite:696,walkStart:10,loopFrame:27,footstepFrames:Object.freeze([12,20])}),
  chad:Object.freeze({speed:6,sprite:541,walkStart:10,loopFrame:27,footstepFrames:Object.freeze([16,24])}),
  uryuu:Object.freeze({speed:10,sprite:387,walkStart:10,loopFrame:27,footstepFrames:Object.freeze([16,25])}),
  konan:Object.freeze({speed:10,sprite:561,walkStart:10,loopFrame:23,footstepFrames:Object.freeze([])}),
  pain:Object.freeze({speed:10,sprite:622,walkStart:10,loopFrame:23,footstepFrames:Object.freeze([14,20])}),
  orochimaru:Object.freeze({speed:10,sprite:559,walkStart:10,loopFrame:23,footstepFrames:Object.freeze([14,20])}),
  jiraiya:Object.freeze({speed:10,sprite:371,walkStart:10,loopFrame:23,footstepFrames:Object.freeze([14,20])}),
  naruto_xianren:Object.freeze({speed:9,sprite:539,walkStart:10,loopFrame:25,footstepFrames:Object.freeze([14,22])}),
  itachi:Object.freeze({speed:10,sprite:566,walkStart:10,loopFrame:23,footstepFrames:Object.freeze([14,20])}),
  juggo:Object.freeze({speed:7,sprite:505,walkStart:10,loopFrame:23,footstepFrames:Object.freeze([15,20])}),
  sasuke_zy:Object.freeze({speed:10,sprite:966,walkStart:10,loopFrame:16,footstepFrames:Object.freeze([])}),
  sasuke_xz:Object.freeze({speed:12,sprite:602,walkStart:10,loopFrame:14,footstepFrames:Object.freeze([12])}),
  karin:Object.freeze({speed:10,sprite:425,walkStart:10,loopFrame:19,footstepFrames:Object.freeze([12])}),
  temari:Object.freeze({speed:9,sprite:505,walkStart:10,loopFrame:23,footstepFrames:Object.freeze([14,20])}),
  killerbee:Object.freeze({speed:11,sprite:759,walkStart:10,loopFrame:17,footstepFrames:Object.freeze([13])}),
  gaara: Object.freeze({speed:8,sprite:500,walkStart:10,loopFrame:23,footstepFrames:Object.freeze([12,18])}),
  neji: Object.freeze({speed:8,sprite:539,walkStart:10,loopFrame:23,footstepFrames:Object.freeze([12,18])}),
  kakashi: Object.freeze({speed:10,sprite:642,walkStart:WALK_ROOT_FRAME,loopFrame:24,footstepFrames:Object.freeze([12,21])}),
  lee: Object.freeze({speed:10,sprite:472,walkStart:WALK_ROOT_FRAME,loopFrame:23,footstepFrames:Object.freeze([12,18])}),
  sakura: Object.freeze({ speed:6, sprite:629, walkStart:WALK_ROOT_FRAME,
    loopFrame:24, footstepFrames:Object.freeze([14,22]) }),
  sasuke: Object.freeze({ speed:8, sprite:548, walkStart:WALK_ROOT_FRAME,
    loopFrame:23, footstepFrames:Object.freeze([14,20]) }),
  ichigo: Object.freeze({ speed: 6, sprite: 642, walkStart: WALK_ROOT_FRAME,
    loopFrame: 26, footstepFrames: Object.freeze([12, 20]) }),
  naruto: Object.freeze({ speed: 8, sprite: 737, walkStart: WALK_ROOT_FRAME,
    loopFrame: 24, footstepFrames: Object.freeze([14, 22]) }),
});

function profile(id) {
  if (!Object.hasOwn(STOCK_WALK_PROFILES, id)) throw new RangeError("Unsupported stock-walk fighter");
  return STOCK_WALK_PROFILES[id];
}

export function createStockWalk(id, { x, y, facing } = {}) {
  profile(id);
  if (!Number.isFinite(x) || !Number.isFinite(y) || (facing !== 1 && facing !== -1)) {
    throw new TypeError("Stock walk needs finite spawn coordinates and source facing");
  }
  return {
    id, x, y, facing, vecX: 0, vecY: 0, pose: "idle", frame: IDLE_ROOT_FRAME,
    idleFacingTicks: 0, footstepFrame: null,
  };
}

/**
 * Spend the actor's old raw horizontal velocity after stage constraint checks.
 * Only the walk lane's primary horizontal velocity is covered. Vertical
 * motion, damping/secondary velocity, and body push live with the world.
 */
export function advanceStockWalkPosition(actor, { speedPlus = STOCK_WALK_SPEED_PLUS } = {}) {
  if (!Number.isFinite(speedPlus) || speedPlus < 0) throw new RangeError("Invalid stock-walk speedPlus");
  return actor.vecX === 0 || speedPlus === 0 ? actor : { ...actor, x: actor.x + actor.vecX * speedPlus };
}

/**
 * Apply this callback's input and optional animation, after old movement.
 * left/right must be current held flags, not a buffer of performed taps.
 * Host bypasses this controller for successful earlier actions, air/hurt,
 * pauses, transformations and other modes it has not implemented.
 * frame is the physical root frame; nested idle animation, original art and
 * the footstep's shared RNG/audio side effects are the host's responsibility.
 */
export function stepStockWalk(actor, {
  left = false,
  right = false,
  actionEnabled = true,
  animate = false,
  targetX, fighterSpeed,
} = {}) {
  const spec = profile(actor.id);
  if (actor.pose !== "idle" && actor.pose !== "walk") throw new TypeError("Stock walk only supports idle or walk");
  let { facing, vecX, vecY, pose, frame, idleFacingTicks } = actor;
  let footstepFrame = null;
  // FighterKeyCtrl: each direction explicitly rejects its held opposite.
  const direction = actionEnabled ? Number(Boolean(right)) - Number(Boolean(left)) : 0;
  if (direction !== 0) {
    if (pose !== "walk") {
      pose = "walk";
      frame = spec.walkStart;
    }
    facing = direction;
    vecX = (fighterSpeed??spec.speed) * facing;
    vecY = 0;
  } else if (pose === "walk") {
    // No direction or locked action returns to standing after prior movement.
    pose = "idle";
    frame = IDLE_ROOT_FRAME;
    vecX = 0;
    vecY = 0;
    idleFacingTicks = 0;
  }
  if (animate) {
    if (pose === "walk") {
      const next = frame + 1;
      // Loop frame script invokes FighterMcCtrler.loop("走") synchronously.
      frame = spec.stopFrame===undefined?(next === spec.loopFrame ? spec.walkStart : next):Math.min(spec.stopFrame,next);
      if (spec.footstepFrames.includes(frame)) footstepFrame = frame;
    } else if (++idleFacingTicks > 5) {
      // FighterCtrler.setDirectToTarget: equal coordinates face left.
      if (Number.isFinite(targetX)) facing = actor.x < targetX ? 1 : -1;
      idleFacingTicks = 0;
    }
  }
  return { ...actor, facing, vecX, vecY, pose, frame, idleFacingTicks, footstepFrame };
}
