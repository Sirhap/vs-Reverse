import {createStockRoundFlow,advanceStockRoundNumber,advanceStockRoundUi,finishStockRoundWorld,readStockRoundFlow} from "./stock-round-flow.mjs";
import {restartLocalDuelRound} from "./local-duel-state.mjs";
import {createStockWinMarks,stepStockWinMarks} from "./stock-win-marks.mjs";
import {createLocalStockActor} from "./local-duel-actors.mjs";
import {advanceStockGroundJDeath} from "./stock-normal-j-ko.mjs";

// A narrow one-shot bridge for a later build. It is not a selector state
// or a loading receipt. Only this live result owner can register an exit.
const completedSeries=new WeakMap();
const completedLocalKoSeries=new WeakMap();
const clockFields=["round","gameTime","gameTimeMax","displayTime","isTimerOver","renderTimeFrame","renderAnimateFrame","renderAnimateGap"];
const sameClockSnapshot=(actual,expected)=>clockFields.every(key=>actual[key]===expected[key]);
export function readCompletedLocalKoSeriesClock(receipt){
  const record=completedLocalKoSeries.get(receipt);
  return record&&sameClockSnapshot(record.clock.snapshot(),record.issued)?record.clock:null;
}
export function claimCompletedLocalKoSeriesClock(receipt){
  const clock=readCompletedLocalKoSeriesClock(receipt);
  if(clock)completedLocalKoSeries.delete(receipt);
  return clock;
}

function matchesOwnedOrdinaryKo(battle,result){
  const death=battle.ko, loser=death?.result?.loser, actor=loser===1?battle.p1:battle.p2;
  if(battle.phase!=="ko-result"||result?.cause!=="ko"||result.draw!==false||
     death?.result?.winner!==result.winner||loser!==result.loser||actor?.alive!==false||actor.hp!==0)return false;
  try{return advanceStockGroundJDeath(death).state===death;}catch{return false;}
}
export function readCompletedStockSeriesClock(receipt){
  const clock=completedSeries.get(receipt);
  const now=clock?.snapshot();
  return now?.round===3&&now.displayTime===60&&now.renderTimeFrame===0&&!now.isTimerOver?clock:null;
}
export const ownsCompletedStockSeriesClock=(receipt,clock)=>!!clock&&readCompletedStockSeriesClock(receipt)===clock;
export function claimCompletedStockSeriesClock(receipt){
  const clock=readCompletedStockSeriesClock(receipt);
  if(clock)completedSeries.delete(receipt);
  return clock;
}

// Existing signed result/transition controllers, with new mutable instances
// scoped to the fresh rematch, including an explicit selector handoff.
export function createStockRematchTimeResult({ending,victory,transition,roundUi,paintWinMarks=null,ko=null,returnSelector=false,allowLocalKoClockExit=false}){
  let card=ending.core.createLocalDuelResult();
  let transfer=transition.core.createStockResultTransition(),complete=false;
  let marks=createStockWinMarks();
  let winner=null,camera=null,round=null,parked=false,finalClock=null,finalKo=null,exitIssued=false;
  const shown=a=>({x:a.renderX??a.x,y:a.renderY??a.y});
  function beforeWorld(world,battle){
    if(camera)camera=victory.camera.stepStockSettlementCamera(camera,{p1:shown(battle.p1),p2:shown(battle.p2)});
    if(winner){
      winner=victory.pose.advanceStockWinnerPose(winner,world.animation);
      if(winner.soundId)victory.play(winner.soundId);
    }
    if(round){
      const child=advanceStockRoundNumber(round),ui=advanceStockRoundUi(child.state,{uiAnimation:world.animation});
      round=ui.state;
      for(const e of [...child.events,...ui.events])if(e.type==="sound")roundUi.play(e.soundId);
    }
    return round?readStockRoundFlow(round):null;
  }
  function afterWorld(battle,world,worldRan,previous){
    let koStep=null,loserActionStateAtUi;
    if(ko&&battle.phase==="ko-result"){
      const seat=battle.ko.result.loser;
      loserActionStateAtUi=(seat===1?previous.p1:previous.p2).actionState;
      if(previous.phase!=="ko-result")ko.begin(battle);
      else{
        koStep=ko.advance(battle,world);
        battle=koStep.state;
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
      renderGame:battle.phase!=="ko-result"||koStep?.worldRan===true,loserActionStateAtUi});
    complete=false;
    if(paintWinMarks)marks=stepStockWinMarks(marks,{events:card.events,p1:battle.p1,p2:battle.p2});
    for(const e of card.events){
      if(e.type==="sound")ending.play(e.soundId);
      else if(e.type==="camera-focus-winner")camera=victory.camera.applyStockSettlementCameraCue(
        victory.camera.createStockSettlementCamera(battle.camera),e);
      else if(e.type==="winner-pose")winner=victory.pose.createStockWinnerPose(e.seat===1?battle.p1.id:battle.p2.id,e.seat);
      if(["transition-in","start-next-round","return-select"].includes(e.type))
        transfer=transition.core.applyStockResultTransitionCue(transfer,e).state;
      if(e.type==="start-next-round"){
        const previous=battle;
        battle=restartLocalDuelRound(battle,{createActor:createLocalStockActor,
          verifiedDraw:previous.result?.outcome?.draw===true,verifiedWinnerTransfer:transfer.direction==="out"});
        // The original resetFight retains existing fighter resources and gauges.
        const keep=(fresh,old)=>({...fresh,qi:old.qi??0,energy:old.energy,energyCooldown:old.energyCooldown??0,
          energyOverLoad:old.energyOverLoad===true});
        battle={...battle,p1:keep(battle.p1,previous.p1),p2:keep(battle.p2,previous.p2),camera:camera?.camera??previous.camera};
        round=createStockRoundFlow({round:e.round});winner=null;camera=null;ko?.reset();
      }
      if(e.type==="return-select"){
        // GameCtrl.runNext updates the source round counter even when the
        // best-of series ends. It does not build actors or a ROUND 3 opening.
        if(returnSelector){
          const cleanTimedEnd=battle.phase==="time-over"&&battle.result?.cause==="time-over"&&
            battle.result.outcome?.draw===false&&battle.clock.snapshot().renderTimeFrame===0;
          const before=battle.clock.snapshot();
          const twoToZero=card.core.p1Wins===2&&card.core.p2Wins===0||card.core.p2Wins===2&&card.core.p1Wins===0;
          const cleanLocalKo=allowLocalKoClockExit&&!!ko&&twoToZero&&card.core.round===3&&before.round===2&&
            before.displayTime>0&&before.displayTime<=60&&before.gameTimeMax===60&&!before.isTimerOver&&
            before.renderTimeFrame>=0&&before.renderTimeFrame<31&&matchesOwnedOrdinaryKo(battle,priorResult);
          battle.clock.nextRound();
          if(cleanTimedEnd)finalClock=battle.clock;
          if(cleanLocalKo){
            const issued=Object.freeze(battle.clock.snapshot());
            if(issued.round===3&&issued.gameTime===60&&issued.displayTime===60&&!issued.isTimerOver&&
               issued.renderTimeFrame===before.renderTimeFrame&&issued.renderAnimateFrame===before.renderAnimateFrame)
              finalKo={clock:battle.clock,issued};
          }
        }
        parked=true;
      }
    }
    const next=transition.core.advanceStockResultTransition(transfer);
    transfer=next.state;complete=next.events.some(e=>e.type==="transition-complete");
    return battle;
  }
  const selectorReady=()=>parked&&transfer.scene==="awaiting-select-build"&&transfer.direction==="in"&&transfer.frame===26&&transfer.attached&&!transfer.callbackPending;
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
      exitIssued=true;
      const exit=Object.freeze({completedRound:card.core.round-1,p1Wins:card.core.p1Wins,p2Wins:card.core.p2Wins});
      if(exit.completedRound!==2)return null;
      if(finalClock)completedSeries.set(exit,finalClock);
      else {
        if(!sameClockSnapshot(finalKo.clock.snapshot(),finalKo.issued))return null;
        completedLocalKoSeries.set(exit,finalKo);
      }
      return exit;
    },
    confirmSelectorBuilt(){transfer=transition.core.applyStockResultTransitionCue(transfer,{type:"select-built"}).state;},
    read(){return Object.freeze({phase:card.core.phase,card:card.card,p1Wins:card.core.p1Wins,p2Wins:card.core.p2Wins,
      outcome:card.core.result,pose:winner,transitionFrame:transfer.attached?transfer.frame:null,parked,winMarks:marks,
      completedRound:parked?card.core.round-1:null,ko:ko?.witness()??null,nextRound:round?readStockRoundFlow(round):null});},
  });
}
