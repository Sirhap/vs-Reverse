import assert from "node:assert/strict";
import test from "node:test";
import { createLocalDuel, stepLocalDuel } from "../core/local-duel-state.mjs";

const createActor = (id, position) => ({ id, ...position, hp: 1000 });

test("world samples independent inputs, renders both roles, then pushes and collides", () => {
  const phase = [];
  const initial = createLocalDuel({ createActor });
  const stages = {
    stepActor(a, b, input, ctx) {
      phase.push([a.slot, b.x, input.right ?? false, ctx.animation]);
      return { ...a, x: a.x + (input.right ? 3 : 0) };
    },
    pushBodies(p1,p2) { phase.push("push"); return { p1, p2 }; },
    resolveContacts(p1,p2) { phase.push("contact"); return { p1,p2,contacts: [] }; },
  };
  assert.equal(initial.p1.x, 374.1);
  assert.equal(initial.p2.x, 637.1);
  const next = stepLocalDuel(initial, [{right:true}, {right:false}], stages);
  assert.deepEqual(phase, [["p1",637.1,true,false],["p2",377.1,false,false],"push","contact"]);
  assert.equal(next.p1.x,377.1);
  assert.equal(next.tick, 1);
  assert.equal(initial.p1.x, 374.1);
});

test("effect thaw resumes on its third wall; paused actors and timer do not tick early", () => {
  let state = { ...createLocalDuel({ createActor }), freeze: 3 };
  let called = 0;
  const stages = { stepActor(a) { called++; return a; },
    pushBodies(p1,p2) { return {p1,p2}; },
    resolveContacts(p1,p2) { return {p1,p2}; } };
  state = stepLocalDuel(state, [], stages);
  assert.equal(state.freeze, 2);
  state = stepLocalDuel(state, [], stages);
  assert.equal(state.tick, 0);
  assert.equal(called, 0);
  state = stepLocalDuel(state, [], stages);
  assert.equal(state.tick, 1);
  assert.equal(state.outerTick, 3);
  assert.equal(called, 2);
});

test("time over resolves before a losing same-wall contact and locks the result", () => {
  let state = createLocalDuel({
    createActor: (id, spawn) => ({ id, ...spawn, hp: id === "ichigo" ? 990 : 1000 }),
    fightTime: 1,
  });
  let contactsChecked = 0;
  const hooks = { stepActor(a) { return a; }, pushBodies(p1,p2) { return {p1,p2}; },
    resolveContacts(p1,p2) { contactsChecked++; return {p1,p2}; } };
  for (let wall = 0; wall < 62; wall++) state = stepLocalDuel(state, [], hooks);
  assert.equal(state.phase, "time-over");
  assert.deepEqual(state.result.outcome, { winner: 2, loser: 1, draw: false });
  assert.equal(contactsChecked, 61);
  const locked = stepLocalDuel(state, [], hooks);
  assert.equal(locked.result, state.result);
  assert.equal(contactsChecked, 61);
});

test("body push updates raw hit anchors but does not rewrite published draw anchors", () => {
  const initial = createLocalDuel({ createActor });
  const hooks = {
    stepActor(a) { return { ...a, x: a.x + 1 }; },
    pushBodies(p1, p2) { return { p1: { ...p1, x: p1.x - 0.625 }, p2: { ...p2, x: p2.x + 0.625 } }; },
    resolveContacts(p1,p2) {
      assert.notEqual(p1.x, p1.renderX);
      assert.notEqual(p2.x, p2.renderX);
      return {p1,p2};
    },
  };
  const state = stepLocalDuel(initial, [], hooks);
  assert.equal(state.p1.renderX, initial.p1.x + 1);
  assert.equal(state.p1.x, initial.p1.x + 1 - 0.625);
});

test("original showStart wall still renders both idle actors without contact, inputs or clock loss", () => {
  let state = createLocalDuel({ createActor });
  let renders = 0;
  const hooks = { starting: true,
    stepActor(a,b,input) { renders++; assert.equal(input.attack,false); return a; },
    pushBodies() { assert.fail("body pairs must not run while the opening locks game logic"); },
    resolveContacts() { assert.fail("attack must not sample during opening"); },
  };
  for(let i=0;i<165;i++) state=stepLocalDuel(state,[{attack:true},{attack:true}],hooks);
  assert.equal(renders,330);
  assert.equal(state.clock.snapshot().displayTime,60);
  assert.equal(state.clock.snapshot().renderTimeFrame,0);
});
