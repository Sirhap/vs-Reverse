import {loadStockPlayerKeys,stockControlBindings,stockKeyEvent} from "./stock-player-key-config.mjs";
// Classic factory key mapping: ConfigVO.setDefaultConfig and KeyConfigVO.setKeys.
// The assist key stays outside the base mapping unless the host admits the
// original native assist package for the scoped P1 route.
export const LOCAL_DUEL_KEYS = Object.freeze([
  Object.freeze({ up: "KeyW", down: "KeyS", left: "KeyA", right: "KeyD", attack: "KeyJ", jump: "KeyK" }),
  Object.freeze({ up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight",
    attack: "Numpad1", jump: "Numpad2" }),
]);
export function bindLocalDuelInput(target, { touch, enabled = () => true, p1Assist = false, p2Assist = false,allowP2 = true,p1Skill = false,p2Skill = false,p1Super = false,dashSeat = null,keyPlayers=loadStockPlayerKeys(),inputRole="battle" } = {}) {
  const virtual=[p1Assist||p1Skill?{...LOCAL_DUEL_KEYS[0],...(p1Assist?{assist:"KeyO"}:{}),
    ...(p1Skill?{skill:"KeyU"}:{})}:LOCAL_DUEL_KEYS[0],
    allowP2?(p2Assist||p2Skill?{...LOCAL_DUEL_KEYS[1],...(p2Assist?{assist:"Numpad6"}:{}),...(p2Skill?{skill:"Numpad4"}:{})}:LOCAL_DUEL_KEYS[1]):{}];
  // Leave old scenes' snapshot shapes untouched. Only one configured human
  // training seat can opt in to the distinct factory dash binding.
  const virtualDash=dashSeat==="p1"?"KeyL":dashSeat==="p2"&&allowP2?"Numpad3":null;
  if(virtualDash){
    const i=dashSeat==="p1"?0:1;
    virtual[i]={...virtual[i],dash:virtualDash};
  }
  if(p1Super)virtual[0]={...virtual[0],super:"KeyI"};
  const mappings=virtual.map((m,i)=>stockControlBindings(keyPlayers,i+1,m,inputRole));
  const dashCode=virtualDash?mappings[dashSeat==="p1"?0:1].dash:null;
  const activeCodes=new Set(mappings.flatMap(Object.values));
  const held = new Set();
  const abort = new AbortController();
  const { signal } = abort;
  const reset = () => { held.clear(); touch?.releaseAll(); };

  target.addEventListener("keydown", e => {
    const code=stockKeyEvent(e)?.code;
    if (!enabled() || !activeCodes.has(code) || (code===dashCode&&!e.isTrusted) || e.defaultPrevented || (e.repeat && !held.has(code)) ||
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
