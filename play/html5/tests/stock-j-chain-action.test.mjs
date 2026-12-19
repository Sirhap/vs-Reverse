import test from "node:test";
import assert from "node:assert/strict";
import { GROUND_CHAIN_PROFILES } from "../core/ground-chain.mjs";
import { createStockWalk } from "../core/stock-walk.mjs";
import { advanceStockJAction, advanceStockJPosition, enterStockJAction } from "../core/stock-j-action.mjs";
import {
  advanceStockJChainAction, advanceStockJChainPosition, enterStockJChainAction,
  readStockJChainAction, STOCK_J_CHAIN_ACTION as J2,
} from "../core/stock-j-chain-action.mjs";

const a = (facing = 1) => ({
  ...createStockWalk("ichigo", { x: 400, y: 570, facing }), isAlive: true, inAir: false,
});

function j1At(frame, facing) {
  let actor = enterStockJAction(a(facing));
  while (actor.frame < frame) actor = advanceStockJAction(actor, { animation: true });
  return actor;
}

function trace(held, facing = 1) {
  let actor = enterStockJAction(a(facing)); // odd callback W1, no animation
  const rows = [null, { actor, admitted: false }];
  for (let wall = 2; wall <= 54; wall++) {
    const animation = wall % 2 === 0;
    let admitted = false;
    if (actor.actionLabel === "砍1") {
      actor = advanceStockJPosition(actor);
      if (readStockJChainAction(actor, { attack: held(wall) }) === J2.label) {
        actor = enterStockJChainAction(actor);
        admitted = true;
      }
    } else if (actor.actionLabel === "砍2") {
      actor = advanceStockJChainPosition(actor);
    }
    if (actor.actionLabel === "砍1") actor = advanceStockJAction(actor, { animation });
    else if (actor.actionLabel === "砍2") actor = advanceStockJChainAction(actor, { animation });
    rows.push({ actor, admitted });
  }
  return rows;
}

test("source J1 grant and J2 callbacks agree with the independently reconstructed ground route", () => {
  const profile = GROUND_CHAIN_PROFILES.ichigo;
  assert.equal(J2.priorGrant, profile["砍1"].grantFrame);
  assert.equal(J2.label, profile["砍1"].grants.attack);
  assert.equal(J2.grant, profile["砍2"].grantFrame);
  assert.equal(J2.end, profile["砍2"].clearFrame);
  assert.equal(J2.idleCallback, profile["砍2"].idleFrame);
  assert.deepEqual([J2.actorSymbol, J2.start, J2.move, J2.firstActive, J2.lastActive, J2.swingFrame, J2.swingSoundId],
    [642, 144, 146, 148, 149, 148, 73]); // raw #642 FrameLabel/DisplayList/StartSound
});

test("F135 authorizes the next input poll, early re-tap and release does not queue any command", () => {
  const early = trace(wall => wall === 6 || wall === 15 || wall === 16);
  assert.equal(early[15].actor.frame, 134);
  assert.equal(early[16].actor.frame, 135); // W16 input before this output
  assert.equal(early[16].actor.actionGrants.attack, "砍2");
  assert.equal(early[17].actor.frame, 135);
  assert(early.slice(1).every(r => !r.admitted && r.actor.actionLabel !== "砍2"));
  assert.equal(early[24].actor.frame, 1);
  assert.equal(early[24].actor.x, 409);

  for (const held of [() => true, wall => wall === 17]) {
    const route = trace(held);
    assert.deepEqual(route.flatMap((r, w) => r?.admitted ? [w] : []), [17]);
    assert.equal(route[17].actor.frame, 144);
    assert.equal(route[17].actor.x, 409);
    assert.equal(route[18].actor.frame, 145);
  }
});

test("only the real current grant, eligible ground and held neutral J can continue", () => {
  const ready = j1At(135);
  assert.equal(readStockJChainAction(ready, { attack: true }), "砍2");
  assert.equal(readStockJChainAction(j1At(138), { attack: true }), "砍2");
  assert.equal(readStockJChainAction(ready, { attack: true, left: true, right: true }), "砍2");
  assert.equal(readStockJChainAction(ready, { attackTapped: true }), null);
  assert.equal(readStockJChainAction(ready, { attack: true, up: true }), null);
  assert.equal(readStockJChainAction(ready, { attack: true, down: true }), null);
  assert.equal(readStockJChainAction(ready, { attack: true, jump: true }), null);
  for (const veto of [{ enabled: false }, { grounded: false }, { alive: false }, { preempted: true }]) {
    assert.equal(readStockJChainAction(ready, { attack: true }, veto), null);
  }
  for (const wrong of [
    { ...ready, actionGrants: {} }, { ...ready, frame: 134 }, { ...ready, frame: 139 },
    { ...ready, id: "naruto" }, { ...ready, actionState: 40 }, { ...ready, facing: 0 },
  ]) {
    assert.equal(readStockJChainAction(wrong, { attack: true }), null);
    assert.throws(() => enterStockJChainAction(wrong), /live 砍2 grant/);
  }
});

test("first already-owed world vector is paid before J2 entry; secondary velocity survives", () => {
  const src = Object.freeze({
    ...j1At(137, -1), vecX: 1.5, vecY: 2, dampingX: 1, dampingY: 0.5,
    vec2X: -3, vec2Y: -4, damping2X: 2, damping2Y: 3, j1Active: true,
  });
  const moved = advanceStockJPosition(src);
  const next = enterStockJChainAction(moved);
  assert.equal(next.x, src.x + 0.75);
  assert.equal(next.y, 570);
  assert.equal(next.facing, -1);
  assert.deepEqual([next.vecX, next.vecY, next.dampingX, next.dampingY], [0, 0, 0, 0]);
  assert.deepEqual([next.vec2X, next.vec2Y, next.damping2X, next.damping2Y], [-3, -4, 2, 3]);
  assert.equal(next.actionLabel, "砍2");
  assert.equal(next.actionState, 10);
  assert.deepEqual(next.actionGrants, {});
  assert.equal(next.j1Active, false);
  assert.equal(next.j2Active, false);
  assert.equal(src.vecX, 1.5);
});

test("F146 writes ±3 after movement; only F148–149 are active, and F152 stops after 18px", () => {
  for (const facing of [-1, 1]) {
    const row = trace(() => true, facing).map(r => r?.actor);
    assert.equal(row[17].frame, 144);
    assert.equal(row[19].vecX, 0);
    assert.equal(row[20].frame, 146);
    assert.equal(row[20].x, 400 + 9 * facing);
    assert.equal(row[20].vecX, 3 * facing);
    assert.equal(row[21].x, 400 + 10.5 * facing);
    const hitFrames = row.filter((a, w) => w % 2 === 0 && a?.j2Active).map(a => a.frame);
    assert.deepEqual(hitFrames, [148, 149]);
    assert.deepEqual(row.filter(a => a?.actionLabel === "砍2" && a.swingFrame != null)
      .map(a => [a.swingFrame, a.swingSoundId]), [[148, 73]]);
    assert.equal(row[31].actionGrants.attack, undefined);
    assert.equal(row[32].frame, 152);
    assert.equal(row[32].vecX, 0);
    assert.equal(row[32].x, 400 + 27 * facing);
    assert.equal(row[33].x, row[32].x);
    assert.deepEqual(row[32].actionGrants,
      { skill2: "砍技2", attack: "砍3", bishaSUPER: "超必杀", bishaSUPERQi: 300, zhao2: "招2" });
  }
});

test("F160 clears J3 grants but keeps drawn F160–161; F162 renders F1 synchronously", () => {
  const rows = trace(() => true);
  const visible = rows.slice(17, 53).filter((_, i) => i === 0 || (17 + i) % 2 === 0)
    .map(r => r.actor.frame);
  assert.deepEqual(visible, [...Array.from({ length: 18 }, (_, i) => 144 + i), 1]);
  assert.equal(rows[47].actor.actionState, 10);
  assert.equal(rows[47].actor.actionGrants.attack, "砍3");
  assert.equal(rows[48].actor.frame, 160);
  assert.equal(rows[48].actor.actionLabel, "砍2");
  assert.equal(rows[48].actor.actionState, 40);
  assert.deepEqual(rows[48].actor.actionGrants, {});
  assert.equal(rows[50].actor.frame, 161);
  assert.equal(rows[50].actor.actionState, 40);
  assert.equal(rows[52].actor.pose, "idle");
  assert.equal(rows[52].actor.frame, 1);
  assert.equal(rows[52].actor.actionState, 0);
  assert.equal(rows[52].actor.idleFacingTicks, 1);
});

test("admission on an animation wall can already show F145; a non-animation wall never advances it", () => {
  const started = enterStockJChainAction(j1At(138));
  assert.equal(advanceStockJChainAction(started).frame, 144);
  assert.equal(advanceStockJChainAction(started, { animation: true }).frame, 145);
  assert.throws(() => advanceStockJChainAction({ ...started, frame: 160 }), /admitted/);
  assert.throws(() => advanceStockJChainAction({ ...started, frame: 162, actionState: 40 }), /admitted/);
});
