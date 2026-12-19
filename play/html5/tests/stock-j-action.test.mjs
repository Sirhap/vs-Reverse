import test from "node:test";
import assert from "node:assert/strict";
import { createStockWalk, advanceStockWalkPosition } from "../core/stock-walk.mjs";
import {
  advanceStockJAction, advanceStockJPosition, enterStockJAction, readStockJAction, stockJAllowsCatch, STOCK_J_ACTION,
} from "../core/stock-j-action.mjs";
import { readStockFirstJFrame } from "../core/stock-first-j.mjs";
import { STOCK_FIRST_J_SOURCE } from "./stock-first-j-source-fixture.mjs";

const create = (id = "ichigo", facing = 1) => ({
  ...createStockWalk(id, { x: 400, y: 570, facing }), isAlive: true, inAir: false,
});
const body = (x, width = 20) => ({ x, width, y: 520, height: 40 });
const aligned = (gap, targetY = 570, targetActionState = 0) => ({
  attackerBody: body(390), targetBody: body(410 + gap), targetY, targetActionState,
});

test("stock root, motion, grant and sound metadata agree with independent canonical fighter fixture", () => {
  const source = STOCK_FIRST_J_SOURCE.fighters.ichigo;
  assert.equal(STOCK_J_ACTION.actorSymbol, source.actorSymbol);
  assert.equal(STOCK_J_ACTION.label, STOCK_FIRST_J_SOURCE.actionLabel);
  assert.deepEqual([STOCK_J_ACTION.start, STOCK_J_ACTION.last], source.actionFramesInclusive);
  assert.deepEqual([STOCK_J_ACTION.firstActive, STOCK_J_ACTION.lastActive], source.attack.framesInclusive);
  assert.deepEqual([STOCK_J_ACTION.move, STOCK_J_ACTION.moveRatio, STOCK_J_ACTION.grant],
    [source.motion.startFrame, source.motion.speedRatio, source.motion.stopFrame]);
  assert.equal(STOCK_J_ACTION.idleCallback, source.returnToIdleCallbackFrame);
  assert.deepEqual([STOCK_J_ACTION.swingFrame, STOCK_J_ACTION.swingSoundId], [source.swing.frame, source.swing.soundId]);
});

test("neutral J requires the current held input and eligible living grounded first form", () => {
  const actor = create();
  assert.equal(readStockJAction(actor, { attack: true }), "砍1");
  assert.equal(readStockJAction({ ...actor, pose: "walk", frame: 10 }, { attack: true }), "砍1");
  assert.equal(readStockJAction(actor, { left: true, attack: true }), "砍1");
  assert.equal(readStockJAction(actor, { rightTapped: true, attackTapped: true }), null);
  for (const key of ["down", "up", "jump"]) {
    assert.equal(readStockJAction(actor, { attack: true, [key]: true }), null);
  }
  for (const gate of [{ enabled: false }, { grounded: false }, { alive: false }, { preempted: true }]) {
    assert.equal(readStockJAction(actor, { attack: true }, gate), null);
  }
  for (const rejected of [{ ...actor, isAlive: false }, { ...actor, inAir: true },
    { ...actor, pose: "attack", actionState: 10 }, { ...actor, pose: "landing", actionState: 14 },
    create("naruto")]) assert.equal(readStockJAction(rejected, { attack: true }), null);
});

test("throw-first decision uses source cached body gap, facing and anchor-Y boundaries", () => {
  const actor = create();
  assert.equal(stockJAllowsCatch(actor, aligned(1.999)), true);
  assert.equal(stockJAllowsCatch(actor, aligned(2)), false);
  assert.equal(stockJAllowsCatch(actor, aligned(-1)), true);
  assert.equal(stockJAllowsCatch(actor, aligned(1, 570.999)), true);
  assert.equal(stockJAllowsCatch(actor, aligned(1, 571)), false);
  assert.equal(stockJAllowsCatch(actor, aligned(1, 570, 21)), false);
  assert.equal(stockJAllowsCatch(actor, aligned(1, 570, 20)), true);
  assert.equal(stockJAllowsCatch({ ...actor, facing: -1 }, aligned(1)), false);
  assert.equal(stockJAllowsCatch({ ...actor, facing: -1 }, {
    ...aligned(1), targetBody: body(369),
  }), true);
  assert.equal(stockJAllowsCatch(actor, { ...aligned(1), targetBody: null }), false);
  assert.equal(stockJAllowsCatch(actor, { ...aligned(1), attackerBody: null }), false);
});

test("buffered directional catch precedes neutral J; verified throw rejection can fall through", () => {
  const actor = create();
  const input = { attack: true, left: true, right: true };
  assert.equal(readStockJAction(actor, input, { ...aligned(1), catchBuffered: true }), "catch-priority");
  assert.equal(readStockJAction(actor, { left: true, down: true }, { ...aligned(1), catchBuffered: true }), "catch-priority");
  assert.equal(readStockJAction(actor, input, { ...aligned(2), catchBuffered: true }), "砍1");
  assert.equal(readStockJAction(actor, input, { ...aligned(1), catchBuffered: false }), "砍1");
  assert.equal(readStockJAction(actor, input, { ...aligned(1), catchBuffered: true, catch1Granted: false }), "砍1");
  assert.equal(readStockJAction(actor, input, { ...aligned(1), catchBuffered: true, targetBody: null }), "砍1");
  assert.equal(readStockJAction(actor, input, { catchBuffered: true }), null);
});

test("entry clears leading primary velocity and damping after old walking displacement; facing stays fixed", () => {
  const walking = Object.freeze({
    ...create("ichigo", -1), pose: "walk", frame: 15, vecX: -6, vecY: 0, vec2X: 3,
    dampingX: 3, dampingY: 2, footstepFrame: 12,
  });
  const worldPaid = advanceStockWalkPosition(walking);
  assert.equal(worldPaid.x, 397);
  assert.equal(readStockJAction(worldPaid, { attack: true, right: true }), "砍1");
  const entered = enterStockJAction(worldPaid);
  assert.deepEqual([entered.x, entered.y, entered.facing, entered.pose, entered.frame, entered.actionState],
    [397, 570, -1, "attack", 127, 10]);
  assert.deepEqual([entered.vecX, entered.vecY, entered.dampingX, entered.dampingY], [0, 0, 0, 0]);
  assert.equal(entered.vec2X, 3);
  assert.equal(entered.footstepFrame, null);
  assert.equal(walking.vecX, -6);
});

test("timeline plays F127–138 once, raw shove starts after F129, grants stop it at F135, F139 returns F1", () => {
  for (const facing of [1, -1]) {
    const initial = enterStockJAction(create("ichigo", facing));
    let actor = initial;
    const byWall = [initial];
    for (let wall = 1; wall <= 25 && actor.pose === "attack"; wall++) {
      actor = advanceStockJAction(advanceStockJPosition(actor), { animation: wall % 2 === 0 });
      byWall.push(actor);
    }
    assert.deepEqual(byWall.filter((_, wall) => wall % 2 === 0).map(s => s.frame),
      [127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 1]);
    assert.equal(byWall[3].vecX, 0);
    assert.equal(byWall[4].vecX, 1.5 * facing);
    assert.equal(byWall[4].x, 400);
    assert.equal(byWall[5].x, 400 + 0.75 * facing);
    assert.deepEqual(byWall.filter((_, wall) => wall % 2 === 0 && byWall[wall].j1Active).map(s => s.frame), [131, 132]);
    for (const s of byWall.filter(s => s.pose === "attack")) {
      assert.equal(Boolean(readStockFirstJFrame("ichigo", s.frame)?.attack), s.j1Active);
    }
    assert.deepEqual(byWall.filter(s => s.swingFrame != null).map(s => [s.swingFrame, s.swingSoundId]), [[131, 73]]);
    assert.equal(byWall[15].actionGrants.attack, undefined); // input on F134 has no continuation
    assert.equal(byWall[16].vecX, 0);
    assert.equal(byWall[16].x, 400 + 9 * facing);
    assert.deepEqual(byWall[16].actionGrants, { attack: "砍2", zhao1: "招1", bisha: "必杀", bishaQi: 100 });
    assert.equal(byWall[17].x, byWall[16].x); // F135 stop first affects next spent vector
    assert.equal(byWall[17].actionGrants.attack, "砍2");
    assert.equal(actor.pose, "idle");
    assert.equal(actor.actionState, 0);
    assert.equal(actor.actionLabel, "站立");
    assert.equal(actor.idleFacingTicks, 1);
    assert.equal(actor.x, 400 + 9 * facing);
    assert.deepEqual(actor.actionGrants, {});
  }
});

test("same-world animation advances F127 to F128 and bypassed walls cannot advance active root", () => {
  const entry = enterStockJAction(create());
  assert.equal(advanceStockJAction(entry).frame, 127);
  assert.equal(advanceStockJAction(entry, { animation: true }).frame, 128);
  assert.throws(() => advanceStockJAction({ ...entry, frame: 139 }), /admitted/);
  assert.throws(() => enterStockJAction(create("naruto")), /expected first-form/);
});
