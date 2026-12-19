import { createNativeLoop } from "./native-loop.mjs";
import { bindSampledTouchControls } from "./touch-controls.mjs";
import { bindWalkInput } from "./walk-input.mjs";
import { createBattleCamera, stepBattleCamera } from "./game-camera.mjs";
import { XIANSHI_STAGE } from "./xianshi-stage.mjs";
import { createFirstJPreview, stepFirstJPreview } from "./first-j-preview-state.mjs";

export function startFirstJPreview({ range, draw, controls, hpOutput, action, fx, chain, guard }) {
  let state = createFirstJPreview(range, guard);
  const scene = XIANSHI_STAGE;
  let camera = createBattleCamera({ stageWidth: scene.stageWidth, stageHeight: scene.stageHeight,
    mapBottom: scene.bottom, playerBottom: scene.playerBottom });
  for (let i = 0; i < 120; i++) camera = stepBattleCamera(camera, state.attacker, state.target);
  let ready = false;
  let pending = [];
  let rows = Object.freeze([]);
  let p1Idle = 2, p2Idle = 2;
  const touch = bindSampledTouchControls(controls, { enabled: () => ready, bufferTaps: false });
  const input = bindWalkInput(window, { touch, enabled: () => ready, allowAttack: true, allowGuard: Boolean(guard) });

  function render() {
    const { attacker, target } = state;
    const p1Attack = attacker.pose === "attack";
    const p2Hurt = target.pose === "hurt";
    draw(camera, [
      { ...attacker, timeline: p1Attack ? (attacker.actionLabel === "砍2" ? "chain" : "attack") : "stand", visualFrame: p1Attack ? attacker.frame : p1Idle },
      { ...target, timeline: p2Hurt ? "hurt" : target.pose.startsWith("guard") ? "guard" : "stand",
        visualFrame: p2Hurt || target.pose.startsWith("guard") ? target.frame : p2Idle },
    ], fx?.draw);
    hpOutput.value = String(target.hp);
    if (pending.length) {
      rows = Object.freeze([...rows, ...pending].slice(-240));
      pending = [];
    }
  }

  const loop = createNativeLoop({
    onWorldStep(world) {
      const { attack, guard: blocking = false } = input.sample();
      const previous = state;
      if (state.freeze <= 1) camera = stepBattleCamera(camera, state.attacker, state.target);
      state = stepFirstJPreview(state, attack, world, action, {
        zoom: camera.zoom, autoZoomMin: 1, screenRect: camera.targetRect,
      }, chain, guard, blocking);
      const swing = previous.freeze <= 1 && world.animation && [131, 148].includes(state.attacker.swingFrame);
      fx?.advance({ animation: world.animation, swing, contact: state.contact });
      if (previous.freeze <= 1 && world.animation) {
        if (state.attacker.pose === "idle") p1Idle = previous.attacker.pose === "idle" ? (p1Idle % 12) + 1 : 3;
        if (state.target.pose === "idle") p2Idle = previous.target.pose === "idle" ? (p2Idle % 12) + 1 : 3;
      }
      pending.push(Object.freeze({
        tick: world.world, animation: world.animation, j: attack, s: blocking, admitted: state.admitted ? 127 : state.admittedJ2 ? 144 : null,
        grant: state.attacker.actionGrants?.attack ?? null,
        targetHitGap: state.target.pose === "hurt" ? Math.max(0, 4 - state.target.hurtAge) : state.target.hitGap ?? 0,
        targetEnergy: state.target.energy ?? null,
        targetGuardActive: state.target.defenseActive === true,
        targetActionState: state.target.actionState ?? 0,
        attackerFrame: state.attacker.frame, targetFrame: state.target.frame,
        attackerX: state.attacker.x, attackerY: state.attacker.y,
        targetX: state.target.x, targetY: state.target.y, targetHp: state.target.hp,
        contact: state.contact, frozen: state.freeze > 0, fx: fx?.witness() ?? null,
      }));
    },
    onPaint: render,
    onResetInput: input.reset,
  });

  Object.defineProperty(window, (chain || guard) ? "bvnJChainEvidence" : "bvnFirstJEvidence", { configurable: false, get() {
    return Object.freeze({ scope: (chain || guard) ? "stock-first-second-j" : "stock-first-j", actor: "ichigo", target: "naruto", range, scenario: guard ? "guard" : chain ? "chain" : undefined, rows });
  } });
  function sync() {
    ready = !document.hidden;
    touch.setEnabled(ready);
    if (ready) loop.resume();
    else loop.pause();
  }
  render();
  controls.hidden = false;
  const guardButton = controls.querySelector('[data-key="KeyS"]');
  if (guardButton) guardButton.hidden = !guard;
  document.addEventListener("visibilitychange", sync);
  sync();
}
