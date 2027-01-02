// BVN 3.3 verified first forms, classic held input.
// Sources: FighterKeyCtrl, FighterMcCtrler, FighterMC, FighterMain,
// BaseGameSprite, GameMainLogicCtrler, and the original sprite label tags.
// This slice owns jump/fall/land only, not combat, FX playback or a game clock.
import {
  constrainStagePosition, DEFAULT_STAGE_SPEED_PLUS, resolveStageFloor, XIANSHI_STAGE,
} from "./xianshi-stage.mjs";

export const STOCK_JUMP_FRAMES = Object.freeze({
  idle: 1, windup: 54, launch: 59, midair: 64, fall: 69, land: 74, landIdleCallback: 79,
});
export const STOCK_JUMP_PROFILES = Object.freeze({
  kenshin_bdz:Object.freeze({symbolId:1411,speed:14,jumpPower:18,jumpCapacity:2,airHitCapacity:1,frames:Object.freeze({idle:1,windup:42,launch:47,midair:52,fall:57,land:62,landIdleCallback:68})}),
  kenshin:Object.freeze({symbolId:618,speed:12,jumpPower:17,jumpCapacity:2,airHitCapacity:1,frames:Object.freeze({idle:1,windup:43,launch:48,midair:53,fall:58,land:63,landIdleCallback:68})}),
  ichigo_neixu_wanjie:Object.freeze({symbolId:1055,speed:11,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:38,launch:43,midair:48,fall:53,land:58,landIdleCallback:63})}),
  ichigo_neixu:Object.freeze({symbolId:729,speed:9,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:48,launch:52,midair:58,fall:63,land:68,landIdleCallback:73})}),
  ichigo_xuhua:Object.freeze({symbolId:2310,speed:14,jumpPower:19,jumpCapacity:2,frames:Object.freeze({idle:1,windup:44,launch:49,midair:54,fall:60,land:66,landIdleCallback:70})}),
  ichigo_xuhua_half:Object.freeze({symbolId:1855,speed:12,jumpPower:16,jumpCapacity:2,frames:Object.freeze({idle:1,windup:42,launch:47,midair:52,fall:57,land:62,landIdleCallback:67})}),
  ichigo_wanjie:Object.freeze({symbolId:1168,speed:12,jumpPower:17,jumpCapacity:2,frames:Object.freeze({idle:1,windup:55,launch:62,midair:70,fall:76,land:82,landIdleCallback:86})}),
  ichigo_zero:Object.freeze({symbolId:270,speed:7,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:48,launch:53,midair:58,fall:63,land:68,landIdleCallback:73})}),
  madara:Object.freeze({symbolId:906,speed:14,jumpPower:16,jumpCapacity:2,frames:Object.freeze({idle:1,windup:41,launch:46,midair:51,fall:56,land:61,landIdleCallback:66})}),
  byakuya_wanjie:Object.freeze({symbolId:1054,speed:13,jumpPower:17,jumpCapacity:2,frames:Object.freeze({idle:1,windup:41,launch:46,midair:51,fall:56,land:61,landIdleCallback:66})}),
  kakashi_sw:Object.freeze({symbolId:551,speed:12,jumpPower:16,jumpCapacity:2,frames:Object.freeze({idle:1,windup:50,launch:55,midair:60,fall:65,land:70,landIdleCallback:76})}),
  soifon:Object.freeze({symbolId:492,speed:12,jumpPower:16,jumpCapacity:2,frames:Object.freeze({idle:1,windup:54,launch:59,midair:64,fall:69,land:74,landIdleCallback:82})}),
  ulquiorra_guiren:Object.freeze({symbolId:814,speed:14,jumpPower:16,jumpCapacity:2,frames:Object.freeze({idle:1,windup:41,launch:46,midair:51,fall:56,land:61,landIdleCallback:66})}),
  ulquiorra:Object.freeze({symbolId:373,speed:12,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:40,launch:45,midair:50,fall:55,land:60,landIdleCallback:65})}),
  mayuri:Object.freeze({symbolId:474,speed:6,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:53,launch:58,midair:63,fall:68,land:73,landIdleCallback:78})}),
  byakuya:Object.freeze({symbolId:640,speed:10,jumpPower:15,jumpCapacity:2,airHitCapacity:1,frames:Object.freeze({idle:1,windup:46,launch:51,midair:56,fall:61,land:66,landIdleCallback:71})}),
  kenpachi:Object.freeze({symbolId:503,speed:10,jumpPower:16,jumpCapacity:2,frames:Object.freeze({idle:1,windup:43,launch:48,midair:53,fall:58,land:63,landIdleCallback:68})}),
  aizen:Object.freeze({symbolId:638,speed:13,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:53,launch:58,midair:63,fall:68,land:73,landIdleCallback:78})}),
  didala:Object.freeze({symbolId:524,speed:10,jumpPower:16,jumpCapacity:2,frames:Object.freeze({idle:1,windup:45,launch:50,midair:55,fall:60,land:65,landIdleCallback:70})}),
  grimmjow:Object.freeze({symbolId:515,speed:12,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:52,launch:57,midair:62,fall:67,land:72,landIdleCallback:77})}),
  ikkaku:Object.freeze({symbolId:437,speed:11,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:50,launch:55,midair:60,fall:65,land:70,landIdleCallback:75})}),
  toushirou:Object.freeze({symbolId:612,speed:8,jumpPower:16,jumpCapacity:2,airHitCapacity:1,frames:Object.freeze({idle:1,windup:53,launch:58,midair:63,fall:68,land:73,landIdleCallback:78})}),
  toushirou_wanjie:Object.freeze({symbolId:894,speed:10,jumpPower:18,jumpCapacity:2,frames:Object.freeze({idle:1,windup:35,launch:40,midair:45,fall:50,land:55,landIdleCallback:60})}),
  yin:Object.freeze({symbolId:435,speed:10,jumpPower:16,jumpCapacity:2,frames:Object.freeze({idle:1,windup:50,launch:55,midair:60,fall:65,land:70,landIdleCallback:75})}),
  orihime:Object.freeze({symbolId:503,speed:6.5,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:54,launch:59,midair:64,fall:69,land:74,landIdleCallback:79})}),
  naruto_sw:Object.freeze({symbolId:1858,speed:10,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:48,launch:55,midair:63,fall:69,land:75,landIdleCallback:80})}),
  naruto_yw:Object.freeze({symbolId:1302,speed:10,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:55,launch:60,midair:65,fall:70,land:76,landIdleCallback:81})}),
  obito:Object.freeze({symbolId:449,speed:12,jumpPower:16,jumpCapacity:2,frames:Object.freeze({idle:1,windup:56,launch:61,midair:66,fall:71,land:76,landIdleCallback:81})}),
  renji:Object.freeze({symbolId:696,speed:8,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:50,launch:55,midair:60,fall:65,land:70,landIdleCallback:75})}),
  chad:Object.freeze({symbolId:541,speed:6,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:52,launch:57,midair:62,fall:67,land:72,landIdleCallback:77})}),
  uryuu:Object.freeze({symbolId:387,speed:10,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:48,launch:53,midair:58,fall:63,land:68,landIdleCallback:71})}),
  konan:Object.freeze({symbolId:561,speed:10,jumpPower:16,jumpCapacity:2,airHitCapacity:1,frames:Object.freeze({idle:1,windup:53,launch:58,midair:63,fall:68,land:73,landIdleCallback:78})}),
  pain:Object.freeze({symbolId:622,speed:10,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:41,launch:46,midair:51,fall:56,land:61,landIdleCallback:66})}),
  orochimaru:Object.freeze({symbolId:559,speed:10,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:47,launch:52,midair:57,fall:62,land:67,landIdleCallback:72})}),
  jiraiya:Object.freeze({symbolId:371,speed:10,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:45,launch:50,midair:55,fall:60,land:65,landIdleCallback:70})}),
  naruto_xianren:Object.freeze({symbolId:539,speed:9,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:50,launch:55,midair:60,fall:65,land:70,landIdleCallback:75})}),
  itachi:Object.freeze({symbolId:566,speed:10,jumpPower:16,jumpCapacity:2,airHitCapacity:1,frames:Object.freeze({idle:1,windup:41,launch:46,midair:51,fall:56,land:61,landIdleCallback:66})}),
  juggo:Object.freeze({symbolId:505,speed:7,jumpPower:14,jumpCapacity:2,airHitCapacity:1,frames:Object.freeze({idle:1,windup:44,launch:49,midair:54,fall:59,land:64,landIdleCallback:71})}),
  sasuke_zy:Object.freeze({symbolId:966,speed:10,jumpPower:15,jumpCapacity:2,frames:Object.freeze({idle:1,windup:33,launch:38,midair:43,fall:48,land:53,landIdleCallback:57})}),
  sasuke_xz:Object.freeze({symbolId:602,speed:12,jumpPower:17,jumpCapacity:2,frames:Object.freeze({idle:1,windup:35,launch:40,midair:45,fall:50,land:55,landIdleCallback:60})}),
  karin:Object.freeze({symbolId:425,speed:10,jumpPower:15,jumpCapacity:2,frames:Object.freeze({
    idle:1,windup:49,launch:54,midair:59,fall:64,land:69,landIdleCallback:74,
  })}),
  temari:Object.freeze({symbolId:505,speed:9,jumpPower:15,jumpCapacity:2,frames:Object.freeze({
    idle:1,windup:46,launch:51,midair:56,fall:61,land:66,landIdleCallback:71,
  })}),
  killerbee:Object.freeze({symbolId:759,speed:11,jumpPower:16,jumpCapacity:2,frames:Object.freeze({
    idle:1,windup:40,launch:45,midair:50,fall:55,land:60,landIdleCallback:66,
  })}),
  gaara:Object.freeze({symbolId:500,speed:8,jumpPower:15,jumpCapacity:2,airHitCapacity:1,frames:Object.freeze({
    idle:1,windup:45,launch:50,midair:55,fall:60,land:65,landIdleCallback:70,
  })}),
  neji:Object.freeze({symbolId:539,speed:8,jumpPower:15,jumpCapacity:2,airHitCapacity:1,frames:Object.freeze({
    idle:1,windup:45,launch:50,midair:55,fall:60,land:65,landIdleCallback:70,
  })}),
  ichigo: Object.freeze({ frames: STOCK_JUMP_FRAMES, symbolId: 642, speed: 6, jumpPower: 15, jumpCapacity: 2 }),
  naruto: Object.freeze({ frames: STOCK_JUMP_FRAMES, symbolId: 737, speed: 8, jumpPower: 15, jumpCapacity: 2 }),
  kakashi: Object.freeze({symbolId:642,speed:10,jumpPower:16,jumpCapacity:2,airHitCapacity:1,frames:Object.freeze({
    idle:1,windup:44,launch:49,midair:54,fall:59,land:64,landIdleCallback:69,
  })}),
  lee: Object.freeze({symbolId:472,speed:10,jumpPower:15,jumpCapacity:2,frames:Object.freeze({
    idle:1,windup:43,launch:48,midair:53,fall:58,land:63,landIdleCallback:68,
  })}),
  sakura: Object.freeze({ symbolId:629, speed:6, jumpPower:15, jumpCapacity:2, frames:Object.freeze({
    idle:1, windup:48, launch:53, midair:58, fall:63, land:68, landIdleCallback:74,
  })}),
  // Same engine controller, different embedded actor and timeline. This key is
  // a physics profile, NOT a change to the in-match roster/FighterVO.
  rukia_shikai: Object.freeze({ symbolId:952, speed:9, jumpPower:15, jumpCapacity:2, frames:Object.freeze({
    idle:1, windup:53, launch:58, midair:63, fall:68, land:73, landIdleCallback:78,
  }) }),
  sasuke: Object.freeze({ symbolId:548, speed:8, jumpPower:15, jumpCapacity:2, frames:Object.freeze({
    idle:1, windup:52, launch:57, midair:62, fall:67, land:72, landIdleCallback:78,
  }) }),
});

export function createStockJump(fighter, options = {}) {
  if (!Object.hasOwn(STOCK_JUMP_PROFILES, fighter)) throw new RangeError("unknown stock jump fighter");
  const { x = XIANSHI_STAGE.p1pos.x, y = XIANSHI_STAGE.p1pos.y } = options;
  return {
    x, y, isAlive: true, isApplyG: true,
    vecX: 0, vecY: 0, dampingX: 0, dampingY: 0, vec2X: 0, vec2Y: 0, damping2X: 0, damping2Y: 0,
    gravity: 0, inAir: false, isTouchBottom: false, isTouchSide: false, platformContact: null,
    // Distinct from BaseGameSprite.isInAir: FighterMcCtrler remembers floor state.
    controllerOnFloor: true,
    frame: STOCK_JUMP_PROFILES[fighter].frames.idle, phase: "idle", actionState: 0, frameCallbacks: 0,
    jumpTimes: STOCK_JUMP_PROFILES[fighter].jumpCapacity,
    ...(STOCK_JUMP_PROFILES[fighter].airHitCapacity!==undefined?{airHitTimes:STOCK_JUMP_PROFILES[fighter].airHitCapacity}:{}),
    jumpDelay: 0, jumpRegrantDelay: 0, landingAttackDelay: 0,
    jumpGranted: true, quickJumpGranted: false, dropGranted: true, landingAttackGranted: false,
    jumping: false, falling: false, horizontalAirGrant: false, landingGrant: false,
    ...options, fighter, isFighter: true,
  };
}

const wakeTowardZero = (n, d) => n > 0 ? Math.max(0, n - d) : n < 0 ? Math.min(0, n + d) : 0;

// One actual outer world callback, stage first then gravity then old vector.
// BaseGameSprite uses two velocity channels, damping affects the next world
// callback and does not shrink the displacement already owed by this one.
export function stepStockJumpPhysics(state, {
  stage = XIANSHI_STAGE, camera,
  speedPlusDefault = DEFAULT_STAGE_SPEED_PLUS, speedPlus = speedPlusDefault,
  actorSpeedPlus = speedPlus,
} = {}) {
  const s = resolveStageFloor(stage, constrainStagePosition(stage, state, camera), {
    speedPlusDefault, speedPlus,
  });
  let gravity = s.gravity;
  if (!s.inAir) gravity = 4; // setInAir(false)
  else if (!s.isApplyG || s.vecY < 0) gravity = 0;
  else if (gravity < 12) gravity = Math.min(12, gravity + 1.2 * speedPlus);
  const dampingScale = actorSpeedPlus / speedPlusDefault;
  const damp = (n, d) => d > 0 ? wakeTowardZero(n, d * dampingScale) : n;
  // Keep the two source moves in order rather than summing displacement first.
  let y = s.y;
  if (s.inAir && s.isApplyG && s.vecY >= 0 && gravity !== 0) y += gravity * actorSpeedPlus;
  if (s.vecY + s.vec2Y !== 0) y += (s.vecY + s.vec2Y) * actorSpeedPlus;
  return {
    ...s, gravity,
    x: s.x + (s.vecX + s.vec2X) * actorSpeedPlus, y,
    vecX: damp(s.vecX, s.dampingX), vecY: damp(s.vecY, s.dampingY),
    vec2X: damp(s.vec2X, s.damping2X), vec2Y: damp(s.vec2Y, s.damping2Y),
  };
}

const goto = (state, phase, frame) => ({ ...state, phase, frame, frameCallbacks: 0 });
function enterFall(s) {
  if (s.falling) return s;
  // fall(): old displacement already happened. Zero only primary X velocity.
  return goto({
    ...s, falling: true, jumping: false, controllerOnFloor: false,
    jumpGranted: true, dropGranted: false, quickJumpGranted: false,
    horizontalAirGrant: true, landingGrant: true, vecX: 0,
  }, "fall", STOCK_JUMP_PROFILES[s.fighter].frames.fall);
}
function enterLanding(s) {
  const { jumpCapacity, airHitCapacity, frames } = STOCK_JUMP_PROFILES[s.fighter];
  return goto({
    ...s, vecX: 0, vecY: 0, dampingX: 0, dampingY: 0,
    controllerOnFloor: true, falling: false, jumping: false, isApplyG: true,
    horizontalAirGrant: false, landingGrant: false,
    jumpGranted: false, dropGranted: false, quickJumpGranted: false,
    jumpTimes: jumpCapacity, ...(airHitCapacity!==undefined?{airHitTimes:airHitCapacity}:{}),landingAttackDelay: 1, landingAttackGranted: false,
  }, "landing", frames.land);
}

export function readStockJump(state, { jump = false, attack = false, down = false } = {}, {
  enabled = true, preempted = false,
} = {}) {
  if (!enabled || preempted || !state.isAlive || !jump) return null;
  if (!state.inAir && down) {
    // Down+K has its own gate; standing on main floor rejects it, and earlier
    // defense consumed the ordinary K grant. It does not read the J exclusion.
    return state.dropGranted && !state.isTouchBottom ? "drop" : null;
  }
  if (attack || !state.jumpGranted || state.jumpTimes <= 0) return null;
  return state.inAir ? "air" : "ground";
}

// FighterMcCtrler.render() runs after stage/velocity; it observes post-damping
// stored vectors and the stage contact from earlier in the same callback.
export function pollStockJump(state, controls = {}, {
  enabled = true, preempted = false, externalAction = false,
  speedPlusDefault = DEFAULT_STAGE_SPEED_PLUS,
  speedPlus = speedPlusDefault, actorSpeedPlus = speedPlus, fighterSpeed,
} = {}) {
  if (!state.isAlive || externalAction) return state;
  const F = STOCK_JUMP_PROFILES[state.fighter].frames;
  let s = state;
  if (s.inAir) {
    if (!s.jumping) s = enterFall(s);
    if (s.controllerOnFloor) s = { ...s, controllerOnFloor: false };
  } else if (!s.controllerOnFloor && (s.landingGrant || s.falling)) {
    s = enterLanding(s);
  }

  const command = readStockJump(s, controls, { enabled, preempted });
  if (command === "drop") {
    return goto({
      ...s, vecY: 5, dampingX: 0, dampingY: speedPlusDefault * 2, y: s.y + 1,
      jumpTimes: 0, jumpGranted: false, dropGranted: false, quickJumpGranted: false,
      horizontalAirGrant: false, landingGrant: true, jumping: false,
    }, "drop", F.fall);
  }
  if (command === "ground" || command === "air") {
    const requested = {
      ...s, actionState: 14, jumping: true, jumpDelay: command === "ground" ? 2 : 1,
      jumpGranted: false, dropGranted: false, quickJumpGranted: false,
      horizontalAirGrant: false, landingGrant: false,
    };
    return command === "ground" ? goto(requested, "windup", F.windup) : requested;
  }

  if (enabled && !preempted && s.inAir && s.horizontalAirGrant) {
    const axis = Number(Boolean(controls.right)) - Number(Boolean(controls.left));
    if (axis) s = { ...s, x: s.x + axis * (fighterSpeed??STOCK_JUMP_PROFILES[s.fighter].speed) * actorSpeedPlus };
  }
  return s;
}

// One actual animation callback. BaseGameSprite's animation timeout runs
// before FighterMC's own update; a grant from here is visible next world poll.
export function stepStockJumpAnimation(state, {
  speedPlusDefault = DEFAULT_STAGE_SPEED_PLUS, externalAction = false,
} = {}) {
  if (!state.isAlive || externalAction) return state;
  const F = STOCK_JUMP_PROFILES[state.fighter].frames;
  let s = { ...state, frameCallbacks: state.frameCallbacks + 1 };
  if (s.jumpRegrantDelay > 0) {
    s.jumpRegrantDelay--;
    if (s.jumpRegrantDelay === 0) s.jumpGranted = true;
  }
  if (s.phase === "landing") {
    if (!s.landingAttackGranted) {
      // FighterMC uses delay-- <= 0 for this land-specific action grant.
      s.landingAttackGranted = s.landingAttackDelay-- <= 0;
    }
    s.frame++;
    if (s.frame === F.landIdleCallback) {
      return goto({
        ...s, actionState: 0, jumpGranted: true, dropGranted: true,
        landingAttackGranted: false, landingAttackDelay: 0,
      }, "idle", F.idle);
    }
    return s;
  }
  if (!s.jumping) return s;
  if (s.jumpDelay > 0) {
    if (--s.jumpDelay > 0) return s;
    const { jumpPower } = STOCK_JUMP_PROFILES[s.fighter];
    return goto({
      ...s, actionState: 14, gravity: 0, falling: false,
      jumpTimes: s.jumpTimes - 1, vecX: 0, vecY: -jumpPower,
      dampingX: 0, dampingY: speedPlusDefault, horizontalAirGrant: true,
    }, "rise", F.launch);
  }
  if (s.frameCallbacks === 2) s.quickJumpGranted = true; // classic input never reads this
  if (s.frame !== F.midair && s.vecY > -STOCK_JUMP_PROFILES[s.fighter].jumpPower * 0.35) {
    s = goto({ ...s, jumpRegrantDelay: 5 }, "midair", F.midair);
  }
  if (s.vecY >= 0) {
    // renderJumpAnimate sets isFalling itself: fall() will early-return
    // next world. Ordinary descending jumps keep F64 until touchFloor().
    s.jumping = false;
    s.falling = true;
    s.phase = "descent";
  }
  return s;
}

// Convenience for a single eligible actor-world callback. The host owns
// 60/30 Hz scheduling, pauses, hitstop, body pushing, and higher actions.
export function stepStockJumpWorld(state, controls = {}, opts = {}) {
  const p = stepStockJumpPhysics(state, opts);
  const r = pollStockJump(p, controls, opts);
  return opts.animate ? stepStockJumpAnimation(r, opts) : r;
}
