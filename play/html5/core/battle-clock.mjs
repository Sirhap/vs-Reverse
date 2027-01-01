export const DEFAULT_FIGHT_TIME = 60;
export const UNLIMITED_FIGHT_TIME = -1;
export const COUNTDOWN_TICKS = 31;

const timeouts = new WeakMap();
export const ownsBattleTimeout=(clock,receipt)=>timeouts.get(clock)===receipt&&receipt!=null;

const cut = (animation, decremented = false, timeOver = null) => ({ animation, decremented, timeOver });

function validateFightTime(value) {
  if (value === UNLIMITED_FIGHT_TIME || (Number.isInteger(value) && value > 0 && value <= 0x7fffffff)) {
    return value;
  }
  throw new RangeError("fightTime must be -1 (unlimited) or a positive 32-bit integer");
}

function validateFps(value, label) {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${label} must be positive and finite`);
  return value;
}

/** GameCtrl.timeover compares the current fighters' raw HP, not HUD HP or HP percentages. */
export function resolveTimeout(p1Hp, p2Hp) {
  if (!Number.isFinite(p1Hp) || !Number.isFinite(p2Hp)) {
    throw new TypeError("Time-over result requires both fighters' current HP");
  }
  if (p1Hp === p2Hp) return { winner: null, loser: null, draw: true };
  const winner = p1Hp > p2Hp ? 1 : 2;
  return { winner, loser: 3 - winner, draw: false };
}

/**
 * Port of GameCtrl.as:508–625 and GameRunDataVO.as:59–90.
 *
 * Call tick once per game-render callback, not once per animation callback or
 * once per display repaint on a high-refresh screen. Pass the pause flag after
 * input handling and renderGame after the effect step, which can thaw hitstop
 * on this same callback. An intro or result advances the animation divider but
 * cannot advance the clock; unlocking at the end of a callback only applies to
 * the subsequent callback. Pass the HP before this callback's collision pass.
 *
 * timeOver is emitted only once, before the caller runs that collision pass.
 * Its outcome is null when the caller supplies no HP; never infer a draw in
 * that case. The caller owns input disable, result presentation, and scoring.
 */
export function createBattleClock({
  fightTime = DEFAULT_FIGHT_TIME,
  training = false,
  gameFps = 60,
} = {}) {
  validateFps(gameFps, "gameFps");
  let configuredTime = validateFightTime(fightTime);
  let trainingMode = Boolean(training);
  let gameTimeMax = trainingMode ? UNLIMITED_FIGHT_TIME : configuredTime;
  // GameRunDataVO.reset assigns gameTime before buildGame overrides only its max in training.
  let gameTime = configuredTime;
  let round = 1;
  let isTimerOver = false;
  let renderTimeFrame = 0;
  let renderAnimateGap = Math.ceil(gameFps / 30) - 1;
  let renderAnimateFrame = 0;

  function tick({
    paused = false,
    renderGame = true,
    actionEnabled = true,
    starting = false,
    ending = false,
    p1Hp,
    p2Hp,
  } = {}) {
    if (paused || !renderGame) return cut(false);
    if (renderAnimateGap > 0 && renderAnimateFrame++ < renderAnimateGap) return cut(false);
    if (renderAnimateGap > 0) renderAnimateFrame = 0;

    if (!actionEnabled || starting || ending || isTimerOver || gameTimeMax === UNLIMITED_FIGHT_TIME) {
      return cut(true);
    }
    if (++renderTimeFrame < COUNTDOWN_TICKS) return cut(true);
    renderTimeFrame = 0;
    if (--gameTime > 0) return cut(true, true);
    isTimerOver = true;
    const outcome = p1Hp === undefined && p2Hp === undefined ? null : resolveTimeout(p1Hp, p2Hp);
    const receipt=Object.freeze({cause:"time-over",round,outcome:outcome&&Object.freeze(outcome)});
    timeouts.set(clock,receipt);return cut(true,true,receipt);
  }

  function nextRound() {
    timeouts.delete(clock);
    ++round;
    gameTime = gameTimeMax;
    isTimerOver = false;
    // Neither private GameCtrl counter is part of the GameRunDataVO round reset.
  }

  function reset({ fightTime = configuredTime, training = trainingMode } = {}) {
    timeouts.delete(clock);
    configuredTime = validateFightTime(fightTime);
    trainingMode = Boolean(training);
    gameTime = configuredTime;
    gameTimeMax = trainingMode ? UNLIMITED_FIGHT_TIME : configuredTime;
    round = 1;
    isTimerOver = false;
    // Mirrors GameRunDataVO.reset on the same controller. Construct a new
    // clock for a fresh controller, whose private counters both start at zero.
  }

  // Mode20 GameState.initlize followed by GameRunData.reset on the SAME
  // GameCtrl sets only the nominal FPS gap, not either private phase counter.
  function resetArcadeStage({fightTime=configuredTime}={}) {
    reset({fightTime,training:false});
    renderAnimateGap=Math.ceil(gameFps/30)-1;
  }

  function setAnimateFps(value) {
    renderAnimateGap = Math.ceil(gameFps / validateFps(value, "animateFps")) - 1;
    renderAnimateFrame = 0;
    // GameCtrl.setAnimateFPS resets the outer divider, not the countdown residue.
  }

  function snapshot() {
    return {
      round,
      gameTime,
      gameTimeMax,
      displayTime: gameTimeMax === UNLIMITED_FIGHT_TIME ? null : gameTime,
      isTimerOver,
      renderTimeFrame,
      renderAnimateFrame,
      renderAnimateGap,
    };
  }

  const clock=Object.freeze({ tick, nextRound, reset, resetArcadeStage, setAnimateFps, snapshot });
  return clock;
}
