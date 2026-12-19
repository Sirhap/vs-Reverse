// The ordinary KO card starts from FightUI.playKO's actual delayed callback;
// this isolated UI clock schedules no callback and never unpauses the world.
export const STOCK_KO_CARD_CLOCK = Object.freeze({
  symbol: 194, rootY: 0, first: 145, complete: 190,
  blanks: Object.freeze([184, 186, 188, 189, 190]),
});
const C = STOCK_KO_CARD_CLOCK;
const owned = new WeakSet();
function make(frame) {
  const state = Object.freeze({
    frame, rootY: C.rootY, blank: C.blanks.includes(frame), complete: frame === C.complete,
  });
  owned.add(state);
  return state;
}

/** Call once when startKOmc.gotoAndStop("ko") enters the authored F145. */
export function createStockKoCardClock() {
  return make(C.first);
}

/**
 * One genuine GameUI animation callback, even on a frozen fighter/world
 * wall. Blank paint does not imply completion. Only F190 dispatches it.
 */
export function advanceStockKoCardClock(state, { uiAnimation = false } = {}) {
  if (!owned.has(state)) throw new TypeError("expected source KO card clock");
  if (uiAnimation !== true || state.complete) return Object.freeze({ state, event: null });
  const next = make(state.frame + 1);
  const event = next.complete ? Object.freeze({ type: "complete", sourceFrame: 190 }) : null;
  return Object.freeze({ state: next, event });
}
