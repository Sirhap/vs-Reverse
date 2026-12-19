import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  COUNTDOWN_TICKS,
  createBattleClock,
  resolveTimeout,
} from "../core/battle-clock.mjs";

function ticks(clock, count, flags) {
  return Array.from({ length: count }, () => clock.tick(flags));
}

test("source pins both dividers, callback ordering, raw HP, and untouched round residue", () => {
  const root = new URL("../../../decompiled/main/scripts/net/play5d/game/bvn/", import.meta.url);
  const src = (path) => readFileSync(new URL(path, root), "utf8");
  const controller = src("ctrl/game_ctrls/GameCtrl.as");
  assert.match(controller, /Math\.ceil\(GameConfig\.FPS_GAME \/ 30\) - 1/);
  assert.match(controller, /if\(_isPauseGame\)\s*\{\s*return;\s*\}\s*EffectCtrl\.I\.render\(\);[\s\S]*?if\(!_isRenderGame\)\s*\{\s*return;\s*\}\s*checkRenderAnimate\(\);/);
  assert.match(controller, /checkRenderAnimate\(\);\s*if\(_mainLogicCtrl\)\s*\{\s*_mainLogicCtrl\.render\(\);/);
  assert.match(controller, /if\(actionEnable && !_startCtrl && !_endCtrl\)\s*\{\s*renderGameTime\(\);/);
  assert.match(controller, /if\(gameRunData\.gameTimeMax != -1\)\s*\{\s*if\(\+\+_renderTimeFrame > 30\)\s*\{\s*_renderTimeFrame = 0;\s*gameRunData\.gameTime--;/);
  assert.equal((controller.match(/\b_renderTimeFrame\b/g) ?? []).length, 3);
  assert.equal(COUNTDOWN_TICKS, 31);
  assert.match(controller, /actionEnable = false;[\s\S]*?gameRunData\.isTimerOver = true;\s*if\(_loc1_\.hp == _loc2_\.hp\)/);
  assert.match(controller, /if\(_loc1_\.hp > _loc2_\.hp\)/);
  assert.match(src("data/GameRunDataVO.as"), /function nextRound[\s\S]*?round = round \+ 1;\s*gameTime = gameTimeMax;\s*isTimerOver = false;/);
  assert.match(src("ui/fight/FightTimeUI.as"), /if\(_loc2_ == -1\)\s*\{\s*_renderTime = false;\s*_ui\.wuxian\.visible = true;/);
});

test("default 60 game callbacks/second uses callbacks 2,4,…,62; callback 62 drops 60 to 59", () => {
  const clock = createBattleClock();
  const before = ticks(clock, 61);
  assert.deepEqual(before.map((receipt, i) => receipt.animation ? i + 1 : null).filter(Boolean),
    Array.from({ length: 30 }, (_, i) => 2 + 2 * i));
  assert.equal(before.some((r) => r.decremented), false);
  assert.equal(clock.snapshot().gameTime, 60);
  assert.deepEqual(clock.tick(), { animation: true, decremented: true, timeOver: null });
  assert.equal(clock.snapshot().gameTime, 59);
  assert.equal(clock.snapshot().renderTimeFrame, 0);
});

test("a 60-second setting expires on game callback 3720, not callback 3600", () => {
  const clock = createBattleClock();
  assert(!ticks(clock, 3719, { p1Hp: 720, p2Hp: 719 }).some((r) => r.timeOver));
  assert.equal(clock.snapshot().displayTime, 1);
  assert.deepEqual(clock.tick({ p1Hp: 720, p2Hp: 719 }).timeOver,
    { cause: "time-over", round: 1, outcome: { winner: 1, loser: 2, draw: false } });
  assert.equal(clock.snapshot().displayTime, 0);
  assert.equal(clock.snapshot().isTimerOver, true);
  assert(!ticks(clock, 100, { p1Hp: 0, p2Hp: 900 }).some((r) => r.timeOver));
  assert.equal(clock.snapshot().displayTime, 0);
});

test("paused game and hitstop skip divider and countdown; first thaw callback can already animate", () => {
  const clock = createBattleClock({ fightTime: 1 });
  ticks(clock, 61);
  const frozenState = clock.snapshot();
  for (const flags of [{ paused: true }, { renderGame: false }, { paused: true, renderGame: false }]) {
    assert(!ticks(clock, 80, flags).some((r) => r.animation || r.decremented || r.timeOver));
    assert.deepEqual(clock.snapshot(), frozenState);
  }
  assert.deepEqual(clock.tick({ p1Hp: 800, p2Hp: 800 }).timeOver?.outcome,
    { winner: null, loser: null, draw: true });
});

test("intro, result, and externally disabled actions still advance outer animation only", () => {
  for (const flags of [{ starting: true }, { ending: true }, { actionEnabled: false }]) {
    const clock = createBattleClock({ fightTime: 1 });
    const before = ticks(clock, 63, flags);
    assert.equal(before.filter((r) => r.animation).length, 31);
    assert(!before.some((r) => r.decremented || r.timeOver));
    assert.equal(clock.snapshot().renderTimeFrame, 0);
    assert.equal(clock.snapshot().renderAnimateFrame, 1);
    assert(!ticks(clock, 60).some((r) => r.timeOver));
    assert.equal(clock.snapshot().renderTimeFrame, 30);
    assert.deepEqual(clock.tick().timeOver, { cause: "time-over", round: 1, outcome: null });
  }
});

test("a KO before timeout retains original countdown residue through the next round", () => {
  const clock = createBattleClock({ fightTime: 1 });
  ticks(clock, 17); // Eight animation ticks and one pending outer half-step.
  clock.nextRound();
  assert.equal(clock.snapshot().round, 2);
  assert.equal(clock.snapshot().renderTimeFrame, 8);
  assert.equal(clock.snapshot().renderAnimateFrame, 1);
  assert(!ticks(clock, 44).some((r) => r.timeOver));
  assert.deepEqual(clock.tick({ p1Hp: 770.25, p2Hp: 770.26 }).timeOver,
    { cause: "time-over", round: 2, outcome: { winner: 2, loser: 1, draw: false } });
  clock.nextRound();
  assert.equal(clock.snapshot().isTimerOver, false);
  assert.equal(clock.snapshot().displayTime, 1);
  assert.equal(clock.snapshot().renderTimeFrame, 0);
});

test("reset on same controller preserves its counters; new controller starts at phase zero", () => {
  const clock = createBattleClock({ fightTime: 1 });
  ticks(clock, 17);
  clock.nextRound();
  clock.reset({ fightTime: 90 });
  assert.deepEqual(clock.snapshot(), {
    round: 1, gameTime: 90, gameTimeMax: 90, displayTime: 90, isTimerOver: false,
    renderTimeFrame: 8, renderAnimateFrame: 1, renderAnimateGap: 1,
  });
  assert.equal(createBattleClock().snapshot().renderTimeFrame, 0);
});

test("slow and resume reset only the outer divider and use ceiling quantization", () => {
  const clock = createBattleClock({ fightTime: 1 });
  ticks(clock, 61);
  clock.setAnimateFps(12); // ceil(60/12)=5 game callbacks per animation.
  assert.equal(clock.snapshot().renderAnimateFrame, 0);
  assert.equal(clock.snapshot().renderTimeFrame, 30);
  assert(!ticks(clock, 4).some((r) => r.animation));
  assert.equal(clock.tick().decremented, true);
  clock.nextRound();
  clock.setAnimateFps(23); // ceil(60/23)=3.
  assert.deepEqual(ticks(clock, 3).map((r) => r.animation), [false, false, true]);
  clock.setAnimateFps(30);
  assert.equal(clock.snapshot().renderTimeFrame, 1);
  assert.deepEqual(ticks(clock, 2).map((r) => r.animation), [false, true]);
});

test("30 game FPS emits animation on every eligible callback", () => {
  const clock = createBattleClock({ fightTime: 30, gameFps: 30 });
  assert(ticks(clock, 30).every((r) => r.animation && !r.decremented));
  assert.equal(clock.tick().decremented, true);
  assert.equal(clock.snapshot().displayTime, 29);
});

test("unlimited and training display infinity without ticking, with different source initial gameTime", () => {
  const training = createBattleClock({ training: true, fightTime: 90 });
  const unlimited = createBattleClock({ fightTime: -1 });
  assert.equal(training.snapshot().gameTime, 90);
  assert.equal(unlimited.snapshot().gameTime, -1);
  for (const clock of [training, unlimited]) {
    assert.equal(clock.snapshot().displayTime, null);
    assert.equal(clock.snapshot().gameTimeMax, -1);
    assert(!ticks(clock, 500).some((r) => r.decremented || r.timeOver));
    assert.equal(clock.snapshot().renderTimeFrame, 0);
    clock.nextRound();
    assert.equal(clock.snapshot().gameTime, -1);
  }
  training.reset({ training: false });
  assert.equal(training.snapshot().displayTime, 90);
});

test("invalid config and malformed explicit HP are not silently compared", () => {
  for (const fightTime of [0, -2, 59.5, Infinity, NaN, "60", 0x80000000]) {
    assert.throws(() => createBattleClock({ fightTime }), RangeError);
  }
  for (const fps of [NaN, Infinity, 0, -8]) {
    assert.throws(() => createBattleClock({ gameFps: fps }), RangeError);
    assert.throws(() => createBattleClock().setAnimateFps(fps), RangeError);
  }
  assert.throws(() => resolveTimeout("1000", 200), TypeError);
  assert.throws(() => resolveTimeout(1000), TypeError);
  assert.deepEqual(resolveTimeout(550.25, 549.75), { winner: 1, loser: 2, draw: false });
  assert.deepEqual(resolveTimeout(550.25, 550.25), { winner: null, loser: null, draw: true });
});
