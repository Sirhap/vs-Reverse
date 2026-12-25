import assert from "node:assert/strict";
import test from "node:test";
import { bindLocalDuelInput, LOCAL_DUEL_KEYS } from "../core/local-duel-input.mjs";

function keyboard(target, type, code, fields = {}) {
  const e = Object.assign(new Event(type, { cancelable: true }), { code, ...fields });
  target.dispatchEvent(e);
  return e.defaultPrevented;
}
test("factory two-player controls are independently held with real physical code names", () => {
  const root = new EventTarget();
  assert.deepEqual(LOCAL_DUEL_KEYS.map(keys => [keys.down, keys.attack, keys.jump]),
    [["KeyS", "KeyJ", "KeyK"], ["ArrowDown", "Numpad1", "Numpad2"]]);
  const input = bindLocalDuelInput(root);
  keyboard(root, "keydown", "KeyD");
  keyboard(root, "keydown", "Numpad1");
  keyboard(root, "keydown", "ArrowLeft");
  const [p1, p2] = input.sample();
  assert.equal(p1.right, true);
  assert.equal(p1.attack, false);
  assert.equal(p2.left, true);
  assert.equal(p2.attack, true);
  keyboard(root, "keyup", "Numpad1");
  assert.equal(input.sample()[0].right, true);
  assert.equal(input.sample()[1].attack, false);
  assert.equal(keyboard(root, "keydown", "Digit1"), false);
  assert.equal(keyboard(root, "keydown", "KeyL"), false);
  input.teardown();
  assert.equal(keyboard(root, "keydown", "KeyD"), false);
});

test("touch does not overwrite held keyboard for the other player and blur clears both", () => {
  const root = new EventTarget();
  const virtual = new Set(["Numpad2", "KeyA"]);
  const input = bindLocalDuelInput(root, { touch: { sample: () => virtual, releaseAll: () => virtual.clear() } });
  keyboard(root, "keydown", "KeyJ");
  const [p1, p2] = input.sample();
  assert.equal(p1.left && p1.attack && !p1.jump, true);
  assert.equal(p2.jump && !p2.attack, true);
  root.dispatchEvent(new Event("blur"));
  assert.equal(input.sample().some(player => Object.values(player).some(Boolean)), false);
});

test("a newly constructed selector does not inherit an earlier scene's held repeat",()=>{
  const root=new EventTarget(),input=bindLocalDuelInput(root,{allowP2:false});
  assert.equal(keyboard(root,"keydown","KeyJ",{repeat:true}),false);
  assert.equal(input.sample()[0].attack,false);
  assert.equal(keyboard(root,"keydown","Numpad1"),false);
  assert.deepEqual(input.sample()[1],{});
  keyboard(root,"keydown","KeyJ");
  assert.equal(input.sample()[0].attack,true);
  keyboard(root,"keydown","KeyJ",{repeat:true});
  assert.equal(input.sample()[0].attack,true);
  keyboard(root,"keyup","KeyJ");
  assert.equal(input.sample()[0].attack,false);
});

test("P2 original Numpad4 skill remains absent unless the specific fight lane admits it",()=>{
  const root=new EventTarget(),touch=new Set();
  const base=bindLocalDuelInput(root);assert.equal(keyboard(root,"keydown","Numpad4"),false);
  assert.equal(Object.hasOwn(base.sample()[1],"skill"),false);base.teardown();
  const enabled=bindLocalDuelInput(root,{p2Skill:true,touch:{sample:()=>touch,releaseAll:()=>touch.clear()}});
  assert.equal(keyboard(root,"keydown","Numpad4"),true);assert.equal(enabled.sample()[1].skill,true);
  assert.equal(Object.hasOwn(enabled.sample()[0],"skill"),false);
  keyboard(root,"keyup","Numpad4");assert.equal(enabled.sample()[1].skill,false);
  touch.add("Numpad4");assert.equal(enabled.sample()[1].skill,true);enabled.teardown();
});
