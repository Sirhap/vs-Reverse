import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createBattleClock } from "../core/battle-clock.mjs";
import {
  STOCK_ROUND_FLOW_SOURCE as SOURCE, createStockRoundFlow, advanceStockRoundUi,
  advanceStockRoundNumber, finishStockRoundWorld, readStockRoundFlow,
} from "../core/stock-round-flow.mjs";

const art = readStockRoundFlow;
const range = (start, stop) => Array.from({ length: stop - start + 1 }, (_, i) => i + start);
const rootUntil = (state, end) => {
  assert(state.rootFrame <= end || state.variant === "final");
  const events = [];
  const seenFrames = [art(state).rootFrame];
  const cap = 100;
  for (let n = 0; art(state).rootFrame !== end && n < cap; n++) {
    const next = advanceStockRoundUi(state);
    state = next.state;
    seenFrames.push(art(state).rootFrame);
    events.push(...next.events);
  }
  assert.equal(art(state).rootFrame, end);
  return { state, seenFrames, events };
};

test("normal ROUND and FIGHT use exact root frames and real events, not a synthetic countdown", () => {
  const start = createStockRoundFlow({ round: 1 });
  assert.deepEqual(art(start), {
    round: 1, variant: "normal", rootFrame: 10, numberFrame: null, rootY: -50,
    rootIntentionalBlank: false, startComplete: false,
    starting: true, actionEnabled: false, timerEnabled: false, allowLoseHP: false,
  });
  const { state, seenFrames, events } = rootUntil(start, 88);
  assert.deepEqual(seenFrames, range(10, 88));
  assert.deepEqual(events, [
    { type: "sound", track: "root", sourceFrame: 12, soundId: 143 },
    { type: "number-play", rootFrame: 27, frame: 10, label: "r1" },
    { type: "number-play", rootFrame: 28, frame: 10, label: "r1" },
    { type: "fight_in", rootFrame: 55 },
    { type: "fight", rootFrame: 58 },
    { type: "sound", track: "root", sourceFrame: 58, soundId: 165 },
    { type: "complete", rootFrame: 88 },
  ]);
  assert.equal(art(state).startComplete, true);
  assert.equal(art(state).rootIntentionalBlank, true);
  assert.equal(art(state).actionEnabled, false);
  assert.equal(art(state).timerEnabled, false);
  assert.equal(art(state).allowLoseHP, false);
});

test("F88 locks the current clock and world until post-world GameStartCtrl completion", () => {
  const state = rootUntil(createStockRoundFlow(), 88).state;
  assert.equal(finishStockRoundWorld(state).state, state);
  assert.equal(finishStockRoundWorld(state, { worldRan: false }).state, state);
  assert.equal(finishStockRoundWorld(state, { worldRan: true, startControllerReady: false }).state, state);
  assert.equal(finishStockRoundWorld(rootUntil(createStockRoundFlow(), 87).state, { worldRan: true }).events.length, 0);
  assert.deepEqual(advanceStockRoundUi(state).events, [], "F88 stop must not dispatch COMPLETE again");
  const done = finishStockRoundWorld(state, { worldRan: true });
  assert.deepEqual(done.events, [{ type: "round-open", rootFrame: 88, appliesToNextWall: true }]);
  assert.equal(art(done.state).actionEnabled, true);
  assert.equal(art(done.state).timerEnabled, true);
  assert.equal(art(done.state).allowLoseHP, true);
  assert.equal(art(done.state).starting, false);
  assert.deepEqual(finishStockRoundWorld(done.state, { worldRan: true }).events, []);
  assert.equal(advanceStockRoundUi(done.state).state, done.state);
});

for (const [round, start, soundFrame, soundId, stop] of [
  [1, 10, 16, 150, 17], [2, 27, 33, 153, 34], [3, 44, 50, 156, 51], [4, 61, 66, 159, 67],
]) {
  test(`r${round}: child has independent source playhead, double reset, correct cue and stop`, () => {
    let state = rootUntil(createStockRoundFlow({ round }), 27).state;
    assert.equal(art(state).numberFrame, start);
    state = advanceStockRoundNumber(state).state;
    assert.equal(art(state).rootFrame, 27, "child native motion does not advance HUD root");
    assert.equal(art(state).numberFrame, start + 1);
    state = advanceStockRoundUi(state).state;
    assert.equal(art(state).rootFrame, 28);
    assert.equal(art(state).numberFrame, start, "source resets child again at F28");
    state = advanceStockRoundUi(state).state;
    assert.equal(art(state).numberFrame, start, "ordinary root advancement is not a child tick");
    assert.equal(advanceStockRoundNumber(state, { nativeAnimation: false }).state, state);
    const heard = [];
    for (let f = start + 1; f <= stop; f++) {
      const next = advanceStockRoundNumber(state);
      state = next.state;
      heard.push(...next.events);
      assert.equal(art(state).numberFrame, f);
    }
    assert.deepEqual(heard, [{ type: "sound", track: "number", sourceFrame: soundFrame, soundId }]);
    assert.equal(advanceStockRoundNumber(state).state, state, "source stop frame holds");
    state = rootUntil(state, 55).state;
    assert.equal(art(state).numberFrame, null, "RemoveObject2 at root F55");
    assert.equal(advanceStockRoundNumber(state).state, state);
  });
}

test("final path has its own F97 cue, one blank label wall and no round-number track", () => {
  for (const round of [5, 6]) {
    const { state, seenFrames, events } = rootUntil(createStockRoundFlow({ round }), 140);
    assert.deepEqual(seenFrames, range(95, 140));
    assert.deepEqual(events, [{ type: "sound", track: "root", sourceFrame: 97, soundId: 172 }]);
    assert.equal(art(state).variant, "final");
    assert.equal(art(state).rootIntentionalBlank, true);
    assert.equal(art(state).numberFrame, null);
    assert.equal(art(state).starting, true);
    assert.equal(advanceStockRoundUi(state, { uiAnimation: false }).state, state);
    const jump = advanceStockRoundUi(state);
    assert.equal(art(jump.state).rootFrame, 55);
    assert.deepEqual(jump.events, [{ type: "fight_in", rootFrame: 55 }]);
    const tail = rootUntil(jump.state, 88);
    assert.deepEqual(tail.seenFrames, range(55, 88));
    assert.deepEqual(tail.events, [
      { type: "fight", rootFrame: 58 }, { type: "sound", track: "root", sourceFrame: 58, soundId: 165 },
      { type: "complete", rootFrame: 88 },
    ]);
  }
});

test("a 60 Hz host example opens actions and leaves timer 60 on the F88 wall", () => {
  let opening = createStockRoundFlow();
  const clock = createBattleClock();
  const heard = [];
  let outer = 0;
  while (art(opening).starting) {
    outer++;
    const native = advanceStockRoundNumber(opening);
    opening = native.state;
    const ui = advanceStockRoundUi(opening, { uiAnimation: outer % 2 === 0 });
    opening = ui.state;
    heard.push(...native.events, ...ui.events);
    const gate = art(opening);
    const elapsed = clock.tick({ starting: gate.starting, actionEnabled: gate.actionEnabled });
    assert.equal(elapsed.decremented, false);
    assert.equal(clock.snapshot().renderTimeFrame, 0);
    assert.equal(clock.snapshot().gameTime, 60);
    opening = finishStockRoundWorld(opening, { worldRan: true }).state;
  }
  assert.equal(outer, 156, "78 exact root advances at this demonstrated UI phase");
  assert.deepEqual(heard.filter((e) => e.type === "sound").map((e) => e.soundId), [143, 150, 165]);
  for (let wall = 1; wall <= 61; wall++) {
    clock.tick({ starting: art(opening).starting, actionEnabled: art(opening).actionEnabled });
    assert.equal(clock.snapshot().gameTime, 60);
  }
  clock.tick({ starting: false, actionEnabled: true });
  assert.equal(clock.snapshot().gameTime, 59, "31 newly eligible game animation frames");
});

test("gates cannot be changed by a forged paint receipt or invalid round", () => {
  for (const round of [0, -1, 3.1, "3", 0x80000000]) assert.throws(() => createStockRoundFlow({ round }), RangeError);
  const state = createStockRoundFlow();
  assert(Object.isFrozen(state));
  assert(Object.isFrozen(art(state)));
  assert.throws(() => readStockRoundFlow({ ...state, opened: true }), TypeError);
  assert.throws(() => finishStockRoundWorld({ ...state, completePending: true }, { worldRan: true }), TypeError);
});

test("checked-in AS3 still proves root events, child reset/stop and the GameCtrl phase order", () => {
  const file = (p) => readFileSync(new URL(`../../../${p}`, import.meta.url), "utf8");
  const clip = file("decompiled/ui/fight/scripts/fight_fla/game_start_mc_44.as");
  assert.match(clip, /symbol="symbol194"/);
  assert.match(clip, /function frame27\(\)[\s\S]*this\.nummc\.gotoAndPlay\("r" \+ this\.\$round\);[\s\S]*function frame28\(\)[\s\S]*this\.nummc\.gotoAndPlay\("r" \+ this\.\$round\);/);
  assert.match(clip, /function frame55\(\)[\s\S]*new Event\("fight_in"\)/);
  assert.match(clip, /function frame58\(\)[\s\S]*new Event\("fight"\)/);
  assert.match(clip, /function frame88\(\)[^{]*\{\s*stop\(\);\s*dispatchEvent\(new Event\(Event\.COMPLETE\)\);/);
  const numberClip = file("decompiled/ui/fight/scripts/fight_fla/round_num_mc_45.as");
  assert.match(numberClip, /symbol="symbol162"/);
  for (const { stop } of Object.values(SOURCE.number)) {
    assert.match(numberClip, new RegExp(`function frame${stop}\\(\\)[^{]+\\{\\s*stop\\(\\);`));
  }
  const root = "decompiled/main/scripts/net/play5d/game/bvn/";
  const ui = file(root + "ui/fight/FightUI.as");
  assert.match(ui, /ui\.startKOmc\.y = -50;\s*ui\.startKOmc\.\$round = round;\s*ui\.startKOmc\.gotoAndStop\(round < 5 \? "start" : "start_final"\)/);
  assert.match(ui, /_loc1_\.indexOf\("go:"\) != -1[\s\S]*?_loc2_\.gotoAndStop\(_loc1_\.split\("go:"\)\[1\]\);/);
  const game = file(root + "ctrl/game_ctrls/GameCtrl.as");
  assert.match(game, /gameState\.render\(\);\s*if\(!_isRenderGame\)\s*\{\s*return;\s*\}\s*checkRenderAnimate\(\);[\s\S]*?_mainLogicCtrl\.render\(\);[\s\S]*?actionEnable = false;\s*_loc2_ = _startCtrl\.render\(\);[\s\S]*?actionEnable = true;\s*gameRunData\.setAllowLoseHP\(true\);/);
  assert.match(game, /if\(actionEnable && !_startCtrl && !_endCtrl\)\s*\{\s*renderGameTime\(\);/);
});
