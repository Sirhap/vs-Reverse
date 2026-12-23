import test from "node:test";
import assert from "node:assert/strict";
import { XIANSHI_STAGE } from "../core/xianshi-stage.mjs";
import {
  createStockJump, pollStockJump, readStockJump, STOCK_JUMP_FRAMES as F, STOCK_JUMP_PROFILES,
  stepStockJumpAnimation, stepStockJumpPhysics, stepStockJumpWorld,
} from "../core/stock-jump.mjs";

const start = (fighter = "ichigo", extra = {}) => createStockJump(fighter, { x: 400, y: 570, ...extra });
function simulate(fighter, controls, frames, options) {
  let state = start(fighter, options);
  return [state, ...Array.from({ length: frames }, (_, index) => {
    const wall = index + 1;
    state = stepStockJumpWorld(state, controls(wall), { animate: wall % 2 === 0 });
    return state;
  })];
}
const near = (actual, expected) => assert(Math.abs(actual - expected) < 1e-9, actual + " != " + expected);

test("first-form only: identical authored jump power / labels, distinct air speeds", () => {
  assert.deepEqual(F, { idle: 1, windup: 54, launch: 59, midair: 64, fall: 69, land: 74, landIdleCallback: 79 });
  assert.deepEqual({ichigo:STOCK_JUMP_PROFILES.ichigo,naruto:STOCK_JUMP_PROFILES.naruto}, {
    ichigo: { frames:F, symbolId: 642, speed: 6, jumpPower: 15, jumpCapacity: 2 },
    naruto: { frames:F, symbolId: 737, speed: 8, jumpPower: 15, jumpCapacity: 2 },
  });
  assert.throws(() => createStockJump("other"), RangeError);
});

test("classic K is sampled, J suppresses it, disabled/preempted/ungranted inputs do not queue", () => {
  const s = start();
  assert.equal(readStockJump(s, { jump: true }), "ground");
  assert.equal(readStockJump(s, { jump: true, attack: true }), null);
  assert.equal(readStockJump(s, { jump: true }, { enabled: false }), null);
  assert.equal(readStockJump(s, { jump: true }, { preempted: true }), null);
  assert.equal(readStockJump({ ...s, jumpGranted: false }, { jump: true }), null);
  assert.equal(readStockJump({ ...s, jumpTimes: 0 }, { jump: true }), null);
  assert.equal(readStockJump({ ...s, isAlive: false }, { jump: true }), null);
  const rejected = stepStockJumpWorld(s, { jump: true }, { animate: true, enabled: false });
  assert.equal(stepStockJumpWorld(rejected, {}, { animate: true }).frame, 1);
});

test("ground K counts exactly two animation callbacks, including same-wall animation after input", () => {
  const t = simulate("ichigo", wall => ({ jump: wall === 2 }), 5);
  for (const wall of [2, 3]) {
    assert.equal(t[wall].frame, F.windup);
    assert.equal(t[wall].jumpDelay, 1);
    assert.equal(t[wall].jumpTimes, 2);
    assert.equal(t[wall].vecY, 0);
    assert.equal(t[wall].y, 570);
  }
  assert.equal(t[4].frame, F.launch);
  assert.equal(t[4].y, 570);
  assert.equal(t[4].vecY, -15);
  assert.equal(t[4].dampingY, 0.5);
  assert.equal(t[4].jumpTimes, 1);
  assert.equal(t[4].actionState, 14);
  assert.equal(t[5].y, 562.5);
  assert.equal(t[5].vecY, -14.5);
  const odd = simulate("ichigo", wall => ({ jump: wall === 1 }), 5);
  assert.equal(odd[1].jumpDelay, 2);
  assert.equal(odd[2].jumpDelay, 1);
  assert.equal(odd[4].frame, F.launch);
});

test("raw old ascending velocity gives 116.25px apex; gravity starts one outer callback later", () => {
  for (const fighter of ["ichigo", "naruto"]) {
    const t = simulate(fighter, wall => ({ jump: wall === 2 }), 62);
    assert.equal(t[24].frame, F.midair);
    assert.equal(t[24].vecY, -5);
    assert.equal(t[24].jumpRegrantDelay, 5);
    assert.equal(t[34].gravity, 0);
    assert.equal(t[34].y, 570 - 116.25);
    assert.equal(t[34].vecY, 0);
    assert.equal(t[34].phase, "descent");
    near(t[35].y, 454.05);
    assert.equal(t[35].gravity, 0.6);
    near(t[36].y, 454.65);
    assert.equal(t[55].gravity, 12);
    assert.equal(Math.min(...t.map(s => s.y)), 453.75);
  }
});

test("ordinary descent retains F64; landing can advance F74 to F75 on the same animation wall", () => {
  const t = simulate("ichigo", wall => ({ jump: wall === 2 }), 71);
  assert.equal(t[61].frame, F.midair);
  assert.equal(t[61].inAir, true);
  assert.equal(t[62].y, 570);
  assert.equal(t[62].inAir, false);
  assert.equal(t[62].frame, 75);
  assert.equal(t[62].jumpTimes, 2);
  assert.equal(t[62].landingAttackGranted, false);
  assert.equal(t[64].frame, 76);
  assert.equal(t[64].landingAttackGranted, true);
  assert.deepEqual([t[66].frame, t[68].frame, t[70].frame], [77, 78, 1]);
  assert.equal(t[70].phase, "idle");
  assert.equal(t[70].actionState, 0);
  assert.equal(t[70].jumpGranted, true);
});

test("second jump is authorized five animation ticks after F64 entry, using held input but no early tap", () => {
  const early = simulate("ichigo", wall => wall === 2 || wall === 33 ? { jump: true } : {}, 39);
  assert.equal(early[33].jumpGranted, false);
  assert.equal(early[34].jumpGranted, true);
  assert.equal(early[37].jumpTimes, 1);
  const held = simulate("ichigo", () => ({ jump: true }), 37);
  assert.equal(held[34].jumpTimes, 1);
  assert.equal(held[35].jumpDelay, 1);
  assert.equal(held[36].frame, F.launch);
  assert.equal(held[36].jumpTimes, 0);
  assert.equal(held[36].vecY, -15);
  assert.equal(held[37].y - held[36].y, -7.5);
});

test("air steering uses direct old-world displacement after velocity, not an extra velocity impulse", () => {
  for (const [fighter, distance] of [["ichigo", 3], ["naruto", 4]]) {
    const t = simulate(fighter, wall => ({
      jump: wall === 2, right: wall === 5 || wall === 6, left: wall === 6 || wall === 7,
    }), 8);
    assert.equal(t[4].x, 400);
    assert.equal(t[5].x, 400 + distance);
    assert.equal(t[6].x, 400 + distance); // opposing directions cancel
    assert.equal(t[7].x, 400);
    assert.equal(t[8].x, 400);
    assert.equal(t[5].vecX, 0);
  }
});

test("platform contact uses groundedness at world entry; ledge exit keeps paid motion and then switches to F69", () => {
  const west = XIANSHI_STAGE.floors[0];
  const s = start("ichigo", { x: west.xTo - 1, y: west.y, vecX: 6, platformContact: west });
  const cross = stepStockJumpWorld(s, {});
  assert.equal(cross.x, west.xTo + 2);
  assert.equal(cross.y, west.y);
  assert.equal(cross.inAir, false);
  const fall = stepStockJumpWorld(cross, {});
  assert.equal(fall.inAir, true);
  assert.equal(fall.frame, F.fall);
  assert.equal(fall.vecX, 0);
  assert.equal(fall.platformContact, null);
  assert.equal(fall.x, west.xTo + 5);
  near(fall.y, west.y + 2.3);
});

test("real Xianshi platforms catch the original arc; S+K clears the roof but not the main floor", () => {
  const west = XIANSHI_STAGE.floors[0];
  const t = simulate("naruto", wall => ({ jump: wall === 2 }), 70, {
    x: 100, y: west.y, platformContact: west,
  });
  const landed = t.find(s => s.phase === "landing");
  assert(landed);
  assert.equal(landed.y, west.y);
  assert.equal(landed.isTouchBottom, false);
  assert.equal(landed.platformContact, west);
  assert.equal(landed.jumpTimes, 2);
  const onRoof = stepStockJumpPhysics(start("ichigo", { x: 100, y: west.y, platformContact: west }));
  const drop = pollStockJump(onRoof, { jump: true, down: true });
  assert.equal(drop.y, west.y + 1);
  assert.equal(drop.vecY, 5);
  assert.equal(drop.jumpTimes, 0);
  assert.equal(drop.frame, F.fall);
  assert.equal(stepStockJumpWorld(drop, {}).inAir, true);
  assert.equal(stepStockJumpWorld(start(), { jump: true, down: true }).frame, F.idle);
});

test("velocity channels, gravity and slowed damping retain old-values order independently", () => {
  const s = start("ichigo", {
    y: 400, vecX: -6, vecY: -4, dampingX: 2, dampingY: 0.5,
    vec2X: 2, vec2Y: 4, damping2X: 1, damping2Y: 2, gravity: 6,
  });
  const t = stepStockJumpPhysics(s, { speedPlus: 0.25 });
  assert.equal(t.inAir, true);
  assert.equal(t.gravity, 0); // tests raw primary vy, not net zero
  assert.equal(t.y, 400);
  assert.equal(t.x, 399);
  assert.deepEqual([t.vecX, t.vecY, t.vec2X, t.vec2Y], [-5, -3.75, 1.5, 3]);
  assert.equal(s.vecX, -6);
  assert.equal(stepStockJumpPhysics({ ...s, vecY: 1, isApplyG: false }).gravity, 0);
});

test("landing label first callback can be seen when host hasn't yet run animation", () => {
  const s = start("ichigo", { y: 559, phase: "descent", frame: F.midair,
    controllerOnFloor: false, falling: true, jumpTimes: 0 });
  const landed = stepStockJumpWorld(s, {});
  assert.equal(landed.frame, F.land);
  assert.equal(landed.jumpTimes, 2);
  assert.equal(stepStockJumpAnimation(landed).frame, F.land + 1);
});
