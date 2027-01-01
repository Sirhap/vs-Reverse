// A Mode20-only source clock bridge. Fresh constructor, original Winner F26
// and real Continue YES F124 origins are distinct exact identities. No
// selection, loading request or copied result may itself claim a GameCtrl.
import {createBattleClock} from "./battle-clock.mjs";
import {isFreshStockArcadeMission} from "./stock-arcade-mission.mjs";
import {readStockArcadeWinnerOrigin} from "./stock-arcade-winner-flow.mjs";
import {readStockArcadeContinuedOrigin} from "./stock-arcade-continue-host.mjs";
import {readCompletedArcadeSeriesClock,claimCompletedArcadeSeriesClock} from "./stock-rematch-time-result-runtime.mjs";
import {ownsStockArcadeLoadingBuild,completeStockLoadingToBattleBuild} from "./stock-first-round-intro.mjs";
const built=new WeakSet(),f=Object.freeze;

export function readStockArcadeStageClockOrigin(mission){
  if(mission?.mode!==20||mission.phase!=="ready"||built.has(mission))return null;
  const winner=readStockArcadeWinnerOrigin(mission),continued=readStockArcadeContinuedOrigin(mission);
  if(isFreshStockArcadeMission(mission))return winner||continued||mission.index!==0?null:f({kind:"fresh"});
  if(!winner&&!continued||winner&&continued)return null;
  const origin=winner??continued,kind=winner?"winner":"continue", {receipt,sourceMission}=origin;
  if(receipt.winner!==(winner?1:2)||mission.index!==sourceMission.index+(winner?1:0))return null;
  const clock=readCompletedArcadeSeriesClock(receipt,sourceMission);
  return clock?f({kind,receipt,sourceMission,clock}):null;
}

// The existing host calls only AFTER its actual GameState/actors/camera have
// built. The original six receipt objects and transfer F26 build request
// are rechecked here. Failures cannot spend the prior clock.
export function completeStockArcadeStageBuild({resources,loadingReceipts,transfer,buildRequest,gameBuilt=false,fightTime}={}){
  if(gameBuilt!==true||!ownsStockArcadeLoadingBuild(transfer,{resources,receipts:loadingReceipts,request:buildRequest}))return null;
  const mission=resources.mission,origin=readStockArcadeStageClockOrigin(mission);
  if(!origin)return null;
  // Validate configured time before acknowledging/claiming the real build.
  const freshClock=createBattleClock({fightTime});
  const next=completeStockLoadingToBattleBuild(transfer,buildRequest,{gameBuilt:true});
  if(next.state===transfer)return null;
  let clock=freshClock,clockHandoff=null;
  if(origin.kind!=="fresh"){
    if(claimCompletedArcadeSeriesClock(origin.receipt,origin.sourceMission)!==origin.clock)return null;
    const before=f(origin.clock.snapshot());
    origin.clock.resetArcadeStage({fightTime:freshClock.snapshot().gameTimeMax});clock=origin.clock;
    clockHandoff=f({before,after:f(clock.snapshot()),sameClock:clock===origin.clock});
  }
  built.add(mission);
  return f({transfer:next.state,clock,clockOrigin:origin.kind,clockHandoff});
}
