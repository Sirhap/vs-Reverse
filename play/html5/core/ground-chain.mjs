// BVN 3.3, classic local input, first-form Ichigo/Naruto.
// Timing is fed by real 1-based actor frame callbacks, not an input timer.
// Sources: 一护全动作_1.as (#642), 鸣人全动作_1.as (#737),
// FighterMcCtrler.as (idle, endAct, renderFloorAction, doAction),
// FighterKeyCtrl.as (initialize/attack/skill1/skill2), ConfigVO.as (classic default).
const LABEL = Object.freeze({
  attack: "砍1", skill1: "砍技1", skill2: "砍技2", zhao1: "招1",
  zhao2: "招2", zhao3: "招3", bisha: "必杀", bishaUP: "上必杀",
  bishaSUPER: "超必杀", dash: "瞬步",
});
const EMPTY = Object.freeze({});
const branches = Object.freeze({
  idle: Object.freeze(Object.keys(LABEL)),
  walk: Object.freeze(["attack", "skill2", "zhao1", "zhao3", "bisha", "bishaUP", "dash"]),
  defense: Object.freeze(["skill1", "zhao2", "bishaSUPER"]),
  locked: Object.freeze([]),
});
const follow = (number, ...names) => Object.freeze(Object.fromEntries([
  ...(number ? [["attack", "砍" + number]] : []),
  ...names.map((name) => [name, LABEL[name]]),
]));
const stage = (grantFrame, grants, clearFrame, idleFrame) =>
  Object.freeze({ grantFrame, grants, clearFrame, idleFrame });
export const GROUND_CHAIN_PROFILES = Object.freeze({
  ichigo: Object.freeze({
    "砍1": stage(135, follow(2, "zhao1", "bisha"), null, 139),
    "砍2": stage(152, follow(3, "skill2", "bishaSUPER", "zhao2"), 160, 162),
    "砍3": stage(173, follow(0, "skill1", "zhao3", "zhao2", "dash"), null, 184),
  }),
  naruto: Object.freeze({
    "砍1": stage(134, follow(2, "zhao1", "bisha"), null, 140),
    "砍2": stage(154, follow(3, "zhao1", "bisha", "skill2"), null, 163),
    "砍3": stage(178, follow(4, "bishaSUPER", "skill1", "zhao2"), 185, 192),
    "砍4": stage(204, follow(0, "bishaUP", "zhao3", "dash"), 212, 217),
  }),
});

function permitted(allowed, grants) {
  return Object.freeze(Object.fromEntries(
    Object.entries(grants).filter(([, label]) => allowed.includes(label)),
  ));
}

function stateAs(state, change) {
  return Object.freeze({ ...state, ...change });
}

/** frameLabels, if supplied, is the actor label manifest used for checkFrame. */
export function createGroundChain(fighter, { frameLabels } = {}) {
  if (!Object.hasOwn(GROUND_CHAIN_PROFILES, fighter)) throw new RangeError("Unknown ground-chain fighter");
  const allowed = Object.freeze([...new Set(
    frameLabels ?? [...Object.values(LABEL), ...Object.keys(GROUND_CHAIN_PROFILES[fighter])],
  )]);
  return resetGroundChain({ fighter, allowed }, "idle");
}

/**
 * Host transitions (ground idle, walking, defense; otherwise 'locked').
 * Only grants relevant to or authored within this J-chain slice are included.
 */
export function resetGroundChain(state, stance = "idle") {
  if (!Object.hasOwn(branches, stance)) throw new RangeError("Unknown ground-chain stance");
  return stateAs(state, {
    stance,
    action: null,
    lastCallbackFrame: null,
    grants: permitted(state.allowed, Object.fromEntries(branches[stance].map((key) => [key, LABEL[key]]))),
  });
}

/**
 * Resolve the J branches of renderFloorAction for classic held input.
 * Supply preempted:true only if an earlier outside action actually succeeded
 * (e.g. catch, super, eligible transform). An unsuccessful catch is not preemption.
 * The host owns air/hurt/round gates; do not pass completed taps as held inputs.
 * No just-down buffer, frame progression, collision, or alternate action lives here.
 */
export function readGroundJ(state, {
  attack = false, up = false, down = false, jump = false,
  enabled = true, grounded = true, preempted = false,
} = {}) {
  if (!enabled || !grounded || preempted || !attack) return null;
  const grants = state.grants;
  // W+J before S+J; neutral does not get a second chance with a prefix held.
  const kind = up && grants.skill2 ? "skill2" :
    down && grants.skill1 ? "skill1" :
    !up && !down && !jump && grants.attack ? "attack" : null;
  return kind ? Object.freeze({ kind, label: grants[kind], actionState: kind === "attack" ? 10 : 11 }) : null;
}

/** Accept a command returned by readGroundJ and clear every old grant immediately. */
export function enterGroundJAction(state, label) {
  const allowed = ["attack", "skill1", "skill2"].some((kind) => state.grants[kind] === label);
  if (typeof label !== "string" || !allowed) return state;
  const neutral = Object.hasOwn(GROUND_CHAIN_PROFILES[state.fighter], label);
  return stateAs(state, {
    stance: neutral ? "chain" : "locked",
    action: label,
    lastCallbackFrame: null,
    grants: EMPTY,
  });
}

/**
 * Invoke on the active clip's actual frame-script callback. The source polls
 * actions in sprite.render() before sprite.renderAnimate() in an outer world
 * step: a grant raised by the latter is first visible at the next input poll.
 */
export function applyGroundChainFrame(state, frame) {
  if (state.stance !== "chain" || !Number.isInteger(frame) || frame <= (state.lastCallbackFrame ?? 0)) return state;
  const script = GROUND_CHAIN_PROFILES[state.fighter][state.action];
  if (frame === script.idleFrame) return resetGroundChain(state);
  if (frame === script.clearFrame) return stateAs(state, { lastCallbackFrame: frame, grants: EMPTY });
  if (frame === script.grantFrame) {
    return stateAs(state, { lastCallbackFrame: frame, grants: permitted(state.allowed, script.grants) });
  }
  return state;
}
