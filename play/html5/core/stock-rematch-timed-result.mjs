// Scoped return to round 2 after one genuine P1 timed victory in a fresh
// fixed Mode21 rematch. Asset paint, pose, input and subsequent match/KO
// handling remain host-owned. Reuses the original ResultFlow and #5 clock.
import {createLocalDuelResult,stepLocalDuelResult} from "./local-duel-result-flow.mjs";
import {restartLocalDuelRound} from "./local-duel-state.mjs";
import {advanceStockResultTransition,applyStockResultTransitionCue,createStockResultTransition} from "./stock-settlement-stage.mjs";

const owned=new WeakSet(),frozen=Object.freeze;
function own(value){const s=frozen(value);owned.add(s);return s;}
const packet=(state,events=[])=>frozen({state,events:frozen(events)});
const check=s=>{if(!owned.has(s))throw new TypeError("Expected a stock timed rematch result adapter");};
const sourceActors=battle=>battle?.p1?.id==="ichigo"&&battle?.p2?.id==="naruto";
const isFresh=b=>{
  const clock=b?.clock?.snapshot?.();
  return sourceActors(b)&&b.phase==="battle"&&b.p1.hp===1000&&b.p2.hp===1000&&
    clock?.round===1&&clock.displayTime===60&&clock.gameTimeMax===60&&clock.renderTimeFrame===0&&clock.isTimerOver===false;
};

export function createStockRematchTimedResult(battle){
  if(!isFresh(battle))throw new TypeError("A reset original local match is required (round 1, 60 seconds, both full HP)");
  return own({clock:battle.clock,ending:createLocalDuelResult(),overlay:createStockResultTransition({fps:60}),
    transitionDone:false,request:null,restarted:false,boundary:null});
}

function verifiedP1Timeout(s,battle){
  const {p1,p2,result}=battle, clock=s.clock.snapshot();
  return battle.phase==="time-over"&&result?.cause==="time-over"&&result.round===1&&
    result.outcome?.draw===false&&result.outcome.winner===1&&result.outcome.loser===2&&
    clock.round===1&&clock.displayTime===0&&clock.renderTimeFrame===0&&clock.isTimerOver===true&&
    Number.isFinite(p1.hp)&&Number.isFinite(p2.hp)&&p1.hp<=1000&&p1.hp>p2.hp&&p2.hp>0&&
    p1.alive!==false&&p2.alive!==false;
}

/** One actual outer callback, even while the ending movie has stopped fight input. */
export function stepStockRematchTimedResult(state,{
  battle,opening=null,uiAnimation=false,winnerPoseReady=false,renderGame=true,stageCallback=true,
}={}){
  check(state);
  if(!sourceActors(battle)||battle.clock!==state.clock)throw new TypeError("Timed result belongs to a different original match");
  if(state.boundary||state.request||stageCallback!==true)return packet(state);
  if(battle.phase!=="battle"&&(state.restarted||!verifiedP1Timeout(state,battle))){
    const boundary=frozen({type:"timed-result-scope-boundary",phase:battle.phase});
    return packet(own({...state,boundary}),[boundary]);
  }
  let overlay=state.overlay,request=null;
  const ending=stepLocalDuelResult(state.ending,{opening,game:battle,uiAnimation,
    winnerPoseReady,transitionDone:state.transitionDone,renderGame,p1:battle.p1,p2:battle.p2});
  const events=[...ending.events];
  for(const e of ending.events){
    if(e.type==="transition-in"||e.type==="start-next-round"){
      overlay=applyStockResultTransitionCue(overlay,e).state;
    }
    if(e.type==="start-next-round"&&e.round===2)request=e;
  }
  const advanced=advanceStockResultTransition(overlay);
  events.push(...advanced.events);
  const transitionDone=advanced.events.some(e=>e.type==="transition-complete");
  return packet(own({...state,ending,overlay:advanced.state,transitionDone,request}),events);
}

/**
 * Confirm the single original round-2 action, after a real terminal #5
 * callback. This advances GameRunData once but preserves the source
 * GameCtrl clock object/divider (same match, not another rematch).
 */
export function commitStockRematchTimedRestart(state,battle,request,{createActor}={}){
  check(state);
  if(state.restarted||!state.request||request!==state.request||battle?.clock!==state.clock||
    !sourceActors(battle)||!verifiedP1Timeout(state,battle)||state.overlay.direction!=="out"||
    state.ending.core.round!==2||state.ending.core.p1Wins!==1||state.ending.core.p2Wins!==0||
    typeof createActor!=="function")return frozen({state,battle,committed:false});
  const nextBattle=restartLocalDuelRound(battle,{createActor,verifiedWinnerTransfer:true});
  return frozen({state:own({...state,request:null,restarted:true}),battle:nextBattle,committed:true});
}
