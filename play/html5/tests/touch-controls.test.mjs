import assert from "node:assert/strict";
import test from "node:test";
import { bindSampledTouchControls, bindTouchControls } from "../core/touch-controls.mjs";

function arena() {
  const doc = new EventTarget();
  const root = new EventTarget();
  doc.defaultView = new EventTarget();
  doc.hidden = false;
  root.ownerDocument = doc;
  let value = "pan-y", priority = "important";
  root.style = {
    getPropertyValue: () => value,
    getPropertyPriority: () => priority,
    setProperty: (_name, v, p = "") => { value = v; priority = p; },
    removeProperty: () => { value = ""; priority = ""; },
  };

  function button(key) {
    const attrs = new Map();
    const capture = new Set();
    return {
      dataset: { key }, disabled: false,
      closest() { return this; },
      setAttribute(name, v) { attrs.set(name, v); },
      getAttribute(name) { return attrs.get(name) ?? null; },
      setPointerCapture(id) { capture.add(id); },
      hasPointerCapture(id) { return capture.has(id); },
      releasePointerCapture(id) { capture.delete(id); },
    };
  }

  const a = button("KeyA"), alternateA = button("KeyA"), j = button("KeyJ");
  const two = button("Numpad2"), unknown = button("not-a-key");
  root.querySelectorAll = () => [a, alternateA, j, two, unknown];

  function fire(surface, type, target, fields = {}) {
    const event = new Event(type, { cancelable: true });
    Object.defineProperty(event, "target", { value: target });
    Object.assign(event, fields);
    surface.dispatchEvent(event);
    return event;
  }
  return {
    doc, root, a, alternateA, j, two, unknown,
    down: (id, target, button = 0) => fire(root, "pointerdown", target, { pointerId: id, button }),
    up: (id, target) => fire(doc, "pointerup", target, { pointerId: id }),
    cancel: (id, target) => fire(doc, "pointercancel", target, { pointerId: id }),
    lost: (id, target) => fire(root, "lostpointercapture", target, { pointerId: id }),
    click: (target, detail = 0, pointerType = "") => fire(root, "click", target, { detail, pointerType }),
    visible: (hidden) => { doc.hidden = hidden; doc.dispatchEvent(new Event("visibilitychange")); },
    blur: () => doc.defaultView.dispatchEvent(new Event("blur")),
  };
}

const check = (touch, ...codes) => assert.deepEqual([...touch.sample()].sort(), codes.sort());
const pressed = (button) => button.getAttribute("aria-pressed");

test("direction and action remain held on successive ticks; ending either leaves the other", () => {
  const x = arena();
  const touch = bindSampledTouchControls(x.root);
  assert.equal(x.down(1, x.a).defaultPrevented, true);
  x.down(2, x.j);
  check(touch, "KeyA", "KeyJ");
  check(touch, "KeyA", "KeyJ");
  x.up(1, null); // Capture was unnecessary for document-level cleanup.
  check(touch, "KeyJ");
  x.up(2, x.j);
  check(touch);
  assert.equal(pressed(x.a), "false");
  assert.equal(pressed(x.j), "false");
});

test("two buttons sharing a code keep their pressed state until the last pointer leaves", () => {
  const x = arena();
  const touch = bindSampledTouchControls(x.root);
  x.down(9, x.a);
  x.down(10, x.alternateA);
  assert.equal(pressed(x.a), "true");
  assert.equal(pressed(x.alternateA), "true");
  x.up(9, x.a);
  assert.equal(pressed(x.a), "true");
  x.cancel(10, x.alternateA);
  assert.equal(pressed(x.a), "false");
  check(touch, "KeyA");
  check(touch);
});

test("a completed short tap is emitted once and later cancelled touch cannot erase it", () => {
  const x = arena();
  const touch = bindSampledTouchControls(x.root);
  x.down(1, x.j); x.up(1, x.j);
  x.down(2, x.j); x.lost(2, x.j); x.cancel(2, x.j);
  check(touch, "KeyJ"); check(touch);
  x.down(3, x.j); x.cancel(3, x.j);
  check(touch);
  assert.equal(pressed(x.j), "false");
});

test("duplicate pointer notifications and lost capture after up are harmless", () => {
  const x = arena(), events = [];
  bindTouchControls(x.root, { emit: (kind, key, detail) => events.push([kind, key.code, detail?.cancelled]) });
  x.down(1, x.a);
  assert.equal(x.down(1, x.j).defaultPrevented, false);
  x.up(1, null); x.lost(1, x.a); x.cancel(1, x.a);
  assert.deepEqual(events, [["keydown", "KeyA", undefined], ["keyup", "KeyA", false]]);
  assert.equal(pressed(x.j), "false");
});

test("non-pointer activation taps once; unknown, disabled and secondary inputs are ignored", () => {
  const x = arena();
  const touch = bindSampledTouchControls(x.root);
  x.click(x.two);
  assert.equal(x.down(1, x.unknown).defaultPrevented, false);
  assert.equal(x.down(1, x.a, 2).defaultPrevented, false);
  x.j.disabled = true;
  assert.equal(x.down(2, x.j).defaultPrevented, false);
  x.a.setAttribute("aria-disabled", "true");
  x.click(x.a);
  x.click(x.two, 0, "touch");
  check(touch, "Numpad2"); check(touch);
});

test("blur and hiding release all captures and discard queued and held inputs", () => {
  const x = arena();
  const touch = bindSampledTouchControls(x.root);
  x.down(1, x.a); x.down(2, x.j); x.click(x.two);
  x.blur();
  for (const [button, id] of [[x.a, 1], [x.j, 2]]) {
    assert.equal(pressed(button), "false");
    assert.equal(button.hasPointerCapture(id), false);
  }
  check(touch);
  x.down(3, x.j); x.visible(true); x.up(3, x.j);
  check(touch);
});

test("disabling or teardown releases even unsampled pointers and restores inline CSS", () => {
  const x = arena();
  let gameMode = true;
  const touch = bindSampledTouchControls(x.root, { enabled: () => gameMode });
  assert.equal(x.root.style.getPropertyValue("touch-action"), "none");
  x.down(1, x.j);
  gameMode = false;
  check(touch); assert.equal(pressed(x.j), "false");
  assert.equal(x.down(2, x.a).defaultPrevented, false);
  gameMode = true;
  x.down(3, x.j);
  touch.setEnabled(false);
  assert.equal(pressed(x.j), "false");
  touch.setEnabled(true);
  x.up(3, x.j); check(touch);
  x.down(4, x.a);
  touch.teardown();
  assert.equal(pressed(x.a), "false");
  assert.equal(x.root.style.getPropertyValue("touch-action"), "pan-y");
  assert.equal(x.root.style.getPropertyPriority("touch-action"), "important");
  assert.equal(x.down(5, x.a).defaultPrevented, false);
  check(touch);
});

test("held-only mode does not trigger movement from a tap between world steps", () => {
  const x = arena();
  const touch = bindSampledTouchControls(x.root, { bufferTaps: false });
  x.down(1, x.a); x.up(1, x.a);
  check(touch);
  x.down(2, x.a);
  check(touch, "KeyA");
  x.up(2, x.a);
  check(touch);
});

test("held-only controls can buffer selected short taps without buffering cancelled gestures", () => {
  const x = arena();
  const touch = bindSampledTouchControls(x.root, { bufferTaps: false, bufferTapCodes: ["KeyJ"] });
  x.down(1, x.a); x.down(2, x.j);
  x.up(1, x.a); x.up(2, x.j);
  check(touch, "KeyJ");
  check(touch);
  x.down(3, x.j); x.cancel(3, x.j);
  check(touch);
  touch.teardown();
});

test("orientation change drops held controls and does not synthesize a tap on the old release",()=>{
  const x=arena(),touch=bindSampledTouchControls(x.root);
  x.down(1,x.a);x.down(2,x.j);check(touch,"KeyA","KeyJ");
  x.doc.defaultView.dispatchEvent(new Event("orientationchange"));
  assert.equal(pressed(x.a),"false");assert.equal(pressed(x.j),"false");check(touch);
  x.up(1,x.a);x.up(2,x.j);check(touch);
});
