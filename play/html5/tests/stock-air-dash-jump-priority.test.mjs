import assert from "node:assert/strict";
import test from "node:test";
import {createUnverifiedStockTrainingSimulation, stepStockTrainingWorld} from "../core/stock-training-world.mjs";

function practice(seat) {
  let {state} = createUnverifiedStockTrainingSimulation({groundDashSeat: seat});
  function tick(keys = {}) {
    const next = stepStockTrainingWorld(state, seat === 1 ? [keys, {}] : [{}, keys]);
    state = next.state;
    return state.battle["p" + seat];
  }
  function until(predicate, keys = {}) {
    for (let i = 0; i < 160; i++) {
      const actor = tick(keys);
      if (predicate(actor)) return actor;
    }
    assert.fail("movement transition did not occur within 160 world ticks");
  }
  tick();
  return {tick, until};
}
const landed = a => a.move?.jumpState?.phase === "landing";
const standing = a => a.active === "move" && a.pose === "idle" && a.frame === 1;

// FighterKeyCtrl.dash excludes down, not jump. FighterMcCtrler checks an
// authorized jump first; setAirAllAct grants dash at launch, whereas setJump
// is delayed until five animation callbacks after entering midair.
for (const [seat, fighter] of [[1, "ichigo"], [2, "naruto"]]) {
  test(fighter + ": holding K on ascent permits L before the air-jump grant; landing restores the budget", () => {
    const {tick, until} = practice(seat);
    const rise = until(a => a.inAir, {jump: true});
    assert.equal(rise.id, fighter);
    assert.equal(rise.move.jumpState.jumpTimes, 1);
    assert.equal(rise.move.jumpState.jumpGranted, false);
    const dash = tick({jump: true, dash: true});
    assert.equal(dash.active, "dash");
    assert.equal(dash.airDash, true);
    assert.equal(dash.energy, 70);
    assert.equal(dash.move.jumpState.jumpTimes, 0);
    const fall = until(a => a.active !== "dash");
    assert.equal(fall.move.jumpState.jumpTimes, 0);
    assert.notEqual(tick({dash: true}).active, "dash");
    const land = until(landed);
    assert.equal(land.move.jumpState.jumpTimes, 2);
    assert.equal(land.move.jumpState.landingAttackGranted, false);
    until(standing);
    const nextRise = until(a => a.inAir, {jump: true});
    assert.equal(nextRise.move.jumpState.jumpTimes, 1);
  });
  test(fighter + ": down blocks L; an open air-jump grant takes priority over L", () => {
    const {tick, until} = practice(seat);
    until(a => a.inAir, {jump: true});
    const denied = tick({down: true, dash: true});
    assert.notEqual(denied.active, "dash");
    assert.equal(denied.move.jumpState.jumpTimes, 1);
    until(a => a.inAir && a.move.jumpState.jumpGranted);
    const both = tick({jump: true, dash: true});
    assert.notEqual(both.active, "dash");
    assert.equal(both.energy, 100);
  });
  test(fighter + ": an overloaded air dash cannot burn the spare jump", () => {
    const {tick, until} = practice(seat);
    for (let i = 0; i < 6; i++) {
      const dash = tick({dash: true, [i % 2 ? "left" : "right"]: true});
      assert.equal(dash.active, "dash");
      assert.equal(dash.energyOverLoad, i === 5);
      until(standing);
      tick();
    }
    const rise = until(a => a.inAir, {jump: true});
    assert(rise.energyOverLoad && rise.energy < 30);
    const denied = tick({dash: true, jump: true});
    assert.notEqual(denied.active, "dash");
    assert.equal(denied.move.jumpState.jumpTimes, 1);
    assert.equal(denied.energyCooldown <= rise.energyCooldown, true);
  });
}
