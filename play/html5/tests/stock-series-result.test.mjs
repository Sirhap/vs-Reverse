import test from "node:test";
import assert from "node:assert/strict";
import { createBattleClock, resolveTimeout } from "../core/battle-clock.mjs";
import {
  advanceStockResultUI, advanceStockResultWorld, createStockSeriesResult, openStockSeriesRound,
  receiveStockResultSignal, settleStockTimeout, STOCK_LOCAL_SINGLE_MODE,
} from "../core/stock-series-result.mjs";

const types = r => r.events.map(e => e.type);
const active = options => openStockSeriesRound(createStockSeriesResult(options)).state;
const receipt = (round, a, b) => ({ cause: "time-over", round, outcome: resolveTimeout(a, b) });
const openResult = (state, a, b) => advanceStockResultWorld(settleStockTimeout(state, receipt(state.round, a, b)).state).state;

function repeated(state, count, step) {
  const events = [];
  for (let i = 0; i < count; i++) {
    const out = step(state);
    state = out.state;
    events.push(...out.events);
  }
  return { state, events };
}

test("consumes the genuine 31-animation timeout from pre-contact raw fractional HP and credits only once", () => {
  const game = active();
  const clock = createBattleClock({ fightTime: 1 });
  let tick;
  for (let wall = 1; wall <= 62; wall++) {
    tick = clock.tick({ p1Hp: 500.25, p2Hp: 500.2 });
    if (wall < 62) assert.equal(tick.timeOver, null);
  }
  const result = settleStockTimeout(game, tick.timeOver);
  assert.equal(result.state.p1Wins, 1);
  assert.equal(result.state.p2Wins, 0);
  assert.equal(result.state.round, 1);
  assert.equal(result.state.isTimerOver, true);
  assert.equal(result.state.actionEnabled, false);
  assert.equal(result.state.allowLoseHP, false);
  assert.equal(result.state.endStep, 0);
  assert.deepEqual(types(result), ["lock-actions", "lock-hp", "round-end"]);
  assert.deepEqual(result.state.result, { cause: "time-over", winner: 1, loser: 2, draw: false });
  assert.equal(settleStockTimeout(result.state, tick.timeOver).state, result.state);
  assert.equal(clock.tick({ p1Hp: 0, p2Hp: 600 }).timeOver, null);
  assert.equal(game.p1Wins, 0);
});

test("CPU mode 22 credits a timeout win once and preserves the match mode", () => {
  const game = active({ mode: 22 });
  const timeout = receipt(1, 100, 200);
  const { state } = settleStockTimeout(game, timeout);
  assert.equal(state.mode, 22);
  assert.equal(state.p2Wins, 1);
  assert.equal(state.p1Wins, 0);
  assert.equal(settleStockTimeout(state, timeout).state, state);
});

test("rejects unsupported modes, early results, mismatched receipts, absent HP and fabricated KO", () => {
  assert.equal(STOCK_LOCAL_SINGLE_MODE, 21);
  for (const mode of [11, 12, 20, 30, 40]) assert.throws(() => createStockSeriesResult({ mode }), /mode 21 or 22/);
  const intro = createStockSeriesResult();
  assert.equal(intro.phase, "round-intro");
  assert.equal(settleStockTimeout(intro, receipt(1, 200, 100)).state, intro);
  const game = openStockSeriesRound(intro).state;
  for (const invalid of [
    null, { ...receipt(2, 200, 100) }, { ...receipt(1, 200, 100), cause: "ko" },
    { ...receipt(1, 200, 100), outcome: null }, { ...receipt(1, 200, 100), outcome: { draw: true } },
    { ...receipt(1, 200, 100), outcome: { winner: 1, loser: 1, draw: false } },
  ]) assert.equal(settleStockTimeout(game, invalid).state, game);
  assert.equal(openStockSeriesRound(game).state, game);
});

test("a timeout draw locks HP without ROUND_END, runs TIME OVER before DRAW, and advances without score", () => {
  const settled = settleStockTimeout(active(), receipt(1, 499.5, 499.5));
  assert.deepEqual(types(settled), ["lock-actions", "lock-hp"]);
  assert.equal(settled.state.isDrawGame, true);
  assert.equal(settled.state.lastWinnerTeam, null);
  assert.equal(receiveStockResultSignal(settled.state, "draw-complete").state, settled.state);

  const showTime = advanceStockResultWorld(settled.state);
  assert.deepEqual(types(showTime), ["show-time-over", "fade-qi-bars"]);
  assert.equal(showTime.state.holdFrames, 600);
  assert.equal(receiveStockResultSignal(showTime.state, "skip").state, showTime.state);
  assert.equal(advanceStockResultUI(showTime.state).state, showTime.state);

  const showDraw = receiveStockResultSignal(showTime.state, "time-over-complete");
  assert.deepEqual(types(showDraw), ["enable-freeze", "show-draw"]);
  assert.equal(showDraw.state.holdFrames, 600);
  const finished = receiveStockResultSignal(showDraw.state, "draw-complete");
  assert.equal(finished.state.holdFrames, 0);
  const next = advanceStockResultWorld(finished.state);
  assert.deepEqual(types(next), ["clear-start-end", "advance-round-clock", "start-next-round", "round-start"]);
  assert.equal(next.state.round, 2);
  assert.equal(next.state.phase, "round-intro");
  assert.equal(next.state.isDrawGame, false);
  assert.equal(next.state.isTimerOver, false);
  assert.equal(next.state.actionEnabled, false);
  assert.deepEqual([next.state.p1Wins, next.state.p2Wins], [0, 0]);
  assert.equal(openStockSeriesRound(next.state).state.allowLoseHP, true);
});

test("timed winner waits 60 UI callbacks, preserves freeze-domain separation, and waits for eligible winner state", () => {
  let state = openResult(active(), 620, 721);
  assert.equal(state.result.winner, 2);
  const timeoutComplete = receiveStockResultSignal(state, "time-over-complete");
  assert.deepEqual(types(timeoutComplete), ["enable-freeze"]);
  state = timeoutComplete.state;
  assert.equal(state.winnerDelay, 60);
  assert.equal(advanceStockResultUI(state, { paused: true }).state, state);
  assert.equal(advanceStockResultWorld(state, { renderGame: false }).state, state);

  const waited = repeated(state, 59, advanceStockResultUI);
  assert.deepEqual(waited.events, []);
  assert.equal(waited.state.winnerDelay, 1);
  assert.equal(waited.state.holdFrames, 600); // UI is not the GameEndCtrl clock
  const show = advanceStockResultUI(waited.state);
  assert.deepEqual(types(show), ["camera-focus-winner", "show-winner", "show-win-marks"]);
  assert.deepEqual(show.events[2], { type: "show-win-marks", seat: 2, wins: 1 });
  assert.equal(show.state.holdFrames, 0);
  assert.equal(advanceStockResultUI(show.state).state, show.state);

  state = show.state;
  for (const value of [12, 13, 50, undefined]) {
    const blocked = advanceStockResultWorld(state, { winnerActionState: value });
    assert.deepEqual(blocked.events, []);
    assert.equal(blocked.state.endStep, 1);
    state = blocked.state;
  }
  const pose = advanceStockResultWorld(state, { winnerActionState: 10 });
  assert.deepEqual(pose.events, [{ type: "winner-pose", seat: 2 }]);
  assert.equal(pose.state.endStep, 2);
  assert.equal(pose.state.holdFrames, 180);
});

test("source post-decrement delay uses 180 eligible holds and moves through a true transition callback", () => {
  let state = openResult(active(), 900, 800);
  state = receiveStockResultSignal(state, "time-over-complete").state;
  state = repeated(state, 60, advanceStockResultUI).state;
  state = advanceStockResultWorld(state, { winnerActionState: 0 }).state;
  const held = repeated(state, 180, advanceStockResultWorld);
  assert.deepEqual(held.events, []);
  assert.equal(held.state.holdFrames, 0);
  const transition = advanceStockResultWorld(held.state);
  assert.deepEqual(types(transition), ["transition-in"]);
  assert.equal(transition.state.endStep, 22);
  assert.equal(transition.state.round, 1);
  const noSignal = repeated(transition.state, 200, advanceStockResultWorld);
  assert.deepEqual(noSignal.events, []);
  assert.equal(noSignal.state.endStep, 22);
  assert.equal(noSignal.state.round, 1);
  const end = advanceStockResultWorld(receiveStockResultSignal(noSignal.state, "transition-complete").state);
  assert.deepEqual(types(end), ["clear-start-end", "fade-fight-ui", "advance-round-clock", "start-next-round", "round-start"]);
  assert.equal(end.state.round, 2);
  assert.equal(end.state.p1Wins, 1);
  assert.equal(end.state.lastWinnerSeat, null);
  assert.equal(end.state.lastWinnerTeam, 1);
});

function completeWinner(state, a, b) {
  let next = openResult(state, a, b);
  next = receiveStockResultSignal(next, "time-over-complete").state;
  next = repeated(next, next.gameFps, advanceStockResultUI).state;
  next = advanceStockResultWorld(next, { winnerActionState: 0 }).state;
  assert.equal(next.endStep, 2);
  next = receiveStockResultSignal(next, "skip").state;
  const transition = advanceStockResultWorld(next);
  assert.deepEqual(types(transition), ["transition-in"]);
  return advanceStockResultWorld(receiveStockResultSignal(transition.state, "transition-complete").state);
}

test("wins persist across alternating rounds and a draw; second win routes to character select instead of opening another round", () => {
  let state = active({ gameFps: 30 });
  state = openStockSeriesRound(completeWinner(state, 1, 2).state).state;
  state = openStockSeriesRound(completeWinner(state, 4, 3).state).state;
  assert.deepEqual([state.round, state.p1Wins, state.p2Wins, state.lastWinnerTeam], [3, 1, 1, 1]);

  let draw = openResult(state, 0, 0);
  draw = receiveStockResultSignal(draw, "time-over-complete").state;
  draw = receiveStockResultSignal(draw, "draw-complete").state;
  state = openStockSeriesRound(advanceStockResultWorld(draw).state).state;
  assert.deepEqual([state.round, state.p1Wins, state.p2Wins, state.lastWinnerTeam], [4, 1, 1, null]);

  const end = completeWinner(state, 800, 801);
  assert.deepEqual(types(end), ["clear-start-end", "fade-fight-ui", "advance-round-clock", "game-end", "return-select"]);
  assert.deepEqual(end.events[3], { type: "game-end", winningTeam: 2 });
  assert.equal(end.state.round, 5);
  assert.equal(end.state.phase, "character-select");
  assert.equal(end.state.fightFinished, true);
  assert.deepEqual([end.state.p1Wins, end.state.p2Wins], [1, 2]);
  assert.equal(openStockSeriesRound(end.state).state, end.state);
});

test("source 10-second fallback is not a fake presentation cue; normal world and manual gates remain separate", () => {
  const draw = openResult(active({ gameFps: 30 }), 0, 0);
  const paused = advanceStockResultWorld(draw, { paused: true });
  assert.equal(paused.state, draw);
  const fallback = repeated(draw, 300, advanceStockResultWorld);
  assert.equal(fallback.state.round, 1);
  assert.deepEqual(fallback.events, []);
  const next = advanceStockResultWorld(fallback.state);
  assert.deepEqual(types(next), ["clear-start-end", "advance-round-clock", "start-next-round", "round-start"]);

  const lockedWin = settleStockTimeout(active(), receipt(1, 1, 2), { autoEndRoundAble: false });
  assert.equal(lockedWin.state.phase, "timeout-blocked");
  assert.equal(lockedWin.state.allowLoseHP, true);
  assert.deepEqual(types(lockedWin), ["lock-actions"]);
  const tied = settleStockTimeout(active(), receipt(1, 1, 1), { autoEndRoundAble: false });
  assert.equal(tied.state.phase, "round-result");
  assert.deepEqual(types(tied), ["lock-actions", "lock-hp"]);
});

test("grounded KO scores exactly once and waits for genuine dead state before the longer winner delay", async () => {
  const {settleStockNormalJKoResult,releaseStockKoCard,seeStockGroundKoDead} = await import("../core/stock-series-result.mjs");
  let s = openStockSeriesRound(createStockSeriesResult()).state;
  const death={result:{cause:"ko",winner:1,loser:2},loserAlive:false,loserHp:0};
  s=settleStockNormalJKoResult(s,death).state;
  assert.equal(s.p1Wins,1);
  assert.equal(s.isTimerOver,false);
  assert.equal(settleStockNormalJKoResult(s,death).state,s);
  assert.equal(seeStockGroundKoDead(s,30).state,s);
  s=releaseStockKoCard(s).state;
  assert.equal(seeStockGroundKoDead(s,23).state,s);
  s=seeStockGroundKoDead(s,30).state;
  assert.equal(s.winnerDelay,120);
  for(let i=0;i<119;i++)s=advanceStockResultUI(s).state;
  assert.equal(s.presentation,"winner-delay");
  assert.equal(advanceStockResultUI(s).state.presentation,"winner-shown");
});
