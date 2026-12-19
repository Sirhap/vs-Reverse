import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createBattleClock } from "../core/battle-clock.mjs";
import { resolveStockFirstJContact } from "../core/stock-first-j.mjs";
import { resolveStockSecondJContact } from "../core/stock-second-j.mjs";
import { resolveNarutoJ1Contact } from "../core/stock-naruto-j.mjs";
import {
  beginStockNormalJKo, advanceStockGroundJDeath, readStockNormalJWinnerPose, STOCK_NORMAL_J_KO_SOURCE as SOURCE,
} from "../core/stock-normal-j-ko.mjs";

function fatalInput(role, move = 1, seat = 1, hp = 17) {
  const ichigo = role === "ichigo";
  const attacker = {
    fighterId: role, seat, actorSymbol: ichigo ? 642 : 737, frame: ichigo ? (move === 1 ? 131 : 148) : 132,
    actionLabel: move === 1 ? "砍1" : "砍2", actionState: 10,
    x: ichigo ? 374.1 : 414.1, y: 570, facing: ichigo ? 1 : -1,
    grounded: true, alive: true, powerRate: 1,
  };
  const victim = {
    fighterId: ichigo ? "naruto" : "ichigo", seat: 3 - seat, actorSymbol: ichigo ? 737 : 642,
    frame: 1, cachedBodyFrame: 1, actionState: 0, actionLabel: "站立",
    x: ichigo ? 414.1 : 374.1, y: 570, facing: -attacker.facing,
    grounded: true, alive: true, canBeHit: true, hitGap: 0, allowLoseHP: true,
    defending: false, steel: false, hurtOverride: false, defenseRate: 1, flatDefense: 0,
    hp, hpMax: 1000,
  };
  const contact = ichigo ? (move === 1 ? resolveStockFirstJContact : resolveStockSecondJContact) : resolveNarutoJ1Contact;
  const hit = contact({ animationTick: true, opposingPair: true, counterContact: false, attacker, victim });
  assert(hit, "all tests start from actual canonical ground-overlap resolver");
  return {
    mode: 21, autoEndRoundAble: true, endLocked: false, isTimerOver: false, dieDispatched: true,
    singleOpposingNormalContact: true, allowLoseHPBefore: true, attacker, victim, hit,
  };
}

for (const [role, move, seat, hold, hurt, bounce, down, deathVoice] of [
  ["ichigo", 1, 1, 12, 1033, 1061, 1070, 1],
  ["ichigo", 2, 2, 15, 1033, 1061, 1070, 1],
  ["naruto", 1, 2, 12, 777, 805, 814, 4],
]) {
  test(`${role} J${move}: lethal normal hit goes BEATEN, direct bounce, DOWN, DEAD, never 失败`, () => {
    const facts = fatalInput(role, move, seat);
    let state = beginStockNormalJKo(facts);
    assert.deepEqual(state.result, { cause: "ko", winner: seat, loser: 3 - seat, draw: false, isTimerOver: false });
    assert.equal(state.age, 0);
    assert.deepEqual([state.initialHold, state.landOn], [hold, hold + 1]);
    assert.deepEqual([state.phase, state.actionState, state.frame], ["beaten", 21, hurt]);
    assert.deepEqual([state.loserAlive, state.loserHp, state.actionEnabled, state.allowLoseHP], [false, 0, false, false]);
    assert.equal(facts.victim.hp, 17, "DIE receipt and pure state do not mutate supplied fighters");
    assert.equal(facts.victim.alive, true);
    const edges = [];
    for (let age = 1; age <= hold + 5; age++) {
      const stopped = advanceStockGroundJDeath(state, { animationTick: false, grounded: true });
      assert.equal(stopped.state, state, "KO card/frozen/nonanimation walls do not advance fighter age");
      const next = advanceStockGroundJDeath(state, { animationTick: true, grounded: true });
      state = next.state;
      assert.equal(state.age, age);
      edges.push(...next.events.map((ev) => [age, ev]));
      if (age <= hold) assert.deepEqual([state.phase, state.actionState, state.frame], ["beaten", 21, hurt + Math.min(age, 7)]);
      else if (age < hold + 4) assert.deepEqual([state.phase, state.actionState, state.frame], ["bounce", 21, bounce]);
      else if (age === hold + 4) assert.deepEqual([state.phase, state.actionState, state.frame], ["down", 23, down]);
      else assert.deepEqual([state.phase, state.actionState, state.frame], ["dead", 30, down]);
      assert.notEqual(state.frame, SOURCE.fighters[state.loserFighterId].unusedLose);
    }
    assert.deepEqual(edges, [
      [hold + 1, { type: "floor-impact", ...SOURCE.landing }],
      [hold + 1, { type: "death-voice", soundId: deathVoice, voiceType: 2, volume: 1 }],
      [hold + 4, { type: "hurt-down" }],
      [hold + 5, { type: "dead" }],
    ]);
    const ended = advanceStockGroundJDeath(state, { animationTick: true, grounded: true });
    assert.equal(ended.state, state);
    assert.deepEqual(ended.events, []);
    assert(Object.isFrozen(state));
  });
}

test("airborne branch is not fabricated as a grounded landing, even after a grounded start", () => {
  for (const grounded of [false, undefined]) {
    let state = beginStockNormalJKo(fatalInput("ichigo"));
    for (let n = 0; n < 12; n++) state = advanceStockGroundJDeath(state, { animationTick: true, grounded: true }).state;
    const cut = advanceStockGroundJDeath(state, { animationTick: true, grounded });
    const phase = grounded === false ? "needs-hurt-flight" : "needs-ground-proof";
    assert.equal(cut.state.phase, phase);
    assert.equal(cut.state.frame, 1040);
    assert.deepEqual(cut.events, [{ type: "needs-grounded-death-proof", phase }]);
    assert.equal(advanceStockGroundJDeath(cut.state, { animationTick: true, grounded: true }).state, cut.state);
  }
});

test("existing results, no DIE evidence, timeout, unsupported mode and nonfatal hits cannot make a KO", () => {
  const input = fatalInput("ichigo");
  for (const bad of [
    { dieDispatched: false }, { dieDispatched: undefined }, { endLocked: true }, { endLocked: undefined },
    { isTimerOver: true }, { isTimerOver: undefined }, { mode: 40 }, { autoEndRoundAble: false },
    { singleOpposingNormalContact: false }, { allowLoseHPBefore: false },
  ]) assert.equal(beginStockNormalJKo({ ...input, ...bad }), null);
  assert.equal(beginStockNormalJKo(fatalInput("ichigo", 1, 1, 41)), null);
  assert.equal(beginStockNormalJKo({ ...input, victim: { ...input.victim, hp: 0 } }), null);
  assert.equal(beginStockNormalJKo({ ...input, victim: { ...input.victim, seat: 1 } }), null);
  assert.equal(beginStockNormalJKo({ ...input, victim: { ...input.victim, alive: false } }), null);
  assert.equal(beginStockNormalJKo({ ...input, victim: { ...input.victim, grounded: false } }), null);
  assert.equal(beginStockNormalJKo({ ...input, hit: { ...input.hit, hitVO: { ...input.hit.hitVO, hurtType: 1 } } }), null);
  assert.equal(beginStockNormalJKo({ ...input, hit: { ...input.hit, hurtVelocity: { x: 0, y: 0 } } }), null);
});

test("a real timeout wins the wall before a would-be fatal contact and does not mark a fighter dead", () => {
  const input = fatalInput("naruto", 1, 2);
  const clock = createBattleClock({ fightTime: 1 });
  let wall;
  for (let n = 0; n < 62; n++) wall = clock.tick({ p1Hp: input.victim.hp, p2Hp: 1000 });
  assert.equal(wall.timeOver.cause, "time-over");
  assert.deepEqual(wall.timeOver.outcome, { winner: 2, loser: 1, draw: false });
  assert.equal(input.victim.alive, true);
  assert.equal(beginStockNormalJKo({ ...input, isTimerOver: clock.snapshot().isTimerOver }), null);
  assert.equal(SOURCE.presentation.timeOverCardFirst, 220);
  assert.equal(SOURCE.presentation.koCardFirst, 145);
});

test("winner pose waits for actual UI release and precisely rejects native states 12,13,50", () => {
  for (const [fighterId, actorSymbol, first, stop, soundFrame, soundId, soundOutPoint] of [
    ["ichigo", 642, 941, 963, 946, 535, null],
    ["naruto", 737, 1198, 1220, 1203, 679, 111063],
  ]) {
    const winner = { fighterId, actorSymbol, actionState: 0 };
    assert.equal(readStockNormalJWinnerPose(winner), null);
    for (const actionState of [12, 13, 50, undefined]) {
      assert.equal(readStockNormalJWinnerPose({ ...winner, actionState }, { winnerUiReleased: true }), null);
    }
    for (const actionState of [0, 10, 21, 30, 40, 60]) {
      assert.deepEqual(readStockNormalJWinnerPose({ ...winner, actionState }, { winnerUiReleased: true }), {
        label: "胜利", actionState: 61, first, stop, soundFrame, soundId, soundOutPoint,
      });
    }
  }
  assert.deepEqual(SOURCE.presentation, {
    startCardAfterMs: 500, impactArt: "xg_hitover", impactArtId: 217,
    impactSound: "snd_over_hit", impactSoundId: 2218, announcer: "snd_ko", announcerSoundId: 2216,
    enhancedSoundId: 2217, rootSymbol: 194, koCardFirst: 145, koCardComplete: 190,
    timeOverCardFirst: 220, timeOverCardComplete: 263,
    oneFighterZoom: 3.5, normalDeadWinnerDelaySeconds: 2,
  });
});

test("AS3 proves lethal event order, hold and late fall; source timer flag chooses UI, not visual HP", () => {
  const file = (p) => readFileSync(new URL(`../../../${p}`, import.meta.url), "utf8");
  const root = "decompiled/main/scripts/net/play5d/game/bvn/";
  const ctrl = file(root + "fighter/ctrler/FighterMcCtrler.as");
  assert.match(ctrl, /private function doHurt\([\s\S]*?_fighter\.loseHp\(param1\.getDamage\(\)\);\s*if\(_fighter\.isAlive && GameLogic\.checkFighterDie\(_fighter\)\)\s*\{\s*FighterEventDispatcher\.dispatchEvent\(_fighter,"DIE"\);\s*_fighter\.isAlive = false;/);
  assert.match(ctrl, /_hurtHoldFrame = Math\.round\(param1\.hurtTime \/ 1000 \* 30\) \+ GameConfig\.HURT_FRAME_OFFSET/);
  assert.match(ctrl, /_mc\.goFrame\("被打",true,7\)/);
  assert.match(ctrl, /if\(_hurtHoldFrame-- <= 0\)[\s\S]*?if\(_fighter\.isInAir\)[\s\S]*?else\s*\{\s*_mc\.playHurtDown\(\);/);
  assert.match(ctrl, /function doWin\(\)[^{]*\{\s*_fighter\.actionState = 61;\s*_mc\.goFrame\("胜利"\);/);
  const mc = file(root + "fighter/FighterMC.as");
  assert.match(mc, /if\(_goFrameDelay\.delay-- <= 0\)/);
  assert.match(mc, /goFrame\("击飞_弹",false,0,\{\s*"call":playHurtDown2,\s*"delay":2/);
  assert.match(mc, /goFrame\("击飞_倒",false\);\s*_hurtDownFrame = 15;\s*_hurtFlyState = 4;\s*_mcCtrler\.touchFloor\(\);\s*_fighter\.actionState = 23;/);
  assert.match(mc, /case 3:\s*if\(!_fighter\.isAlive\)\s*\{\s*_hurtFlyState = 0;\s*_fighter\.actionState = 30;\s*return;\s*\}\s*if\(--_hurtDownFrame/);
  const game = file(root + "ctrl/game_ctrls/GameCtrl.as");
  assert.match(game, /if\(_endCtrl\)\s*\{\s*return;\s*\}\s*doGameEnd\(param1,param2\);/);
  assert.match(game, /gameRunData\.isTimerOver = true;\s*if\(_loc1_\.hp == _loc2_\.hp\)\s*\{\s*drawGame\(\)/);
  const ui = file(root + "ui/fight/FightUI.as");
  assert.match(ui, /if\(GameCtrl\.I\.gameRunData\.isTimerOver\)\s*\{\s*playTimeOver\(\);/);
  assert.match(ui, /SoundCtrl\.I\.playSwcSound\(snd_over_hit\);\s*setTimeout\(playKO2,500\);/);
  assert.match(ui, /gotoAndStop\("ko"\);\s*ui\.startKOmc\.addEventListener\("complete",koBack\);\s*SoundCtrl\.I\.playSwcSound\(bsKO \? snd_ko_bs : snd_ko\)/);
  const end = file(root + "ctrl/game_ctrls/GameEndCtrl.as");
  assert.match(end, /GameCtrl\.I\.gameRunData\.setAllowLoseHP\(false\);/);
  assert.match(end, /if\(!FighterActionState\.isAllowWinState\(_winner\.actionState\)\)\s*\{\s*return false;\s*\}\s*_winner\.win\(\);/);
});
