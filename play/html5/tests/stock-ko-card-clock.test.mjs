import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createStockKoCardClock, advanceStockKoCardClock, STOCK_KO_CARD_CLOCK as clock } from "../core/stock-ko-card-clock.mjs";

test("KO card follows real UI callbacks through flashes and has only one source COMPLETE", () => {
  let state = createStockKoCardClock();
  const blanks = [];
  const events = [];
  assert.deepEqual(state, { frame: 145, rootY: 0, blank: false, complete: false });
  for (let frame = 146; frame <= 190; frame++) {
    assert.equal(advanceStockKoCardClock(state).state, state);
    const next = advanceStockKoCardClock(state, { uiAnimation: true });
    state = next.state;
    assert.equal(state.frame, frame);
    assert.equal(state.complete, frame === 190);
    if (state.blank) blanks.push(frame);
    if (next.event) events.push(next.event);
  }
  assert.deepEqual(blanks, [184, 186, 188, 189, 190]);
  assert.deepEqual(blanks, clock.blanks);
  assert.deepEqual(events, [{ type: "complete", sourceFrame: 190 }]);
  const held = advanceStockKoCardClock(state, { uiAnimation: true });
  assert.equal(held.state, state);
  assert.equal(held.event, null);
  assert.throws(() => advanceStockKoCardClock({ ...state, frame: 189 }, { uiAnimation: true }), TypeError);
});

test("original F190 stop/COMPLETE is separate from KO label entry and koBack resumes the world", () => {
  const file = (p) => readFileSync(new URL(`../../../${p}`, import.meta.url), "utf8");
  const timeline = file("decompiled/ui/fight/scripts/fight_fla/game_start_mc_44.as");
  assert.match(timeline, /symbol="symbol194"/);
  assert.match(timeline, /189,this\.frame190/);
  assert.match(timeline, /function frame190\(\)[^{]*\{\s*stop\(\);\s*dispatchEvent\(new Event\(Event\.COMPLETE\)\);/);
  const ui = file("decompiled/main/scripts/net/play5d/game/bvn/ui/fight/FightUI.as");
  assert.match(ui, /ui\.startKOmc\.y = 0;\s*ui\.startKOmc\.gotoAndStop\("ko"\);\s*ui\.startKOmc\.addEventListener\("complete",koBack\);/);
  assert.match(ui, /function koBack\(param1:Event\)[^{]*\{\s*EffectCtrl\.I\.freezeEnabled = true;\s*ui\.startKOmc\.removeEventListener\("complete",koBack\);\s*_playOver = true;\s*GameCtrl\.I\.resume\(\);/);
  assert.match(ui, /setTimeout\(playKO2,500\)/);
});
