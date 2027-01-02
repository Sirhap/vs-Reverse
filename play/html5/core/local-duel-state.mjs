import {isStockArcadeKenpachiFourthStage,isStockArcadeFullHollowFifthStage,isStockArcadeToushirouSixthStage,isStockArcadeYinSeventhStage,isStockArcadeAizenEighthStage} from "./stock-arcade-bleach-ordinary-round-role.mjs";
import {isStockArcadeOppositeWinnerThirdStage,isStockArcadeOppositeWinnerSecondStage} from "./stock-arcade-winner-flow.mjs";
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isRoundCandidate} from "./stock-arcade-round-candidate.mjs";
// Original-order local pair world shared by independent capabilities. Each
// actor controller receives exactly one sampled input and one world callback.
// Offscreen phase ordering is explicit so a second player's input is not
// processed as a follow-up to the first player's collision.
import {resetMode22FighterLife} from "./stock-fighter-life.mjs";
import { createBattleClock } from "./battle-clock.mjs";
import { createBattleCamera, stepBattleCamera } from "./game-camera.mjs";
import { XIANSHI_STAGE } from "./xianshi-stage.mjs";
import { isIchigoGroundUGuardHit } from "./stock-ichigo-ground-u-guard.mjs";

const emptyInput = Object.freeze({ left: false, right: false, up: false, down: false, jump: false, attack: false });

export function createLocalDuel({ createActor, candidateEntry=null, fightTime = 60, mode = 21, mode22Life, mission=null, stage = XIANSHI_STAGE }) {
  const p1 = createActor(mode===20&&(isStockArcadeBleachFirstStage(mission)||isStockArcadeOppositeWinnerSecondStage(mission)&&candidateEntry?.id==="renji"&&mission.p2.fighter==="renji"||isStockArcadeOppositeWinnerThirdStage(mission)&&candidateEntry?.id==="ichigo_wanjie"&&mission.p2.fighter==="ichigo_wanjie"||isStockArcadeKenpachiFourthStage(mission)&&candidateEntry?.id==="kenpachi"||isStockArcadeFullHollowFifthStage(mission)&&candidateEntry?.id==="ichigo_xuhua"||isStockArcadeToushirouSixthStage(mission)&&candidateEntry?.id==="toushirou_wanjie"||isStockArcadeYinSeventhStage(mission)&&candidateEntry?.id==="yin"||isStockArcadeAizenEighthStage(mission)&&candidateEntry?.id==="aizen")?"naruto":"ichigo", { ...stage.p1pos, facing: 1, slot: "p1" });
  if(candidateEntry&&(mode!==20||!isRoundCandidate(candidateEntry)))throw new TypeError("Signed Arcade opponent required");
  const p2 = createActor(candidateEntry?.id??"naruto", { ...stage.p2pos, facing: -1, slot: "p2" });
  return {
    p1, p2, mode,
    ...(mode===22&&mode22Life!==undefined?{mode22Life,p1:resetMode22FighterLife(p1,mode22Life),p2:resetMode22FighterLife(p2,mode22Life)}:{}), stage,
    camera: createBattleCamera({ stageWidth: stage.stageWidth, stageHeight: stage.stageHeight,
      mapBottom: stage.bottom, playerBottom: stage.playerBottom }),
    clock: createBattleClock({ fightTime }),
    tick: 0, outerTick: 0, animation: false, freeze: 0, phase: "battle", contacts: Object.freeze([]), result: null,
  };
}

/** Advance effect/thaw wall, camera, clock, both renders, body and then the
 * opposing contacts. The supplied hooks are trusted source-specific kernels.
 * No witness is written here; the browser publishes only after real paint. */
export function stepLocalDuel(state, inputs = [], world = {}) {
  const {stepActor,pushBodies,resolveContacts,beforeContacts,captureRenderedActor,starting=false,pauseWorld=false,allowOrdinaryGroundKo=false,trackQi=false,continueOrdinaryTimeout=false,continueTimeoutContact=false,stepTimeoutProjectiles,cpuP2CatchVerified=false,continueResidualHitstop=false,onHitstopRestart}=world;
  if (typeof stepActor !== "function" || typeof pushBodies !== "function" ||
      typeof resolveContacts !== "function") throw new TypeError("duel needs all original world phases");
  const outerTick = state.outerTick + 1;
  const settledWorld=continueOrdinaryTimeout&&state.phase==="time-over"&&state.ordinaryTimeoutWorld===true;
  if (state.phase !== "battle"&&!settledWorld) return { ...state, outerTick, animation: false, contacts: Object.freeze([]) };
  const displayed = a => ({ x: a.renderX ?? a.x, y: a.renderY ?? a.y });
  const followCamera = () => stepBattleCamera(world.cameraTween?{...state.camera,tweenDivisor:world.cameraTween}:state.camera, displayed(state.p1), displayed(state.p2));
  if(pauseWorld)return {...state,outerTick,animation:false,contacts:Object.freeze([]),
    camera:followCamera()};
  const freeze = Math.max(0, state.freeze - 1);
  // GameCtrl.resume(true) can enable actor rendering while EffectCtrl's
  // independent counter still ticks. Only a verified caller requests this.
  if (freeze > 0 && continueResidualHitstop!==true)
    // GameCtrl renders GameState (including the camera) before the stopped-world gate.
    return { ...state, outerTick, animation: false, freeze, contacts: Object.freeze([]),
      camera: world.followGuardBreakCamera && state.guardBreakHitstop ? followCamera() : state.camera };
  const camera = followCamera();
  const result = state.clock.tick({ p1Hp: state.p1.hp, p2Hp: state.p2.hp, starting,
    actionEnabled: !starting&&!settledWorld });
  // The verified initial slice excludes active attacks, hurt, close combat and
  // wall cases. TIME OVER disables new input, not ordinary actor physics.
  const ordinaryAtZero=continueOrdinaryTimeout&&result.timeOver&&(typeof continueOrdinaryTimeout==="function"?
    continueOrdinaryTimeout(state):Math.abs(state.p1.x-state.p2.x)>120&&[state.p1,state.p2].every(a=>
      a.active==="move"&&a.alive===true&&Number.isFinite(a.x)&&a.x>145&&a.x<855&&
      (a.inAir===false||a.move?.jumpState&&Math.abs(a.vecX)<=8)));
  const contactAtZero=continueTimeoutContact&&result.timeOver&&state.p1.id==="ichigo"&&state.p2.id==="naruto"&&
    state.p1.active==="attack"&&state.p1.actionLabel==="砍1"&&state.p1.frame===130&&state.p1.facing===1&&
    state.p2.active==="move"&&state.p2.pose==="idle"&&state.p2.facing===-1&&
    [state.p1,state.p2].every(a=>a.alive===true&&a.hp>0&&!a.inAir&&a.y===570&&a.x>145&&a.x<855)&&
    state.p2.x-state.p1.x>=24&&state.p2.x-state.p1.x<=55;
  if (result.timeOver&&!ordinaryAtZero&&!contactAtZero) {
    return { ...state, outerTick, camera, animation: false, freeze: 0, phase: "time-over",
      contacts: Object.freeze([]), result: Object.freeze(result.timeOver) };
  }
  const tick = state.tick + 1;
  const inputLocked=starting||settledWorld||Boolean(ordinaryAtZero||contactAtZero);
  const context = Object.freeze({ camera, stage: state.stage, tick, outerTick, mode:state.mode, ...(state.arcadeMission?{arcadeMission:state.arcadeMission}:{}), allowOrdinaryGroundKo, trackQi,
    animation: result.animation,...(world.speedPlus!==undefined?{speedPlus:world.speedPlus}:{}), actionEnabled:!inputLocked,cpuP2CatchVerified,narutoAirJump:world.narutoAirJump===true,ichigoAirJump:world.ichigoAirJump===true,ichigoOwnGuard:world.ichigoOwnGuard===true,narutoThrow1:world.narutoThrow1,ichigoThrow:world.ichigoThrow===true,ichigoThrow2:world.ichigoThrow2===true,ichigoThirdJ:world.ichigoThirdJ===true,ichigoDownJ:world.ichigoDownJ===true,ichigoUpJ:world.ichigoUpJ===true,ichigoDownU:world.ichigoDownU===true,ichigoUpU:world.ichigoUpU===true,ichigoAirJ:world.ichigoAirJ===true,ichigoAirU:world.ichigoAirU===true,timeoutHpLocked:Boolean(contactAtZero) });
  const a = stepActor(state.p1, state.p2, inputLocked ? emptyInput : inputs[0] ?? emptyInput, context);
  const p1 = captureRenderedActor?captureRenderedActor(a,1):{ ...a, renderX: a.x, renderY: a.y };
  // Original render P1 then P2; pair resolution still waits for both.
  const b = stepActor(state.p2, p1, inputLocked ? emptyInput : inputs[1] ?? emptyInput, context);
  const p2 = captureRenderedActor?captureRenderedActor(b,2):{ ...b, renderX: b.x, renderY: b.y };
  const pushed = starting ? { p1, p2 } : pushBodies(p1, p2, context);
  const extra=!inputLocked?beforeContacts?.(pushed,context):null;
  const contactContext=extra?{...context,...extra}:context;
  let pair = inputLocked&&!contactAtZero ? pushed : resolveContacts(pushed.p1,pushed.p2,contactContext);
  // A signed host can continue already detached children after the real
  // timer locks HP, without re-enabling ordinary input or contact polling.
  if((ordinaryAtZero||settledWorld)&&stepTimeoutProjectiles){
    const settled=stepTimeoutProjectiles(pair,{...contactContext,clock:state.clock,timeoutReceipt:result.timeOver??state.result,timeoutHpLocked:true});
    if(settled)pair={...pair,...settled};
  }
  const detached=!inputLocked&&world.stepGroundProjectiles?.(state.ichigoGroundShots,{p1,p2},pushed,pair,contactContext);
  if(detached)pair={...pair,...detached};
  const narutoDetached=!inputLocked&&world.stepNarutoGroundProjectiles?.(state.narutoGroundShots,{p1,p2},pushed,pair,contactContext);
  if(narutoDetached)pair={...pair,...narutoDetached};
  const upDetached=!inputLocked&&world.stepUpProjectiles?.(state.ichigoUpShots,{p1,p2},pushed,pair,contactContext);
  if(upDetached)pair={...pair,...upDetached};
  const airDetached=!inputLocked&&world.stepAirProjectiles?.(state.ichigoAirShots,{p1,p2},pushed,pair,contactContext);
  if(airDetached)pair={...pair,...airDetached};
  const bisha=!inputLocked&&world.stepBishaProjectiles?.(state.ichigoBishaShots,{p1,p2},pushed,pair,contactContext);
  if(bisha)pair={...pair,...bisha};
  if(pair.freeze>0)onHitstopRestart?.(pair.freeze);
  return { ...state, tick, outerTick, camera, animation: result.animation, p1: pair.p1, p2: pair.p2,
    ...(pair.narutoBishaBoundary?{narutoBishaBoundary:pair.narutoBishaBoundary}:{}),
    ...(pair.narutoAirJBoundary?{narutoAirJBoundary:pair.narutoAirJBoundary}:{}),
    ...(narutoDetached?{narutoGroundShots:narutoDetached.narutoGroundShots,narutoGroundUBoundary:narutoDetached.narutoGroundUBoundary}:{}),
    ...(bisha?{ichigoBishaShots:bisha.ichigoBishaShots}:state.ichigoBishaShots?.length?{ichigoBishaShots:[]}:{}),...(detached?{ichigoGroundShots:detached.ichigoGroundShots}:{}),...(upDetached?{ichigoUpShots:upDetached.ichigoUpShots}:{}),...(airDetached?{ichigoAirShots:airDetached.ichigoAirShots}:{}),
    ...(world.followGuardBreakCamera ? { guardBreakHitstop: pair.contacts?.some(
      hit => hit.kind === "break" && (isIchigoGroundUGuardHit(hit) ||
        hit.attacker === "p2" && hit.target === "p1")) === true } : {}),
    freeze: pair.freeze ?? (continueResidualHitstop===true?freeze:0), contacts: Object.freeze(pair.contacts ?? []),
    ...(pair.ko ? {phase:"ko-result",ko:pair.ko} : {}),
    ...((ordinaryAtZero||contactAtZero)?{phase:"time-over",result:Object.freeze(result.timeOver),ordinaryTimeoutWorld:true}:{}) };
}

/** Source time-over draw back: reset actors at actual stage births while
 * preserving the same GameCtrl clock divider and its residue. */
export function restartLocalDuelRound(state, { createActor, candidateEntry, verifiedDraw = false, verifiedWinnerTransfer = false }) {
  if (!(state.phase === "time-over" || state.phase === "ko-result") ||
      (state.result?.outcome?.draw === true ? !verifiedDraw : !verifiedWinnerTransfer)) {
    throw new Error("Expected original time-over return event");
  }
  state.clock.nextRound();
  const reset = createLocalDuel({ createActor, candidateEntry, mode:state.mode, mode22Life:state.mode22Life,mission:state.arcadeMission, stage:state.stage });
  return { ...reset, clock: state.clock, tick: state.tick, outerTick: state.outerTick };
}
