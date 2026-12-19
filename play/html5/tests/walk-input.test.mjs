import test from "node:test";
import assert from "node:assert/strict";
import { bindWalkInput } from "../core/walk-input.mjs";

function key(target, type, code, fields = {}) {
  const ev = Object.assign(new Event(type, { cancelable: true }), { code, ...fields });
  target.dispatchEvent(ev);
  return ev.defaultPrevented;
}

test("combines held classic horizontal keys with touches and clears on blur", () => {
  const target = new EventTarget();
  let touches = new Set(["KeyD"]);
  const input = bindWalkInput(target, { touch: { sample: () => touches, releaseAll: () => touches.clear() } });
  assert.equal(key(target, "keydown", "KeyA"), true);
  assert.deepEqual(input.sample(), { left: true, right: true });
  target.dispatchEvent(new Event("blur"));
  assert.deepEqual(input.sample(), { left: false, right: false });
});

test("ignores other controls, disabled state and keyboard shortcuts", () => {
  const target = new EventTarget();
  let enabled = true;
  const input = bindWalkInput(target, { enabled: () => enabled });
  assert.equal(key(target, "keydown", "KeyJ"), false);
  assert.equal(key(target, "keydown", "KeyA", { metaKey: true }), false);
  assert.equal(key(target, "keydown", "KeyD"), true);
  enabled = false;
  assert.deepEqual(input.sample(), { left: false, right: false });
  enabled = true;
  assert.deepEqual(input.sample(), { left: false, right: false });
  input.teardown();
  assert.equal(key(target, "keydown", "KeyD"), false);
});

test("K stays disabled in walk-only input; enabled jump still follows held state", () => {
  const target = new EventTarget();
  const walk = bindWalkInput(target);
  assert.equal(key(target, "keydown", "KeyK"), false);
  walk.teardown();
  const jump = bindWalkInput(target, { allowJump: true });
  assert.equal(key(target, "keydown", "KeyK"), true);
  assert.deepEqual(jump.sample(), { left: false, right: false, jump: true });
  key(target, "keyup", "KeyK");
  assert.deepEqual(jump.sample(), { left: false, right: false, jump: false });
  jump.teardown();
});
