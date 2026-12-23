// The real deferred LoadingState, not a synthetic six-job completion. P1
// gets its ordinary signed packs; today's unsupported second-stage P2 stops it.
import {isStockArcadeWinnerNextStage} from "./stock-arcade-winner-flow.mjs";
import {createStockInitialLoading,updateStockInitialLoading} from "./stock-initial-loading-state.mjs";
import {createStockLoadingFighterExecutor} from "./stock-loading-fighter-executor.mjs";
import {loadOriginalMode21FighterPacks} from "./original-mode21-fighter-resources.mjs";
import {isVerifiedOriginalLoadingCatalog} from "./original-loading-catalog.mjs";
export function createArcadeWinnerLoading({mission,catalog,now=()=>performance.now(),onChange=()=>{}}={}){
  if(!isStockArcadeWinnerNextStage(mission)||!isVerifiedOriginalLoadingCatalog(catalog))return null;
  let stop=null,disposed=false;
  let state=createStockInitialLoading({fighters:[mission.p1.fighter,mission.p2.fighter],assists:[mission.p1.assister,mission.p2.assister],
    mapId:mission.map,fighterModel:catalog.fighterModel,mapModel:catalog.mapModel},{now:now(),mode:20,panelY:0,barScale:1});
  const read=()=>Object.freeze({mission,state,boundary:stop});
  function apply(callback){
    if(disposed||stop)return;
    state=updateStockInitialLoading(state,{now:now(),callback});onChange(read());
    for(const e of state.events)if(e.type==="load-job")executor.dispatch(e);
  }
  const executor=createStockLoadingFighterExecutor({mode:20,mission,loadFighterPacks:loadOriginalMode21FighterPacks,
    onCallback:apply,onBoundary:b=>{stop=b;onChange(read());}});
  return Object.freeze({read,tick:()=>apply(null),dispose(){disposed=true;executor.dispose();}});
}
