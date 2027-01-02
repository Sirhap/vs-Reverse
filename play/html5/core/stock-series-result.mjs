import {ownsArcadeSasukeBishaFatal} from "./stock-arcade-sasuke-bisha-host.mjs";
import {ownsArcadeSakuraBishaFatal} from "./stock-arcade-sakura-bisha-host.mjs";
import {isStockArcadeKenpachiFourthStage,isStockArcadeFullHollowFifthStage,isStockArcadeToushirouSixthStage,isStockArcadeYinSeventhStage,isStockArcadeAizenEighthStage} from "./stock-arcade-bleach-ordinary-round-role.mjs";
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
import {isStockArcadeOppositeWinnerThirdStage,isStockArcadeOppositeWinnerSecondStage,isStockArcadeWinnerNextStage,isStockArcadeWinnerThirdStage,isStockArcadeWinnerFourthStage,isStockArcadeWinnerFifthStage,isStockArcadeWinnerSixthStage,isStockArcadeWinnerSeventhStage,isStockArcadeWinnerEighthStage} from "./stock-arcade-winner-flow.mjs";
// BVN 3.3 ordinary single 2P and VS CPU time-over flow. Sources:
// GameMode.as:14,45–53; GameCtrl.as:362–419,471–506,508–553,577–664;
// GameRunDataVO.as:85–101; GameEndCtrl.as:31–158; FightUI.as:298–310,
// 363–436; FighterActionState.as:49–52. No KO, art or mode integration here.
import {isRoundCandidate,isForestRoundCandidate} from "./stock-arcade-round-candidate.mjs";
import {isStockArcadeCandidateFirstStage,isStockArcadeNarutoFirstStage,isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {ownsNarutoZhao3Death} from "./stock-naruto-zhao3-death.mjs";
import {ownsArcadeGroundUFatal} from "./stock-arcade-ground-u-death.mjs";
import {ownsStockGetsugaChipKo} from "./stock-getsuga-chip-ko.mjs";
import { ownsStockNormalJKo } from "./stock-normal-j-ko.mjs";

export const STOCK_LOCAL_SINGLE_MODE = 21;
export const STOCK_CPU_SINGLE_MODE = 22;
export const STOCK_SERIES_WIN_COUNT = 2;
const BLOCKED_WIN_ACTIONS = new Set([12, 13, 50]);

const locked = (state, patch) => Object.freeze({ ...state, ...patch });
const response = (state, events = []) => Object.freeze({ state, events: Object.freeze(events) });
const event = (type, payload) => Object.freeze({ type, ...payload });

/** Initial local single-match state, before the true intro's unlock cue. */
export function createStockSeriesResult({ mode = STOCK_LOCAL_SINGLE_MODE, mission=null, candidateEntry=null, gameFps = 60 } = {}) {
  const candidate=mode===20&&(isForestRoundCandidate(candidateEntry,mission?.p2?.fighter)?(isStockArcadeBleachFirstStage(mission)||isStockArcadeOppositeWinnerSecondStage(mission)&&mission.p2.fighter==="renji"||isStockArcadeOppositeWinnerThirdStage(mission)&&mission.p2.fighter==="ichigo_wanjie"||isStockArcadeKenpachiFourthStage(mission)||isStockArcadeFullHollowFifthStage(mission)||isStockArcadeToushirouSixthStage(mission)||isStockArcadeYinSeventhStage(mission)||isStockArcadeAizenEighthStage(mission)||isStockArcadeWinnerNextStage(mission)||isStockArcadeWinnerThirdStage(mission)||isStockArcadeWinnerFourthStage(mission)||(isStockArcadeWinnerFifthStage(mission)||isStockArcadeWinnerSixthStage(mission)||isStockArcadeWinnerSeventhStage(mission)||isStockArcadeWinnerEighthStage(mission))):
    isStockArcadeCandidateFirstStage(mission)&&isRoundCandidate(candidateEntry,mission.p2.fighter)&&(candidateEntry.id!=="sakura"||candidateEntry.actor.reactions));
  if (mode === 20 ? !isStockArcadeNarutoFirstStage(mission)&&!candidate : mode !== STOCK_LOCAL_SINGLE_MODE && mode !== STOCK_CPU_SINGLE_MODE) {
    throw new RangeError("this result slice requires single mode 21 or 22");
  }
  if (!Number.isInteger(gameFps) || gameFps <= 0 || gameFps * 10 > 0x7fffffff) {
    throw new RangeError("gameFps must be a positive source integer");
  }
  return locked({}, {
    ...(candidate?{mission,candidateEntry}:{}), mode, gameFps, round: 1, p1Wins: 0, p2Wins: 0,
    phase: "round-intro", actionEnabled: false, allowLoseHP: false,
    isTimerOver: false, isDrawGame: false, fightFinished: false,
    lastWinnerSeat: null, lastWinnerTeam: null, result: null,
    endStep: null, holdFrames: 0, presentation: "none", winnerDelay: 0,
  });
}

/** Verified main intro has completed; source opens input and HP together. */
export function openStockSeriesRound(state) {
  if (state.phase !== "round-intro") return response(state);
  return response(locked(state, { phase: "round-active", actionEnabled: true, allowLoseHP: true }),
    [event("open-round", { round: state.round })]);
}

function verifiedOutcome(receipt, round) {
  if (receipt?.cause !== "time-over" || receipt.round !== round) return null;
  const value = receipt.outcome;
  if (value?.draw === true && value.winner === null && value.loser === null) {
    return Object.freeze({ cause: "time-over", winner: null, loser: null, draw: true });
  }
  if (value?.draw !== false || (value.winner !== 1 && value.winner !== 2) ||
      value.loser !== 3 - value.winner) return null;
  return Object.freeze({ cause: "time-over", winner: value.winner, loser: value.loser, draw: false });
}

/**
 * Consume the one-shot receipt from createBattleClock.tick(), before this
 * callback's actor/collision pass. That clock compares current raw HP.
 * A missing/noncanonical receipt must never be converted to a result.
 */
export function settleStockTimeout(state, receipt, { autoEndRoundAble = true } = {}) {
  if (state.phase !== "round-active" || !state.actionEnabled || state.isTimerOver) return response(state);
  const result = verifiedOutcome(receipt, state.round);
  if (!result) return response(state);
  if (!result.draw && autoEndRoundAble !== true) {
    // timeover() disables action and marks the timer before gameEnd() checks
    // autoEndRoundAble. Draw's separate path does not use this gate.
    return response(locked(state, { phase: "timeout-blocked", actionEnabled: false, isTimerOver: true }),
      [event("lock-actions")]);
  }
  const next = locked(state, {
    phase: "round-result", actionEnabled: false, allowLoseHP: false, isTimerOver: true,
    isDrawGame: result.draw, result, lastWinnerSeat: result.winner, lastWinnerTeam: result.winner,
    p1Wins: state.p1Wins + Number(result.winner === 1),
    p2Wins: state.p2Wins + Number(result.winner === 2),
    endStep: 0, holdFrames: 0, presentation: "none", winnerDelay: 0,
  });
  const events = [event("lock-actions"), event("lock-hp")];
  // GameCtrl.drawGame doesn't dispatch ROUND_END; doGameEnd does.
  if (!result.draw) events.push(event("round-end", { winner: result.winner, loser: result.loser }));
  return response(next, events);
}

/**
 * Source MovieClip/transition signals, or a MENU/back skip observation during
 * the result. No timer invents a TIME OVER / DRAW movie's completion.
 */
export function receiveStockResultSignal(state, signal) {
  if (state.phase !== "round-result") return response(state);
  if (signal === "time-over-complete" && state.presentation === "time-over") {
    if (state.result.draw) {
      return response(locked(state, { presentation: "draw", winnerDelay: 0 }),
        [event("enable-freeze"), event("show-draw")]);
    }
    return response(locked(state, { presentation: "winner-delay", winnerDelay: state.gameFps }),
      [event("enable-freeze")]);
  }
  if (signal === "draw-complete" && state.presentation === "draw" && state.endStep === 1) {
    // FightUI.drawGameBack calls finishBack, which releases _holdFrame.
    return response(locked(state, { presentation: "draw-complete", holdFrames: 0 }));
  }
  if (signal === "transition-complete" && state.endStep === 22) {
    return response(locked(state, { endStep: 3 }));
  }
  if (signal === "skip" && state.endStep === 2) {
    return response(locked(state, { holdFrames: 0 }));
  }
  return response(state);
}

/**
 * One actual FightUI.render before GameCtrl.checkRenderAnimate. Unlike world
 * rendering, UI still ticks through a renderGame=false freeze; explicit
 * pause returns before GameState.render. Feed real completion signals
 * separately in their observed order.
 */
export function advanceStockResultUI(state, { paused = false } = {}) {
  if (paused || state.phase !== "round-result" || state.presentation !== "winner-delay") return response(state);
  const winnerDelay = state.winnerDelay - 1;
  if (winnerDelay > 0) return response(locked(state, { winnerDelay }));
  const seat = state.result.winner;
  return response(locked(state, { presentation: "winner-shown", winnerDelay: 0, holdFrames: 0 }), [
    event("camera-focus-winner", { seat }),
    event("show-winner", { seat }),
    event("show-win-marks", { seat, wins: seat === 1 ? state.p1Wins : state.p2Wins }),
  ]);
}

function finish(state, events) {
  const round = state.round + 1;
  // GameRunDataVO.nextRound runs even for a match-ending second win.
  events.push(event("advance-round-clock", { round }));
  const reset = {
    actionEnabled: false, allowLoseHP: false, round, isTimerOver: false,
    result: null, endStep: null, holdFrames: 0, winnerDelay: 0, presentation: "none",
  };
  if (state.p1Wins < STOCK_SERIES_WIN_COUNT && state.p2Wins < STOCK_SERIES_WIN_COUNT) {
    return response(locked(state, {
      ...reset, phase: "round-intro", isDrawGame: false, lastWinnerSeat: null,
    }), [...events, event("start-next-round", { round }), event("round-start", { round })]);
  }
  if(state.mode===20){
    const winner=state.lastWinnerTeam;
    return response(locked(state,{...reset,phase:winner===1?"arcade-winner":"arcade-continue",fightFinished:true}),
      [...events,event("arcade-series-finish",{winner,round:state.round})]);
  }
  return response(locked(state, { ...reset, phase: "character-select", fightFinished: true }),
    [...events, event("game-end", { winningTeam: state.lastWinnerTeam }), event("return-select")]);
}

/**
 * One eligible GameEndCtrl.render after world (same callback as the timeout
 * can show TIME OVER). Source countdowns use post-decrement and are separate
 * from the UI-render winner delay. Supply current winnerActionState when
 * there is a winner, after that world's actor updates.
 */
export function advanceStockResultWorld(state, {
  paused = false, renderGame = true, winnerActionState,
} = {}) {
  if (paused || !renderGame || state.phase !== "round-result") return response(state);
  const held = locked(state, { holdFrames: state.holdFrames - 1 });
  if (state.holdFrames > 0) return response(held);
  if (state.endStep === 0) {
    return response(locked(held, { presentation: "time-over", endStep: 1, holdFrames: 10 * state.gameFps }),
      [event("show-time-over"), event("fade-qi-bars")]);
  }
  if (state.endStep === 1 && state.result.draw) {
    return finish(held, [event("clear-start-end")]);
  }
  if (state.endStep === 1) {
    if (!Number.isInteger(winnerActionState) || BLOCKED_WIN_ACTIONS.has(winnerActionState)) return response(held);
    return response(locked(held, { endStep: 2, holdFrames: 3 * state.gameFps }),
      [event("winner-pose", { seat: state.result.winner })]);
  }
  if (state.endStep === 2) {
    return response(locked(held, { endStep: 22 }), [event("transition-in")]);
  }
  if (state.endStep === 3) {
    return finish(held, [event("clear-start-end"), event("fade-fight-ui")]);
  }
  // Step 22 waits for StateCtrl.transIn's callback.
  return response(held);
}

/** A genuine normal-J or signed candidate Getsuga DIE, already admitted by its KO core. */
export function settleStockNormalJKoResult(state,death){
  if((state.mode===20||state.mode===STOCK_CPU_SINGLE_MODE)&&!ownsStockNormalJKo(death,state.mode,state.mission,state.candidateEntry)&&!(state.mode===20&&(ownsArcadeSasukeBishaFatal(death,state.mission,state.candidateEntry)||ownsArcadeSakuraBishaFatal(death,state.mission,state.candidateEntry)||ownsArcadeGroundUFatal(death,state.mission,state.candidateEntry)||ownsArcadeNarutoJ4Fatal(death,state.mission,state.candidateEntry)||ownsArcadeNarutoType5Fatal(death,state.mission,state.candidateEntry)||ownsArcadeNarutoUpJFatal(death,state.mission,state.candidateEntry)||ownsArcadeNarutoZhao3Fatal(death,state.mission,state.candidateEntry)||ownsArcadeNarutoAirUFatal(death,state.mission,state.candidateEntry)||ownsArcadeNarutoAirJFatal(death,state.mission,state.candidateEntry)||ownsArcadeNarutoThrow1Fatal(death,state.mission,state.candidateEntry)||ownsArcadeNarutoThrow2Fatal(death,state.mission,state.candidateEntry)||ownsArcadeNarutoBishaEarlyFatal(death,state.mission,state.candidateEntry)||ownsNarutoUpperBishaFatal(death,state.mission,state.candidateEntry)||ownsNarutoDownBishaFatal(death,state.mission,state.candidateEntry))))return response(state);
  if(state.candidateEntry&&death.candidateEntry!==state.candidateEntry)return response(state);
  return settleStockKoResult(state,death);
}
export function settleStockGetsugaChipKoResult(state,death){
  return ownsStockGetsugaChipKo(death,state.mode)?settleStockKoResult(state,death):response(state);
}
export function settleStockNarutoZhao3KoResult(state,death){
  return state.mode===22&&ownsNarutoZhao3Death(death)?settleStockKoResult(state,death):response(state);
}
function settleStockKoResult(state, death) {
  if ((death?.mode !== undefined && death.mode !== state.mode) || state.phase !== "round-active" || !state.actionEnabled || state.isTimerOver ||
      death?.result?.cause !== "ko" || death.loserAlive !== false || death.loserHp !== 0 ||
      ![1,2].includes(death.result.winner) || death.result.loser !== 3-death.result.winner) return response(state);
  const { winner, loser } = death.result;
  const resultValue = Object.freeze({ cause:"ko",winner,loser,draw:false });
  return response(locked(state,{
    phase:"round-result", actionEnabled:false, allowLoseHP:false, isTimerOver:false, isDrawGame:false,
    result:resultValue, lastWinnerSeat:winner,lastWinnerTeam:winner,
    p1Wins:state.p1Wins+Number(winner===1),p2Wins:state.p2Wins+Number(winner===2),
    endStep:1,holdFrames:10*state.gameFps,presentation:"ko-card",winnerDelay:0,
  }),[event("lock-actions"),event("lock-hp"),event("round-end",{winner,loser})]);
}

export function releaseStockKoCard(state) {
  if (state.phase!=="round-result"||state.result?.cause!=="ko"||state.presentation!=="ko-card") return response(state);
  return response(locked(state,{presentation:"ko-await-dead"}));
}

/** FightUI.renderEnd observes the real dead actor before beginning 120 UI
 * callbacks on the grounded, non-slow-motion route. */
export function seeStockGroundKoDead(state, loserActionState, delaySeconds=2) {
  if(state.phase!=="round-result"||state.presentation!=="ko-await-dead"||loserActionState!==30) return response(state);
  return response(locked(state,{presentation:"winner-delay",winnerDelay:(delaySeconds===1?1:2)*state.gameFps}));
}
