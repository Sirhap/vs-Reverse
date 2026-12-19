import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import {
  GROUND_CHAIN_PROFILES, applyGroundChainFrame, createGroundChain, enterGroundJAction,
  readGroundJ, resetGroundChain,
} from "../core/ground-chain.mjs";

const held = Object.freeze({ attack: true });
const noPress = Object.freeze({ attack: false });
const action = (kind, label, actionState) => ({ kind, label, actionState });
const poll = (state, input = held) => {
  const choice = readGroundJ(state, input);
  return choice ? enterGroundJAction(state, choice.label) : state;
};
const paths = {
  ichigo: "decompiled/fighters/ichigo/scripts/ichigo_fla/一护全动作_1.as",
  naruto: "decompiled/fighters/naruto/scripts/naruto_fla/鸣人全动作_1.as",
};
const engine = "decompiled/main/scripts/net/play5d/game/bvn/";
const file = (path) => readFileSync(new URL("../../../" + path, import.meta.url), "utf-8");

function scriptAt(source, frame) {
  assert.match(source, new RegExp(`(?:addFrameScript\\(|,)\\s*${frame - 1},this\\.frame${frame}(?:,|\\))`));
  const body = source.match(new RegExp(`internal function frame${frame}\\(\\)\\s*:\\s*\\*\\s*\\{([^}]*)\\}`));
  assert(body, `source callback body F${frame} missing`);
  return body[1];
}

test("first-form callback tables match the source registrations, set* defaults, idle and endAct", () => {
  const controller = file(engine + "fighter/ctrler/FighterMcCtrler.as");
  for (const [fighter, path] of Object.entries(paths)) {
    const source = file(path);
    assert.match(source, new RegExp(fighter === "ichigo" ? 'symbol="symbol642"' : 'symbol="symbol737"'));
    for (const row of Object.values(GROUND_CHAIN_PROFILES[fighter])) {
      const calls = [...scriptAt(source, row.grantFrame).matchAll(/\.set([A-Z]\w*)\((?:"([^"]+)")?\);/g)];
      const grants = Object.fromEntries(calls.map(([, name, label]) => {
        const setter = controller.match(new RegExp(`function set${name}\\(param1:String = "([^"]+)"[^)]*\\)\\s*:\\s*void\\s*\\{\\s*if\\(!_mc\\.checkFrame\\(param1\\)\\)`));
        assert(setter, `source checked set${name} missing`);
        return [name[0].toLowerCase() + name.slice(1), label ?? setter[1]];
      }));
      assert.deepEqual(row.grants, grants);
      if (row.clearFrame) assert.match(scriptAt(source, row.clearFrame), /\.endAct\(\);/);
      assert.match(scriptAt(source, row.idleFrame), /\.idle\(\);/);
    }
  }
});

test("stock config uses classic held J; neutral block and branch priority are source backed", () => {
  const config = file(engine + "data/ConfigVO.as");
  const actionCtrl = file(engine + "ctrl/game_ctrls/GameCtrl.as");
  const keys = file(engine + "fighter/ctrler/FighterKeyCtrl.as");
  const input = file(engine + "input/GameInputer.as");
  const controller = file(engine + "fighter/ctrler/FighterMcCtrler.as");
  assert.match(config, /keyInputMode:int = 1;/);
  assert.match(actionCtrl, /classicMode = GameData\.I\.config\.keyInputMode == 1/);
  assert.match(keys, /else\s*\{\s*_justDown = 0/);
  assert.match(keys, /GameInputer\.attack\(inputType,_justDown\) && !\(GameInputer\.up\(inputType,0\) \|\| GameInputer\.down\(inputType,0\) \|\| GameInputer\.jump\(inputType,0\)\)/);
  assert.match(keys, /function skill1[\s\S]*return GameInputer\.down\(inputType,0\) && GameInputer\.attack\(inputType,_justDown\)/);
  assert.match(keys, /function skill2[\s\S]*return GameInputer\.up\(inputType,0\) && GameInputer\.attack\(inputType,_justDown\)/);
  assert.match(input, /return call\(param1,param2\);/);
  const floor = controller.slice(controller.indexOf("private function renderFloorAction"), controller.indexOf("private function renderWanKaiCtrl"));
  assert(floor.indexOf("_action.skill2 &&") < floor.indexOf("_action.skill1 &&"));
  assert(floor.indexOf("_action.skill1 &&") < floor.indexOf("_action.attack &&"));
  assert.match(controller, /_doingAirAction = param2 \? param1 : null;\s*_action\.clearAction\(\);/);
});

for (const [fighter, sequence] of Object.entries({
  ichigo: [[135, 139], [152, 162], [173, 184]],
  naruto: [[134, 140], [154, 163], [178, 192], [204, 217]],
})) {
  test(`${fighter}: uninterrupted held J follows only its exact source sequence`, () => {
    let state = poll(createGroundChain(fighter));
    for (let i = 0; i < sequence.length; i++) {
      const [grant, idle] = sequence[i];
      assert.equal(state.action, "砍" + (i + 1));
      assert.deepEqual(state.grants, {});
      assert.equal(poll(applyGroundChainFrame(state, grant - 1)), state, "early J must not chain");
      state = applyGroundChainFrame(state, grant);
      if (i + 1 < sequence.length) {
        const candidate = readGroundJ(state, held);
        assert.deepEqual(candidate, action("attack", "砍" + (i + 2), 10));
        state = poll(state);
      } else {
        assert.equal(readGroundJ(state, held), null);
        assert.equal(applyGroundChainFrame(state, idle - 1).stance, "chain");
        assert.equal(poll(applyGroundChainFrame(state, idle)).action, "砍1");
      }
    }
  });

  test(`${fighter}: a press released before the action grant is not replayed`, () => {
    let state = poll(createGroundChain(fighter));
    const [grant, idle] = sequence[0];
    assert.equal(poll(applyGroundChainFrame(state, grant - 1), held), state);
    state = applyGroundChainFrame(state, grant);
    assert.equal(poll(state, noPress), state);
    assert.equal(poll(applyGroundChainFrame(state, idle - 1), noPress), state);
    state = applyGroundChainFrame(state, idle);
    assert.equal(state.stance, "idle");
    assert.equal(poll(state, noPress), state);
    assert.equal(poll(state, held).action, "砍1");
  });
}

test("endAct closes the real window before idle; an old grant callback cannot reopen it", () => {
  for (const [fighter, frames] of Object.entries({
    ichigo: [[135, 139], [152, 160, 162]],
    naruto: [[134, 140], [154, 163], [178, 185, 192]],
  })) {
    let state = poll(createGroundChain(fighter));
    for (const row of frames.slice(0, -1)) state = poll(applyGroundChainFrame(state, row[0]));
    const [grant, clear, idle] = frames.at(-1);
    state = applyGroundChainFrame(state, grant);
    assert(readGroundJ(state, held));
    assert.deepEqual(applyGroundChainFrame(state, clear - 1).grants, state.grants);
    state = applyGroundChainFrame(state, clear);
    assert.deepEqual(state.grants, {});
    assert.equal(applyGroundChainFrame(state, grant), state);
    assert.equal(readGroundJ(state, held), null);
    assert.equal(applyGroundChainFrame(state, idle).grants.attack, "砍1");
  }
});

test("Naruto fourth strike opens alternate branches but never a fifth J", () => {
  let state = poll(createGroundChain("naruto"));
  for (const grant of [134, 154, 178]) state = poll(applyGroundChainFrame(state, grant));
  state = applyGroundChainFrame(state, 204);
  assert.equal(state.action, "砍4");
  assert.deepEqual(state.grants, { bishaUP: "上必杀", zhao3: "招3", dash: "瞬步" });
  assert.equal(readGroundJ(state, held), null);
  assert.deepEqual(applyGroundChainFrame(state, 212).grants, {});
  assert.equal(applyGroundChainFrame(state, 217).grants.attack, "砍1");
});

test("direction/ground/input gates, outer preemption and movement stances fail closed", () => {
  let state = createGroundChain("ichigo");
  assert.deepEqual(readGroundJ(state, { ...held, up: true, down: true, jump: true }), action("skill2", "砍技2", 11));
  assert.deepEqual(readGroundJ(state, { ...held, down: true }), action("skill1", "砍技1", 11));
  assert.equal(readGroundJ(state, { ...held, jump: true }), null);
  assert.equal(readGroundJ(state, { ...held, grounded: false }), null);
  assert.equal(readGroundJ(state, { ...held, enabled: false }), null);
  assert.equal(readGroundJ(state, { ...held, preempted: true }), null);
  assert.equal(readGroundJ(state, { attack: false, pressed: true }), null);
  assert.equal(poll(state, { ...held, grounded: false }), state);

  state = resetGroundChain(state, "walk");
  assert.equal(readGroundJ(state, { ...held, down: true }), null);
  assert.equal(readGroundJ(state, held).label, "砍1");
  assert.equal(readGroundJ(state, { ...held, up: true }).label, "砍技2");
  state = resetGroundChain(state, "defense");
  assert.equal(readGroundJ(state, held), null);
  assert.equal(readGroundJ(state, { ...held, up: true, down: true }).label, "砍技1");
  state = poll(state, { ...held, down: true });
  assert.equal(state.stance, "locked");
  assert.deepEqual(state.grants, {});
  assert.equal(applyGroundChainFrame(state, 173), state);
});

test("unverified labels, cross-lane frames, and unauthorized target actions cannot grant or advance", () => {
  assert.throws(() => createGroundChain("constructor"), RangeError);
  const limited = createGroundChain("ichigo", { frameLabels: ["砍1", "招1"] });
  assert.equal(enterGroundJAction(limited, "砍2"), limited);
  assert.equal(readGroundJ(limited, { ...held, up: true }), null);
  let state = poll(limited);
  assert.equal(applyGroundChainFrame(state, 134), state, "Naruto's F134 does not apply to Ichigo");
  assert.equal(applyGroundChainFrame(state, 152), state, "砍2's F152 does not apply in 砍1");
  state = applyGroundChainFrame(state, 135);
  assert.deepEqual(state.grants, { zhao1: "招1" });
  assert.equal(readGroundJ(state, held), null, "setAttack checks target label before granting it");
  assert.equal(applyGroundChainFrame(state, 135), state);
  assert.equal(readGroundJ(createGroundChain("naruto", { frameLabels: [] }), held), null);
});

test("a source animation grant is visible at the next world poll, not the grant callback's earlier poll", () => {
  const logic = file(engine + "ctrl/game_ctrls/GameMainLogicCtrler.as");
  assert.match(logic, /param1\.render\(\);\s*if\(_renderAnimate && !param1\.isDestoryed\(\)\)\s*\{\s*param1\.renderAnimate\(\);/);
  let state = poll(createGroundChain("ichigo"));
  const beforeCallback = poll(applyGroundChainFrame(state, 134));
  assert.equal(beforeCallback.action, "砍1");
  state = applyGroundChainFrame(beforeCallback, 135);
  assert.equal(state.action, "砍1", "frame callback grants; it does not sample an input");
  assert.equal(poll(state).action, "砍2");
});
