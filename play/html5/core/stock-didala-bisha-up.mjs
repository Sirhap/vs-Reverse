// Didala #524 上必杀 (bisha-up F583–708): pure action clock and marker sampling.
// Timeline_1 scripts: F583 shine(), F585 bisha(false,"迪达拉1"), F621 endBisha(),
// F622 shadow(100,100,100), F654 endShadow(), F666 endAct(), F680 idle(); no move script.
import { isOriginalDidalaBishaUp } from "./original-stock-didala.mjs";
import { hasDidalaGroundChainGrant } from "./stock-didala-first-j.mjs";
import { stockSecondJIntersection } from "./stock-second-j.mjs";

const F = Object.freeze;
const live = new WeakSet();
const owners = new WeakMap();
const samples = new WeakMap();
const consumedSamples = new WeakSet();
const own = (pack, s) => { live.add(s); owners.set(s, pack); return F(s); };

export const isDidalaBishaUpClock = s => live.has(s);

const EMPTY = F([]);
const EMPTY_HITS = F({});
const QI_COST = 100;
const CUT_IN_START = 585;
const CUT_IN_END = 621; // Timeline_1 frame621 runs endBisha: F585–620 are paused-world frames.
const END_ACT_FRAME = 666;
const IDLE_FRAME = 680;
const SHADOW_START = 622;
const SHADOW_END = 654; // F654 endShadow stops new captures; retained bitmaps keep fading.
const BODY_START = 622; // F583–621 have no bdmn marker in the signed manifest.
const BE_HIT_GAP = 4;
const SOUND_ROW = (cues, ids) => F({ cues: F(cues.map(pair => F(pair))), ids: F(ids) });
const SOUND_TABLE = F({
  593: SOUND_ROW([[593, 0]], [358]),
  622: SOUND_ROW([[622, 0], [622, 1]], [338, 379]),
  649: SOUND_ROW([[649, 0]], [347]),
  656: SOUND_ROW([[656, 0]], [279]),
});

// MainTimeline.as defineAction("sbs1"/"sbs"); HitVO.isBisha() is true for both ids
// (id.indexOf("bs") !== -1), so attacker gains power*0 Qi on hit and steel body is bypassed.
const HIT = F({
  sbs1: F({ id: "sbs1", power: 10, hitType: 2, hitx: 8, hity: -3, hurtTime: 800, hurtType: 0, isBreakDef: false, isBisha: true }),
  sbs: F({ id: "sbs", power: 200, hitType: 7, hitx: 15, hity: -15, hurtTime: 0, hurtType: 1, isBreakDef: false, isBisha: true }),
});
// FighterMcCtrler.doHurt: _hurtHoldFrame = round(hurtTime/1000*30) + GameConfig.HURT_FRAME_OFFSET(3), min 4.
const SBS1_HURT_HOLD = Math.max(4, Math.round(HIT.sbs1.hurtTime / 1000 * 30) + 3); // 27

function phaseFor(frame) {
  if (frame < CUT_IN_START) return "start";
  if (frame < CUT_IN_END) return "cutin";
  if (frame < END_ACT_FRAME) return "attack";
  return "recover";
}

function frameFields(frame, animation) {
  const sound = SOUND_TABLE[frame];
  const casterOnly = frame >= CUT_IN_START && frame < CUT_IN_END;
  return {
    frame,
    phase: phaseFor(frame),
    casterOnly,
    cutInActive: casterOnly,
    cutInStart: animation && frame === CUT_IN_START,
    cutInEnd: animation && frame === CUT_IN_END,
    actionState: frame >= END_ACT_FRAME ? 40 : 12, // doBisha(param1,param2) default param3=false -> BISHA_ING 12.
    shadow: frame >= SHADOW_START && frame < SHADOW_END,
    bodyWarm: frame >= BODY_START,
    shine: frame === 583 ? 16777215 : null, // FighterEffectCtrl.shine() default white 16777215, alpha 0.3.
    soundCues: animation && sound ? sound.cues : EMPTY,
    soundFrame: animation && sound ? frame : null,
    cues: animation && sound ? sound.ids : EMPTY,
    qiDelta: 0,
    qiCost: 0,
  };
}

export function enterDidalaBishaUp(pack, a, input, {
  alive, grounded, enabled = true, x = a?.x, fromWalk = false, chainGrant = false,
} = {}) {
  if (!isOriginalDidalaBishaUp(pack) || enabled === false || !a) return null;
  if ((alive ?? a.alive) === false || (grounded ?? a.grounded) === false || a.inAir === true) return null;
  if (a.id !== "didala" || (a.actorSymbol != null && a.actorSymbol !== 524) || ![1, -1].includes(a.facing)) return null;
  if (![a.y, a.qi, x].every(Number.isFinite) || a.qi < QI_COST) return null;
  // FighterKeyCtrl.bishaUP = superSkill && up; doBisha rejects qi < bishaUPQi(100) without spending.
  if (input?.super !== true || input.up !== true || input.down || input.attack || input.skill) return null;
  const fromMove = (a.active === "move" || a.active == null) && (a.actionState ?? 0) === 0 &&
    (a.pose === "idle" || a.pose === "walk" || (fromWalk && a.pose === "walk"));
  const fromChain = chainGrant === true || (a.active === "candidate-j" && a.candidateJ &&
    a.frame === a.candidateJ.frame && hasDidalaGroundChainGrant(a.candidateJ, "up-bisha"));
  if (!fromMove && !fromChain) return null;
  // FighterMain.useQi(100) is an entry-only charge. Lane applies s.qiDelta once; hits add 0 caster Qi.
  return own(pack, {
    id: "didala", actorSymbol: 524, pose: "attack", phase: "start", actionLabel: "上必杀", actionState: 12,
    frame: 583, x, y: a.y, facing: a.facing, vecX: 0, vecY: 0, dampingX: 0, dampingY: 0,
    qiDelta: -QI_COST, qiCost: QI_COST, soundCues: EMPTY, soundFrame: null, cues: EMPTY,
    casterOnly: false, cutInActive: false, cutInStart: false, cutInEnd: false, shine: 16777215,
    shadow: false, bodyWarm: false, hitFrames: EMPTY_HITS, lastHitFrame: null, hitCount: 0,
    isAllowBeHit: true, isBisha: true, ended: false,
  });
}

export function stepDidalaBishaUp(pack, s, {
  animation = true, worldRan = true, constrainedX = s?.x, paused = false,
} = {}) {
  if (!live.has(s) || !isOriginalDidalaBishaUp(pack) || owners.get(s) !== pack)
    throw new TypeError("Expected original Didala bisha-up clock");
  // Never re-emit the entry -100 charge from any step result (prevents double Qi spend on a held state).
  const still = () => s.qiDelta === 0 ? s : own(pack, {
    ...s, qiDelta: 0, qiCost: 0, soundCues: EMPTY, soundFrame: null, cues: EMPTY, cutInStart: false, cutInEnd: false,
  });
  if (paused || s.pose !== "attack" || s.ended) return still();
  // Lane freezes world during cut-in (worldRan=false); just like stepChadUpperBisha, casterOnly advances
  // through EffectCtrl's justRenderAnimate target while world position stays fixed.
  if (!worldRan && !s.casterOnly) return still();
  if (worldRan && !Number.isFinite(constrainedX)) throw new TypeError("Invalid stage clamp");
  const x = worldRan ? constrainedX : s.x;
  if (!animation) return own(pack, {
    ...s, x, vecX: 0, vecY: 0, qiDelta: 0, qiCost: 0, soundCues: EMPTY, soundFrame: null, cues: EMPTY,
    cutInStart: false, cutInEnd: false,
  });
  const frame = s.frame + 1;
  if (frame >= IDLE_FRAME) return own(pack, {
    ...s, x, frame: 1, pose: "idle", phase: "idle", actionLabel: "站立", actionState: 0,
    vecX: 0, vecY: 0, dampingX: 0, dampingY: 0, qiDelta: 0, qiCost: 0,
    soundCues: EMPTY, soundFrame: null, cues: EMPTY, casterOnly: false, cutInActive: false,
    cutInStart: false, cutInEnd: false, shine: null, shadow: false, bodyWarm: false, ended: true,
  });
  return own(pack, {
    ...s, ...frameFields(frame, true), x, y: s.y, pose: "attack", actionLabel: "上必杀",
    vecX: 0, vecY: 0, ended: false,
  });
}

export function readDidalaBishaUpHitVO(pack, s) {
  if (!live.has(s) || !isOriginalDidalaBishaUp(pack) || owners.get(s) !== pack ||
      s.pose !== "attack" || s.casterOnly || s.ended) return null;
  // FighterHitModel.getHitVOByDisplayName strips "atm" from instance name to the defineAction key.
  const label = pack.attackLabel(s.frame);
  if (label === "sbs1atm") return HIT.sbs1;
  if (label === "sbsatm") return HIT.sbs;
  return null;
}

function isRect(v) {
  return !!v && typeof v === "object" &&
    (["x", "y", "width", "height"].every(k => Number.isFinite(v[k])) ||
     ["left", "top", "right", "bottom"].every(k => Number.isFinite(v[k])));
}

function toEdges(r) {
  if (!r || typeof r !== "object") return null;
  const left = Number.isFinite(r.left) ? r.left : r.x;
  const top = Number.isFinite(r.top) ? r.top : r.y;
  const right = Number.isFinite(r.right) ? r.right : left + r.width;
  const bottom = Number.isFinite(r.bottom) ? r.bottom : top + r.height;
  if (![left, top, right, bottom].every(Number.isFinite) || right < left || bottom < top) return null;
  return { left, top, right, bottom };
}

// Anti-repeat source basis (no per-attacker once-set exists in the original):
// GameMainLogicCtrler.checkHit only passes target.getBodyArea() when target.isAllowBeHit is true, and
// FighterMain.beHit also returns early on !isAllowBeHit. doHurt sets _beHitGap=4 for both hurtTypes
// (steel hurt's gap=10 is bypassed because isBisha() routes to doHurt), and renderBeHitGap() decrements
// it by 1 at the start of each renderAnimate tick, setting isAllowBeHit=true when it reaches 0 — even
// while _hurtHoldFrame (27 for hurtTime 800) is still counting down. Thus a target staying in the box
// can be hit on the hit frame and every 4 animation ticks thereafter (e.g. 622,626,630,634,638,642,646
// inside F622–649), never every frame and never capped at one hit per window. Module cooldown uses
// bisha frame distance (frames advance 1 per animation tick in F622–662, so non-animation outer ticks
// never shorten it), and lane-maintained victim hitGap/isAllowBeHit are honored when victim `b` is passed.
export function sampleDidalaBishaUp(pack, a, b, targetBody, options = {}) {
  const s = isDidalaBishaUpClock(a?.didalaBishaUp) ? a.didalaBishaUp : a;
  const vo = readDidalaBishaUpHitVO(pack, s);
  if (!vo) return null;
  if (a !== s && a.frame !== s.frame) return null;

  let victim = null, body = targetBody, opts = options && typeof options === "object" ? options : {};
  if (isRect(b) && !isRect(targetBody)) {
    body = b;
    if (targetBody && typeof targetBody === "object") opts = targetBody;
  } else {
    victim = b && typeof b === "object" ? b : null;
  }
  if (victim && (victim.alive === false || victim.isAllowBeHit === false ||
      victim.canBeHit === false || (victim.hitGap ?? 0) > 0)) return null;

  const targetKey = opts.targetKey ?? victim?.slot ?? victim?.id ?? "target";
  const last = s.hitFrames?.[targetKey];
  if (last != null && s.frame - last < BE_HIT_GAP) return null;
  const dedupeKey = `${s.frame}:${vo.id}:${targetKey}`;
  if (opts.hitSet?.has(dedupeKey)) return null;

  const x = a !== s && Number.isFinite(a.x) ? a.x : s.x;
  const y = a !== s && Number.isFinite(a.y) ? a.y : s.y;
  const facing = a !== s && [1, -1].includes(a.facing) ? a.facing : s.facing;
  const area = pack.attackArea(s.frame, x, y, facing);
  const areaEdges = area && { left: area.x, top: area.y, right: area.x + area.width, bottom: area.y + area.height };
  const rect = stockSecondJIntersection(areaEdges, toEdges(body));
  if (!rect) return null;

  const result = F({
    hitVO: vo, rect, sourceFrame: s.frame, frame: s.frame, targetKey, dedupeKey,
    hitGap: BE_HIT_GAP, hurtHold: vo.hurtType === 0 ? SBS1_HURT_HOLD : null,
    attackerQiGain: 0, bishaUp: true,
  });
  samples.set(result, { pack, sourceFrame: s.frame, targetKey, dedupeKey });
  return result;
}

// Record a landed contact once so subsequent sample() calls observe the 4-tick _beHitGap cooldown.
// Idempotent per sample receipt; returns a new owned clock (or actor carrying it) without mutating inputs.
export function recordDidalaBishaUpHit(pack, target, sample, { hitSet } = {}) {
  const meta = samples.get(sample);
  if (!meta || meta.pack !== pack) throw new TypeError("Unowned Didala bisha-up sample");
  const isActor = isDidalaBishaUpClock(target?.didalaBishaUp);
  const s = isActor ? target.didalaBishaUp : target;
  if (!live.has(s) || owners.get(s) !== pack) throw new TypeError("Expected original Didala bisha-up target");
  hitSet?.add(meta.dedupeKey);
  if (consumedSamples.has(sample)) return target;
  consumedSamples.add(sample);
  const nextS = own(pack, {
    ...s, hitFrames: F({ ...(s.hitFrames ?? {}), [meta.targetKey]: meta.sourceFrame }),
    lastHitFrame: meta.sourceFrame, hitCount: (s.hitCount ?? 0) + 1, qiDelta: 0,
  });
  if (!isActor) return nextS;
  return {
    ...target, didalaBishaUp: nextS, hitFrames: nextS.hitFrames, lastHitFrame: nextS.lastHitFrame,
    hitCount: nextS.hitCount, qiDelta: 0,
  };
}
