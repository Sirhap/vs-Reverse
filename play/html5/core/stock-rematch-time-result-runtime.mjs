import {ownsArcadeSasukeBishaFatal} from "./stock-arcade-sasuke-bisha-host.mjs";
import {ownsArcadeSakuraBishaFatal} from "./stock-arcade-sakura-bisha-host.mjs";
import {readStockArcadeBleachOrdinaryRoundRole,readStockArcadeBleachOrdinaryRoundSource,qualifyStockArcadeBleachOrdinaryGroundK1} from "./stock-arcade-bleach-ordinary-round-role.mjs";
import {ownsStockMode22SasukePlayer} from "./stock-mode22-sasuke-player.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {ownsArcadeNarutoBishaEarlyFatal} from "./stock-arcade-naruto-bisha-early-death.mjs";
import {ownsArcadeNarutoThrow2Fatal} from "./stock-arcade-naruto-throw2-death.mjs";
import {ownsNarutoUpperBishaFatal} from "./stock-arcade-naruto-upper-bisha-death.mjs";
import {ownsNarutoDownBishaFatal} from "./stock-arcade-naruto-down-bisha-death.mjs";
import {ownsArcadeNarutoThrow1Fatal,ownsArcadeNarutoAirJFatal} from "./stock-arcade-naruto-air-j-death.mjs";
import {ownsArcadeNarutoAirUFatal} from "./stock-arcade-naruto-air-u-death.mjs";
import {ownsArcadeNarutoZhao3Fatal} from "./stock-arcade-naruto-zhao3-death.mjs";
import {ownsArcadeNarutoUpJFatal} from "./stock-arcade-naruto-up-j-death.mjs";
import {ownsArcadeNarutoType5Fatal} from "./stock-arcade-naruto-down-j-death.mjs";
import {ownsArcadeNarutoJ4Fatal} from "./stock-arcade-naruto-j4-death.mjs";
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {ownsBattleTimeout} from "./battle-clock.mjs";
import {createCandidateRoundWinner,createArcadeRenjiSecondRoundWinner,advanceCandidateRoundWinner} from "./stock-arcade-candidate-round-actors.mjs";
import {isRoundCandidate,isForestRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {ownsNarutoZhao3Death} from "./stock-naruto-zhao3-death.mjs";
import {createStockRoundFlow,advanceStockRoundNumber,advanceStockRoundUi,finishStockRoundWorld,readStockRoundFlow} from "./stock-round-flow.mjs";
import {restartLocalDuelRound} from "./local-duel-state.mjs";
import {createStockWinMarks,stepStockWinMarks} from "./stock-win-marks.mjs";
import {createLocalStockActor} from "./local-duel-actors.mjs";
import {ownsArcadeGroundUFatal} from "./stock-arcade-ground-u-death.mjs";
import {ownsStockGetsugaChipKo} from "./stock-getsuga-chip-ko.mjs";
import {advanceStockGroundJDeath,ownsStockNormalJKo,ownsStockMode22SasukeGroundKo} from "./stock-normal-j-ko.mjs";

// A narrow one-shot bridge for a later build. It is not a selector state
// or a loading receipt. Only this live result owner can register an exit.
const completedSeries=new WeakMap(),arcadeResults=new WeakMap();
// Only emitted after two actual wins and a completed original F26 transition.
export const isStockArcadeSeriesExit=(receipt,mission)=>arcadeResults.has(receipt)&&
  (mission===undefined||arcadeResults.get(receipt)===mission);
const completedArcadeSeries=new WeakMap();
const completedLocalKoSeries=new WeakMap(),completedCpuSeries=new WeakMap();
const clockFields=["round","gameTime","gameTimeMax","displayTime","isTimerOver","renderTimeFrame","renderAnimateFrame","renderAnimateGap"];
const sameClockSnapshot=(actual,expected)=>clockFields.every(key=>actual[key]===expected[key]);
// The live F26 Arcade series keeps GameCtrl's private dividers independently
// of the mission/score and winner UI. Only the exact source receipt + source
// mission can read it, and the actual next stage may claim it once.
export function readCompletedArcadeSeriesClock(receipt,sourceMission){
  const record=completedArcadeSeries.get(receipt);
  return record&&arcadeResults.get(receipt)===sourceMission&&sameClockSnapshot(record.clock.snapshot(),record.issued)?record.clock:null;
}
export function claimCompletedArcadeSeriesClock(receipt,sourceMission){
  const clock=readCompletedArcadeSeriesClock(receipt,sourceMission);
  if(clock)completedArcadeSeries.delete(receipt);
  return clock;
}

export function readCompletedLocalKoSeriesClock(receipt){
  const record=completedLocalKoSeries.get(receipt);
  return record&&sameClockSnapshot(record.clock.snapshot(),record.issued)?record.clock:null;
}
export function claimCompletedLocalKoSeriesClock(receipt){
  const clock=readCompletedLocalKoSeriesClock(receipt);
  if(clock)completedLocalKoSeries.delete(receipt);
  return clock;
}

// The original GameCtrl singleton keeps the private clock dividers when
// GameState destroys its fighters and the next select/load builds a new bout.
export function readCompletedCpuSeriesClock(receipt){
  const record=completedCpuSeries.get(receipt);
  return record&&sameClockSnapshot(record.clock.snapshot(),record.issued)?record.clock:null;
}
export function claimCompletedCpuSeriesClock(receipt){
  const clock=readCompletedCpuSeriesClock(receipt);
  if(clock)completedCpuSeries.delete(receipt);
  return clock;
}

function matchesOwnedOrdinaryKo(battle,result){
  const death=battle.ko, loser=death?.result?.loser, actor=loser===1?battle.p1:battle.p2;
  if(battle.phase!=="ko-result"||result?.cause!=="ko"||result.draw!==false||
     death?.result?.winner!==result.winner||loser!==result.loser||actor?.alive!==false||actor.hp!==0)return false;
  if(ownsArcadeSasukeBishaFatal(death,battle.arcadeMission,death.candidateEntry)||ownsArcadeSakuraBishaFatal(death,battle.arcadeMission,death.candidateEntry)||ownsArcadeGroundUFatal(death,battle.arcadeMission,death.candidateEntry)||ownsArcadeNarutoJ4Fatal(death,battle.arcadeMission,death.candidateEntry)||ownsArcadeNarutoType5Fatal(death,battle.arcadeMission,death.candidateEntry)||ownsArcadeNarutoUpJFatal(death,battle.arcadeMission,death.candidateEntry)||ownsArcadeNarutoZhao3Fatal(death,battle.arcadeMission,death.candidateEntry)||ownsArcadeNarutoAirUFatal(death,battle.arcadeMission,death.candidateEntry)||ownsArcadeNarutoAirJFatal(death,battle.arcadeMission,death.candidateEntry)||ownsArcadeNarutoThrow1Fatal(death,battle.arcadeMission,death.candidateEntry)||ownsArcadeNarutoThrow2Fatal(death,battle.arcadeMission,death.candidateEntry)||ownsArcadeNarutoBishaEarlyFatal(death,battle.arcadeMission,death.candidateEntry)||ownsNarutoUpperBishaFatal(death,battle.arcadeMission,death.candidateEntry)||ownsNarutoDownBishaFatal(death,battle.arcadeMission,death.candidateEntry))return actor.id===death.loserFighterId;
  try{return advanceStockGroundJDeath(death).state===death;}catch{return false;}
}
export function readCompletedStockSeriesClock(receipt){
  const record=completedSeries.get(receipt);
  return record&&sameClockSnapshot(record.clock.snapshot(),record.issued)?record.clock:null;
}
export const ownsCompletedStockSeriesClock=(receipt,clock)=>!!clock&&readCompletedStockSeriesClock(receipt)===clock;
export function claimCompletedStockSeriesClock(receipt){
  const clock=readCompletedStockSeriesClock(receipt);
  if(clock)completedSeries.delete(receipt);
  return clock;
}

// Existing signed result/transition controllers, with new mutable instances
// scoped to the fresh rematch, including an explicit selector handoff.
export function createStockRematchTimeResult({mode=21,mission=null,resources=null,receipts=null,arcadeActors=null,arcadeActorRetain=null,mode22Sasuke=null,mode22SasukeVoice=null,candidateEntry=null,playCandidateBuffer=null,ending,victory,transition,roundUi,paintWinMarks=null,ko=null,allowCpuGroundJKo=false,allowCpuGetsugaChipKo=false,allowCpuSeriesReselect=false,returnSelector=false,allowLocalKoClockExit=false}){
  if(mode===22&&(Boolean(ko)!==(allowCpuGroundJKo||allowCpuGetsugaChipKo)||returnSelector||allowLocalKoClockExit)) {
    throw new RangeError("Mode22 requires explicit KO admission and its matching runtime");
  }
  if(allowCpuGetsugaChipKo&&(mode!==22||!ko?.supportsGetsugaChipKo))
    throw new RangeError("Valid explicit Mode22 Getsuga KO admission required");
  if(allowCpuGroundJKo&&mode!==22)throw new RangeError("Valid explicit Mode22 KO admission required");
  if(mode22Sasuke&&(mode!==22||!ownsStockMode22SasukePlayer(mode22Sasuke,resources)||!ownsStockBattleLoadingReceipts(resources,receipts)||typeof mode22SasukeVoice!=="function"||candidateEntry))throw TypeError("Verified Mode22 Sasuke result source required");
  const canReselectCpu=mode===22&&allowCpuSeriesReselect===true;
  const forest=isForestRoundCandidate(candidateEntry),opposite=readStockArcadeBleachOrdinaryRoundRole({mission,entry:candidateEntry,resources,receipts});
  if(forest&&!opposite&&!isMatchingForestEnrollment(mission,candidateEntry,resources,receipts))throw new TypeError("Verified forest round enrollment required");
  if(candidateEntry&&(!isRoundCandidate(candidateEntry,mission?.p2?.fighter)||mode!==20||
      typeof playCandidateBuffer!=="function"||typeof arcadeActors!=="function"||!ko))throw new TypeError("Verified candidate round playback required");
  let card=ending.core.createLocalDuelResult({mode,mission,candidateEntry});
  let transfer=transition.core.createStockResultTransition(),complete=false;
  let marks=createStockWinMarks();
  let winner=null,camera=null,round=null,parked=false,finalClock=null,finalKo=null,exitIssued=false;
  let cpuSeriesExit=null,cpuClock=null,arcadeExit=null,arcadeClock=null;
  const candidateSettlements=new WeakSet();let activeCandidateKo=null;
  const shown=a=>({x:a.renderX??a.x,y:a.renderY??a.y});
  function beforeWorld(world,battle){
    if(camera)camera=victory.camera.stepStockSettlementCamera(camera,{p1:shown(battle.p1),p2:shown(battle.p2)});
    if(winner){
      if(mode22Sasuke&&winner.id==="sasuke"){winner=mode22Sasuke.stepWinner(winner,world.animation);if(winner.sound)mode22SasukeVoice(winner.sound);}
      else if(candidateEntry&&winner.id===candidateEntry.id){
        winner=advanceCandidateRoundWinner(candidateEntry,winner,world.animation);
        if(winner?.sound)playCandidateBuffer(winner.sound);
      }else{
        winner=victory.pose.advanceStockWinnerPose(winner,world.animation);
        if(winner.soundId)victory.play(winner.soundId);
      }
    }
    if(round){
      const child=advanceStockRoundNumber(round),ui=advanceStockRoundUi(child.state,{uiAnimation:world.animation});
      round=ui.state;
      for(const e of [...child.events,...ui.events])if(e.type==="sound")roundUi.play(e.soundId);
    }
    return round?readStockRoundFlow(round):null;
  }
  const ownsCpuKo=death=>mode22Sasuke?allowCpuGroundJKo&&ownsStockMode22SasukeGroundKo(death,resources):(allowCpuGroundJKo&&!death?.mode22Entry&&(ownsStockNormalJKo(death,22)||ownsNarutoZhao3Death(death)))||
    (allowCpuGetsugaChipKo&&ownsStockGetsugaChipKo(death,22));
  function afterWorld(battle,world,worldRan,previous){
    if((mode===20||mode===22)&&battle.mode!==mode)return battle;
    // Ordinary first-stage (no candidateEntry) must enforce the same source
    // mission and actual timeout ownership as the signed candidate lane.
    if(mode===20&&(battle.arcadeMission!==mission||battle.phase==="time-over"&&!ownsBattleTimeout(battle.clock,battle.result)))return battle;
    if(mode22Sasuke&&(!mode22Sasuke.ownsPair(battle.p1,battle.p2)||battle.stage!==resources.map.stage||battle.phase==="time-over"&&!ownsBattleTimeout(battle.clock,battle.result)))return battle;
    if(forest&&battle.stage!==resources.map.stage)return battle;
    if(opposite&&battle.phase==="time-over"&&(battle.ordinaryTimeoutWorld!==true||!(opposite.id==="renji"?[1,2].includes(battle.result.outcome?.winner):opposite.id==="ichigo_wanjie"&&battle.result.outcome?.winner===2)))return battle; // Ordinary idle TIME leads only.
    if(candidateEntry&&(!isRoundCandidate(candidateEntry,battle.p2?.id)||battle.arcadeMission!==mission||
      battle.p1?.id!==(isStockArcadeBleachFirstStage(mission)||opposite?"naruto":"ichigo")||battle.phase==="time-over"&&!ownsBattleTimeout(battle.clock,battle.result)||battle.phase==="ko-result"&&(battle.ko?.candidateEntry!==candidateEntry||battle.ko?.forestStage&&battle.stage!==battle.ko.forestStage)))return battle;
    if(battle.phase==="ko-result"&&((mode===22&&(!ko||!ownsCpuKo(battle.ko)))||
        (mode===20&&!ownsStockNormalJKo(battle.ko,20,mission,candidateEntry)&&!ownsArcadeSasukeBishaFatal(battle.ko,mission,candidateEntry)&&!ownsArcadeSakuraBishaFatal(battle.ko,mission,candidateEntry)&&!ownsArcadeGroundUFatal(battle.ko,mission,candidateEntry)&&!ownsArcadeNarutoJ4Fatal(battle.ko,mission,candidateEntry)&&!ownsArcadeNarutoType5Fatal(battle.ko,mission,candidateEntry)&&!ownsArcadeNarutoUpJFatal(battle.ko,mission,candidateEntry)&&!ownsArcadeNarutoZhao3Fatal(battle.ko,mission,candidateEntry)&&!ownsArcadeNarutoAirUFatal(battle.ko,mission,candidateEntry)&&!ownsArcadeNarutoAirJFatal(battle.ko,mission,candidateEntry)&&!ownsArcadeNarutoThrow1Fatal(battle.ko,mission,candidateEntry)&&!ownsArcadeNarutoThrow2Fatal(battle.ko,mission,candidateEntry)&&!ownsArcadeNarutoBishaEarlyFatal(battle.ko,mission,candidateEntry)&&!ownsNarutoUpperBishaFatal(battle.ko,mission,candidateEntry)&&!ownsNarutoDownBishaFatal(battle.ko,mission,candidateEntry))||(battle.ko?.mode!==undefined&&battle.ko.mode!==mode)))return battle;
    if(opposite&&!["renji","ichigo_wanjie"].includes(opposite.id)&&battle.phase==="ko-result"&&battle.ko?.result?.winner!==1)return battle;
    if(candidateEntry&&battle.phase==="ko-result"){
      const loser=battle.ko.result.loser===1?battle.p1:battle.p2;
      if(loser.alive!==false||loser.hp!==0||loser.id!==battle.ko.loserFighterId)return battle;
      if(previous.phase!=="ko-result"){
        if(previous.phase!=="battle"||previous.clock!==battle.clock||battle.clock.snapshot().isTimerOver||
          candidateSettlements.has(battle.ko)||round&&!readStockRoundFlow(round).actionEnabled)return battle;
        candidateSettlements.add(battle.ko);activeCandidateKo=battle.ko;
      }else if(battle.ko!==activeCandidateKo)return battle;
    }
    let koStep=null,loserActionStateAtUi;
    if(ko&&battle.phase==="ko-result"){
      const seat=battle.ko.result.loser;
      loserActionStateAtUi=(seat===1?previous.p1:previous.p2).actionState;
      if(previous.phase!=="ko-result")ko.begin(battle,world);
      else{
        koStep=ko.advance(battle,world,camera?.camera??battle.camera);
        battle=koStep.state;
        if(camera&&koStep.cameraTween!==undefined)camera=Object.freeze({...camera,
          camera:Object.freeze({...camera.camera,tweenDivisor:koStep.cameraTween})});
      }
      const focus=ko.cues();
      if(focus)camera=victory.camera.applyStockSettlementCameraCue(
        victory.camera.createStockSettlementCamera(battle.camera),focus);
    }
    const opening=round?readStockRoundFlow(round):{actionEnabled:true};
    if(round)round=finishStockRoundWorld(round,{worldRan}).state;
    const priorResult=card.core.result;
    card=ending.core.stepLocalDuelResult(card,{opening,game:battle,p1:battle.p1,p2:battle.p2,
      uiAnimation:world.animation,winnerPoseReady:true,transitionDone:complete,
      koCardCompleted:koStep?.cardCompleted===true,
      renderGame:battle.phase!=="ko-result"||koStep?.worldRan===true,loserActionStateAtUi,
      koWinnerDelaySeconds:koStep?.winnerDelaySeconds});
    complete=false;
    if(paintWinMarks)marks=stepStockWinMarks(marks,{events:card.events,p1:battle.p1,p2:battle.p2,candidateEntry,mode22Entry:mode22Sasuke?.entry});
    for(const e of card.events){
      if(e.type==="sound")ending.play(e.soundId);
      else if(e.type==="camera-focus-winner")camera=victory.camera.applyStockSettlementCameraCue(
        victory.camera.createStockSettlementCamera(battle.camera),e);
      else if(e.type==="winner-pose"){winner=mode22Sasuke&&e.seat===1?mode22Sasuke.createWinner():candidateEntry&&e.seat===2?(opposite?createArcadeRenjiSecondRoundWinner(candidateEntry,{mission,resources,receipts,battle,outcome:card.core.result}):createCandidateRoundWinner(candidateEntry)):victory.pose.createStockWinnerPose(e.seat===1?battle.p1.id:battle.p2.id,e.seat);if(candidateEntry&&e.seat===2&&winner?.sound)playCandidateBuffer(winner.sound);}
      if(["transition-in","start-next-round","return-select"].includes(e.type))
        transfer=transition.core.applyStockResultTransitionCue(transfer,e).state;
      if(e.type==="start-next-round"){
        const previous=battle;
        battle=restartLocalDuelRound(battle,{createActor:mode22Sasuke?mode22Sasuke.resetActor:mode===20?arcadeActors:createLocalStockActor,candidateEntry,
          verifiedDraw:previous.result?.outcome?.draw===true,verifiedWinnerTransfer:transfer.direction==="out"});
        // The original resetFight retains existing fighter resources and gauges.
        const keep=(fresh,old)=>{const values={qi:old.qi??0,energy:old.energy,energyCooldown:old.energyCooldown??0,energyOverLoad:old.energyOverLoad===true};return arcadeActorRetain?arcadeActorRetain(fresh,values,old):{...fresh,...values};};
        battle={...battle,...(mode===20?{arcadeMission:mission}:{}),p1:keep(battle.p1,previous.p1),p2:keep(battle.p2,previous.p2),camera:camera?.camera??previous.camera};
        round=createStockRoundFlow({round:e.round});winner=null;camera=null;activeCandidateKo=null;ko?.reset();
      }
      if(e.type==="arcade-series-finish"){
        const outcome=priorResult,clock=battle.clock.snapshot();
        const genuine=outcome?.cause==="ko"?(ownsStockNormalJKo(battle.ko,20,mission,candidateEntry)||ownsArcadeSasukeBishaFatal(battle.ko,mission,candidateEntry)||ownsArcadeSakuraBishaFatal(battle.ko,mission,candidateEntry)||ownsArcadeGroundUFatal(battle.ko,mission,candidateEntry)||ownsArcadeNarutoJ4Fatal(battle.ko,mission,candidateEntry)||ownsArcadeNarutoType5Fatal(battle.ko,mission,candidateEntry)||ownsArcadeNarutoUpJFatal(battle.ko,mission,candidateEntry)||ownsArcadeNarutoZhao3Fatal(battle.ko,mission,candidateEntry)||ownsArcadeNarutoAirUFatal(battle.ko,mission,candidateEntry)||ownsArcadeNarutoAirJFatal(battle.ko,mission,candidateEntry)||ownsArcadeNarutoThrow1Fatal(battle.ko,mission,candidateEntry)||ownsArcadeNarutoThrow2Fatal(battle.ko,mission,candidateEntry)||ownsArcadeNarutoBishaEarlyFatal(battle.ko,mission,candidateEntry)||ownsNarutoUpperBishaFatal(battle.ko,mission,candidateEntry)||ownsNarutoDownBishaFatal(battle.ko,mission,candidateEntry))&&matchesOwnedOrdinaryKo(battle,outcome):
          outcome?.cause==="time-over"&&battle.phase==="time-over"&&clock.isTimerOver&&clock.displayTime===0&&battle.result?.outcome?.winner===e.winner;
        if(mode===20&&genuine&&outcome.winner===e.winner&&e.round===clock.round&&
            (e.winner===1?card.core.p1Wins:card.core.p2Wins)===2&&transfer.direction==="in"&&transfer.frame===26&&!transfer.callbackPending){
          battle.clock.nextRound();
          arcadeExit=Object.freeze({winner:e.winner,completedRound:e.round,cause:outcome.cause,p1Wins:card.core.p1Wins,p2Wins:card.core.p2Wins});
          arcadeResults.set(arcadeExit,mission);
          arcadeClock={clock:battle.clock,issued:Object.freeze(battle.clock.snapshot())};
        }
        parked=true;
      }
      if(e.type==="return-select"){
        // GameCtrl.runNext updates the source round counter even when the
        // best-of series ends. It does not build actors or a ROUND 3 opening.
        if(returnSelector){
          const before=battle.clock.snapshot();
          const cleanTimedEnd=battle.phase==="time-over"&&ownsBattleTimeout(battle.clock,battle.result)&&
            battle.result?.cause==="time-over"&&battle.result.outcome?.draw===false&&
            priorResult?.cause==="time-over"&&priorResult.winner===battle.result.outcome.winner&&
            battle.result.round===before.round&&card.core.round===before.round+1&&before.round>=2&&
            before.isTimerOver&&before.displayTime===0&&before.renderTimeFrame===0&&before.gameTimeMax===60;
          const twoWins=card.core.p1Wins===2&&card.core.p2Wins<2||card.core.p2Wins===2&&card.core.p1Wins<2;
          const cleanLocalKo=mode===21&&allowLocalKoClockExit&&!!ko&&twoWins&&card.core.round===before.round+1&&before.round>=2&&
            before.displayTime>0&&before.displayTime<=60&&before.gameTimeMax===60&&!before.isTimerOver&&
            before.renderTimeFrame>=0&&before.renderTimeFrame<31&&matchesOwnedOrdinaryKo(battle,priorResult);
          battle.clock.nextRound();
          if(cleanTimedEnd){
            const issued=Object.freeze(battle.clock.snapshot());
            if(issued.round===before.round+1&&issued.gameTime===60&&issued.displayTime===60&&
               issued.renderTimeFrame===0&&!issued.isTimerOver)finalClock={clock:battle.clock,issued};
          }
          if(cleanLocalKo){
            const issued=Object.freeze(battle.clock.snapshot());
            if(issued.round===before.round+1&&issued.gameTime===60&&issued.displayTime===60&&!issued.isTimerOver&&
               issued.renderTimeFrame===before.renderTimeFrame&&issued.renderAnimateFrame===before.renderAnimateFrame)
              finalKo={clock:battle.clock,issued};
          }
        } else if(canReselectCpu) {
          const before=battle.clock.snapshot(),{round,isTimerOver,displayTime}=before;
          const timedExit=battle.phase==="time-over"&&ownsBattleTimeout(battle.clock,battle.result)&&isTimerOver&&displayTime===0&&
            battle.result?.round===round&&battle.result.outcome?.winner===priorResult?.winner&&priorResult?.cause==="time-over";
          const koExit=ownsCpuKo(battle.ko)&&(matchesOwnedOrdinaryKo(battle,priorResult)||
            (ownsNarutoZhao3Death(battle.ko)&&battle.phase==="ko-result"&&priorResult?.cause==="ko"&&priorResult.winner===2&&priorResult.loser===1&&battle.p1.alive===false&&battle.p1.hp===0)||
            (ownsStockGetsugaChipKo(battle.ko,22)&&battle.phase==="ko-result"&&priorResult?.cause==="ko"&&
             priorResult.winner===1&&priorResult.loser===2&&battle.p2.alive===false&&battle.p2.hp===0));
          const twoWins=card.core.p1Wins===2&&card.core.p2Wins<2||card.core.p2Wins===2&&card.core.p1Wins<2;
          if(twoWins&&round===card.core.round-1&&(timedExit||koExit)){
            battle.clock.nextRound();
            const issued=Object.freeze(battle.clock.snapshot());
            if(issued.round===round+1&&issued.gameTime===before.gameTimeMax&&!issued.isTimerOver&&
               issued.renderTimeFrame===before.renderTimeFrame&&issued.renderAnimateFrame===before.renderAnimateFrame){
              cpuSeriesExit=Object.freeze({completedRound:round,p1Wins:card.core.p1Wins,p2Wins:card.core.p2Wins});
              cpuClock={clock:battle.clock,issued};
            }
          }
        }
        parked=true;
      }
    }
    const next=transition.core.advanceStockResultTransition(transfer);
    transfer=next.state;complete=next.events.some(e=>e.type==="transition-complete");
    return battle;
  }
  const selectorReady=()=>(returnSelector||cpuSeriesExit!==null)&&parked&&transfer.scene==="awaiting-select-build"&&transfer.direction==="in"&&transfer.frame===26&&transfer.attached&&!transfer.callbackPending;
  return Object.freeze({beforeWorld,afterWorld,
    camera:()=>camera?.camera??null,
    drawable(a,i,fallback){return winner?.seat===i+1?
      {...a,timeline:"victory",visualFrame:winner.frame,childFrame:winner.child}:a.pose==="ko-hurt"?
      {...a,timeline:["bounce","down","dead"].includes(a.phase)?"ko-actor":"hurt",visualFrame:a.frame}:fallback(a);},
    paintCards(){
      const show=round?roundUi.paint(readStockRoundFlow(round)):null;
      return Object.freeze({opening:show,ending:ending.paint(card.card)});
    },
    paintWinMarks:()=>paintWinMarks?.(marks)??Object.freeze([]),
    paintOverlay:()=>transition.paint(transfer),
    selectorReady,
    issueCompletedSeriesExit(){
      if(exitIssued||!selectorReady()||(!finalClock&&!finalKo)||
        !((card.core.p1Wins===2&&card.core.p2Wins<2)||(card.core.p2Wins===2&&card.core.p1Wins<2)))return null;
      const exit=Object.freeze({completedRound:card.core.round-1,p1Wins:card.core.p1Wins,p2Wins:card.core.p2Wins});
      if(finalClock){
        if(finalClock.issued.round!==exit.completedRound+1||!sameClockSnapshot(finalClock.clock.snapshot(),finalClock.issued))return null;
        completedSeries.set(exit,finalClock);
      }else{
        if(finalKo.issued.round!==exit.completedRound+1||!sameClockSnapshot(finalKo.clock.snapshot(),finalKo.issued))return null;
        completedLocalKoSeries.set(exit,finalKo);
      }
      exitIssued=true;
      return exit;
    },
    claimArcadeSeries(){
      if(!arcadeExit||!arcadeClock||exitIssued||!sameClockSnapshot(arcadeClock.clock.snapshot(),arcadeClock.issued))return null;
      exitIssued=true;completedArcadeSeries.set(arcadeExit,arcadeClock);return arcadeExit;
    },
    claimCpuSeriesReselect(){
      if(!selectorReady()||!cpuSeriesExit||!cpuClock||exitIssued||!sameClockSnapshot(cpuClock.clock.snapshot(),cpuClock.issued))return null;
      exitIssued=true;completedCpuSeries.set(cpuSeriesExit,cpuClock);
      return cpuSeriesExit;
    },
    confirmSelectorBuilt(){if(selectorReady())transfer=transition.core.applyStockResultTransitionCue(transfer,{type:"select-built"}).state;},
    read(){return Object.freeze({mode:card.core.mode,phase:card.core.phase,card:card.card,p1Wins:card.core.p1Wins,p2Wins:card.core.p2Wins,
      outcome:card.core.result,pose:winner,transitionFrame:transfer.attached?transfer.frame:null,parked,winMarks:marks,
      completedRound:parked?card.core.round-1:null,ko:ko?.witness()??null,nextRound:round?readStockRoundFlow(round):null});},
  });
}
