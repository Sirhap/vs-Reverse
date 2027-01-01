import {loadStockPlayerKeys,stockControlBindings,stockKeyEvent} from "./stock-player-key-config.mjs";
// Classic factory key mapping: ConfigVO.setDefaultConfig and KeyConfigVO.setKeys.
// The assist key stays outside the base mapping unless the host admits the
// original native assist package for the scoped P1 route.
export const LOCAL_DUEL_KEYS = Object.freeze([
  Object.freeze({ up: "KeyW", down: "KeyS", left: "KeyA", right: "KeyD", attack: "KeyJ", jump: "KeyK" }),
  Object.freeze({ up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight",
    attack: "Numpad1", jump: "Numpad2" }),
]);
export function bindLocalDuelInput(target, { touch, enabled = () => true, p1Assist = false, p2Assist = false,allowP2 = true,p1Skill = false,p2Skill = false,p1Super = false,p2Super = false,dashSeat = null,keyPlayers=loadStockPlayerKeys(),inputRole="battle" } = {}) {
  const virtual=[p1Assist||p1Skill?{...LOCAL_DUEL_KEYS[0],...(p1Assist?{assist:"KeyO"}:{}),
    ...(p1Skill?{skill:"KeyU"}:{})}:LOCAL_DUEL_KEYS[0],
    allowP2?(p2Assist||p2Skill?{...LOCAL_DUEL_KEYS[1],...(p2Assist?{assist:"Numpad6"}:{}),...(p2Skill?{skill:"Numpad4"}:{})}:LOCAL_DUEL_KEYS[1]):{}];
  // Leave old scenes' shapes intact; both signed training air dash seats
  // can opt in without giving any other preview an unsupported control.
  if(dashSeat==="p1"||dashSeat==="both")virtual[0]={...virtual[0],dash:"KeyL"};
  if(allowP2&&(dashSeat==="p2"||dashSeat==="both"))virtual[1]={...virtual[1],dash:"Numpad3"};
  if(p1Super)virtual[0]={...virtual[0],super:"KeyI"};
  if(allowP2&&p2Super)virtual[1]={...virtual[1],super:"Numpad5"};
  const mappings=virtual.map((m,i)=>stockControlBindings(keyPlayers,i+1,m,inputRole));
  const dashCodes=new Set(mappings.map(m=>m.dash).filter(Boolean));
  const activeCodes=new Set(mappings.flatMap(Object.values));
  const held = new Set();
  const abort = new AbortController();
  const { signal } = abort;
  const reset = () => { held.clear(); touch?.releaseAll(); };

  target.addEventListener("keydown", e => {
    const code=stockKeyEvent(e)?.code;
    if (!enabled() || !activeCodes.has(code) || (dashCodes.has(code)&&!e.isTrusted) || e.defaultPrevented || (e.repeat && !held.has(code)) ||
        e.ctrlKey || e.altKey || e.metaKey ||
        e.target?.closest?.("input, textarea, select, [contenteditable]")) return;
    held.add(code);
    e.preventDefault();
  }, { signal });
  target.addEventListener("keyup", e => {
    if (held.delete(stockKeyEvent(e)?.code)) e.preventDefault();
  }, { signal });
  target.addEventListener("blur", reset, { signal });
  target.addEventListener("orientationchange", reset, { signal });
  target.addEventListener("pagehide", reset, { signal });
  const document = target.document;
  document?.addEventListener("visibilitychange", () => {
    if (document.hidden) reset();
  }, { signal });
  return Object.freeze({
    matches(event,actions){const code=stockKeyEvent(event)?.code;return mappings.some(m=>actions.some(a=>m[a]&&m[a]===code));},
    sample() {
      if (!enabled()) reset();
      const touchHeld = enabled() ? touch?.sample() : null;
      return mappings.map((mapping,i) => Object.fromEntries(Object.entries(mapping)
        .map(([action, code]) => [action, held.has(code) || (touchHeld?.has(virtual[i][action]) ?? false)])));
    },
    reset,
    teardown() { abort.abort(); reset(); },
  });
}
