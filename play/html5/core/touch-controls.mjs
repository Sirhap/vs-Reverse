// Each [data-key] maps to a KeyboardEvent.code. A virtual key may have more
// than one button or pointer holder without releasing until the final up.
const named = new Map([
  ["ArrowLeft", ["ArrowLeft", 37]], ["ArrowUp", ["ArrowUp", 38]],
  ["ArrowRight", ["ArrowRight", 39]], ["ArrowDown", ["ArrowDown", 40]],
  ["Space", [" ", 32]], ["Enter", ["Enter", 13]], ["Escape", ["Escape", 27]],
]);

function keyInfo(code) {
  const tail = code?.at(-1);
  if (/^Key[A-Z]$/.test(code)) return { code, key: tail.toLowerCase(), keyCode: tail.charCodeAt(0) };
  if (/^Digit[0-9]$/.test(code)) return { code, key: tail, keyCode: 48 + Number(tail) };
  if (/^Numpad[0-9]$/.test(code)) return { code, key: tail, keyCode: 96 + Number(tail) };
  const common = named.get(code);
  return common ? { code, key: common[0], keyCode: common[1] } : null;
}

export function bindTouchControls(root, { emit, onReset, allowed = () => true } = {}) {
  if (typeof emit !== "function") throw new TypeError("Touch input requires an emit callback");
  const doc = root.ownerDocument;
  const view = doc.defaultView;
  const controller = new AbortController();
  const { signal } = controller;
  const keys = new Map();
  const buttons = new Map();
  const pointers = new Map();

  const beforeAction = root.style.getPropertyValue("touch-action");
  const beforePriority = root.style.getPropertyPriority("touch-action");
  root.style.setProperty("touch-action", "none");

  for (const button of root.querySelectorAll("[data-key]")) {
    const key = keyInfo(button.dataset.key);
    if (!key) continue;
    if (!keys.has(key.code)) {
      keys.set(key.code, { key, buttons: [], count: 0, hadUp: false });
    }
    const state = keys.get(key.code);
    state.buttons.push(button);
    buttons.set(button, state);
    button.setAttribute("aria-pressed", "false");
  }

  function paint(state, pressed) {
    for (const button of state.buttons) button.setAttribute("aria-pressed", String(pressed));
  }

  function down(state) {
    if (state.count++ !== 0) return;
    state.hadUp = false;
    paint(state, true);
    emit("keydown", { ...state.key });
  }

  function up(state, cancelled) {
    if (!state.count) return;
    if (!cancelled) state.hadUp = true;
    if (--state.count !== 0) return;
    paint(state, false);
    emit("keyup", { ...state.key }, { cancelled: !state.hadUp });
  }

  function reset() {
    const capture = [...pointers];
    pointers.clear(); // lostpointercapture after this must be a no-op.
    for (const state of keys.values()) {
      if (state.count === 0) continue;
      state.count = 0;
      state.hadUp = false;
      paint(state, false);
      emit("keyup", { ...state.key }, { cancelled: true });
    }
    for (const [id, { button }] of capture) {
      try {
        if (button.hasPointerCapture?.(id)) button.releasePointerCapture(id);
      } catch {
        // Document events already cleared bookkeeping.
      }
    }
    onReset?.();
  }

  function control(event) {
    const button = event.target?.closest?.("[data-key]");
    const state = buttons.get(button);
    if (!state || button.disabled || button.getAttribute("aria-disabled") === "true") return null;
    return { state, button };
  }

  function begin(event) {
    if (!allowed() || event.button !== 0 || pointers.has(event.pointerId)) return;
    const hit = control(event);
    if (!hit) return;
    event.preventDefault();
    pointers.set(event.pointerId, hit);
    try {
      hit.button.setPointerCapture?.(event.pointerId);
    } catch {
      // Document listeners handle release if capture is unavailable.
    }
    down(hit.state);
  }

  function end(event) {
    const hit = pointers.get(event.pointerId);
    if (!hit) return;
    pointers.delete(event.pointerId);
    up(hit.state, event.type !== "pointerup" || !allowed()
      || hit.button.disabled || hit.button.getAttribute("aria-disabled") === "true");
  }

  function nonPointerClick(event) {
    // An assistive-technology activation is a tap. Do not double count a
    // native touch/mouse click synthesized after its pointerup.
    if (!allowed() || event.detail !== 0 || event.pointerType) return;
    const hit = control(event);
    if (!hit) return;
    down(hit.state);
    up(hit.state, false);
  }

  root.addEventListener("pointerdown", begin, { signal, passive: false });
  root.addEventListener("lostpointercapture", end, { signal, capture: true });
  root.addEventListener("click", nonPointerClick, { signal });
  doc.addEventListener("pointerup", end, { signal, capture: true });
  doc.addEventListener("pointercancel", end, { signal, capture: true });
  doc.addEventListener("visibilitychange", () => { if (doc.hidden) reset(); }, { signal });
  view?.addEventListener("blur", reset, { signal });
  view?.addEventListener("orientationchange", reset, { signal });
  view?.addEventListener("pagehide", reset, { signal });

  return {
    releaseAll: reset,
    teardown() {
      if (signal.aborted) return;
      controller.abort();
      reset();
      if (beforeAction) root.style.setProperty("touch-action", beforeAction, beforePriority);
      else root.style.removeProperty("touch-action");
    },
  };
}

/**
 * Snapshot current virtual keys on the simulation clock. A held key remains
 * visible every tick. Only a completed tap that never reached a tick is
 * buffered; cancellation cannot create an attack or erase an earlier tap.
 */
export function bindSampledTouchControls(root, { enabled = () => true, bufferTaps = true, bufferTapCodes = [] } = {}) {
  const held = new Map();
  const taps = new Set();
  const tapCodes = new Set(bufferTapCodes);
  let active = true;
  const allowed = () => active && enabled();
  const raw = bindTouchControls(root, {
    allowed,
    emit(type, { code }, { cancelled } = {}) {
      if (type === "keydown") {
        held.set(code, false);
      } else {
        if ((bufferTaps || tapCodes.has(code)) && !cancelled && held.get(code) === false) taps.add(code);
        held.delete(code);
      }
    },
    onReset() {
      held.clear();
      taps.clear();
    },
  });

  return {
    sample() {
      if (!allowed()) {
        raw.releaseAll();
        return new Set();
      }
      const result = new Set(taps);
      taps.clear();
      for (const code of held.keys()) {
        result.add(code);
        held.set(code, true);
      }
      return result;
    },
    setEnabled(value) {
      active = Boolean(value);
      if (!active) raw.releaseAll();
    },
    releaseAll: raw.releaseAll,
    teardown: raw.teardown,
  };
}
