import test from "node:test";
import assert from "node:assert/strict";
import {
  applyStockGuardContact, createStockGuard, pollStockGuard, readStockGuardBody,
  resolveStockGuardContact, stepStockGuardAnimation, stepStockGuardEnergyAnimation, stockGuardRearHit,
  ICHIGO_GUARD_ATTACKS, STOCK_NARUTO_LIGHT_GUARD_FX, NARUTO_GUARD_POSES, ICHIGO_GUARD_PROFILE,
} from "../core/stock-guard.mjs";

const down = { down: true };
const waiting = (extra = {}, options) => createStockGuard({
  id: "naruto", x: 443, y: 570, facing: -1, ...extra,
}, options);
function planted(extra = {}) {
  let s = pollStockGuard(waiting(extra), down);
  for (let i = 0; i < 3; i++) s = stepStockGuardAnimation(s, down);
  return s;
}
const ichigo = (label = "砍1", extra = {}) => ({
  fighterId: "ichigo", actorSymbol: 642, x: 400, y: 570, facing: 1, grounded: true, alive: true,
  actionLabel: label, frame: label === "砍1" ? 131 : 148, actionState: 10, powerRate: 1, ...extra,
});
const contact = (victim, attacker = ichigo(), animationTick = true) =>
  resolveStockGuardContact({ victim, attacker, animationTick });

test("Naruto guard roots, recovery art, unchanged guard-body marker, and original effect/sound IDs", () => {
  assert.deepEqual(NARUTO_GUARD_POSES, { 1015: 594, 1016: 594, 1017: 596, 1018: 596, 1021: 594 });
  const body = readStockGuardBody(1015);
  assert.deepEqual(body, {
    x: -15.4, y: (-478 - 537 * 65582 / 65536) / 20,
    width: 27927 * 1319 / (65536 * 20), height: 84608 * 810 * 65582 / (65536 ** 2 * 20),
  });
  for (const f of [1016, 1017, 1018, 1021]) assert.equal(readStockGuardBody(f), body);
  for (const f of [1, 1014, 1019, 1020, 1022]) assert.equal(readStockGuardBody(f), null);
  assert.deepEqual(ICHIGO_GUARD_ATTACKS["砍2"].frames, [148, 149]);
  assert.deepEqual([STOCK_NARUTO_LIGHT_GUARD_FX.symbolId, STOCK_NARUTO_LIGHT_GUARD_FX.soundId,
    STOCK_NARUTO_LIGHT_GUARD_FX.freezeMs], [571, 14, 50]);
});

test("settled down enters F1015, activates only on second source animator, and stops at F1018", () => {
  let s = pollStockGuard(waiting({ vecX: 8 }), down);
  assert.deepEqual([s.actionState, s.frame, s.defenseActive, s.vecX, s.dampingX], [20, 1015, false, 8, 8]);
  assert.equal(contact(s).kind, "unblocked");
  assert.equal(contact(s).reason, "startup");
  s = stepStockGuardAnimation(s, down);
  assert.deepEqual([s.frame, s.defenseActive, s.defenseDelay], [1016, false, 0]);
  s = stepStockGuardAnimation(pollStockGuard(s, down), down);
  assert.deepEqual([s.frame, s.defenseActive, s.defenseDelay], [1017, true, -1]);
  assert.equal(contact(s).kind, "block");
  s = stepStockGuardAnimation(s, down);
  assert.equal(s.frame, 1018);
  assert.equal(stepStockGuardAnimation(s, down).frame, 1018);
});

test("Ichigo source walking guard enters with raw-six damping, not Naruto's eight", () => {
  const raw = createStockGuard({ id: "ichigo", x: 200, y: 570, facing: -1,
    pose: "walk", frame: 13, vecX: -6 }, { profile: ICHIGO_GUARD_PROFILE });
  const guard = pollStockGuard(raw, { down: true, right: true });
  assert.deepEqual([guard.actionState, guard.facing, guard.frame, guard.vecX,
    guard.dampingX, guard.dampingY, guard.defenseActive], [20, 1, 753, -6, 6, 6, false]);
});
test("fresh idle's predecremented six-world window immediately protects only worlds 1 through 5", () => {
  for (let holdingAt = 1; holdingAt <= 7; holdingAt++) {
    let s = waiting({}, { freshIdle: true });
    for (let i = 1; i < holdingAt; i++) s = pollStockGuard(s);
    s = pollStockGuard(s, down);
    assert.equal(s.justDefenseFrames, Math.max(0, 6 - holdingAt));
    assert.equal(s.defenseActive, holdingAt <= 5);
  }
});

test("release latency is based on postdecremented existing delay; sticky by source through F1021", () => {
  let s = planted();
  assert.equal(s.defenseDelay, -2);
  s = stepStockGuardAnimation(s);
  assert.equal(s.frame, 1018);
  s = stepStockGuardAnimation(s);
  assert.equal(s.frame, 1018);
  s = stepStockGuardAnimation(s);
  assert.deepEqual([s.frame, s.pose, s.defenseActive, s.recoveryDelay], [1021, "guard-recovery", true, 1]);
  assert.equal(contact(s).kind, "block");
  s = stepStockGuardAnimation(s);
  assert.deepEqual([s.frame, s.defenseActive, s.recoveryDelay], [1021, true, 0]);
  s = stepStockGuardAnimation(s);
  assert.deepEqual([s.frame, s.actionState, s.defenseActive, s.justDefenseFrames], [1, 0, false, 6]);
});

test("right/left turn XOR resets normal guard delay; turn during existing hit hold is force-active", () => {
  let s = planted();
  const unchanged = pollStockGuard(s, { down: true, left: true, right: true });
  assert.deepEqual([unchanged.facing, unchanged.frame, unchanged.defenseActive], [-1, 1018, true]);
  const turned = pollStockGuard(s, { down: true, right: true });
  assert.deepEqual([turned.facing, turned.frame, turned.defenseDelay, turned.defenseActive], [1, 1015, 1, false]);
  s = applyStockGuardContact(s, contact(s));
  const hitTurn = pollStockGuard(s, { right: true });
  assert.deepEqual([hitTurn.facing, hitTurn.frame, hitTurn.defenseDelay,
    hitTurn.defenseActive, hitTurn.defenseHold], [1, 1015, 1, true, 5]);
});

test("rear check requires same facing on the wrong side with strictly more than five units", () => {
  const right = { x: 5, facing: 1 }, left = { x: -5, facing: -1 };
  assert.equal(stockGuardRearHit(right, { x: 0, facing: 1 }), false);
  assert.equal(stockGuardRearHit(left, { x: 0, facing: -1 }), false);
  assert.equal(stockGuardRearHit({ ...right, x: 5.0001 }, { x: 0, facing: 1 }), true);
  assert.equal(stockGuardRearHit({ ...left, x: -5.0001 }, { x: 0, facing: -1 }), true);
  assert.equal(stockGuardRearHit({ ...right, x: 6 }, { x: 0, facing: -1 }), false);
  assert.equal(stockGuardRearHit({ ...left, x: -6 }, { x: 0, facing: 1 }), false);
  const wrong = planted({ facing: 1 });
  assert.equal(contact(wrong).kind, "unblocked");
  assert.equal(contact(wrong).reason, "rear");
});

test("J1/J2 blocked receipts use source bdmn overlap, chip, meter, defense cue and direction", () => {
  for (const [label, cost, chip, push, gain] of [["砍1", 8, 2, 3, 3.2], ["砍2", 10, 2.5, 2, 4]]) {
    const s = planted();
    const receipt = contact(s, ichigo(label));
    assert.equal(receipt.kind, "block");
    assert.deepEqual([receipt.chip, receipt.energyCost, receipt.vectorX, receipt.dampingX],
      [chip, cost, push, 1]);
    assert.equal(receipt.hitGap, 4);
    assert.equal(receipt.holdAnimation, 5);
    assert.equal(receipt.guardFx, STOCK_NARUTO_LIGHT_GUARD_FX);
    assert.equal(receipt.effectFacing, 1);
    assert(receipt.hitRect.width > 0 && receipt.hitRect.height > 0);
    assert.equal(receipt.victimQiGain, gain);
    assert.equal(receipt.wallRecoil, null);
    const result = applyStockGuardContact(s, receipt);
    assert.deepEqual([result.hp, result.energy, result.energyCooldown, result.qi],
      [1000 - chip, 100 - cost, 24, gain]);
    assert.equal(result.frame, 1018);
    assert.equal(result.actionState, 20);
    assert.equal(result.canBeHit, false);
    assert.equal(result.defenseHiting, true);
  }
});

test("source strict overlap excludes tangency and rejects off-frame or protected/unknown states", () => {
  const atk = ICHIGO_GUARD_ATTACKS["砍1"].rectangle;
  const bdy = readStockGuardBody(1018);
  const exact = 400 + atk.x + atk.width - bdy.x;
  const target = planted({ x: exact, facing: 1 });
  assert.equal(contact(target), null);
  assert.notEqual(contact({ ...target, x: exact - 1e-7 }), null);
  assert.equal(contact({ ...target, x: exact + 1e-7 }), null);
  assert.equal(contact(planted(), ichigo("砍2", { frame: 147 })), null);
  assert.equal(contact(planted(), ichigo(), false), null);
  assert.equal(contact({ ...planted(), canBeHit: false }), null);
  assert.equal(contact({ ...planted(), hp: 2 }), null);
});

test("guard hit gap clears on fourth animator, hold clears only after count exhausted and vector reaches zero", () => {
  let s = planted();
  s = applyStockGuardContact(s, contact(s));
  for (let anim = 1; anim <= 5; anim++) {
    s = stepStockGuardAnimation(pollStockGuard(s, down), down);
    assert.equal(s.hitGap, Math.max(0, 4 - anim));
    assert.equal(s.canBeHit, anim >= 4);
    assert.equal(s.defenseHold, 5 - anim);
    assert.equal(s.defenseHiting, true);
  }
  s = stepStockGuardAnimation(s, down);
  assert.equal(s.defenseHiting, true); // raw x still 3
  s = stepStockGuardAnimation({ ...s, vecX: 0 }, down);
  assert.equal(s.defenseHiting, false);
  for (let a = 8; a <= 24; a++) s = stepStockGuardAnimation(s, down);
  assert.equal(s.energy, 92);
  assert.equal(s.energyCooldown, 0);
  assert.equal(stepStockGuardAnimation(s, down).energy, 92.8);
});

test("guard equality succeeds; insufficient stamina branches to distinct break receipt with extra 10 percent", () => {
  const s = planted();
  for (const [label, exact, allChip] of [["砍1", 8, 6], ["砍2", 10, 7.5]]) {
    const affordable = { ...s, energy: exact, energyOverLoad: true };
    assert.equal(contact(affordable, ichigo(label)).kind, "block");
    const below = { ...s, energy: exact - 0.01 };
    const receipt = contact(below, ichigo(label));
    assert.equal(receipt.kind, "break");
    assert.equal(receipt.hpBefore - receipt.hpAfter, allChip);
    assert.equal(receipt.energyAfter, 0);
    assert.deepEqual([receipt.vectorX, receipt.holdAnimation, receipt.dampingX], [5, 42, 0.1]);
    assert.equal(receipt.breakFx.symbolId, 679);
    assert.equal(receipt.breakFx.soundId, 6);
    assert.equal(applyStockGuardContact(below, receipt), null);
  }
});

test("attacker secondary wall recoil is distinct from victim primary block push", () => {
  const wall = { ...planted(), isTouchSide: true };
  const receipt = contact(wall);
  assert.equal(receipt.vectorX, 3);
  assert.equal(receipt.wallRecoil.x, -3 * 1.4);
  assert.equal(receipt.wallRecoil.dampingX, 0.3 * 0.5 * 6);
  const mirrored = contact({ ...wall, x: 357, facing: 1 }, ichigo("砍1", { facing: -1 }));
  assert.equal(mirrored.kind, "block");
  assert.equal(mirrored.vectorX, -3);
  assert.equal(mirrored.effectFacing, -1);
  assert.equal(mirrored.wallRecoil.x, 3 * 1.4);
});

test("FighterMain.renderEnergy waits 24 animation callbacks and uses the active state on the next", () => {
  let actor = {energy: 15, energyMax: 100, energyCooldown: 24, energyOverLoad: false};
  for (let left = 23; left >= 0; left--) {
    actor = stepStockGuardEnergyAnimation(actor);
    assert.deepEqual([actor.energy, actor.energyCooldown], [15, left]);
  }
  for (const [actionState, gain] of [[0, 2], [10, 1.1], [11, 1.1], [12, 1.1], [13, 1.1], [20, .8], [40, 2]]) {
    const next = stepStockGuardEnergyAnimation({...actor, actionState});
    assert.equal(next.energy, 15 + gain);
  }
  const overloaded = stepStockGuardEnergyAnimation({...actor, energy: 29.4, actionState: 13, energyOverLoad: true});
  assert.deepEqual([overloaded.energy, overloaded.energyOverLoad], [30, true]);
  const clear = stepStockGuardEnergyAnimation(overloaded);
  assert.deepEqual([clear.energy, clear.energyOverLoad], [30.6, false]);
  // AS3 checks energy < energyMax before adding, without clamping the result.
  const over = stepStockGuardEnergyAnimation({...actor, energy: 99.5, actionState: 0});
  assert.equal(over.energy, 101.5);
  assert.equal(stepStockGuardEnergyAnimation(over).energy, 101.5);
});
