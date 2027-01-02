import {ownsStockTeamFinalChad,ownsStockTeamFinalRenji,ownsStockTeamLeeReversal,ownsStockTeamSwapReceipt} from "./stock-team-battle-world.mjs";
// BVN 3.3 LoadingState.gotoGame -> MainGame.goGame -> GameStartCtrl.start1v1.
// Emits commands only. Real actors, camera, audio, stage build and scene swaps
// are delegated to the host, never supplied by a synthetic ready flag.
import {advanceStockResultTransition,applyStockResultTransitionCue,createStockResultTransition} from "./stock-settlement-stage.mjs";
import {createStockRoundFlow,advanceStockRoundUi,advanceStockRoundNumber,finishStockRoundWorld,readStockRoundFlow} from "./stock-round-flow.mjs";
import {
  isVerifiedStockFighterLoadingReceipt,isVerifiedStockKonLoadingReceipt,isVerifiedStockGarraLoadingReceipt,
  isVerifiedStockMapLoadingReceipt,isVerifiedStockBgmLoadingReceipt,
} from "./stock-loading-fighter-executor.mjs";

import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {isStockReceiptedLoadingReady} from "./stock-initial-loading-state.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isStockArcadeOppositeWinnerThirdStage,isStockArcadeOppositeWinnerFourthStage,isStockArcadeOppositeWinnerFifthStage,isStockArcadeOppositeWinnerSixthStage,isStockArcadeOppositeWinnerSeventhStage,isStockArcadeOppositeWinnerEighthStage,isStockArcadeOppositeWinnerSecondStage,isStockArcadeWinnerNextStage,isStockArcadeWinnerThirdStage,isStockArcadeWinnerFourthStage,isStockArcadeWinnerFifthStage,isStockArcadeWinnerSixthStage,isStockArcadeWinnerSeventhStage,isStockArcadeWinnerEighthStage} from "./stock-arcade-winner-flow.mjs";
import {isOriginalRukiaTeamIntro} from "./original-stock-rukia-team-intro.mjs";
import {isOriginalArcadeCandidateEntry,isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {isStockArcadeVillageFirstStage,isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
const frozen=Object.freeze, mk=(type,fields={})=>frozen({type,...fields});
const record=(s,events=[])=>frozen({state:s,events:frozen(events)});
const transferOwners=new WeakSet(),introOwners=new WeakSet(),arcadeTransferSources=new WeakMap();
const own=(owners,s)=>{const x=frozen(s);owners.add(x);return x;};
const put=(owners,s,patch,events)=>{
  const next=own(owners,{...s,...patch}),origin=arcadeTransferSources.get(s);
  if(origin)arcadeTransferSources.set(next,origin);
  return record(next,events);
};
const pair=(a,x,y)=>Array.isArray(a)&&a.length===2&&a[0]===x&&a[1]===y;
// F1187 of original 万解全动作_8 invokes idle(); keep prior Team fixture independent.
export const readStockArcadeSeventhIntroIdleFrame=id=>id==="yin"?1073:null;
export const readStockArcadeSixthIntroIdleFrame=id=>id==="toushirou_wanjie"?1187:null;
const seatIntro=frozen({
  1:frozen({seat:1,id:"ichigo",label:"开场",startFrame:861,idleFrame:922,actionState:60}),
  2:frozen({seat:2,id:"naruto",label:"开场",startFrame:1118,idleFrame:1179,actionState:60}),
});

export const STOCK_FIRST_ROUND_INTRO=frozen({stageFps:60,transitionLatchedFps:30,loadingFps:30,cameraZoom:3.5,
  focusHold:30,postIntroHold:18,cameraResumeHold:6,skipHold:30,actors:seatIntro});
const so=STOCK_FIRST_ROUND_INTRO;

function validateReady(state,receipts,mode,playerId="ichigo"){
  return [21,22].includes(mode)&&state?.mode===mode&&state.phase==="ready-boundary"&&state.completed===6&&state.total===6&&
    state.activeJob===null&&state.panelY===80&&state.panelProgress===1&&Number.isFinite(state.panelStarted)&&
    Number.isFinite(state.lastNow)&&state.lastNow>=state.panelStarted+3000&&
    state.events?.some(e=>e.type==="loading-ready-boundary"&&e.at===state.panelStarted+3000)===true&&
    pair(state.fighters,playerId,"naruto")&&pair(state.assists,"kon","garra")&&state.mapId==="xianshi"&&
    Array.isArray(receipts)&&receipts.length===6&&
    isVerifiedStockFighterLoadingReceipt(receipts[0])&&receipts[0].id===playerId&&receipts[0].seat===1&&
    isVerifiedStockFighterLoadingReceipt(receipts[1])&&receipts[1].id==="naruto"&&receipts[1].seat===2&&
    isVerifiedStockKonLoadingReceipt(receipts[2])&&receipts[2].id==="kon"&&receipts[2].seat===1&&
    isVerifiedStockGarraLoadingReceipt(receipts[3])&&receipts[3].id==="garra"&&receipts[3].seat===2&&
    isVerifiedStockMapLoadingReceipt(receipts[4])&&receipts[4].id==="xianshi"&&
    isVerifiedStockBgmLoadingReceipt(receipts[5]);
}

/** Consume the exact ready-boundary update; a timer or receipt lookalike is insufficient. */
export function createStockLoadingToBattle({loadingState,receipts,mode=21,resources=null}={}){
  const arcade=mode===20&&isStockReceiptedLoadingReady(loadingState)&&loadingState.mode===20&&
    resources?.mode===20&&(isStockArcadeOppositeWinnerEighthStage(resources.mission)&&resources.map?.scene==="shuangji"||isStockArcadeOppositeWinnerSeventhStage(resources.mission)&&resources.map?.scene==="jingyantin"||isStockArcadeOppositeWinnerSixthStage(resources.mission)&&resources.map?.scene==="shuangji"||isStockArcadeOppositeWinnerFifthStage(resources.mission)&&resources.map?.scene==="shihunjietongdao"||isStockArcadeOppositeWinnerFourthStage(resources.mission)&&resources.map?.scene==="zoulang"||isStockArcadeOppositeWinnerThirdStage(resources.mission)&&resources.map?.scene==="liuhunjie"||isStockArcadeOppositeWinnerSecondStage(resources.mission)&&resources.map?.scene==="xianshi"||isStockArcadeVillageFirstStage(resources.mission)||isStockArcadeBleachFirstStage(resources.mission)&&isOriginalArcadeSecondFighter(resources.p2?.stageTwo,resources.mission.p2.fighter)||(isStockArcadeWinnerNextStage(resources.mission)||isStockArcadeWinnerThirdStage(resources.mission)||isStockArcadeWinnerFourthStage(resources.mission)||(isStockArcadeWinnerFifthStage(resources.mission)||isStockArcadeWinnerSixthStage(resources.mission)||isStockArcadeWinnerSeventhStage(resources.mission)||isStockArcadeWinnerEighthStage(resources.mission)))&&isOriginalArcadeSecondFighter(resources.p2?.stageTwo,resources.mission.p2.fighter))&&ownsStockBattleLoadingReceipts(resources,receipts)&&
    receipts.every((r,i)=>r===loadingState.completedReceipts[i])&&loadingState.events.some(e=>e.type==="loading-ready-boundary");
  const sasukeMode22=mode===22&&isStockReceiptedLoadingReady(loadingState)&&validateReady(loadingState,receipts,mode,"sasuke")&&receipts.every((r,i)=>r===loadingState.completedReceipts[i]);
  if(!arcade&&!sasukeMode22&&!validateReady(loadingState,receipts,mode))throw new TypeError("The canonical native Mode21 loading sequence is not complete");
  const result=applyStockResultTransitionCue(createStockResultTransition({fps:so.transitionLatchedFps}),{type:"transition-in"});
  const transfer=own(transferOwners,{phase:"incoming",mode,enemyId:loadingState.fighters[1],mapId:loadingState.mapId,overlay:result.state,stageFps:so.loadingFps,buildRequest:null});
  if(arcade)arcadeTransferSources.set(transfer,frozen({resources,receipts:frozen([...receipts])}));
  return record(transfer,result.events);
}

// Mode20 clock consumption may only follow the exact transfer originating
// from these six source receipt objects and this exact GameState request.
export function ownsStockArcadeLoadingBuild(transfer,{resources,receipts,request}={}){
  const origin=arcadeTransferSources.get(transfer);
  return !!origin&&origin.resources===resources&&ownsStockBattleLoadingReceipts(resources,receipts)&&
    origin.receipts.every((r,i)=>r===receipts[i])&&transfer.phase==="awaiting-game-build"&&
    transfer.mode===20&&transfer.buildRequest===request&&request?.type==="build-game"&&
    request.mode===20&&request.mapId===resources.map.scene;
}

export function advanceStockLoadingToBattleTransition(state,{stageCallback=false,stageFps}={}){
  if(!transferOwners.has(state))throw new TypeError("Original verified loading handoff state required");
  if(stageCallback!==true||stageFps!==state.stageFps||!state.overlay.running||state.phase==="awaiting-game-build")return record(state);
  const {state:overlay,events}=advanceStockResultTransition(state.overlay);
  if(state.phase==="incoming"&&events.some(e=>e.type==="transition-complete")){
    const buildRequest=mk("build-game",{symbolId:5,sourceFrame:26,mode:state.mode,mapId:state.mapId});
    return put(transferOwners,state,{phase:"awaiting-game-build",overlay,buildRequest},[buildRequest]);
  }
  if(state.phase==="outgoing"&&events.some(e=>e.type==="detach-transition")){
    return put(transferOwners,state,{phase:"intro",overlay},[mk("intro-transition-complete",{symbolId:5,sourceFrame:61}),
      mk("detach-battle-transition")]);
  }
  return put(transferOwners,state,{overlay},events);
}

/** Host acknowledges its exact build request only AFTER actual GameState and GameCtrl exist. */
export function completeStockLoadingToBattleBuild(state,request,{gameBuilt=false}={}){
  if(!transferOwners.has(state))throw new TypeError("Original verified loading handoff state required");
  if(state.phase!=="awaiting-game-build"||request!==state.buildRequest||gameBuilt!==true)return record(state);
  const {state:overlay}=applyStockResultTransitionCue(state.overlay,{type:"start-next-round"});
  return put(transferOwners,state,{phase:"outgoing",overlay,stageFps:so.stageFps,buildRequest:null},[
    mk("battle-bgm-request",{id:state.enemyId,seat:2}),mk("camera-update-now"),mk("intro-controller-start",{sourceFrame:45}),
  ]);
}

// This isolated controller is intentionally testable without a stage or
// resources, but creates no loaded battle or transition authority.
export function createStockFirstRoundIntroController({candidate=null,mission=null,teamIntroSeat=null,teamPair=null,teamResources=null,teamSwap=null,mode22Resources=null,mode22Receipts=null,round=1}={}){
  if(teamIntroSeat!==null&&(![1,2].includes(teamIntroSeat)||(!candidate&&teamPair===null)||!Number.isInteger(round)||round<2))throw TypeError("Verified next team seat intro required");
  const validCandidate=c=>isOriginalArcadeCandidateEntry(c)||isOriginalArcadeSecondFighter(c);
  if(candidate!==null&&!validCandidate(candidate))throw TypeError("A verified first-stage opponent is required");
  let teamProfiles=null;
  if(teamPair!==null){
    // Only the incoming fighter receives the original cue after a signed swap.
    // A retained winner never replays its opener.
    const onP2=teamIntroSeat===2&&round>=2&&ownsStockTeamSwapReceipt(teamSwap,teamResources)&&teamSwap.round===round&&teamSwap.winner===1&&["time-over","ko"].includes(teamSwap.cause)&&
      teamSwap.swaps.length===1&&teamSwap.swaps[0].seat===2&&(ownsStockTeamLeeReversal(teamSwap,teamResources)||ownsStockTeamFinalChad(teamSwap,teamResources)||teamPair[0]?.id==="lee"&&["sasuke","ichigo"].includes(teamPair[1]?.id)||teamSwap.cause==="ko"&&teamSwap.swaps[0].removed==="ichigo"&&teamSwap.swaps[0].added==="naruto"&&teamPair.every(m=>m.id==="naruto"))&&
      teamSwap.activeKeys[0]===teamPair[0].cacheKey&&teamSwap.activeKeys[1]===teamPair[1].cacheKey;
    const onP1=teamIntroSeat===1&&round>=2&&ownsStockTeamSwapReceipt(teamSwap,teamResources)&&teamSwap.round===round&&teamSwap.winner===2&&
      (ownsStockTeamFinalRenji(teamSwap,teamResources)&&teamPair[0]?.id==="renji"&&teamPair[1]?.id==="sasuke"||
       teamSwap.cause==="ko"&&teamSwap.swaps.length===1&&teamSwap.swaps[0].seat===1&&teamSwap.swaps[0].removed==="naruto"&&teamSwap.swaps[0].added==="lee"&&
       teamPair[0]?.id==="lee"&&teamPair[1]?.id==="ichigo")&&teamSwap.activeKeys[0]===teamPair[0].cacheKey&&teamSwap.activeKeys[1]===teamPair[1].cacheKey;
    if(candidate!==null||mission!==null||teamIntroSeat!==null&&!onP1&&!onP2||!Number.isInteger(round)||round<1||
       !ownsStockTeamReadyReceipt(teamResources,teamResources?.receipt)||!Array.isArray(teamPair)||teamPair.length!==2||
       !teamPair.every((m,i)=>teamResources.teams[i].includes(m)))
      throw TypeError("Actual signed two-seat team intro requires both actors");
    teamProfiles=frozen(Object.fromEntries(teamPair.map((member,i)=>{
      const entry=member.pack.candidate??member.pack.stageTwo,base=seatIntro[i+1];
      if(isOriginalRukiaTeamIntro(member.pack.rukiaIntro,member.id)){const r=member.pack.rukiaIntro;return [i+1,frozen({seat:i+1,id:r.id,label:"开场",startFrame:r.start,idleFrame:r.idle,actionState:60})];}
      if(!entry&&member.id===base.id)return [i+1,base];
      if(!entry&&i===0&&member.id==="naruto"&&["ichigo","naruto"].includes(teamPair[1].id))return [1,frozen({...seatIntro[2],seat:1})];
      if(!entry&&i===1&&member.id==="ichigo"&&["ichigo","naruto","lee"].includes(teamPair[0].id))return [2,frozen({...seatIntro[1],seat:2})];
      if(!validCandidate(entry)||entry.id!==member.id)throw TypeError("Verified actual team actor introduction required");
      return [i+1,frozen({seat:i+1,id:entry.id,label:"开场",startFrame:entry.start,idleFrame:entry.idle,actionState:60})];
    })));
  }
  const bleach=isStockArcadeBleachFirstStage(mission)||isStockArcadeOppositeWinnerSecondStage(mission)&&mission.p2.fighter==="renji"||isStockArcadeOppositeWinnerThirdStage(mission)&&mission.p2.fighter==="ichigo_wanjie"||isStockArcadeOppositeWinnerFourthStage(mission)||isStockArcadeOppositeWinnerFifthStage(mission)||isStockArcadeOppositeWinnerSixthStage(mission)||isStockArcadeOppositeWinnerSeventhStage(mission)||isStockArcadeOppositeWinnerEighthStage(mission);
  if(bleach&&(!isOriginalArcadeSecondFighter(candidate,mission.p2.fighter)))throw TypeError("Verified original Naruto route opponent required");
  const candidateProfile=candidate&&frozen({seat:teamIntroSeat??2,id:candidate.id,label:"开场",startFrame:candidate.start,idleFrame:(isStockArcadeOppositeWinnerSeventhStage(mission)?readStockArcadeSeventhIntroIdleFrame(candidate.id):isStockArcadeOppositeWinnerSixthStage(mission)?readStockArcadeSixthIntroIdleFrame(candidate.id):null)??candidate.idle,actionState:60});
  const mode22Entry=mode22Resources?.p1?.candidate;
  if(mode22Resources&&(!ownsStockBattleLoadingReceipts(mode22Resources,mode22Receipts)||mode22Resources.mode!==22||!isOriginalMode22SasukePlayerEntry(mode22Entry)||mode22Receipts[1]?.id!=="naruto"||candidate||teamPair))throw TypeError("Verified original Mode22 player required");
  const mode22Profiles=mode22Resources?frozen({1:frozen({seat:1,id:"sasuke",label:"开场",startFrame:mode22Entry.start,idleFrame:mode22Entry.idle,actionState:60}),2:seatIntro[2]}):null;
  const profiles=mode22Profiles??teamProfiles??(candidate?frozen({1:teamIntroSeat===1?candidateProfile:bleach?frozen({...seatIntro[2],seat:1}):seatIntro[1],
    2:teamIntroSeat===1?seatIntro[2]:candidateProfile}):seatIntro);
  return own(introOwners,{profiles,step:-1,hold:0,teamIntroSeat,round,waitingSeat:null,focusSeat:null,
    transitionDone:false,skipped:false,roundFlow:null,opened:false});
}

/** Source preRenderStart's real outgoing transition callback sets _step = 0. */
export function completeStockFirstRoundIntroTransition(state){
  if(!introOwners.has(state))throw new TypeError("Original first-round intro controller required");
  if(state.transitionDone||state.opened)return record(state);
  // A user skip during the outgoing animation does not cancel TransUI;
  // its completion can still set the source step back to 0.
  return put(introOwners,state,{step:state.teamIntroSeat??0,transitionDone:true,skipped:false},[]);
}

function readActorStates(actors,profiles){
  return Array.isArray(actors)&&actors.length===2&&
    actors.every((a,i)=>a?.id===profiles[i+1].id&&Number.isInteger(a.actionState));
}

function idleReceipt(state,actors,event){
  const src=state.profiles[state.waitingSeat];
  return event?.type==="intro-idle"&&event.seat===src.seat&&event.id===src.id&&event.sourceFrame===src.idleFrame&&
    event.drained===true&&actors[src.seat-1].actionState===0;
}

/** One GameStartCtrl.render, after the actual world and actor callbacks. */
export function advanceStockFirstRoundIntroController(state,{worldRan=false,actors,introIdle}={}){
  if(!introOwners.has(state))throw new TypeError("Original first-round intro controller required");
  if(worldRan!==true||state.opened||!readActorStates(actors,state.profiles))return record(state);
  if(actors.some(a=>a.actionState===60))return record(state);
  if(state.roundFlow){
    const round=finishStockRoundWorld(state.roundFlow,{worldRan:true,startControllerReady:true});
    return round.state===state.roundFlow?record(state):put(introOwners,state,{roundFlow:round.state,opened:true},round.events);
  }
  let waitingSeat=state.waitingSeat;
  if(waitingSeat!==null){
    if(!idleReceipt(state,actors,introIdle))return record(state);
    waitingSeat=null;
  }
  // Source if (_holdFrame-- > 0) return. Exactly hold calls are blocked.
  if(state.hold>0)return put(introOwners,state,{hold:state.hold-1,waitingSeat},[]);
  const common={waitingSeat};
  switch(state.step){
    case 0:
    case 2:{
      const seat=state.step===0?1:2;
      if(state.teamIntroSeat!==null&&state.teamIntroSeat!==seat)return put(introOwners,state,{...common,step:seat===1?2:4},[]);
      return put(introOwners,state,{...common,step:state.step+1,hold:so.focusHold,focusSeat:seat},
        [mk("camera-focus-intro",{seat,zoom:so.cameraZoom})]);
    }
    case 1:
    case 3:{
      const seat=state.step===1?1:2;
      return put(introOwners,state,{...common,step:state.step+1,hold:so.postIntroHold,waitingSeat:seat},
        [mk("actor-intro",state.profiles[seat])]);
    }
    case 4:
      return put(introOwners,state,{...common,step:5,hold:so.cameraResumeHold,focusSeat:null},[mk("camera-resume-intro")]);
    case 5:{
      const roundFlow=createStockRoundFlow({round:state.round});
      return put(introOwners,state,{...common,step:6,roundFlow},[mk("show-start",{round:state.round,sourceFrame:10})]);
    }
    case 6:
      return put(introOwners,state,{...common,opened:true},[mk("round-open",{skipped:true,appliesToNextWall:true})]);
    default:return record(state);
  }
}

/** Run only for a real Menu/back/select just-down before GameStartCtrl.render. */
export function requestStockFirstRoundIntroSkip(state,{userRequested=false}={}){
  if(!introOwners.has(state))throw new TypeError("Original first-round intro controller required");
  if(userRequested!==true||state.opened||state.step>=5)return record(state);
  return put(introOwners,state,{step:6,hold:so.skipHold,waitingSeat:null,focusSeat:null,skipped:true},[
    mk("intro-quick-transition"),mk("camera-resume-intro"),mk("intro-hud-fad-in",{immediate:true}),
    mk("actor-forced-idle",{seat:1}),mk("actor-forced-idle",{seat:2}),
  ]);
}

/** A source UI callback or native child callback, as ordered by the caller. */
export function advanceStockFirstRoundIntroUi(state,{callback}={}){
  if(!introOwners.has(state))throw new TypeError("Original first-round intro controller required");
  if(!state.roundFlow||state.opened||!["round-ui","round-number"].includes(callback))return record(state);
  const round=callback==="round-ui"?advanceStockRoundUi(state.roundFlow):advanceStockRoundNumber(state.roundFlow);
  return put(introOwners,state,{roundFlow:round.state},round.events);
}

export function readStockFirstRoundIntro(state){
  if(!introOwners.has(state))throw new TypeError("Original first-round intro controller required");
  return frozen({step:state.step,hold:state.hold,waitingSeat:state.waitingSeat,focusSeat:state.focusSeat,
    transitionDone:state.transitionDone,skipped:state.skipped,opened:state.opened,
    opening:state.roundFlow?readStockRoundFlow(state.roundFlow):null,starting:!state.opened,
    actionEnabled:state.opened,timerEnabled:state.opened,allowLoseHP:state.opened});
}
