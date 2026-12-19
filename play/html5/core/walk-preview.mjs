import { stepBattleCamera } from "./game-camera.mjs";
import { createNativeLoop } from "./native-loop.mjs";
import { bindSampledTouchControls } from "./touch-controls.mjs";
import { bindWalkInput } from "./walk-input.mjs";
import { DEFAULT_STAGE_SPEED_PLUS, XIANSHI_STAGE, resolveXianshiStage } from "./xianshi-stage.mjs";

// Keep raw AS3 values in the browser receipt; the movement kernel additionally
// records velocity already scaled to one 60 Hz world step.
function jumpWitness(row) {
  const action = row.phase === "landing" ? "land" :
    row.phase === "descent" || row.phase === "fall" || row.phase === "drop" ? "fall" :
    row.pose === "jump" ? "jump" : row.pose;
  return Object.freeze({ ...row, vy: row.vecY, action, phase: action });
}

export function startWalkPreview({
  camera: startingCamera, controls, draw, createStockWalk, advanceStockWalkPosition, stepStockWalk, jumpAdapter,
}) {
  const stage = XIANSHI_STAGE;
  let actor = createStockWalk("ichigo", { ...stage.p1pos, facing: 1 });
  let jumpState = jumpAdapter?.createJumpPreviewState(actor);
  const target = createStockWalk("naruto", { ...stage.p2pos, facing: -1 });
  let camera = startingCamera;
  let idleFrame = 2;
  let targetIdleFrame = 2;
  let lastPose = "idle";
  let pendingRows = [];
  let visibleRows = Object.freeze([]);
  let ready = false;

  const touch = bindSampledTouchControls(controls, { enabled: () => ready, bufferTaps: false });
  const input = bindWalkInput(window, { touch, enabled: () => ready, allowJump: Boolean(jumpAdapter) });
  const loop = createNativeLoop({
    onWorldStep({ world, animation }) {
      camera = stepBattleCamera(camera, actor, target);
      const options = { zoom: camera.zoom, autoZoomMin: 1, screenRect: camera.targetRect };
      const sample = input.sample();
      if (jumpAdapter) {
        jumpState = jumpAdapter.stepJumpPreview(jumpState, sample, {
          world, animation, camera: options, targetX: target.x, enabled: ready, jumpEnabled: true,
        });
        actor = jumpState.actor;
      } else {
        const fixed = resolveXianshiStage({ ...actor, isFighter: true }, { camera: options });
        actor = advanceStockWalkPosition(fixed);
        actor = stepStockWalk(actor, { ...sample, animate: animation, targetX: target.x });
      }
      if (actor.pose === "idle" && lastPose !== "idle") idleFrame = animation ? 3 : 2;
      else if (actor.pose === "idle" && animation) idleFrame = (idleFrame % 12) + 1;
      if (animation) targetIdleFrame = (targetIdleFrame % 12) + 1;
      lastPose = actor.pose;
      pendingRows.push(jumpAdapter ? jumpWitness(jumpState.evidence) : Object.freeze({
        tick: world, x: actor.x, y: actor.y, vx: actor.vecX * DEFAULT_STAGE_SPEED_PLUS,
        facing: actor.facing, frame: actor.frame, left: sample.left, right: sample.right,
      }));
    },
    onPaint() {
      draw(camera, [
        jumpAdapter ? jumpAdapter.jumpPreviewDrawable(jumpState, idleFrame) :
          { ...actor, timeline: actor.pose === "walk" ? "walk" : "stand",
            visualFrame: actor.pose === "walk" ? actor.frame : idleFrame },
        { ...target, timeline: "stand", visualFrame: targetIdleFrame },
      ]);
      if (pendingRows.length) {
        visibleRows = Object.freeze([...visibleRows, ...pendingRows].slice(-240));
        pendingRows = [];
      }
    },
    onResetInput: input.reset,
  });

  const witness = jumpAdapter ? ["bvnJumpEvidence", "stock-natural-jump"] : ["bvnWalkEvidence", "stock-ground-walk"];
  Object.defineProperty(window, witness[0], {
    configurable: false,
    get() {
      return Object.freeze({ scope: witness[1], actor: "ichigo", rows: visibleRows });
    },
  });
  function sync() {
    ready = !document.hidden;
    touch.setEnabled(ready);
    if (ready) loop.resume();
    else loop.pause();
  }
  controls.hidden = false;
  const jumpButton = controls.querySelector('[data-key="KeyK"]');
  if (jumpButton) jumpButton.hidden = !jumpAdapter;
  document.addEventListener("visibilitychange", sync);
  sync();
}
