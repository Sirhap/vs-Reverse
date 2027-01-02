// Real deferred LoadingState, not synthetic completion. Signed stage
// candidate, assist, geometry and original track pack load in native order.
import {isStockArcadeWinnerNextStage,isStockArcadeWinnerThirdStage} from "./stock-arcade-winner-flow.mjs";
import * as winnerFlow from "./stock-arcade-winner-flow.mjs";
import {createStockInitialLoading,updateStockInitialLoading} from "./stock-initial-loading-state.mjs";
import {createStockLoadingFighterExecutor} from "./stock-loading-fighter-executor.mjs";
import {loadOriginalArcadeIchigoPacks} from "./original-arcade-ground-u.mjs";
import {loadOriginalMode21FighterPacks} from "./original-mode21-fighter-resources.mjs";
import {loadOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {loadOriginalArcadeObito} from "./original-arcade-obito-resources.mjs";
import {loadOriginalMode40WuyingcunPack} from "./original-mode40-wuyingcun-resources.mjs";
import {loadOriginalArcadeTsunate} from "./original-arcade-tsunate-resources.mjs";
import {loadOriginalMode40WenquanPack} from "./original-mode40-wenquan-resources.mjs";
import {loadOriginalArcadeItachiAssist} from "./original-arcade-itachi-assist-resources.mjs";
import {loadOriginalMode40YuzhibocunPack} from "./original-mode40-yuzhibocun-resources.mjs";
import {loadOriginalArcadeSuigetsu} from "./original-arcade-suigetsu-resources.mjs";
import {loadOriginalMode40PubuPack} from "./original-mode40-pubu-resources.mjs";
import {loadOriginalArcadeShikamaru} from "./original-arcade-shikamaru-resources.mjs";
import {loadOriginalMode40LoudingPack} from "./original-mode40-louding-resources.mjs";
import {loadOriginalTenten} from "./original-stock-tenten.mjs";
import {loadOriginalMode21KonPacks} from "./original-mode21-kon-resources.mjs";
import {loadOriginalMode40SenlinPack} from "./original-mode40-senlin-resources.mjs";
import {loadOriginalFightBgmTrack} from "./original-stock-fight-bgm.mjs";
import {isVerifiedOriginalLoadingCatalog} from "./original-loading-catalog.mjs";
export function createArcadeWinnerLoading({mission,catalog,now=()=>performance.now(),onChange=()=>{}}={}){
  const opposite=winnerFlow.isStockArcadeOppositeWinnerSecondStage(mission)||winnerFlow.isStockArcadeOppositeWinnerThirdStage(mission)||winnerFlow.isStockArcadeOppositeWinnerFourthStage(mission)||winnerFlow.isStockArcadeOppositeWinnerFifthStage(mission)||winnerFlow.isStockArcadeOppositeWinnerSixthStage(mission)||winnerFlow.isStockArcadeOppositeWinnerSeventhStage(mission)||winnerFlow.isStockArcadeOppositeWinnerEighthStage(mission);
  const fourth=winnerFlow.isStockArcadeWinnerFourthStage(mission),fifth=winnerFlow.isStockArcadeWinnerFifthStage?.(mission)===true,sixth=winnerFlow.isStockArcadeWinnerSixthStage?.(mission)===true,seventh=winnerFlow.isStockArcadeWinnerSeventhStage?.(mission)===true,eighth=winnerFlow.isStockArcadeWinnerEighthStage?.(mission)===true;
  if(!(opposite||isStockArcadeWinnerNextStage(mission)||isStockArcadeWinnerThirdStage(mission)||fourth||fifth||sixth||seventh||eighth)||!isVerifiedOriginalLoadingCatalog(catalog))return null;
  let stop=null,disposed=false;
  let state=createStockInitialLoading({fighters:[mission.p1.fighter,mission.p2.fighter],assists:[mission.p1.assister,mission.p2.assister],
    mapId:mission.map,fighterModel:catalog.fighterModel,mapModel:catalog.mapModel},{now:now(),mode:20,panelY:0,barScale:1});
  const read=()=>Object.freeze({mission,state,boundary:stop});
  const third=isStockArcadeWinnerThirdStage(mission);
  function apply(callback){
    if(disposed||stop||state.phase==="ready-boundary"||state.phase==="failed")return;
    state=updateStockInitialLoading(state,{now:now(),callback});onChange(read());
    for(const e of state.events)if(e.type==="load-job")executor.dispatch(e);
  }
  const executor=createStockLoadingFighterExecutor({mode:20,mission,oppositeCatalog:opposite?catalog:null,loadFighterPacks:async job=>opposite?loadOriginalMode21FighterPacks({...job,mission}):job.seat===1?loadOriginalArcadeIchigoPacks(job):{stageTwo:await loadOriginalArcadeSecondFighter(job)},
    loadKonPacks:loadOriginalMode21KonPacks,loadTentenPacks:loadOriginalTenten,loadArcadeShikamaruPacks:loadOriginalArcadeShikamaru,loadArcadeSuigetsuPacks:loadOriginalArcadeSuigetsu,loadArcadeItachiPacks:loadOriginalArcadeItachiAssist,loadArcadeTsunatePacks:loadOriginalArcadeTsunate,loadArcadeObitoPacks:loadOriginalArcadeObito,loadMapPack:seventh?loadOriginalMode40WuyingcunPack:sixth?loadOriginalMode40WenquanPack:fifth?loadOriginalMode40YuzhibocunPack:fourth?loadOriginalMode40PubuPack:third?loadOriginalMode40LoudingPack:loadOriginalMode40SenlinPack,loadBgmTrack:loadOriginalFightBgmTrack,
    onCallback:apply,onBoundary:b=>{stop=b;onChange(read());}});
  return Object.freeze({read,takeReady(){const resources=executor.takeReady(state);return resources?Object.freeze({resources,receipts:executor.snapshot().receipts,loadingState:state}):null;},tick:()=>apply(null),dispose(){disposed=true;executor.dispose();}});
}
