const STEP_MS = 1000 / 60;

/**
 * Schedule native world callbacks at the source's 60 Hz, independent of the
 * panel refresh rate. Rendering is separate from gameplay and never advances it.
 */
export function createNativeLoop({
  onWorldStep,
  onPaint,
  onResetInput = () => {},
  requestFrame = cb => requestAnimationFrame(cb),
  cancelFrame = id => cancelAnimationFrame(id),
}) {
  if (typeof onWorldStep !== "function" || typeof onPaint !== "function") {
    throw new TypeError("world and paint callbacks are required");
  }
  let alive = false;
  let pending = null;
  let last = null;
  let elapsed = 0;
  let world = 0;

  function frame(now) {
    pending = null;
    if (!alive) return;
    if (last !== null) {
      const delta = now - last;
      // A dormant or heavily stalled tab must not replay hidden held inputs.
      if (delta > 250 || delta < 0) {
        elapsed = 0;
        onResetInput();
      } else {
        elapsed += delta;
      }
    }
    last = now;
    while (alive && elapsed >= STEP_MS - 1e-8) {
      elapsed = Math.max(0, elapsed - STEP_MS);
      world++;
      onWorldStep({ world, animation: world % 2 === 0 });
    }
    if (alive) onPaint({ world });
    if (alive && pending == null) pending = requestFrame(frame);
  }

  function resume() {
    if (alive) return;
    alive = true;
    last = null;
    elapsed = 0;
    pending = requestFrame(frame);
  }

  function pause() {
    if (!alive) return;
    alive = false;
    if (pending !== null) cancelFrame(pending);
    pending = null;
    last = null;
    elapsed = 0;
    onResetInput();
  }

  return Object.freeze({ resume, pause, getWorld: () => world });
}
