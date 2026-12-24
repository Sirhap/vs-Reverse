import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  STOCK_NARUTO_J_ACTION as SPEC, STOCK_NARUTO_J1_CUES as CUES,
  STOCK_NARUTO_J1_ICHIGO_HURT as HURT, advanceNarutoJ1Action, advanceNarutoJ1Position,
  enterNarutoJ1Action, readIchigoNarutoJ1TargetBody, readNarutoJ1Action, resolveNarutoJ1Contact,
} from "../core/stock-naruto-j.mjs";
import { createStockWalk } from "../core/stock-walk.mjs";
import { STOCK_FIRST_J_SOURCE as source, stockFirstJSourceRect } from "./stock-first-j-source-fixture.mjs";
import { stockSecondJWorldRect } from "../core/stock-second-j.mjs";

const standing = (values = {}) => ({
  ...createStockWalk("naruto", { x: 410.1, y: 570, facing: -1 }),
  alive: true, inAir: false, ...values,
});
const attack = (values = {}) => Object.freeze({
  fighterId: "naruto", actorSymbol: 737, actionState: 10, actionLabel: "砍1", frame: 132,
  x: 410.1, y: 570, facing: -1, alive: true, grounded: true, powerRate: 1,
  ...values,
});
const target = (values = {}) => Object.freeze({
  fighterId: "ichigo", actorSymbol: 642, actionState: 0, actionLabel: "站立", frame: 1,
  x: 374.1, y: 570, facing: 1, alive: true, grounded: true, cachedBodyFrame: 1,
  hitGap: 0, canBeHit: true, defending: false, steel: false, hurtOverride: false,
  allowLoseHP: true, defenseRate: 1, flatDefense: 0, hp: 1000, hpMax: 1000, ...values,
});
const run = (attacker, victim, extra = {}) => resolveNarutoJ1Contact({
  animationTick: true, opposingPair: true, counterContact: false, attacker, victim, ...extra,
});
const coord = ({x, y, width, height}) => [x, y, width, height];

test("neutral hold is source-gated, directional catch priority cannot be silently guessed", () => {
  const naruto = standing();
  assert.equal(readNarutoJ1Action(naruto, { attack: true }), "砍1");
  assert.equal(readNarutoJ1Action(naruto, { attackPressed: true }), null);
  for (const direction of ["up", "down", "jump"]) {
    assert.equal(readNarutoJ1Action(naruto, { attack: true, [direction]: true }), null);
  }
  for (const option of [{ enabled: false }, { alive: false }, { grounded: false }, { preempted: true }]) {
    assert.equal(readNarutoJ1Action(naruto, { attack: true }, option), null);
  }
  const held = { attack: true, left: true };
  assert.equal(readNarutoJ1Action(naruto, held), null, "directional catch receipt is missing");
  assert.equal(readNarutoJ1Action(naruto, held, { catchBuffered: false }), "砍1");
  assert.equal(readNarutoJ1Action(naruto, held, { catchBuffered: true }), null, "cached bodies are missing");
  const near = {
    catchBuffered: true, attackerBody: { x: 408, width: 18 }, targetBody: { x: 390, width: 18 },
    targetY: 570, targetActionState: 0,
  };
  assert.equal(readNarutoJ1Action(naruto, held, near), "catch-priority");
  assert.equal(readNarutoJ1Action(naruto, { left: true }, near), "catch-priority", "catch uses separate delayed input");
  assert.equal(readNarutoJ1Action(naruto, held, { ...near, targetActionState: 21 }), "砍1");
  assert.equal(readNarutoJ1Action(naruto, held, { catchBuffered: true, attackerBody: null, targetBody: null }), "砍1");
  assert.equal(readNarutoJ1Action(standing({ pose: "walk", frame: 23 }), { attack: true }), "砍1");
  assert.equal(readNarutoJ1Action(standing({ pose: "walk", frame: 24 }), { attack: true }), null);
  assert.throws(() => enterNarutoJ1Action(standing({ actorSymbol: 738 })), TypeError);
});

test("entry clears primary momentum, F130 writes next ±2, F132 swings once, F134 grants and F140 idles", () => {
  for (const facing of [-1, 1]) {
    const initial = standing({ facing, vecX: 8 * facing, vecY: 2, dampingX: 0.1, dampingY: 0.5, secondaryVecX: 7 });
    let value = enterNarutoJ1Action(initial);
    assert.equal(value.frame, 128);
    assert.equal(value.x, initial.x);
    assert.deepEqual([value.vecX, value.vecY, value.dampingX, value.dampingY, value.secondaryVecX], [0, 0, 0, 0, 7]);
    const swings = [];
    for (let frame = 129; frame <= 139; frame++) {
      // Only the host spends old raw velocity, before dispatching this callback.
      const before = value;
      value = advanceNarutoJ1Position(value);
      assert.equal(value.x, before.x + before.vecX * 0.5);
      const x = value.x;
      value = advanceNarutoJ1Action(value, { animation: true });
      assert.equal(value.x, x, "animation never moves an actor immediately");
      assert.equal(value.frame, frame);
      assert.equal(value.vecX, frame >= 130 && frame < 134 ? facing * 2 : 0);
      assert.equal(value.j1Active, frame === 132 || frame === 133);
      assert.deepEqual(value.actionGrants, frame >= 134 ? { attack: "砍2", zhao1: "招1", bisha: "必杀", bishaQi: 100 } : {});
      if (value.swingFrame !== null) swings.push([value.swingFrame, value.swingSoundId]);
      const stoppedWall = advanceNarutoJ1Action(value);
      assert.equal(stoppedWall.frame, frame);
      assert.equal(stoppedWall.swingFrame, null);
      assert.equal(stoppedWall.swingSoundId, null);
      assert.equal(readNarutoJ1Action(value, { attack: true }), null, "grant belongs to later supported action, not another J1");
    }
    assert.deepEqual(swings, [[132, 58]]);
    const idle = advanceNarutoJ1Action(value, { animation: true });
    assert.deepEqual([idle.pose, idle.frame, idle.actionState, idle.idleFacingTicks], ["idle", 1, 0, 1]);
    assert.equal(idle.secondaryVecX, 7);
    assert.throws(() => advanceNarutoJ1Action(idle, { animation: true }), TypeError);
  }
});

test("raw closed contact on Naruto F132/F133 uses first-form k1 type 2 and raw 20 damage", () => {
  const victim = target();
  for (let frame = 128; frame <= 139; frame++) {
    const event = run(attack({ frame }), victim);
    if (frame !== 132 && frame !== 133) {
      assert.equal(event, null);
      continue;
    }
    assert.deepEqual(event.hitVO, { id: "k1", ...source.fighters.naruto.hitVO });
    assert.equal(event.hpBefore, 1000);
    assert.equal(event.hpAfter, 980);
    assert.equal(event.hpLost, 20);
    assert.equal(event.rawDamage, 20);
    assert.deepEqual(event.hurtVelocity, { x: -2, y: 0 });
    assert.equal(event.gapBefore, 0);
    assert.equal(event.victimFrame, 1);
    assert.equal(event.effect, CUES.hit);
    assert.equal(event.hurt, HURT);
    assert.equal(victim.hp, 1000, "receipt is pure");
    assert(Object.isFrozen(event));
  }
  const mirrored = run(attack({ x: -410.1, facing: 1 }), target({ x: -374.1, facing: -1 }));
  const original = run(attack(), target());
  assert.deepEqual(mirrored.hurtVelocity, { x: 2, y: 0 });
  assert(Math.abs(original.hitCenter.x + mirrored.hitCenter.x) < 1e-12);
  assert.equal(original.hitCenter.y, mirrored.hitCenter.y);
});

test("actual Ichigo current-body evidence covers standing, walking, first J and warm hurt", () => {
  const base = source.fighters.ichigo;
  const idleBounds = stockFirstJSourceRect(base.outerMatrix, base.body.idleMatrix);
  for (const [first, last, label, state] of [
    [1, 1, "站立", 0], [10, 25, "走", 0], [127, 138, "砍1", 10], [144, 159, "砍2", 10], [160, 161, "砍2", 40],
  ]) {
    for (let frame = first; frame <= last; frame++) {
      assert.deepEqual(coord(readIchigoNarutoJ1TargetBody(frame)), idleBounds);
      assert(run(attack(), target({ frame, cachedBodyFrame: frame, actionLabel: label, actionState: state })));
    }
  }
  assert.equal(readIchigoNarutoJ1TargetBody(777), null, "cold hurt label does not donate stale bounds");
  assert.equal(run(attack(), target({ frame: 777, cachedBodyFrame: 777, actionLabel: "被打", actionState: 21 })), null);
  assert.equal(readIchigoNarutoJ1TargetBody(785), null, "clip stopped at its seventh nextFrame");
  assert.deepEqual(coord(readIchigoNarutoJ1TargetBody(778)), [-7.3, -43.2, 24.127459716796874, 41.6865234375]);
  for (let frame = 778; frame <= 784; frame++) {
    const b = target({ frame, cachedBodyFrame: frame, actionLabel: "被打", actionState: 21, hp: 980 });
    assert.equal(run(attack(), b).hpAfter, 960);
    assert.equal(run(attack(), { ...b, hitGap: 1 }), null);
    assert.equal(run(attack(), { ...b, cachedBodyFrame: 1 }), null);
    assert.equal(run(attack(), { ...b, canBeHit: false }), null);
  }
});

test("an exact edge contact misses rather than subtracting lives; positive thin overlap remains a hit", () => {
  const hit = source.fighters.naruto.attack.rect;
  const attacker = attack({ x: -hit[0], y: -hit[1], facing: 1 });
  const body = readIchigoNarutoJ1TargetBody(1);
  const victim = target({ x: body.x, y: -body.y, facing: -1 });
  const world = stockSecondJWorldRect(body, victim);
  assert.equal(world.right, 0);
  assert.equal(run(attacker, victim), null);
  assert(run(attacker, { ...victim, x: victim.x + 1e-8 }));
  assert.equal(run(attacker, { ...victim, x: victim.x - 1e-8 }), null);
});

test("opponent, body cache, damage enable and no counter-contact are mandatory explicit facts", () => {
  for (const extra of [
    { animationTick: false }, { animationTick: undefined }, { opposingPair: false }, { opposingPair: undefined },
    { counterContact: true }, { counterContact: undefined },
  ]) assert.equal(run(attack(), target(), extra), null);
  for (const value of [
    { cachedBodyFrame: undefined }, { allowLoseHP: false }, { allowLoseHP: undefined }, { defending: true },
    { steel: true }, { hurtOverride: true }, { hpMax: 2000 }, { defenseRate: 2 }, { flatDefense: 1 },
    { grounded: false }, { alive: false }, { frame: 149 }, { actionState: 20 }, { actorSymbol: 737 },
    { hp: NaN }, { facing: 0 },
  ]) assert.equal(run(attack(), target(value)), null);
  for (const value of [
    { powerRate: 1.3 }, { actorSymbol: 830 }, { fighterId: "ichigo" },
    { actionLabel: "砍2" }, { actionState: 40 }, { frame: "132" },
  ]) assert.equal(run(attack(value), target()), null);
  assert.equal(resolveNarutoJ1Contact(null), null);
  const low = run(attack(), target({ hp: 9 }));
  assert.equal(low.hpAfter, 0);
  assert.equal(low.hpLost, 9);
  assert.equal(low.rawDamage, 20, "raw source power remains, no invented KO branch");
});

test("source callbacks, original type-2 assets and ordinary standing Ichigo hurt metadata", () => {
  const file = (path) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");
  const decomp = "decompiled/fighters/naruto/scripts/naruto_fla/";
  const actor = file(decomp + "鸣人全动作_1.as");
  assert.match(actor, /function frame130\(\)[^{]+\{\s*parent\.\$mc_ctrler\.movePercent\(0\.25,0\);/);
  assert.match(actor, /function frame134\(\)[^{]+\{\s*parent\.\$mc_ctrler\.setAttack\("砍2"\);\s*parent\.\$mc_ctrler\.setZhao1\(\);\s*parent\.\$mc_ctrler\.setBisha\(\);\s*parent\.\$mc_ctrler\.stopMove\(\);/);
  assert.match(actor, /function frame140\(\)[^{]+\{\s*parent\.\$mc_ctrler\.idle\(\);/);
  const main = file(decomp + "MainTimeline.as").split("internal function frame2()")[1].split("internal function frame3()")[0];
  assert.match(main, /\$fighter_ctrler\.speed = 8;/);
  assert.deepEqual(JSON.parse("{" + main.match(/defineAction\("k1",\{([^}]+)\}\)/)[1] + "}"), source.fighters.naruto.hitVO);
  const engine = "decompiled/main/scripts/net/play5d/game/bvn/";
  assert.match(file(engine + "data/EffectModel.as"),
    /addHitEffect\(2,"XG_qdj",\{\s*"sound":"snd_hit2",\s*"blendMode":"add",\s*"freeze":50,\s*"randRotate":true/);
  const fx = file(engine + "ctrl/EffectCtrl.as");
  assert.match(fx, /var _loc2_:int = param1 \/ 1000 \* GameConfig\.FPS_GAME;/);
  assert.deepEqual([CUES.hit.symbolId, CUES.hit.soundId, CUES.hit.defaultFreezeCounter], [662, 3, 3]);
  assert.deepEqual([CUES.swing.actorFrame, CUES.swing.soundId], [SPEC.swingFrame, SPEC.swingSoundId]);
  assert.deepEqual([HURT.entryFrame, HURT.firstWarmFrame, HURT.lastFrame], [777, 778, 784]);
  assert.deepEqual([HURT.initialHold, HURT.resumeCallback, HURT.initialHitGap], [12, 13, 4]);
  assert.deepEqual(Object.values(HURT.poses), [454, 454, 456, 456, 458, 458, 458, 458]);
});

test("training permission keeps a living zero-HP target hittable but not dead, negative or unadmitted HP",()=>{
 assert.equal(run(attack(), target({hp:0})),null);
 assert.equal(run(attack(),target({hp:0}),{allowLivingZeroHp:"true"}),null);
 const hit=run(attack(),target({hp:0}),{allowLivingZeroHp:true});
 assert.deepEqual([hit.hpBefore,hit.hpAfter,hit.hpLost,hit.rawDamage],[0,0,0,20]);
 for(const fixture of [{hp:-1},{hp:0,alive:false},{hp:0,canBeHit:false}])
  assert.equal(run(attack(),target(fixture),{allowLivingZeroHp:true}),null);
});
