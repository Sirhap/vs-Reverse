// Classic factory key mapping: ConfigVO.setDefaultConfig and KeyConfigVO.setKeys.
// Experimental local proof enables only directions, K and J; unimplemented
// commands are deliberately not captured globally or presented as controls.
export const LOCAL_DUEL_KEYS = Object.freeze([
  Object.freeze({ up: "KeyW", down: "KeyS", left: "KeyA", right: "KeyD", attack: "KeyJ", jump: "KeyK" }),
  Object.freeze({ up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight",
    attack: "Numpad1", jump: "Numpad2" }),
]);
const activeCodes = new Set(LOCAL_DUEL_KEYS.flatMap(Object.values));

export function bindLocalDuelInput(target, { touch, enabled = () => true } = {}) {
  const held = new Set();
  const abort = new AbortController();
  const { signal } = abort;
  const reset = () => { held.clear(); touch?.releaseAll(); };

  target.addEventListener("keydown", e => {
    if (!enabled() || !activeCodes.has(e.code) || e.defaultPrevented ||
        e.ctrlKey || e.altKey || e.metaKey ||
        e.target?.closest?.("input, textarea, select, [contenteditable]")) return;
    held.add(e.code);
    e.preventDefault();
  }, { signal });
  target.addEventListener("keyup", e => {
    if (held.delete(e.code)) e.preventDefault();
  }, { signal });
  target.addEventListener("blur", reset, { signal });
  return Object.freeze({
    sample() {
      if (!enabled()) reset();
      const touchHeld = enabled() ? touch?.sample() : null;
      return LOCAL_DUEL_KEYS.map(mapping => Object.fromEntries(Object.entries(mapping)
        .map(([action, code]) => [action, held.has(code) || (touchHeld?.has(code) ?? false)])));
    },
    reset,
    teardown() { abort.abort(); reset(); },
  });
}
