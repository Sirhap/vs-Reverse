// The real deferred LoadingState, not a synthetic six-job completion. P1
// and the rolled forest opponent, Kon, Tenten, Senlin and the original track list load in order.
import {isStockArcadeWinnerNextStage,isStockArcadeWinnerThirdStage} from "./stock-arcade-winner-flow.mjs";
import {createStockInitialLoading,updateStockInitialLoading} from "./stock-initial-loading-state.mjs";
import {createStockLoadingFighterExecutor} from "./stock-loading-fighter-executor.mjs";
import {loadOriginalMode21FighterPacks} from "./original-mode21-fighter-resources.mjs";
import {loadOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {loadOriginalTenten} from "./original-stock-tenten.mjs";
import {loadOriginalMode21KonPacks} from "./original-mode21-kon-resources.mjs";
import {loadOriginalMode40SenlinPack} from "./original-mode40-senlin-resources.mjs";
import {loadOriginalFightBgmTrack} from "./original-stock-fight-bgm.mjs";
import {isVerifiedOriginalLoadingCatalog} from "./original-loading-catalog.mjs";
export function createArcadeWinnerLoading({mission,catalog,now=()=>performance.now(),onChange=()=>{}}={}){
  if(!(isStockArcadeWinnerNextStage(mission)||isStockArcadeWinnerThirdStage(mission))||!isVerifiedOriginalLoadingCatalog(catalog))return null;
  let stop=null,disposed=false;
  let state=createStockInitialLoading({fighters:[mission.p1.fighter,mission.p2.fighter],assists:[mission.p1.assister,mission.p2.assister],
    mapId:mission.map,fighterModel:catalog.fighterModel,mapModel:catalog.mapModel},{now:now(),mode:20,panelY:0,barScale:1});
  const read=()=>Object.freeze({mission,state,boundary:stop});
  if(isStockArcadeWinnerThirdStage(mission)){
    stop=Object.freeze({reason:"arcade-third-stage-not-ported",id:mission.p2.fighter});
    return Object.freeze({read,takeReady:()=>null,tick:()=>{},dispose(){disposed=true;}});
  }
  function apply(callback){
    if(disposed||stop||state.phase==="ready-boundary"||state.phase==="failed")return;
    state=updateStockInitialLoading(state,{now:now(),callback});onChange(read());
    for(const e of state.events)if(e.type==="load-job")executor.dispatch(e);
  }
  const executor=createStockLoadingFighterExecutor({mode:20,mission,loadFighterPacks:async job=>job.seat===1?loadOriginalMode21FighterPacks(job):{stageTwo:await loadOriginalArcadeSecondFighter(job)},
    loadKonPacks:loadOriginalMode21KonPacks,loadTentenPacks:loadOriginalTenten,loadMapPack:loadOriginalMode40SenlinPack,loadBgmTrack:loadOriginalFightBgmTrack,
    onCallback:apply,onBoundary:b=>{stop=b;onChange(read());}});
  return Object.freeze({read,takeReady(){const resources=executor.takeReady(state);return resources?Object.freeze({resources,receipts:executor.snapshot().receipts,loadingState:state}):null;},tick:()=>apply(null),dispose(){disposed=true;executor.dispose();}});
}
