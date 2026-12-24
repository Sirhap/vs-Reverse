import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  readIchigoSecondJFrame, readNarutoSecondJTargetBody, resolveStockSecondJContact,
  stockSecondJIntersection, stockSecondJWorldRect,
} from "../core/stock-second-j.mjs";
import { STOCK_SECOND_J_SOURCE as source } from "./stock-second-j-source-fixture.mjs";

const asRect = ([x, y, width, height]) => ({ x, y, width, height });
const attacker = (values = {}) => Object.freeze({
  fighterId: "ichigo", actorSymbol: 642, frame: 148, actionLabel: "砍2", actionState: 10,
  x: 374.1, y: 570, facing: 1, grounded: true, alive: true, powerRate: 1, ...values,
});
const victim = (values = {}) => Object.freeze({
  fighterId: "naruto", actorSymbol: 737, frame: 1, actionLabel: "站立", actionState: 0,
  x: 420.1, y: 570, facing: -1, grounded: true, alive: true,
  hp: 1000, hpMax: 1000, canBeHit: true, hitGap: 0, cachedBodyFrame: 1,
  defending: false, steel: false, hurtOverride: false, defenseRate: 1, flatDefense: 0,
  ...values,
});
const hurt = (frame, values = {}) => victim({
  frame, cachedBodyFrame: frame, actionState: 21, actionLabel: "被打", hp: 960, ...values,
});
const run = (a, b, animationTick = true) => resolveStockSecondJContact({ animationTick, attacker: a, victim: b });

test("canonical Ichigo first form J2 boxes and the only two active frames", () => {
  const ref = source.ichigo;
  for (let frame = 143; frame <= 162; frame++) {
    const row = readIchigoSecondJFrame(frame);
    if (frame < 144 || frame > 161) {
      assert.equal(row, null);
      continue;
    }
    assert.deepEqual(row.body, asRect(ref.body.rect));
    assert.deepEqual(row.attack, frame === 148 || frame === 149 ? asRect(ref.k2.rect) : null);
    assert.equal(Boolean(run(attacker({ frame }), victim())), frame === 148 || frame === 149);
  }
  assert.equal(readIchigoSecondJFrame("148"), null);
  assert.equal(readIchigoSecondJFrame(NaN), null);
  assert.deepEqual(readNarutoSecondJTargetBody(1), asRect(source.naruto.idle.rect));
  assert.equal(readNarutoSecondJTargetBody(1033), null);
  for (let frame = 1034; frame <= 1040; frame++) {
    assert.deepEqual(readNarutoSecondJTargetBody(frame), asRect(source.naruto.standingHurt.rect));
  }
  assert.equal(readNarutoSecondJTargetBody(1041), null);
});

test("warmed Naruto remains vulnerable only after his current animation hit gap reaches zero", () => {
  assert.equal(run(attacker(), hurt(1033)), null, "cold entry image is not collision geometry");
  assert.equal(run(attacker(), hurt(1034, { cachedBodyFrame: 1 })), null, "no previous-frame fallback");
  assert.equal(run(attacker(), hurt(1034, { cachedBodyFrame: undefined })), null);
  for (const frame of [1034, 1035, 1036]) {
    assert.equal(run(attacker(), hurt(frame, { hitGap: 1037 - frame })), null);
  }
  assert.equal(run(attacker(), hurt(1037, { canBeHit: false })), null);
  for (const frame of [1037, 1038, 1039, 1040]) {
    const receipt = run(attacker(), hurt(frame));
    assert(receipt);
    assert.equal(receipt.gapBefore, 0);
    assert.equal(receipt.victimFrame, frame);
    assert.equal(receipt.rawDamage, 50);
    assert.equal(receipt.hpAfter, 910);
  }
});

test("raw source receipt is power 50, type 1, 400 ms hurt and facing-signed velocity, not a HUD edit", () => {
  const b = victim();
  const result = run(attacker(), b);
  assert.deepEqual(result.hitVO, source.ichigo.k2.hitVO);
  assert.equal(result.hpBefore, 1000);
  assert.equal(result.hpAfter, 950);
  assert.equal(result.hpLost, 50);
  assert.equal(result.victimFrame, 1);
  assert.deepEqual(result.hurtVelocity, { x: 2, y: 0 });
  assert.equal(b.hp, 1000);
  assert(Object.isFrozen(result));
  assert(Object.isFrozen(result.hitRect));
  assert(!Object.hasOwn(result, "freeze"));
  assert.deepEqual(result.hitCenter, {
    x: result.hitRect.x + result.hitRect.width / 2, y: result.hitRect.y + result.hitRect.height / 2,
  });
  const mirrored = run(attacker({ x: -374.1, facing: -1 }), victim({ x: -420.1, facing: 1 }));
  assert.deepEqual(mirrored.hurtVelocity, { x: -2, y: 0 });
  assert(Math.abs(mirrored.hitCenter.x + result.hitCenter.x) < 1e-12);
  assert(Math.abs(mirrored.hitRect.width - result.hitRect.width) < 1e-12);
  assert.equal(mirrored.hitRect.y, result.hitRect.y);
  const nearZero = run(attacker(), victim({ hp: 10 }));
  assert.equal(nearZero.hpAfter, 0);
  assert.equal(nearZero.hpLost, 10);
  assert.equal(nearZero.rawDamage, 50);
});

test("the active marker uses actual hurt bdmn, original mirroring, and strict tangency", () => {
  const hit = readIchigoSecondJFrame(148).attack;
  const a = attacker({ x: -hit.x, y: -hit.y });
  const world = stockSecondJWorldRect(hit, a);
  assert.equal(world.left, 0);
  const hurtBody = readNarutoSecondJTargetBody(1040);
  const near = { x: world.right + 14, y: 80, facing: 1 };
  const high = attacker({ x: -hit.x, y: 80 });
  assert.equal(run(high, victim(near)), null, "idle body left edge is too far");
  assert(run(high, hurt(1040, near)), "warmed hurt body extends 2.5 px farther left");
  const tangent = hurt(1040, { x: hurtBody.x, y: -hurtBody.y, facing: -1 });
  const body = stockSecondJWorldRect(hurtBody, tangent);
  assert.equal(body.right, world.left);
  assert.equal(stockSecondJIntersection(world, body), null);
  assert.equal(run(a, tangent), null);
  assert(run(a, { ...tangent, x: tangent.x + 1e-8 }));
  assert.equal(run(a, { ...tangent, x: tangent.x - 1e-8 }), null);
  const vertical = { left: 0, right: 10, top: world.bottom, bottom: world.bottom + 50 };
  assert.equal(stockSecondJIntersection(world, vertical), null);
  assert(stockSecondJIntersection(world, { ...vertical, top: vertical.top - 1e-8 }));
});

test("outside the admitted proof lane guard/armor/air/stale role and nonanimation walls fail closed", () => {
  for (const values of [
    { actionLabel: "砍1" }, { actionState: 40 }, { actorSymbol: 548 }, { powerRate: 2 },
    { fighterId: "naruto" }, { grounded: false }, { alive: false }, { facing: undefined },
    { x: "374.1" }, { frame: "148" },
  ]) assert.equal(run(attacker(values), victim()), null);
  for (const values of [
    { defending: true }, { steel: true }, { hurtOverride: true }, { canBeHit: undefined },
    { hitGap: undefined }, { actorSymbol: 966 }, { cachedBodyFrame: null },
    { grounded: false }, { alive: false }, { hpMax: 2000 }, { defenseRate: 2 },
    { flatDefense: 10 }, { hp: 0 }, { y: Infinity }, { facing: 0 }, { actionState: 20 },
  ]) assert.equal(run(attacker(), victim(values)), null);
  assert.equal(run(attacker(), victim(), false), null);
  assert.equal(resolveStockSecondJContact(null), null);
});

test("AS3 anchors J2 grants/clear and camera/cold-frame rules before any live handoff", () => {
  const file = (path) => readFileSync(new URL(`../../../${path}`, import.meta.url), "utf8");
  const engine = "decompiled/main/scripts/net/play5d/game/bvn/";
  const main = file("decompiled/fighters/ichigo/scripts/ichigo_fla/MainTimeline.as");
  const firstFormMain = main.split("internal function frame2()")[1].split("internal function frame3()")[0];
  const fromSource = firstFormMain.match(/defineAction\("k2",\{([^}]+)\}\)/)[1];
  assert.deepEqual({ id: "k2", ...JSON.parse(`{${fromSource}}`) }, source.ichigo.k2.hitVO);
  const action = file("decompiled/fighters/ichigo/scripts/ichigo_fla/一护全动作_1.as");
  assert.match(action, /function frame146\(\)[^{]+\{\s*parent\.\$mc_ctrler\.movePercent\(0\.5,0\);/);
  assert.match(action, /function frame152\(\)[^{]+\{\s*[\s\S]*?setSkill2\(\);\s*parent\.\$mc_ctrler\.setAttack\("砍3"\);\s*parent\.\$mc_ctrler\.setBishaSUPER\(\);\s*parent\.\$mc_ctrler\.setZhao2\(\);\s*parent\.\$mc_ctrler\.stopMove\(\);/);
  assert.match(action, /function frame160\(\)[^{]+\{\s*parent\.\$mc_ctrler\.endAct\(\);/);
  assert.match(action, /function frame162\(\)[^{]+\{\s*parent\.\$mc_ctrler\.idle\(\);/);
  const mc = file(engine + "fighter/FighterMC.as");
  assert.match(mc, /_bodyAreaCache\.getAreaByFrame\(_mc\.currentFrame\)/);
  assert.match(mc, /_mc\.nextFrame\(\);\s*\}\s*renderChildren\(\);\s*findBodyArea\(\);/);
  assert.doesNotMatch(mc.slice(mc.indexOf("public function goFrame"), mc.indexOf("public function stopRenderMainAnimate")), /findBodyArea/);
  const fighter = file(engine + "fighter/ctrler/FighterMcCtrler.as");
  assert.match(fighter, /renderBeHitGap\(\);\s*if\(_mc\)\s*\{\s*_mc\.renderAnimate\(\);/);
  assert.match(fighter, /if\(--_beHitGap <= 0\)\s*\{\s*_fighter\.isAllowBeHit = true;/);
  assert.match(fighter, /if\(_hurtHoldFrame-- <= 0\)/);
  const game = file(engine + "ctrl/game_ctrls/GameCtrl.as");
  assert.match(game, /EffectCtrl\.I\.render\(\);\s*gameState\.render\(\);[\s\S]*checkRenderAnimate\(\);[\s\S]*_mainLogicCtrl\.render\(\);/);
  const map = file(engine + "ctrl/GameLogic.as");
  assert.match(map, /_camera\.getZoom\(\);\s*_loc6_ = _camera\.getScreenRect\(\);[\s\S]*?getVecX\(\) != 0[\s\S]*?_loc4_ == _camera\.autoZoomMin/);
});

test("explicit living-zero gate preserves the strict J2 frame, warmed cache and geometry",()=>{
  const zero=hurt(1040,{hp:0});
  const a=attacker();
  const live=(attacker,victim)=>resolveStockSecondJContact({animationTick:true,attacker,victim,allowLivingZeroHp:true});
  assert.equal(run(a,zero),null);
  for(const frame of [148,149]){
    const r=live({...a,frame},zero);
    assert.deepEqual([r.rawDamage,r.hpBefore,r.hpAfter,r.hpLost],[50,0,0,0]);
    assert.equal(r.victimFrame,1040);
  }
  const low=live(a,{...zero,hp:20});
  assert.deepEqual([low.rawDamage,low.hpAfter,low.hpLost],[50,0,20]);
  for(const patch of [{hitGap:1},{cachedBodyFrame:null},{hp:-1},{alive:false}]){
    assert.equal(live(a,{...zero,...patch}),null);
  }
  assert.equal(live({...a,frame:147},zero),null);
  assert.equal(live({...a,frame:150},zero),null);
  const attack=readIchigoSecondJFrame(148).attack,body=readNarutoSecondJTargetBody(1040);
  const axis=attacker({x:-attack.x,y:-attack.y});
  const tangent=hurt(1040,{hp:0,x:body.x,y:-body.y,facing:-1});
  assert.equal(live(axis,tangent),null);
  assert(live(axis,{...tangent,x:tangent.x+1e-8}));
  assert.equal(live(axis,{...tangent,x:tangent.x-1e-8}),null);
});
