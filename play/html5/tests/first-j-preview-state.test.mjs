import assert from "node:assert/strict";
import test from "node:test";
import * as action from "../core/stock-j-action.mjs";
import { createFirstJPreview, stepFirstJPreview } from "../core/first-j-preview-state.mjs";

function play(range, firstWall) {
  let state = createFirstJPreview(range);
  const frames = [];
  for (let world = 1; world <= 75; world++) {
    state = stepFirstJPreview(state, world >= firstWall, { world, animation: world % 2 === 0 }, action);
    frames.push({ world, ...state });
  }
  return frames;
}

test("close first ground J admits either parity and lands once on F131", () => {
  for (const firstWall of [3, 4]) {
    const rows = play("close", firstWall);
    const opening = rows.find(row => row.admitted);
    assert.equal(opening.world, firstWall);
    assert.equal(opening.attacker.frame, firstWall % 2 ? 127 : 128);
    const contacts = rows.filter(row => row.contact);
    assert.equal(contacts.length, 1);
    const i = rows.indexOf(contacts[0]);
    const hit = contacts[0];
    assert.equal(hit.attacker.frame, 131);
    assert.equal(hit.target.frame, 1033);
    assert.equal(hit.target.hp, 960);
    assert.equal(hit.contact.hitType, 1);
    assert.equal(rows[i + 1].freeze, 2);
    assert.equal(rows[i + 2].freeze, 1);
    assert.equal(rows[i + 2].target.frame, 1033);
    assert.equal(rows[i + 3].freeze, 0);
    assert.equal(rows[i + 4].target.frame, 1034);
    assert.equal(rows.at(-1).target.frame, 1);
    assert.equal(rows.at(-1).target.hp, 960);
    assert.equal(rows.at(-1).attacker.frame, 1);
  }
});

test("true Xianshi spawn separation produces a complete whiff with no damage or hurt frame", () => {
  const rows = play("miss", 3);
  assert.ok(rows.some(row => row.attacker.frame === 131));
  assert.ok(rows.some(row => row.attacker.frame === 138));
  assert.equal(rows.at(-1).attacker.frame, 1);
  assert.ok(rows.every(row => row.target.hp === 1000 && row.target.frame === 1 && !row.contact));
});

test("J2 follows the live F135 grant, hits warmed current hurt body once, and an early tap is not buffered", async () => {
  const [j2, contacts] = await Promise.all([
    import("../core/stock-j-chain-action.mjs"), import("../core/stock-second-j.mjs"),
  ]);
  const chain = { ...j2, resolveSecondJ: contacts.resolveStockSecondJContact };
  for (const held of [true, false]) {
    let state = createFirstJPreview("close");
    const trace = [];
    for (let world = 1; world <= 100; world++) {
      const j = world === 4 || (held ? world > 4 && world <= 32 : world === 18);
      state = stepFirstJPreview(state, j, { world, animation: world % 2 === 0 }, action, undefined, chain);
      trace.push({ world, ...state });
    }
    const grant = trace.find(row => row.attacker.actionGrants?.attack === "砍2");
    assert.equal(grant.attacker.frame, 135);
    const hits = trace.filter(row => row.contact);
    assert.deepEqual(hits.map(row => row.contact.id), held ? ["k1", "k2"] : ["k1"]);
    assert.equal(trace.at(-1).target.hp, held ? 910 : 960);
    if (held) {
      const admitted = trace.find(row => row.admittedJ2);
      assert.equal(admitted.world, grant.world + 1);
      assert.equal(admitted.attacker.frame, 144);
      assert.equal(hits[1].attacker.frame, 148);
      assert.equal(hits[1].contact.victimFrame, 1040);
      assert.equal(hits[1].contact.gapBefore, 0);
      assert.equal(hits[1].target.hurtHold, 15);
    } else {
      assert.equal(trace[17].attacker.frame, 134);
      assert.ok(trace.every(row => !row.admittedJ2));
    }
  }
});

test("separate P2 held-S scenario blocks once with normal chip and recovers after release", async () => {
  const guard = await import("../core/stock-guard.mjs");
  let state = createFirstJPreview("close", guard);
  const trace = [];
  for (let world = 1; world <= 72; world++) {
    state = stepFirstJPreview(state, world >= 12 && world < 17,
      { world, animation: world % 2 === 0 }, action, undefined, null, guard, world >= 3 && world < 24);
    trace.push(state);
  }
  const received = trace.filter(row => row.contact);
  assert.equal(received.length, 1);
  const { contact, target } = received[0];
  assert.equal(contact.kind, "block");
  assert.equal(target.frame, 1018);
  assert.equal(contact.hpBefore, 1000);
  assert.equal(target.hp, 998);
  assert.equal(target.energy, 92);
  assert.equal(target.hitGap, 4);
  assert.ok(trace.some(row => row.target.frame === 1021));
  assert.equal(trace.at(-1).target.frame, 1);
});
