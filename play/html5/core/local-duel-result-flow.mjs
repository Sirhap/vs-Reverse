// Result presentation clock on the same outer render as the local duel.
// This layer issues authored UI completion signals from source frames only;
// actual winner pose, transitions and select are host-owned responsibilities.
import {
  createStockSeriesResult, openStockSeriesRound, settleStockTimeout,
  receiveStockResultSignal, advanceStockResultUI, advanceStockResultWorld,
  settleStockNormalJKoResult, settleStockGetsugaChipKoResult,settleStockNarutoZhao3KoResult, releaseStockKoCard, seeStockGroundKoDead,
} from "./stock-series-result.mjs";

export function createLocalDuelResult({mode,mission,candidateEntry}={}) {
  return { core: createStockSeriesResult({mode,mission,candidateEntry}), card: null, events: Object.freeze([]), timeOverSeen: false, koSeen: false };
}

const start = (kind, frame, more = {}) => Object.freeze({ kind, frame, ...more });

export function stepLocalDuelResult(state, {
  opening, game, uiAnimation, p1, p2, winnerPoseReady = false, transitionDone = false, koCardCompleted = false, renderGame = true, loserActionStateAtUi, koWinnerDelaySeconds,
}) {
  let { core, card, timeOverSeen, koSeen } = state;
  const events = [];
  const update = next => {
    core = next.state;
    events.push(...next.events);
    for (const e of next.events) {
      if (e.type === "show-time-over") card = start("timeOver",220);
      if (e.type === "show-draw") card = start("draw",267);
      if (e.type === "show-winner") {
        const winner = e.seat === 1 ? p1 : p2;
        card = start("winner",1,{seat:e.seat,perfect:winner?.hp >= (winner?.hpMax ?? 1000)});
      }
      if (e.type === "clear-start-end") card = null;
    }
  };

  if (core.phase === "round-intro" && opening?.actionEnabled === true) update(openStockSeriesRound(core));
  if (!timeOverSeen && game?.phase === "time-over" && game.result) {
    update(settleStockTimeout(core, game.result));
    timeOverSeen = true;
  }

  if (!koSeen && game?.phase === "ko-result" && game.ko) {
    update(settleStockNormalJKoResult(core, game.ko));
    if(core.result?.cause!=="ko")update(settleStockGetsugaChipKoResult(core,game.ko));
    if(core.result?.cause!=="ko")update(settleStockNarutoZhao3KoResult(core,game.ko));
    koSeen = core.result?.cause==="ko";
  }
  if (koCardCompleted) update(releaseStockKoCard(core));
  const loser = core.result?.loser === 1 ? p1 : p2;
  const sawDead = seeStockGroundKoDead(core, loserActionStateAtUi===undefined?loser?.actionState:loserActionStateAtUi,
    koWinnerDelaySeconds);
  const startedKoDelay = core !== sawDead.state;
  update(sawDead);
  const existingWinner = card?.kind === "winner";
  if (!startedKoDelay) update(advanceStockResultUI(core));
  if (card?.kind === "winner" && existingWinner) {
    const stop = card.perfect ? 56 : 29;
    if (card.frame < stop) card = start("winner",card.frame+1,{seat:card.seat,perfect:card.perfect});
  } else if (uiAnimation && card?.kind === "timeOver" && card.frame <= 262) {
    card = start("timeOver",card.frame+1);
    if (card.frame === 222) events.push(Object.freeze({type:"sound",soundId:190}));
    if (card.frame === 263) update(receiveStockResultSignal(core,"time-over-complete"));
  } else if (uiAnimation && card?.kind === "draw" && card.frame <= 308) {
    card = start("draw",card.frame+1);
    if (card.frame === 268) events.push(Object.freeze({type:"sound",soundId:193}));
    if (card.frame === 309) update(receiveStockResultSignal(core,"draw-complete"));
  }
  if (transitionDone) update(receiveStockResultSignal(core,"transition-complete"));

  const winner = core.lastWinnerSeat === 1 ? p1 : p2;
  update(advanceStockResultWorld(core, { renderGame, winnerActionState: winnerPoseReady ? winner?.actionState : undefined }));
  if (events.some(e => e.type === "start-next-round")) { timeOverSeen = false; koSeen = false; }
  return Object.freeze({ core, card, timeOverSeen, koSeen, events: Object.freeze(events) });
}
