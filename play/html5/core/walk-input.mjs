// Classic 1P held input. K is accepted only when the jump host enables it.
export function bindWalkInput(target, { touch, enabled = () => true, allowJump = false, allowAttack = false, allowGuard = false } = {}) {
  const held = new Set();
  const controller = new AbortController();
  const { signal } = controller;
  const accepted = new Set(allowAttack ? (allowGuard ? ["KeyJ", "KeyS"] : ["KeyJ"]) : allowJump ? ["KeyA", "KeyD", "KeyK"] : ["KeyA", "KeyD"]);

  function reset() {
    held.clear();
    touch?.releaseAll();
  }

  target.addEventListener("keydown", event => {
    if (!accepted.has(event.code) || !enabled() || event.defaultPrevented ||
        event.ctrlKey || event.metaKey || event.altKey ||
        event.target?.closest?.("input, textarea, select, [contenteditable]")) return;
    event.preventDefault();
    held.add(event.code);
  }, { signal });
  target.addEventListener("keyup", event => {
    if (held.delete(event.code)) event.preventDefault();
  }, { signal });
  target.addEventListener("blur", reset, { signal });

  return Object.freeze({
    sample() {
      if (!enabled()) {
        reset();
        return allowAttack ? (allowGuard ? { attack: false, guard: false } : { attack: false }) : allowJump ? { left: false, right: false, jump: false } : { left: false, right: false };
      }
      const touches = touch?.sample();
      const isPressed = code => held.has(code) || (touches?.has(code) ?? false);
      if (allowAttack) return allowGuard ? { attack: isPressed("KeyJ"), guard: isPressed("KeyS") } : { attack: isPressed("KeyJ") };
      const result = { left: isPressed("KeyA"), right: isPressed("KeyD") };
      return allowJump ? { ...result, jump: isPressed("KeyK") } : result;
    },
    reset,
    teardown() { controller.abort(); reset(); },
  });
}
