import { createNativeLoop } from "./native-loop.mjs";
import { bindSampledTouchControls } from "./touch-controls.mjs";
import { bindLocalDuelInput } from "./local-duel-input.mjs";
import { createLocalDuel, stepLocalDuel, restartLocalDuelRound } from "./local-duel-state.mjs";
import { createLocalStockActor, makeLocalStockStep, localStockDrawable } from "./local-duel-actors.mjs";
import { pushLocalStockBodies, resolveLocalStockContacts } from "./local-duel-contact.mjs";
import { publishStockEvidenceGeneration } from "./stock-evidence-generations.mjs";

export function startLocalDuelPreview({ controls, draw, drawHud, fx, narutoJ, narutoFx, opening, ending, victory, transition, koRuntime, konRuntime, garraRuntime, startButton, selection, stopFightAudio,continueOrdinaryTimeout=false,continueTimeoutContact=false,stockJumpFx=null,cpuOpeningTrial=null }) {
  if (typeof drawHud !== "function") throw new Error("The original HUD must be admitted before local battle");
  const capabilities = Object.freeze({
    p1: Object.freeze(["walk","jump","ground-j1","ground-j2"]),
    p2: Object.freeze(narutoJ && narutoFx ? ["walk","jump","guard","ground-j1"] : ["walk","jump","guard"]),
    ...(koRuntime ? {ko:Object.freeze(["normal-ground-j"])} : {}),
    ...(konRuntime ? {assist:Object.freeze(["kon-p1-stock"])} : {}),
    ...(garraRuntime ? {assist:Object.freeze(["garra-p2-stock"])} : {}),
  });
  let state = createLocalDuel({ createActor: createLocalStockActor });
  let enabled = false;
  let started = !opening;
  let rows = Object.freeze([]);
  let queued = [];
  let hud = null;
  let openingPaint = null;
  let endState = ending?.core.createLocalDuelResult();
  let endPaint = null;
  let transfer = transition?.core.createStockResultTransition();
  let transferPaint = null;
  let transferDone = false;
  let selectPending = false;
  let selectBuilt = false;
  const timeoutWins=[];
  const lifecycle = new AbortController();
  let winnerPose = null;
  let winnerCamera = null;
  let openingState = opening?.core.createStockRoundFlow();
  const touch = bindSampledTouchControls(controls, { enabled: () => enabled, bufferTaps: false });
  const input = bindLocalDuelInput(window, { touch, enabled: () => enabled, p1Assist:!!konRuntime,p2Assist:!!garraRuntime,allowP2:!cpuOpeningTrial });
  const hooks = { continueOrdinaryTimeout,continueTimeoutContact,trackQi:continueTimeoutContact,cpuP2CatchVerified:!!cpuOpeningTrial,allowOrdinaryGroundKo: Boolean(koRuntime), stepActor: makeLocalStockStep({ capabilities, narutoJ }),
    pushBodies: pushLocalStockBodies, resolveContacts: resolveLocalStockContacts };

  function witnessActor(a, sample) {
    return Object.freeze({ id: a.id, x: a.x, y: a.y, frame: a.frame, facing: a.facing, hp: a.hp, energy: a.energy,
      actionState: a.actionState, inAir: a.inAir === true, left: sample.left, right: sample.right,
      j: sample.attack, s: sample.down, k: sample.jump, admitted: a.attackEvent,
      ...(typeof sample.assist==="boolean"?{o:sample.assist}:{}),
      ...(konRuntime||garraRuntime||continueTimeoutContact?{qi:a.qi??0}:{}),
      alive: a.alive !== false, pose:a.pose, idleFrame:a.idleFrame,vecX:a.vecX,vecY:a.vecY, hitGap:a.hitGap ?? 0, guarding: a.defenseActive === true, targetGuardActive: a.defenseActive === true });
  }
  const initial = input.sample();
  queued.push(Object.freeze({ tick: 0, animation: false, frozen: false, clockTime:state.clock.snapshot().displayTime,
    opening: openingState ? opening.core.readStockRoundFlow(openingState) : null,
    ...(konRuntime?{kon:konRuntime.witness()}:{}),
    ...(garraRuntime?{garra:garraRuntime.witness()}:{}),
    p1: witnessActor(state.p1, initial[0]), p2: witnessActor(state.p2, initial[1]), contacts: state.contacts,
        effects: Object.freeze({ p1: fx?.witness() ?? null, p2: narutoFx?.witness() ?? null }) }));

  function render() {
    draw(winnerCamera?.camera ?? state.camera, [state.p1,state.p2].map((a, index) => ({
      ...(winnerPose?.seat === index+1 ? { ...a, timeline: "victory", visualFrame: winnerPose.frame, childFrame: winnerPose.child } :
        a.pose === "ko-hurt" ? { ...a, timeline: ["bounce","down","dead"].includes(a.phase) ? "ko-actor" : "hurt",visualFrame:a.frame } :
          localStockDrawable(a)),
      x: a.renderX ?? a.x, y: a.renderY ?? a.y,
    })), world => { stockJumpFx?.draw(world);konRuntime?.draw(world);garraRuntime?.draw(world);fx?.draw(world);narutoFx?.draw(world);koRuntime?.drawWorld(world); },
      (konRuntime?.mapVisible()??true)&&(garraRuntime?.mapVisible()??true));
    koRuntime?.drawShine();
    garraRuntime?.drawShine?.();
    hud = drawHud(state);
    if (openingState) openingPaint = Object.freeze({ verified: true,
      draw: opening.paint(opening.core.readStockRoundFlow(openingState)) });
    if (endState) endPaint = ending.paint(endState.card);
    koRuntime?.drawCard();
    transferPaint = transfer ? transition.paint(transfer) : null;
    if (queued.length) {
      rows = Object.freeze([...rows, ...queued].slice(-480));
      queued = [];
    }
    if (selectPending && !selectBuilt && selection && transfer?.scene === "awaiting-select-build") {
      // The F26 callback has already been recorded and painted. Switch hosts
      // on the same wall; never execute another bout callback from this loop.
      selectBuilt = true;
      enabled = false;
      loop.pause();
      lifecycle.abort();
      input.teardown();
      touch.teardown();
      controls.hidden = true;
      stopFightAudio?.();
      konRuntime?.destroy();
      garraRuntime?.destroy();
      selection.open({priorClock:state.clock,verifiedSeries:timeoutWins.length===2&&
        timeoutWins[0]===1&&timeoutWins[1]===2&&state.clock.snapshot().renderTimeFrame===0&&
        endState?.core.p1Wins===2&&endState?.core.p2Wins===0});
      transfer = transition.core.applyStockResultTransitionCue(transfer,{type:"select-built"}).state;
      transferPaint = null;
    }
  }

  const loop = createNativeLoop({
    onWorldStep(world) {
      const before = state;
      stockJumpFx?.advanceEffectClock(world.animation);
      const pauseWorld=konRuntime?.beforeWorld(world,before)??garraRuntime?.beforeWorld(world,before)??false;
      if (winnerCamera) {
        const shown = a => ({x:a.renderX??a.x,y:a.renderY??a.y});
        winnerCamera = victory.camera.stepStockSettlementCamera(winnerCamera, { p1:shown(state.p1), p2:shown(state.p2) });
      }
      if (winnerPose) {
        winnerPose = victory.pose.advanceStockWinnerPose(winnerPose, world.animation);
        if (winnerPose.soundId) victory.play(winnerPose.soundId);
      }
      const human=input.sample();
      let keys=human;
      let openingRow = null;
      if (openingState) {
        const child = opening.core.advanceStockRoundNumber(openingState);
        const ui = opening.core.advanceStockRoundUi(child.state, { uiAnimation: world.animation });
        openingState = ui.state;
        for (const e of [...child.events, ...ui.events]) if (e.type === "sound") opening.play?.(e.soundId);
        openingRow = opening.core.readStockRoundFlow(openingState);
      }
      const cpuEnabled=openingRow?.actionEnabled===true&&before.phase==="battle";
      if(cpuOpeningTrial)keys=[human[0],cpuOpeningTrial.next({enabled:cpuEnabled})];
      state = stepLocalDuel(state, keys, { ...hooks,pauseWorld,starting: openingRow?.starting === true,
        beforeContacts:konRuntime?.beforeContacts?(pair,context)=>konRuntime.beforeContacts(pair,context,keys[0]):null });
      stockJumpFx?.observe(state,before);
      cpuOpeningTrial?.afterWorld(state,before,cpuEnabled);
      if(before.phase!=="time-over"&&state.phase==="time-over"&&state.result?.outcome?.winner===1)
        timeoutWins.push(state.result.round);
      if(konRuntime)state=konRuntime.afterWorld(before,state,keys[0],openingRow?.starting!==true,keys[1]);
      if(garraRuntime)state=garraRuntime.afterWorld(before,state,keys[1],openingRow?.starting!==true);
      if (openingState) {
        openingState = opening.core.finishStockRoundWorld(openingState, { worldRan: state.tick > before.tick }).state;
      }
      // The formal reciprocal pair runs both actor swing cues before its
      // ordered contact effects and terminal KO show. Track ages tick once.
      const reciprocalContact=state.contacts[0]?.reciprocalGroundJ===true?state.contacts[0]:null;
      if(reciprocalContact){
        const reverse=state.contacts.find(c=>c.reciprocalGroundJ===true&&c.attacker==="p2")??null;
        const animation=state.outerTick%2===0;
        fx?.advance({animation,swing:state.tick!==before.tick&&state.p1.swingFrame===131});
        narutoFx?.advance({animation,swing:state.tick!==before.tick&&state.p2.swingFrame===132});
        fx?.advance({animation:false,contact:reciprocalContact});
        narutoFx?.advance({animation:false,contact:reverse});
      }
      let knockOut = null;
      if (state.phase === "ko-result" && koRuntime) {
        if (before.phase !== "ko-result") koRuntime.begin(state);
        const focus = koRuntime.cues();
        if (focus && victory) winnerCamera = victory.camera.applyStockSettlementCameraCue(
          victory.camera.createStockSettlementCamera(state.camera), focus);
        if (before.phase === "ko-result") {
          knockOut = koRuntime.advance(state,world);
          state = knockOut.state;
        }
      }
      let resultRow = null;
      if (endState) {
        endState = ending.core.stepLocalDuelResult(endState, { opening: openingRow, game: state,
          uiAnimation: world.animation, winnerPoseReady: Boolean(victory), transitionDone: transferDone,
          koCardCompleted: knockOut?.cardCompleted === true,
          renderGame: state.phase !== "ko-result" || knockOut?.worldRan === true,
          p1: state.p1, p2: state.p2 });
        transferDone = false;
        resultRow = Object.freeze({ phase: endState.core.phase, card: endState.card,
          p1Wins: endState.core.p1Wins, p2Wins: endState.core.p2Wins, outcome: endState.core.result });
        for (const e of endState.events) {
          if (e.type === "sound") ending.play(e.soundId);
          if (e.type === "camera-focus-winner" && victory) {
            winnerCamera = victory.camera.applyStockSettlementCameraCue(
              victory.camera.createStockSettlementCamera(state.camera), e);
          }
          if (e.type === "winner-pose" && victory) {
            winnerPose = victory.pose.createStockWinnerPose((e.seat === 1 ? state.p1 : state.p2).id, e.seat);
          }
          if (transfer && ["transition-in","start-next-round","return-select"].includes(e.type)) {
            transfer = transition.core.applyStockResultTransitionCue(transfer, e).state;
          }
          if (e.type === "return-select") selectPending = true;
          if (e.type === "start-next-round") {
            const draw = state.result?.outcome?.draw === true;
            state = restartLocalDuelRound(state, { createActor: createLocalStockActor,
              verifiedDraw: draw, verifiedWinnerTransfer: !draw && transfer?.direction === "out" });
            openingState = opening.core.createStockRoundFlow({ round: e.round });
            winnerPose = null;
            winnerCamera = null;
            koRuntime?.reset();stockJumpFx?.clear();
            konRuntime?.clearActor();
            garraRuntime?.clearActor();
          }
        }
      }
      if (transfer) {
        const result=transition.core.advanceStockResultTransition(transfer);
        transfer=result.state;
        transferDone=result.events.some(e=>e.type==="transition-complete");
      }
      const animation = state.animation === true;
      const swing = state.tick !== before.tick && [131,148].includes(state.p1.swingFrame);
      const contact = state.contacts[0] ?? null;
      const effectAnimation = state.outerTick % 2 === 0;
      if(!reciprocalContact){
        fx?.advance({animation:effectAnimation,swing,contact:
          contact?.attacker==="p1"||(contact?.attacker==="kon"&&contact.kind==="block")?contact:null});
        narutoFx?.advance({ animation: effectAnimation, swing: state.tick !== before.tick && state.p2.swingFrame === 132,
          contact: ["p2","kon"].includes(contact?.attacker)&&contact.kind!=="block" ? contact : null });
      }
      queued.push(Object.freeze({ tick: state.outerTick, animation, frozen: state.freeze > 0,freezeTicks:state.freeze,
        opening: openingRow, result: resultRow, winnerPose, selectPending, gamePhase:state.phase, ko:koRuntime?.witness()??null,
        transitionFrame: transfer?.attached ? transfer.frame : null, round: state.clock.snapshot().round, clockTime: state.clock.snapshot().displayTime,
        ordinaryTimeoutWorld:state.ordinaryTimeoutWorld===true,
        ...(cpuOpeningTrial?{cpu:cpuOpeningTrial.read(),p2HumanInput:Object.values(human[1]).some(Boolean)}:{}),stockJumpFx:stockJumpFx?.read()??null,
        ...(konRuntime?{kon:konRuntime.witness()}:{}),
        ...(garraRuntime?{garra:garraRuntime.witness()}:{}),
        p1: witnessActor(state.p1, keys[0]), p2: witnessActor(state.p2, keys[1]), contacts: state.contacts,
        effects: Object.freeze({ p1: fx?.witness() ?? null, p2: narutoFx?.witness() ?? null }) }));
    },
    onPaint: render,
    onResetInput: input.reset,
  });
  render();
  publishStockEvidenceGeneration(window,"bvnLocalDuelEvidence",()=>{
    return Object.freeze({ scope: "stock-local-duel", mode: 21, scene: "xianshi", hud, opening: openingPaint, result: endPaint, transition: transferPaint, ko:koRuntime ? Object.freeze({verified:true,draw:koRuntime.readPaint()}) : null,
      winnerCamera: winnerCamera ? Object.freeze({ seat: winnerCamera.focusSeat,
        zoom: winnerCamera.camera.zoom, displayedScale: winnerCamera.camera.scale }) : null,
      capabilities, selectBuilt, rows });
  });
  function sync() {
    enabled = started && !document.hidden;
    touch.setEnabled(enabled);
    if (enabled) loop.resume();
    else loop.pause();
  }
  controls.hidden = false;
  if(cpuOpeningTrial)for(const p2 of controls.querySelectorAll('[data-key^="Arrow"],[data-key^="Numpad"]'))p2.hidden=true;
  if (opening) {
    if (!startButton) throw new Error("Opening requires a real start gesture");
    startButton.hidden = false;
    startButton.addEventListener("click", event => {
      if (!event.isTrusted || started) return;
      opening.unlock?.();
      ending?.unlock();
      victory?.unlock();
      koRuntime?.unlock();stockJumpFx?.unlock();
      konRuntime?.unlock();
      garraRuntime?.unlock();
      selection?.unlock();
      started = true;
      startButton.hidden = true;
      sync();
    }, {signal:lifecycle.signal});
  }
  const p2Attack = controls.querySelector('[data-key="Numpad1"]');
  if (p2Attack) p2Attack.hidden = !!cpuOpeningTrial||!capabilities.p2.includes("ground-j1");
  const p1Assist=controls.querySelector('[data-key="KeyO"]');
  if(p1Assist)p1Assist.hidden=!konRuntime;
  const p2Assist=controls.querySelector('[data-key="Numpad6"]');
  if(p2Assist)p2Assist.hidden=!garraRuntime;
  document.addEventListener("visibilitychange", sync, {signal:lifecycle.signal});
  sync();
}
