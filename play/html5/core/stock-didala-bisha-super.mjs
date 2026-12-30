// Didala #524 超必杀 F709–843 (bisha-super, label "超必杀"). Pure logic, no lane or DOM ownership.
// Source anchors:
// - FighterMcCtrler.doBisha (L1521–1529): useQi(300) once, actionState = 13 (param3=true), doAction("超必杀").
// - FighterMcCtrler.setMoveAction (L1224–1240) omits setBishaSUPER: walk/idle move actions only carry I/U bisha;
//   chain grants are Timeline_1 F168 setBishaSUPER ("砍3" 168–173) and F260 ("砍技2" 260–265).
// - Timeline_1: F711 bisha(true,"迪达拉2") (EffectCtrl.bisha param2 -> cameraFocusOne zoom 3.5 + #841 XG_cbs,
//   GameCtrl.pause, renderHit=false, #926 face "迪达拉2" = bsface2), F773 endBisha(), F830 moveOnce(0,-250),
//   F836 idle() -> actionState 0, fall F60 while physically airborne. No endAct frame in F709–835 (actionState stays 13), never F844 招换.
// - Anti-repeat: original engine has no hitGap or HitVO-id ledger for root atm markers. FighterHitModel
//   .getHitVOByDisplayName strips "atm"; GameMainLogicCtrler.checkHit (L305–343, only on _renderAnimate ticks)
//   gates only on target isAllowBeHit + getBodyArea() overlap. doHurt (L1728–1807) loses hp = getDamage() and sets
//   _beHitGap = 4 (L1739, BOTH hurtType 0 and 1; steel/defense paths use 10, but isBisha bypasses non-super steel)
//   and isAllowBeHit = false. renderBeHitGap() (L1898–1907) runs at the start of FighterMcCtrler.renderAnimate
//   (L929), i.e. before checkHit and only on animation ticks while world is not paused by cut-in or hitType 7
//   freeze(400) hitstop. cbs1 hurtTime 1000 sets _hurtHoldFrame = round(1000/1000*30)+3 = 33 (L1768) but hitstun
//   does NOT block re-hit once _beHitGap reaches 0; isBisha() blocks hurt-break (L1834–1837). The 1-frame gaps
//   F803/F807 absorb the tail of _beHitGap=4, yielding one hit per window at F778, F800, F804, F808.
import {isOriginalDidalaBishaSuper} from "./original-stock-didala.mjs";
import {hasDidalaGroundChainGrant} from "./stock-didala-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";

const F = Object.freeze, EMPTY = F([]), EMPTY_HITS = F({});
const states = new WeakMap(), gaps = new WeakMap(), samples = new WeakMap(), consumedSamples = new WeakSet();
const BE_HIT_GAP = 4, HURT_HOLD_1 = Math.max(4, Math.round(1000 / 1000 * 30) + 3); // 33
const SOUND_IDS_BY_FRAME = {716: 384, 730: 358, 749: 402, 774: 347, 778: 279, 800: 279, 804: 279, 808: 279};
const SOUND_SPEC = F(Object.fromEntries(Object.entries(SOUND_IDS_BY_FRAME).map(([key, id]) => {
  const f = Number(key);
  return [f, F({pair: F([F([f, 0])]), ids: F([id])})];
})));
const phaseFor = f => f < 711 ? "start" : f < 773 ? "cutin" : "attack";
const inCutIn = frame => frame >= 711 && frame <= 772;
const vo1 = F({id: "cbs1", power: 120, hitType: 7, hitx: 0, hity: 0, hurtTime: 1000, hurtType: 0, isBreakDef: false, isBisha: true});
const voLast = F({id: "cbs", power: 140, hitType: 7, hitx: 20, hity: -10, hurtTime: 0, hurtType: 1, isBreakDef: false, isBisha: true});

function own(pack, fields, box) {
  const s = {...fields};
  Object.defineProperty(s, "beHitGap", {enumerable: true, get: () => box.beHitGap});
  Object.defineProperty(s, "hitGap", {enumerable: true, get: () => box.beHitGap});
  states.set(s, pack);
  gaps.set(s, box);
  return F(s);
}

export function isDidalaBishaSuperClock(pack, s) {
  if (arguments.length < 2) {
    s = pack;
    return !!s && typeof s === "object" && states.has(s) && isOriginalDidalaBishaSuper(states.get(s));
  }
  return isOriginalDidalaBishaSuper(pack) && !!s && typeof s === "object" && states.get(s) === pack;
}

export function enterDidalaBishaSuper(pack, a, input, {alive, grounded, enabled = true, x = a?.x, chainGrant = false, guardGrant = false} = {}) {
  if (!isOriginalDidalaBishaSuper(pack) || enabled !== true || input?.super !== true || input.down !== true || input.up) return null;
  if ((alive ?? a?.alive) !== true || (grounded ?? a?.grounded) !== true || a?.inAir === true || a?.id !== "didala") return null;
  if (a.actorSymbol != null && a.actorSymbol !== 524) return null;
  if (!Number.isFinite(x) || !Number.isFinite(a.y) || !Number.isFinite(a.qi) || a.qi < 300 || ![1, -1].includes(a.facing)) return null;
  const stand = (a.active === "move" || a.active == null) && (a.actionState ?? 0) === 0 && a.pose === "idle" && !a.move?.jumpState;
  const chain = chainGrant === true
    || !!(chainGrant && typeof chainGrant === "object" && hasDidalaGroundChainGrant(chainGrant, "super-bisha"))
    || !!(a.active === "candidate-j" && a.candidateJ && a.frame === a.candidateJ.frame && hasDidalaGroundChainGrant(a.candidateJ, "super-bisha"));
  const guard = guardGrant === true && a.active === "didala-guard" && a.actionState === 20 && !a.defenseHiting;
  if (!stand && !chain && !guard) return null;
  return own(pack, {
    id: "didala", actorSymbol: 524, slot: a.slot, facing: a.facing,
    active: "didala-bisha-super", pose: "attack", phase: "start", actionLabel: "超必杀", actionState: 13,
    frame: 709, x, y: a.y, motion: null, vecX: 0, vecY: 0, dampingX: 0, dampingY: 0,
    grounded: true, inAir: false, qi: a.qi - 300, qiDelta: -300, qiCost: 300,
    casterOnly: false, cutInActive: false, focus: false, focusZoom: null,
    cutInStart: false, cutInEnd: false, focusStart: false, focusEnd: false,
    soundCues: EMPTY, soundFrame: null, cues: EMPTY, bodyWarm: false, sampleable: true,
    movedOnce: false, moveOnceY: 0, childTick: 0, done: false, ended: false,
    hitFrames: EMPTY_HITS, lastHitFrame: null, hitCount: 0, isAllowBeHit: true, from: stand ? "idle" : guard ? "guard" : "chain"
  }, {beHitGap: 0});
}

export function stepDidalaBishaSuper(pack, s, {animation = true, worldRan = true, constrainedX = s?.x, stage, camera, speedPlus = .5} = {}) {
  if (!isDidalaBishaSuperClock(pack, s)) throw new TypeError("Expected original Didala super-bisha clock");
  // F830 moveOnce directly changes Y. Subsequent *world* callbacks apply original stage/gravity,
  // including non-animation callbacks; neither hitstop nor the effect clock changes the position.
  const motion = worldRan && !s.ended && s.motion ? stepStockJumpPhysics({...s.motion,x:constrainedX},{stage,camera,speedPlus}) : s.motion;
  const physical = motion ? {motion,x:motion.x,y:motion.y,inAir:motion.inAir,grounded:!motion.inAir,gravity:motion.gravity} : {};
  const still = () => own(pack, {
    ...s, ...physical, qiDelta: 0, qiCost: 0, soundCues: EMPTY, soundFrame: null, cues: EMPTY,
    cutInStart: false, cutInEnd: false, focusStart: false, focusEnd: false,
    movedOnce: false, moveOnceY: 0, sampleable: false
  }, {beHitGap: s.beHitGap});
  if (s.done || s.ended || s.pose === "idle") return still();
  if (!animation || (!worldRan && !s.casterOnly)) return still();
  if (!Number.isFinite(constrainedX)) throw new TypeError("Invalid stage clamp");
  const f = s.frame + 1, x = constrainedX;
  const nextGap = !s.casterOnly ? Math.max(0, s.beHitGap - 1) : s.beHitGap;
  if (f >= 836) {
    // F836 idle() calls fall() after renderAirAction cleared _isTouchFloor; no Y snap.
    return own(pack, {
      ...s, ...physical, frame: 60, pose: "jump", phase: "fall-request", active: "move", actionLabel: "落", actionState: 0,
      x, vecX: 0, vecY: 0,
      casterOnly: false, cutInActive: false, focus: false, focusZoom: null,
      cutInStart: false, cutInEnd: false, focusStart: false, focusEnd: false,
      soundCues: EMPTY, soundFrame: null, cues: EMPTY, qiDelta: 0, qiCost: 0,
      bodyWarm: false, sampleable: false, movedOnce: false, moveOnceY: 0,
      childTick: s.childTick + 1, done: true, ended: true
    }, {beHitGap: nextGap});
  }
  const cut = inCutIn(f), movedOnce = f === 830, sound = SOUND_SPEC[f];
  const moved = movedOnce ? createStockJump("didala",{x,y:s.y-250,facing:s.facing,gravity:4,controllerOnFloor:true}) : null;
  return own(pack, {
    ...s, ...physical, ...(moved?{motion:moved,y:moved.y}:{}), frame: f, x,
    pose: "attack", phase: phaseFor(f), active: "didala-bisha-super", actionLabel: "超必杀", actionState: 13,
    vecX: 0, vecY: 0,
    casterOnly: cut, cutInActive: cut, focus: cut, focusZoom: cut ? 3.5 : null,
    cutInStart: f === 711, cutInEnd: f === 773, focusStart: f === 711, focusEnd: f === 773,
    soundCues: sound ? sound.pair : EMPTY, soundFrame: sound ? f : null, cues: sound ? sound.ids : EMPTY,
    qiDelta: 0, qiCost: 0, bodyWarm: false, sampleable: true,
    movedOnce, moveOnceY: movedOnce ? -250 : 0, childTick: s.childTick + 1, done: false, ended: false
  }, {beHitGap: nextGap});
}

export function readDidalaBishaSuperHitVO(pack, s) {
  if (!isDidalaBishaSuperClock(pack, s) || s.pose !== "attack" || s.casterOnly || s.ended) return null;
  const label = pack.attackLabel(s.frame);
  return label === "cbs1atm" ? vo1 : label === "cbsatm" ? voLast : null;
}

function isRect(v) {
  return !!v && typeof v === "object" &&
    (["x", "y", "width", "height"].every(k => Number.isFinite(v[k])) ||
     ["left", "top", "right", "bottom"].every(k => Number.isFinite(v[k])));
}
function edges(r) {
  if (!isRect(r)) return null;
  const left = Number.isFinite(r.left) ? r.left : r.x, top = Number.isFinite(r.top) ? r.top : r.y;
  const right = Number.isFinite(r.right) ? r.right : left + r.width;
  const bottom = Number.isFinite(r.bottom) ? r.bottom : top + r.height;
  return right > left && bottom > top ? {left, top, right, bottom} : null;
}

// Overloads: (pack, s, targetBody[, options]) or (pack, actorA, targetActor, targetBody[, options]).
// Cooldown is active immediately on hit (state beHitGap box) AND via recorded hitFrames / opts.hitSet when lane uses record.
export function sampleDidalaBishaSuper(pack, a, b, targetBody, options = {}) {
  const s = isDidalaBishaSuperClock(pack, a?.didalaBishaSuper) ? a.didalaBishaSuper : a;
  if (!isDidalaBishaSuperClock(pack, s) || a !== s && (!a || a.frame !== s.frame)) return null;
  const vo = readDidalaBishaSuperHitVO(pack, s);
  if (!vo || !s.sampleable || s.beHitGap > 0) return null;

  let victim = null, body = targetBody, opts = options && typeof options === "object" ? options : {};
  if (isRect(b) && !isRect(targetBody)) {
    body = b;
    if (targetBody && typeof targetBody === "object") opts = targetBody;
  } else victim = b && typeof b === "object" ? b : null;
  if (victim && (victim.alive === false || victim.isAllowBeHit === false || victim.canBeHit === false || (victim.hitGap ?? 0) > 0)) return null;

  const targetKey = opts.targetKey ?? victim?.slot ?? victim?.id ?? "target";
  const last = s.hitFrames?.[targetKey];
  if (last != null && s.frame - last < BE_HIT_GAP) return null;
  const dedupeKey = `${s.frame}:${vo.id}:${targetKey}`;
  if (opts.hitSet?.has(dedupeKey)) return null;

  const x = a !== s && Number.isFinite(a.x) ? a.x : s.x;
  const y = a !== s && Number.isFinite(a.y) ? a.y : s.y;
  const facing = a !== s && [1, -1].includes(a.facing) ? a.facing : s.facing;
  const area = pack.attackArea(s.frame, x, y, facing);
  const rect = stockSecondJIntersection(edges(area), edges(body));
  if (!rect) return null;

  gaps.get(s).beHitGap = BE_HIT_GAP;
  const result = F({
    hitVO: vo, rect, sourceFrame: s.frame, frame: s.frame, targetKey, dedupeKey,
    hitGap: BE_HIT_GAP, beHitGap: BE_HIT_GAP,
    hurtHold: vo.hurtType === 0 ? HURT_HOLD_1 : null, hurtHoldFrame: vo.hurtType === 0 ? HURT_HOLD_1 : null,
    damage: vo.power, hurtType: vo.hurtType, hitType: vo.hitType, hitx: vo.hitx, hity: vo.hity,
    attackerQiGain: 0, ownerQiGain: 0, victimQiGain: Math.min(20, vo.power * 0.08),
    isBisha: true, bishaSuper: true, didalaBishaSuper: true,
    effectSymbol: 825, effectSoundId: 15, freezeMs: 400
  });
  samples.set(result, {pack, sourceFrame: s.frame, targetKey, dedupeKey});
  return result;
}

// Optional lane-recorded receipt commit (idempotent per sample); sample() already applies cooldown without it.
export function recordDidalaBishaSuperHit(pack, target, sample, {hitSet} = {}) {
  const meta = samples.get(sample);
  if (!meta || meta.pack !== pack) throw new TypeError("Unowned Didala super-bisha sample");
  const isActor = isDidalaBishaSuperClock(pack, target?.didalaBishaSuper);
  const s = isActor ? target.didalaBishaSuper : target;
  if (!isDidalaBishaSuperClock(pack, s)) throw new TypeError("Expected original Didala super-bisha target");
  hitSet?.add(meta.dedupeKey);
  if (consumedSamples.has(sample)) return target;
  consumedSamples.add(sample);
  const nextS = own(pack, {
    ...s, hitFrames: F({...(s.hitFrames ?? {}), [meta.targetKey]: meta.sourceFrame}),
    lastHitFrame: meta.sourceFrame, hitCount: (s.hitCount ?? 0) + 1, qiDelta: 0, qiCost: 0
  }, {beHitGap: s.beHitGap});
  if (!isActor) return nextS;
  return {...target, didalaBishaSuper: nextS, hitFrames: nextS.hitFrames, lastHitFrame: nextS.lastHitFrame, hitCount: nextS.hitCount, qiDelta: 0, qiCost: 0};
}
