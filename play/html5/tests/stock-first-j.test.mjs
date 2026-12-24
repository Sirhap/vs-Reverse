import assert from "node:assert/strict";
import test from "node:test";
import { readStockFirstJFrame, resolveStockFirstJContact } from "../core/stock-first-j.mjs";
import { STOCK_FIRST_J_SOURCE, stockFirstJSourceRect } from "./stock-first-j-source-fixture.mjs";

const source = STOCK_FIRST_J_SOURCE.fighters;
const box = ([x, y, width, height]) => ({ x, y, width, height });
const attack = (fighterId, override = {}) => ({
  fighterId, actorSymbol: source[fighterId].actorSymbol,
  frame: source[fighterId].attack.framesInclusive[0], actionLabel: "砍1", actionState: 10,
  x: 100, y: 570, facing: 1, grounded: true, alive: true, powerRate: 1,
  ...override,
});
const target = (fighterId, override = {}) => ({
  fighterId, actorSymbol: source[fighterId].actorSymbol,
  frame: 1, actionLabel: "站立", actionState: 0,
  x: 130, y: 570, facing: -1, grounded: true, alive: true,
  canBeHit: true, defending: false, steel: false, hurtOverride: false,
  defenseRate: 1, flatDefense: 0, hp: 1000, hpMax: 1000,
  ...override,
});
const resolve = (attacker, victim, extra = {}) =>
  resolveStockFirstJContact({ animationTick: true, attacker, victim, ...extra });

for (const [fighterId, ref] of Object.entries(source)) {
  const enemy = fighterId === "ichigo" ? "naruto" : "ichigo";
  const [actionStart, actionEnd] = ref.actionFramesInclusive;
  const [activeStart, activeEnd] = ref.attack.framesInclusive;

  test(`${fighterId}: all authored first J/idle rects match the source, with no phantom markers`, () => {
    assert.deepEqual(readStockFirstJFrame(fighterId, ref.body.idleFrame), {
      attack: null,
      body: box(stockFirstJSourceRect(ref.outerMatrix, ref.body.idleMatrix)),
    });
    for (let frame = actionStart; frame <= actionEnd; frame++) {
      const row = readStockFirstJFrame(fighterId, frame);
      const placement = ref.body.placements.find(({ framesInclusive: [a, b] }) => a <= frame && frame <= b);
      assert.deepEqual(row.body, box(stockFirstJSourceRect(ref.outerMatrix, placement.matrix)));
      assert.deepEqual(row.attack, frame >= activeStart && frame <= activeEnd ? box(ref.attack.rect) : null);
      assert(Object.isFrozen(row));
    }
    assert.equal(readStockFirstJFrame(fighterId, actionStart - 1), null);
    assert.equal(readStockFirstJFrame(fighterId, ref.returnToIdleCallbackFrame), null);
  });

  test(`${fighterId}: strict active frame namespace, raw HP and original signed hit`, () => {
    for (let frame = actionStart; frame <= actionEnd; frame++) {
      const victim = Object.freeze(target(enemy));
      const attacker = Object.freeze(attack(fighterId, { frame }));
      const event = resolve(attacker, victim);
      if (frame < activeStart || frame > activeEnd) {
        assert.equal(event, null);
        continue;
      }
      assert.deepEqual(event.hitVO, { id: "k1", ...ref.hitVO });
      assert.equal(event.rawDamage, ref.hitVO.power);
      assert.equal(event.hpBefore, 1000);
      assert.equal(event.hpAfter, 1000 - ref.hitVO.power);
      assert.equal(event.hpLost, ref.hitVO.power);
      assert.deepEqual(event.hurtVelocity, { x: ref.hitVO.hitx, y: 0 });
      assert.equal(victim.hp, 1000, "only the caller can apply the receipt");
      assert(Object.isFrozen(event));
      assert(event.hitRect.width > 0 && event.hitRect.height > 0);
      assert.deepEqual(event.hitCenter, {
        x: event.hitRect.x + event.hitRect.width / 2,
        y: event.hitRect.y + event.hitRect.height / 2,
      });
      assert(!Object.hasOwn(event, "hitstop"), "resolver cannot pause the host");
    }
  });

  test(`${fighterId}: facing mirrors both authored rectangles and reverses horizontal knockback`, () => {
    const original = resolve(attack(fighterId), target(enemy));
    const mirrored = resolve(attack(fighterId, { x: -100, facing: -1 }), target(enemy, { x: -130, facing: 1 }));
    assert(mirrored);
    const close = (a, b) => assert(Math.abs(a - b) < 1e-12, `${a} !== ${b}`);
    close(mirrored.hitRect.x, -original.hitRect.x - original.hitRect.width);
    close(mirrored.hitRect.width, original.hitRect.width);
    close(mirrored.hitCenter.x, -original.hitCenter.x);
    assert.equal(mirrored.hitRect.y, original.hitRect.y);
    assert.deepEqual(mirrored.hurtVelocity, { x: -ref.hitVO.hitx, y: 0 });
  });
}

test("exact horizontal and vertical tangencies miss; arbitrarily thin positive area hits", () => {
  const a = readStockFirstJFrame("ichigo", 131).attack;
  const b = readStockFirstJFrame("ichigo", 1).body;
  // Align attacker left edge exactly at 0 and victim right edge at it.
  const attacker = attack("ichigo", { x: -a.x, y: -a.y });
  const fromLeft = target("ichigo", { x: b.x, y: -b.y });
  assert.equal(b.x * -1 + fromLeft.x - b.width + b.width, 0, "horizontal tangency witness");
  assert.equal(resolve(attacker, fromLeft), null);
  assert(resolve(attacker, { ...fromLeft, x: fromLeft.x + 1e-8 }));
  assert.equal(resolve(attacker, { ...fromLeft, x: fromLeft.x - 1e-8 }), null);
  // Align the victim's top edge exactly at the attacker's bottom.
  const below = target("ichigo", { x: 10, y: a.height - b.y });
  assert.equal(below.y + b.y, a.height, "vertical tangency witness");
  assert.equal(resolve(attacker, below), null);
  assert(resolve(attacker, { ...below, y: below.y - 1e-8 }));
});

test("a proven first-J animation body can receive a hit, but guard, steel and unknown state fail closed", () => {
  const attacker = attack("ichigo");
  const victim = target("naruto");
  for (const override of [
    { canBeHit: false }, { canBeHit: undefined }, { defending: true }, { defending: undefined },
    { steel: true }, { steel: undefined }, { hurtOverride: true }, { hurtOverride: undefined },
    { grounded: false }, { alive: false }, { frame: 1, actionState: 20 }, { frame: 10 },
    { frame: 1, actionLabel: "走" }, { actorSymbol: 738 }, { hp: NaN }, { hp: -1 },
    { hp: 0 }, { hp: 1001 }, { hpMax: 3000 }, { defenseRate: 2 }, { flatDefense: 1 },
    { facing: 0 }, { facing: undefined }, { x: NaN }, { y: Infinity }, { x: Number.MAX_VALUE },
  ]) assert.equal(resolve(attacker, { ...victim, ...override }), null);
  for (const override of [
    { actorSymbol: 966 }, { fighterId: "__proto__" }, { fighterId: ["ichigo"] },
    { frame: "131" }, { frame: 133 }, { actionState: 11 }, { actionLabel: "砍2" }, { powerRate: 1.3 },
    { facing: "1" }, { grounded: false }, { alive: undefined }, { x: -Infinity },
  ]) assert.equal(resolve({ ...attacker, ...override }, victim), null);
  assert.equal(resolve(attacker, victim, { animationTick: false }), null);
  assert.equal(resolve(attacker, victim, { animationTick: undefined }), null);
  assert.equal(resolve(attacker, attacker), null);
  assert.equal(resolveStockFirstJContact(null), null);

  for (const frame of [132, 133]) {
    const result = resolve(attacker, { ...victim, frame, actionState: 10, actionLabel: "砍1" });
    assert(result);
    assert.equal(result.rawDamage, 40);
    assert.equal(result.hpAfter, 960);
  }
  const last = resolve(attacker, { ...victim, hp: 15 });
  assert.equal(last.hpAfter, 0);
  assert.equal(last.hpLost, 15);
  assert.equal(last.rawDamage, 40, "source power is not a KO command or remaining health");
  assert.equal(resolve(attacker, { ...victim, canBeHit: false }), null, "host hit protection suppresses re-hit");
});

test("living zero Ichigo first J still requires original positive overlap and active frame",()=>{
  const a=attack("ichigo"),v=target("naruto",{hp:0});
  assert.equal(resolve(a,v),null);
  for(const frame of [131,132]){
    const hit=resolve({...a,frame},v,{allowLivingZeroHp:true});
    assert.deepEqual([hit.rawDamage,hit.hpBefore,hit.hpAfter,hit.hpLost],[40,0,0,0]);
  }
  const low=resolve(a,{...v,hp:10},{allowLivingZeroHp:true});
  assert.deepEqual([low.rawDamage,low.hpLost,low.hpAfter],[40,10,0]);
  const ab=readStockFirstJFrame("ichigo",131).attack,vb=readStockFirstJFrame("naruto",1).body;
  const axis=attack("ichigo",{x:-ab.x,y:-ab.y});
  const tangent=target("naruto",{hp:0,x:vb.x,y:-vb.y});
  assert.equal(resolve(axis,tangent,{allowLivingZeroHp:true}),null);
  assert(resolve(axis,{...tangent,x:tangent.x+1e-8},{allowLivingZeroHp:true}));
  assert.equal(resolve(axis,{...tangent,x:tangent.x-1e-8},{allowLivingZeroHp:true}),null);
  assert.equal(resolve({...a,frame:133},v,{allowLivingZeroHp:true}),null);
});
