// Classic factory key mapping: ConfigVO.setDefaultConfig and KeyConfigVO.setKeys.
// The assist key stays outside the base mapping unless the host admits the
// original native assist package for the scoped P1 route.
export const LOCAL_DUEL_KEYS = Object.freeze([
  Object.freeze({ up: "KeyW", down: "KeyS", left: "KeyA", right: "KeyD", attack: "KeyJ", jump: "KeyK" }),
  Object.freeze({ up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight",
    attack: "Numpad1", jump: "Numpad2" }),
]);
export function bindLocalDuelInput(target, { touch, enabled = () => true, p1Assist = false, p2Assist = false,allowP2 = true,p1Skill = false } = {}) {
  const mappings=[p1Assist||p1Skill?{...LOCAL_DUEL_KEYS[0],...(p1Assist?{assist:"KeyO"}:{}),
    ...(p1Skill?{skill:"KeyU"}:{})}:LOCAL_DUEL_KEYS[0],
    allowP2?(p2Assist?{...LOCAL_DUEL_KEYS[1],assist:"Numpad6"}:LOCAL_DUEL_KEYS[1]):{}];
  const activeCodes=new Set(mappings.flatMap(Object.values));
  const held = new Set();
  const abort = new AbortController();
  const { signal } = abort;
  const reset = () => { held.clear(); touch?.releaseAll(); };

  target.addEventListener("keydown", e => {
    if (!enabled() || !activeCodes.has(e.code) || e.defaultPrevented || (e.repeat && !held.has(e.code)) ||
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
      return mappings.map(mapping => Object.fromEntries(Object.entries(mapping)
        .map(([action, code]) => [action, held.has(code) || (touchHeld?.has(code) ?? false)])));
    },
    reset,
    teardown() { abort.abort(); reset(); },
  });
}
