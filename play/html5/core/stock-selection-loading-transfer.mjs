import {isContinuedStockOppositeThirdStage,isContinuedStockOppositeSecondStage,isContinuedStockForest,isContinuedStockRooftop,isContinuedStockWaterfall,isContinuedStockUchiha,isContinuedStockHotSprings,isContinuedStockFiveKage,isContinuedStockMadara} from "./stock-arcade-continue-host.mjs";
// SelectFighterStage.goLoadGame -> StateCtrl.transIn(MainGame.loadGame);
// LoadingState.afterBuild -> StateCtrl.transOut(). Shared #5 trans_mc,
// but both stages have 30 Hz GameRender clocks (not the 60 Hz battle clock).
import {
  advanceStockResultTransition,
  applyStockResultTransitionCue,
  createStockResultTransition,
} from "./stock-settlement-stage.mjs";
import {isStockMode40MapConfirmation} from "./stock-map-select-state.mjs";

import {isStockArcadeVillageFirstStage,isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
const frozen = Object.freeze;
const result = (state, events = []) => frozen({ state, events: frozen(events) });
const change = (state, values) => frozen({ ...state, ...values });
const event = (type, values) => frozen({ type, ...values });
const id = value => typeof value === "string" && /^[a-z0-9][a-z0-9_]*$/i.test(value);
const pair = values => Array.isArray(values) && values.length === 2 && values.every(id);
const mode40Choices=new WeakSet();
export const isStockMode40LoadingChoice=value=>mode40Choices.has(value);

export function createStockSelectionLoadingTransfer(mode=21) {
  if(![20,21,22,40].includes(mode))throw new TypeError("Original loading transfer mode required");
  return frozen({ phase: "map", mode, choice: null, overlay: createStockResultTransition({ fps: 30 }) });
}

// Mode20 has no map-confirm event: it transfers straight from the selected mission.
export function beginStockArcadeLoadingTransfer(state, mission) {
  if(state.mode!==20||state.phase!=="map"||!(isStockArcadeVillageFirstStage(mission)||isStockArcadeBleachFirstStage(mission)||isContinuedStockOppositeSecondStage(mission)||isContinuedStockOppositeThirdStage(mission)||isContinuedStockForest(mission)||isContinuedStockRooftop(mission)||isContinuedStockWaterfall(mission)||isContinuedStockUchiha(mission)||isContinuedStockHotSprings(mission)||isContinuedStockFiveKage(mission)||isContinuedStockMadara(mission)))return result(state);
  const choice=frozen({mapId:mission.map,fighters:frozen([mission.p1.fighter,mission.p2.fighter]),
    assists:frozen([mission.p1.assister,mission.p2.assister]),mission});
  const {state:overlay}=applyStockResultTransitionCue(state.overlay,{type:"transition-in"});
  return result(change(state,{phase:"to-loading",choice,overlay}));
}
export function beginStockSelectionLoadingTransfer(state, cue) {
  if (state.mode===20 || state.phase !== "map" || cue?.type !== "map-confirm" || (cue.mode??21)!==state.mode ||
      !id(cue.mapId) || cue.mapId === "random" || !pair(cue.fighters) || !pair(cue.assists) ||
      (state.mode===40&&!isStockMode40MapConfirmation(cue))) return result(state);
  const choice = frozen({ mapId: cue.mapId, fighters: frozen([...cue.fighters]), assists: frozen([...cue.assists]) });
  if(state.mode===40)mode40Choices.add(choice);
  // Reuse the common timeline commands, not the battle-host scene semantics.
  const { state: overlay } = applyStockResultTransitionCue(state.overlay, { type: "transition-in" });
  return result(change(state, { phase: "to-loading", choice, overlay }));
}

export function advanceStockSelectionLoadingTransfer(state, { uiAnimation = false } = {}) {
  if (!uiAnimation || !state.overlay.running) return result(state);
  const advanced = advanceStockResultTransition(state.overlay);
  if (state.phase === "to-loading" && advanced.events.some(e => e.type === "transition-complete")) {
    return result(change(state, { phase: "awaiting-loading-build", overlay: advanced.state }),
      [event("load-game", { choice: state.choice })]);
  }
  if (state.phase === "loading-out" && advanced.events.some(e => e.type === "detach-transition")) {
    return result(change(state, { phase: "loading", overlay: advanced.state }), [event("detach-loading-transition")]);
  }
  return result(change(state, { overlay: advanced.state }));
}

// The host calls this only after the canonical LoadingState has synchronously
// built. Until then the incoming terminal overlay remains attached.
export function completeStockSelectionLoadingBuild(state) {
  if (state.phase !== "awaiting-loading-build") return result(state);
  const { state: overlay } = applyStockResultTransitionCue(state.overlay, { type: "start-next-round" });
  return result(change(state, { phase: "loading-out", overlay }));
}
