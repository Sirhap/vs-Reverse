import {isOriginalNarutoZhao3} from "./original-naruto-zhao3.mjs";
import {ownsCpuNarutoZhao3} from "./stock-cpu-naruto-zhao3.mjs";
import {sampleNarutoTrainingThrow1} from "./stock-naruto-training-throw1.mjs";
import {stockFighterHpLimit} from "./stock-fighter-life.mjs";
// First-form grounded guard: Naruto against Ichigo k1/k2, or Ichigo against Naruto k1.
// Sources: FighterMcCtrler.render, setDefenseAction, renderDefenseAnimate,
// checkDefDirect, doDefenseHit, doBreakDefense; FighterMain energy/qi;
// GameMainLogicCtrler's post-animation strict intersection; binary #737/#642.

import { readStockFirstJFrame, readStockFirstJHitVO } from "./stock-first-j.mjs";

const twips = 20;
const fixed = 65536;
function marker([a, d, x, y], [oa, od, ox, oy]) {
  return Object.freeze({
    x: (ox + oa * x / fixed) / twips,
    y: (oy + od * y / fixed) / twips,
    width: (1319 * a * oa) / (fixed * fixed * twips),
    height: (810 * d * od) / (fixed * fixed * twips),
  });
}
// Karin's original F2 has small off-diagonal terms; retain the transformed
// four-corner bounds rather than treating her BDMN as an axis-aligned scale.
function affineMarker(inner,outer){
  const apply=([a,b,c,d,tx,ty],[x,y])=>[(a*x+c*y)/fixed+tx,(b*x+d*y)/fixed+ty];
  const pts=[[0,0],[1319,0],[0,810],[1319,810]].map(q=>apply(outer,apply(inner,q)));
  const xx=pts.map(q=>q[0]/twips),yy=pts.map(q=>q[1]/twips),x=Math.min(...xx),y=Math.min(...yy);
  return Object.freeze({x,y,width:Math.max(...xx)-x,height:Math.max(...yy)-y});
}
const ICHIGO_OUTER = [65536, 65536, 20, -479];
const NARUTO_OUTER = [65536, 65582, -13, -478];
const NARUTO_GUARD_BODY = marker([27927, 84608, -295, -537], NARUTO_OUTER);
const GUARD_START = 1015;
const GUARD_LAST = 1018;
const RECOVER = 1021;
export const NARUTO_GUARD_ACTOR_SYMBOL = 737;
export const NARUTO_GUARD_POSES = Object.freeze({
  1015: 594, 1016: 594, 1017: 596, 1018: 596, 1021: 594,
});
const NARUTO_GUARD_PROFILE = Object.freeze({
  fighterId: "naruto", actorSymbol: NARUTO_GUARD_ACTOR_SYMBOL, defenseType: 1, speed: 8,
  start: GUARD_START, hold: GUARD_LAST, recovery: RECOVER, body: NARUTO_GUARD_BODY,
});
// Canonical #642 F753–F756 and F759 have the same bdmn placement
// (sprite #16, inner shape #15). Parent F2 "mc" registration is unchanged.
export const ICHIGO_GUARD_PROFILE = Object.freeze({
  fighterId: "ichigo", actorSymbol: 642, defenseType: 0, speed: 6, start: 753, hold: 756, recovery: 759,
  body: marker([23976, 67456, 74, -385], ICHIGO_OUTER),
});
// Original transformed #1168 F802–805/F809, same persistent #643 marker.
export const ICHIGO_WANJIE_GUARD_PROFILE=Object.freeze({fighterId:"ichigo_wanjie",actorSymbol:1168,defenseType:0,speed:12,start:802,hold:805,recovery:809,body:marker([27927,67456,-185,-385],[65536,65536,-10,-486])});
// Original Chad F2 #541: inner #4 rectangle and outer mc registration.
export const CHAD_GUARD_PROFILE=Object.freeze({fighterId:"chad",actorSymbol:541,defenseType:1,speed:6,start:835,hold:838,recovery:841,
  body:marker([27927,67456,-185,-385],[65536,65536,-10,-485])});
// Original Yin F2/#435 defenseType=0, native F923/F926/F929.
// Ordinary Toushirou F2/#612, signed reactions F849–855; source defenseType0.
export const TOUSHIROU_GUARD_PROFILE=Object.freeze({fighterId:"toushirou",actorSymbol:612,defenseType:0,speed:8,start:849,hold:852,recovery:855,body:marker([26463,72356,-315,-416],[65536,65582,-10,-469])});
export const YIN_GUARD_PROFILE=Object.freeze({fighterId:"yin",actorSymbol:435,defenseType:0,speed:10,start:923,hold:926,recovery:929,body:marker([21529,72356,-66,-416],[65536,65536,-11,-474])});
// Original Ikkaku F2/#437 defenseType=0, native F835/F838/F842.
export const IKKAKU_GUARD_PROFILE=Object.freeze({fighterId:"ikkaku",actorSymbol:437,defenseType:0,speed:11,start:835,hold:838,recovery:842,body:marker([30393,67456,-285,-385],[65536,65582,-13,-478])});
// Ordinary F2/#373, defenseType=1 and persistent #12 BDMN.
export const ULQUIORRA_GUARD_PROFILE=Object.freeze({fighterId:"ulquiorra",actorSymbol:373,defenseType:1,speed:12,start:816,hold:819,recovery:822,body:marker([30392,72356,-405,-416],[65536,65536,-10,-485])});
// Ordinary F2, sprite #548. Alternate forms have separate profiles.
export const SASUKE_GUARD_PROFILE = Object.freeze({fighterId:"sasuke",actorSymbol:548,defenseType:0,speed:8,start:780,hold:783,recovery:786,body:marker([21529,89026,-216,-638],[65536,65582,-11,-454])});
// Signed original Arcade encounter roots and BDMN transforms (base F2, not transformed actors).
export const ARCADE_ENEMY_GUARD_PROFILES = Object.freeze({
  sasuke:SASUKE_GUARD_PROFILE,
  sakura:Object.freeze({fighterId:"sakura",actorSymbol:629,defenseType:1,speed:6,start:908,hold:911,recovery:915,
    body:marker([21529,72356,-216,-416],[65536,65582,-11,-464])}),
  gaara:Object.freeze({fighterId:"gaara",actorSymbol:500,defenseType:1,speed:8,start:981,hold:984,recovery:988,
    body:marker([18060,68300,-216,-356],[65536,65582,-10,-455])}),
  temari:Object.freeze({fighterId:"temari",actorSymbol:505,defenseType:1,speed:9,start:954,hold:957,recovery:960,
    body:marker([21528,80700,-196,-517],[65536,65536,-51,-464])}),
  juggo:Object.freeze({fighterId:"juggo",actorSymbol:505,defenseType:1,speed:7,start:1061,hold:1064,recovery:1068,
    body:marker([22003,90467,-226,-658],[65536,65582,-13,-478])}),
  itachi:Object.freeze({fighterId:"itachi",actorSymbol:566,defenseType:1,speed:10,start:950,hold:953,recovery:956,
    body:marker([27849,89120,-251,-622],[65628,65628,8,-465])}),
  karin:Object.freeze({fighterId:"karin",actorSymbol:425,defenseType:1,speed:10,start:965,hold:968,recovery:972,
    body:affineMarker([34310,0,0,84736,-330,-599],[65536,-4,4,65536,-17,-444])}),
  pain:Object.freeze({fighterId:"pain",actorSymbol:622,defenseType:1,speed:10,start:1133,hold:1136,recovery:1139,
    body:marker([21673,89604,-232,-627],[65628,65628,8,-455])}),
  konan:Object.freeze({fighterId:"konan",actorSymbol:561,defenseType:1,speed:10,start:928,hold:931,recovery:934,
    body:marker([28581,121791,-331,-1043],[47078,47078,-8,-312])}),
  naruto_xianren:Object.freeze({fighterId:"naruto_xianren",actorSymbol:539,defenseType:1,speed:9,start:1073,hold:1076,recovery:1079,
    body:marker([27927,84610,-295,-537],[65536,65544,0,-480]),absentBodyFrames:Object.freeze([1073])}),
  jiraiya:Object.freeze({fighterId:"jiraiya",actorSymbol:371,defenseType:1,speed:10,start:984,hold:987,recovery:992,
    body:marker([42591,119662,-330,-980],[47114,49323,-13,-338])}),
  orochimaru:Object.freeze({fighterId:"orochimaru",actorSymbol:559,defenseType:1,speed:10,start:1004,hold:1007,recovery:1010,
    body:marker([20561,111088,-195,-901],[58248,58289,-10,-429])}),
  lee: Object.freeze({fighterId:"lee",actorSymbol:472,defenseType:1,speed:10,start:969,hold:972,recovery:975,
    body:marker([21529,90738,-216,-638],[57943,56692,18,-401])}),
  kakashi: Object.freeze({fighterId:"kakashi",actorSymbol:642,defenseType:1,speed:10,start:1140,hold:1143,recovery:1147,
    body:marker([22269,59727,-236,-275],[65536,65536,-11,-464])}),
});
// #952 true transformed Rukia guard uses the persistent F869 BDMN matrix.
export const RUKIA_SHIKAI_GUARD_PROFILE = Object.freeze({
  fighterId:"rukia",actorSymbol:952,defenseType:0,speed:9,start:926,hold:929,recovery:932,
  body:marker([21528,72356,-66,-416],[65536,65536,-11,-474]),
});
export const SASUKE_ZY_GUARD_PROFILE=Object.freeze({fighterId:"sasuke_zy",actorSymbol:966,defenseType:1,speed:10,start:793,hold:796,recovery:799,body:marker([21529,63785,-191,-310],[63817,63817,-46,-459])});
export const SASUKE_XZ_GUARD_PROFILE=Object.freeze({fighterId:"sasuke_xz",actorSymbol:602,defenseType:1,speed:12,start:1294,hold:1297,recovery:1300,body:marker([21529,89026,-216,-638],[65536,65582,-11,-454])});
export const RENJI_GUARD_PROFILE=Object.freeze({fighterId:"renji",actorSymbol:696,defenseType:0,speed:8,start:1017,hold:1020,recovery:1023,body:marker([20561,72356,-175,-416],[65536,65582,-10,-469])});
export const NARUTO_ONE_TAIL_GUARD_PROFILE=Object.freeze({fighterId:"naruto",actorSymbol:1302,defenseType:1,speed:10,start:777,hold:780,recovery:784,body:marker([39537,43076,-378,-22],[65536,65536,-15,-486])});
export const NARUTO_FOUR_TAIL_GUARD_PROFILE=Object.freeze({fighterId:"naruto",actorSymbol:1858,defenseType:1,speed:10,start:916,hold:919,recovery:922,body:marker([30447,43076,-194,-22],[65536,65536,-15,-486])});
export const URYUU_GUARD_PROFILE=Object.freeze({fighterId:"uryuu",actorSymbol:387,defenseType:1,speed:10,start:961,hold:964,recovery:967,body:marker([20561,72356,-175,-416],[65536,65582,-10,-469])});
export const KENPACHI_GUARD_PROFILE=Object.freeze({fighterId:"kenpachi",actorSymbol:503,defenseType:0,speed:10,start:1036,hold:1039,recovery:1043,body:marker([26443,101731,-281,-797],[65536,65582,-13,-478])});
// Both legal hosts enter the same #729 timeline (F3, defenseType0).
export const NEIXU_GUARD_PROFILE=Object.freeze({fighterId:"ichigo_neixu",actorSymbol:729,defenseType:0,speed:9,start:1014,hold:1017,recovery:1020,body:marker([26472,72356,-215,-416],ICHIGO_OUTER)});
export const ZERO_NEIXU_GUARD_PROFILE=Object.freeze({...NEIXU_GUARD_PROFILE,fighterId:"ichigo_zero"});
export const DIDALA_GUARD_PROFILE=Object.freeze({fighterId:"didala",actorSymbol:524,defenseType:1,speed:10,start:883,hold:886,recovery:890,body:marker([30392,72356,-275,-416],[65536,65582,-13,-478])});
// Ordinary Kenshin #618, original F828–831 / F837, defenseType 0.
export const KENSHIN_GUARD_PROFILE=Object.freeze({fighterId:"kenshin",actorSymbol:618,defenseType:0,speed:12,start:828,hold:831,recovery:837,body:marker([26463,72356,-315,-416],[65536,65582,-10,-469])});
const isKnownProfile = profile => profile===KENSHIN_GUARD_PROFILE|| profile===TOUSHIROU_GUARD_PROFILE||profile===YIN_GUARD_PROFILE||profile===IKKAKU_GUARD_PROFILE|| profile===DIDALA_GUARD_PROFILE||profile===KENPACHI_GUARD_PROFILE||profile===NEIXU_GUARD_PROFILE||profile===ZERO_NEIXU_GUARD_PROFILE|| profile===URYUU_GUARD_PROFILE|| profile===SASUKE_ZY_GUARD_PROFILE||profile===SASUKE_XZ_GUARD_PROFILE||profile===NARUTO_ONE_TAIL_GUARD_PROFILE||profile===NARUTO_FOUR_TAIL_GUARD_PROFILE|| profile===SASUKE_GUARD_PROFILE || profile === NARUTO_GUARD_PROFILE || profile === ICHIGO_GUARD_PROFILE ||
  profile===ICHIGO_WANJIE_GUARD_PROFILE||profile===RENJI_GUARD_PROFILE||profile===CHAD_GUARD_PROFILE||profile===ULQUIORRA_GUARD_PROFILE||profile===RUKIA_SHIKAI_GUARD_PROFILE||Object.values(ARCADE_ENEMY_GUARD_PROFILES).includes(profile);
export function isStockArcadeEnemyGuard(actor){
  const p=ARCADE_ENEMY_GUARD_PROFILES[actor?.id];
  return !!p&&(p!==SASUKE_GUARD_PROFILE||actor.slot==="p2"&&actor.actorSymbol===p.actorSymbol)&&actor.guardProfile===p&&actor.active==="guard"&&actor.actionState===20&&
    (actor.pose==="guard"&&actor.frame>=p.start&&actor.frame<=p.hold||actor.pose==="guard-recovery"&&actor.frame===p.recovery);
}

export function readStockGuardBody(frame, profile = NARUTO_GUARD_PROFILE) {
  return isKnownProfile(profile) && !profile.absentBodyFrames?.includes(frame) && (isGuardFrame(frame, profile) || frame === profile.recovery) ? profile.body : null;
}

const hit = (id, label, frames, power, hitx, hurtTime, matrix) => Object.freeze({
  id, label, frames: Object.freeze(frames), hitType: 1, power, hitx, hity: 0,
  hurtTime, hurtType: 0, isBreakDef: false, checkDirect: true,
  rectangle: marker(matrix, ICHIGO_OUTER),
});
export const ICHIGO_GUARD_ATTACKS = Object.freeze({
  "砍1": hit("k1", "砍1", [131, 132], 40, 3, 300, [62403, 45476, -392, -201]),
  "砍2": hit("k2", "砍2", [148, 149], 50, 2, 400, [66328, 103888, -46, -968]),
});
const NARUTO_GUARD_ATTACKS = Object.freeze({
  "砍1": Object.freeze({
    ...readStockFirstJHitVO("naruto"),
    label: "砍1", frames: Object.freeze([132, 133]), checkDirect: true,
    rectangle: readStockFirstJFrame("naruto", 132).attack,
  }),
});

// Naruto's defenseType=1 remaps type1 to EffectModel defense_2.
// Naruto's type2 attack already selects defense_2 against Ichigo's type0.
export const STOCK_NARUTO_LIGHT_GUARD_FX = Object.freeze({
  effectClass: "XG_fyq", symbolId: 571, soundClass: "snd_def", soundId: 14,
  freezeMs: 50, blendMode: "add", followAttackerFacing: true,
  randomRotation: false, shake: false, shine: false, sourceFrameCount: 10,
  firstVisibleSourceFrame: 1, lastVisibleSourceFrame: 8, removeBeforeSourceFrame: 9,
  sampleRate: 22050, channels: 1, pcmFrames: 13824, seekSamples: 0,
});

const actorId = (actor) => actor?.fighterId ?? actor?.id;
const validDirection = (d) => d === -1 || d === 1;
const guardProfileFor = (actor) => actor.guardProfile ?? NARUTO_GUARD_PROFILE;
const isGuardFrame = (f, profile) => Number.isInteger(f) && f >= profile.start && f <= profile.hold;
const expire = (count) => count > 0 ? count - 1 : count;

const firstIchigoGuardTag=Symbol("Original #642 defense action");
export const hasFirstIchigoGuardGrant=a=>a?.[firstIchigoGuardTag]===true&&a.active==="guard"&&a.id==="ichigo"&&a.slot==="p1"&&a.actorSymbol===642&&a.guardProfile===ICHIGO_GUARD_PROFILE&&a.alive&&a.grounded&&!a.inAir&&!a.defenseHiting&&a.actionState===20&&
 ((a.pose==="guard"&&isGuardFrame(a.frame,ICHIGO_GUARD_PROFILE))||(a.pose==="guard-recovery"&&a.frame===ICHIGO_GUARD_PROFILE.recovery));
export const clearFirstIchigoGuard=()=>({defenseActive:false,isDefensing:false,defending:false,defenseHiting:false,defenseHold:0,defenseHit:null});
export function createStockGuard(actor, {
  freshIdle = false, energy = actor?.energy ?? 100, profile = NARUTO_GUARD_PROFILE,
} = {}) {
  // Original #952 serves two FighterVOs: transformed Gigai retains rukia,
  // independent Shijie retains rukia_shijie. They share only this source profile.
  const id=actorId(actor),sameRukiaRoot=profile===RUKIA_SHIKAI_GUARD_PROFILE&&id==="rukia_shijie";
  if (!isKnownProfile(profile) ||
      (id!==profile.fighterId&&!sameRukiaRoot) ||
      (actor.actorSymbol != null && actor.actorSymbol !== profile.actorSymbol) ||
      !validDirection(actor.facing) || !Number.isFinite(actor.x) || !Number.isFinite(actor.y) ||
      !Number.isFinite(energy) || energy < 0) throw new TypeError("expected matching first-form guard snapshot and profile");
  return {
    x: actor.x, y: actor.y, facing: actor.facing,
    vecX: actor.vecX ?? 0, vecY: actor.vecY ?? 0,
    dampingX: actor.dampingX ?? 0, dampingY: actor.dampingY ?? 0,
    ...(profile === NARUTO_GUARD_PROFILE ? {} : { guardProfile: profile }),
    actorSymbol: profile.actorSymbol, fighterId: id, id,
    grounded: actor.grounded ?? true,
    alive: actor.alive ?? true, isTouchSide: actor.isTouchSide ?? false,
    hp: actor.hp ?? 1000, hpMax: actor.hpMax ?? 1000, qi: actor.qi ?? 0,
    allowLoseHP: actor.allowLoseHP ?? true, defenseRate: 1, flatDefense: 0,
    energyMax: profile===URYUU_GUARD_PROFILE?150:100, energy, energyOverLoad: actor.energyOverLoad ?? false,
    energyCooldown: actor.energyCooldown ?? 0, pose: actor.pose === "walk" ? "walk" : "idle",
    frame: actor.pose === "walk" ? actor.frame : 1, actionLabel: actor.pose === "walk" ? "走" : "站立",
    actionState: 0, defenseType: profile.defenseType, defenseActive: false, isDefensing: false, defenseHiting: false,
    justDefenseFrames: freshIdle ? 6 : 0, defenseDelay: 0, guardAdvance: 0,
    recoveryDelay: 0, defenseHold: 0, hitGap: 0, canBeHit: true, defenseHit: null,
  };
}

function enterGuard(s, facing, forceActive = false) {
  return { ...s, ...(guardProfileFor(s)===ICHIGO_GUARD_PROFILE?{[firstIchigoGuardTag]:true}:{}),facing, pose: "guard", frame: guardProfileFor(s).start, actionLabel: "防御", actionState: 20,
    defenseDelay: 1, guardAdvance: 3, isDefensing: forceActive ? s.isDefensing : true,
    defenseActive: forceActive || s.justDefenseFrames > 0 };
}
function enterIdle(s) {
  return { ...s, pose: "idle", frame: 1, actionState: 0, actionLabel: "站立",
    vecX: 0, vecY: 0, dampingX: 0, dampingY: 0,
    justDefenseFrames: 6, defenseDelay: 0, guardAdvance: 0, recoveryDelay: 0,
    defenseActive: false, isDefensing: false, defenseHiting: false, defenseHit: null };
}

// One eligible 60 Hz controller poll, after the stage and old velocities.
// Earlier landed actions must set preempted; this lane does not run them.
export function pollStockGuard(state, input = {}, {
  enabled = true, preempted = false, defenseGranted = true, speedPlusDefault = 0.5,
} = {}) {
  let s = { ...state, justDefenseFrames: expire(state.justDefenseFrames) };
  if (!s.alive || !s.grounded || preempted) return s;
  const facing = Number(Boolean(input.right)) - Number(Boolean(input.left));
  if (s.defenseHiting) {
    return facing && facing !== s.facing ? enterGuard(s, facing, true) : s;
  }
  if (!enabled) return s.pose === "guard" ? enterIdle(s) : s;
  if (input.down && defenseGranted && (s.pose === "idle" || s.pose === "walk")) {
    // doDefense() writes dampingPercent(1,1), not a new velocity. Primary
    // movement already occurred on this wall, and decays on later walls.
    const d = guardProfileFor(s).speed * speedPlusDefault * 2;
    s = enterGuard({ ...s, dampingX: d, dampingY: d }, s.facing);
  }
  if (s.isDefensing && facing && s.facing !== facing) s = enterGuard(s, facing);
  return s;
}

/** FighterMain.renderEnergy, one actual 30Hz actor callback. */
export function stepStockGuardEnergyAnimation(s) {
  if (s.energyCooldown > 0) return { ...s, energyCooldown: s.energyCooldown - 1 };
  if (!(s.energy < s.energyMax)) return s;
  if (s.energyOverLoad) {
    const energy = s.energy + 0.6;
    return { ...s, energy, energyOverLoad: !(energy > 30) };
  }
  return { ...s, energy: s.energy + (s.actionState === 20 ? 0.8 : [10,11,12,13].includes(s.actionState) ? 1.1 : 2) };
}

// One actual 30 Hz fighter callback, before evaluating pair contacts.
export function stepStockGuardAnimation(state, input = {}, { enabled = true } = {}) {
  if (!state.alive) return state;
  let s = stepStockGuardEnergyAnimation(state);
  if (s.hitGap > 0) {
    const hitGap = s.hitGap - 1;
    s = { ...s, hitGap, canBeHit: hitGap <= 0 || s.canBeHit };
  }
  if (s.pose === "guard-recovery") {
    if (s.recoveryDelay <= 0) return enterIdle(s);
    s = { ...s, recoveryDelay: s.recoveryDelay - 1 };
    if (s.defenseHiting && s.defenseHold > 0) return { ...s, defenseHold: s.defenseHold - 1 };
    if (s.defenseHiting && s.vecX === 0) return { ...s, defenseHiting: false };
    return s;
  }
  if (s.pose !== "guard") return s;
  if (s.guardAdvance > 0) s = { ...s, frame: s.frame + 1, guardAdvance: s.guardAdvance - 1 };
  if (s.defenseHiting) {
    // Hold is counted on animator, not by absolute world time. Clearing can
    // happen on callback AFTER the count reaches zero, once raw X is zero.
    if (s.defenseHold > 0) return { ...s, defenseHold: s.defenseHold - 1 };
    if (s.vecX !== 0) return s;
    s = { ...s, defenseHiting: false };
  }
  if (!s.isDefensing) return s;
  const before = s.defenseDelay;
  s = { ...s, defenseDelay: before - 1 };
  if (before > 0) return s;
  if (enabled && input.down) return { ...s, defenseActive: true };
  if (s.defenseDelay > -5) return s;
  // _isDefense remains sticky during recovery. Only idle() clears it.
  return { ...s, pose: "guard-recovery", frame: guardProfileFor(s).recovery, actionLabel: "防御恢复",
    guardAdvance: 0, isDefensing: false, recoveryDelay: 1 };
}

/** True for source's rear-hit exclusion, not simply "different facing". */
export function stockGuardRearHit(victim, owner) {
  if (victim.x < owner.x - 5) return victim.facing < 0 && owner.facing < 0;
  if (victim.x > owner.x + 5) return victim.facing > 0 && owner.facing > 0;
  return false;
}

function worldRect(rect, actor) {
  const x = actor.x + (actor.facing === 1 ? rect.x : -rect.x - rect.width);
  const y = actor.y + rect.y;
  return [x, y, x + rect.width, y + rect.height];
}
function positiveIntersection(a, b) {
  const x = Math.max(a[0], b[0]), y = Math.max(a[1], b[1]);
  const width = Math.min(a[2], b[2]) - x, height = Math.min(a[3], b[3]) - y;
  return width > 0 && height > 0 ? Object.freeze({ x, y, width, height }) : null;
}

// A zero-HP fighter can remain alive only after the second (break) chip.
// Immutable actor copies retain their life identity, but a new round cannot reuse its receipt.
const guardLife = Symbol("Ichigo fighter life");
export const newIchigoGuardLife = () => ({ [guardLife]: Symbol() });
const survivingBreaks = new WeakMap();
export const isZeroHpGuardSurvivor = actor => actor?.alive === true && actor.hp === 0 &&
  actor.slot === "p1" && actorId(actor) === "ichigo" && actor[guardLife] !== undefined &&
  survivingBreaks.get(actor.zeroHpGuardBreak) === actor[guardLife];

// Bind the real #737 second-debit receipt to this exact single-round life.
export function recordZhao3ZeroHpBreak(pack,attacker,victim,c){
  if(!isOriginalNarutoZhao3(pack)||!ownsCpuNarutoZhao3(attacker.zhao3State)||
     attacker.zhao3State.phase!=="zhao3"||attacker.zhao3State.frame!==attacker.frame||
     !c.hitVO||pack.frame(attacker.frame)?.hit!==c.hitVO||victim[guardLife]===undefined||
     victim.slot!=="p1"||victim.id!=="ichigo"||!victim.alive||victim.active!=="guard"||victim.defenseActive!==true||
     stockGuardRearHit(victim,attacker)||c.kind!=="break"||c.hpAfter!==0||c.hpBefore!==victim.hp||
     c.chip!==c.hitVO.power*.05||c.extraChip!==c.hitVO.power*.1||!(victim.energy>=0&&victim.energy<c.hitVO.power/5)||
     !(victim.hp>c.chip&&victim.hp<=c.chip+c.extraChip))return false;
  survivingBreaks.set(c,victim[guardLife]);return true;
}

// Original beHit applies owner recoil before choosing ordinary hurt/guard/steel.
export function stockHitWallRecoil(attacker,victim,hitVO,speedPlusDefault=.5){
  return victim.isTouchSide&&Math.abs(victim.x-attacker.x)<100?Object.freeze({
    x:Math.max(-20,Math.min(20,-hitVO.hitx*attacker.facing*1.4)),y:0,dampingX:.3*speedPlusDefault*6,
  }):null;
}
// Shared source doDefenseHit: subtract the initial chip before stamina and
// the break's second HP debit. Callers own the live geometry and lethal path.
export function stockLightGuardLoss(power,hp,energy){
 if(![power,hp,energy].every(Number.isFinite)||power<=0||hp<=0||energy<0)return null;
 const chip=power*.05,energyCost=Math.min(Math.trunc(power/5),50),breakGuard=energy<energyCost,extraChip=breakGuard?power*.1:0;
 return Object.freeze({chip,energyCost,breakGuard,extraChip,hpAfter:Math.max(0,hp-chip-extraChip),energyAfter:Math.max(0,energy-energyCost)});
}
// A guarded pose with unready/rear defense still takes the existing normal hit path.
export function resolveStockGuardContact({ animationTick, attacker, victim, speedPlusDefault = 0.5, allowZeroHpBreak = false, allowNarutoJ1FatalChip = false } = {}) {
  if (animationTick !== true || !attacker || !victim) return null;
  const profile = guardProfileFor(victim);
  const narutoGuard = profile === NARUTO_GUARD_PROFILE;
  const throwHit=!narutoGuard&&attacker.actionState===11?sampleNarutoTrainingThrow1(attacker,victim,{animation:animationTick}):null;
  const signedFinish=throwHit?.id==="sh12"?throwHit:null;
  if ((profile!==NARUTO_GUARD_PROFILE&&profile!==ICHIGO_GUARD_PROFILE) ||
      actorId(attacker) !== (narutoGuard ? "ichigo" : "naruto") || actorId(victim) !== profile.fighterId ||
      attacker.actorSymbol !== (narutoGuard ? 642 : 737) || victim.actorSymbol !== profile.actorSymbol ||
      (attacker.actionState !== 10 && !signedFinish) || victim.actionState !== 20 ||
      attacker.grounded !== true || victim.grounded !== true || attacker.alive !== true || victim.alive !== true ||
      attacker.powerRate !== 1 || victim.defenseType !== profile.defenseType || victim.canBeHit !== true ||
      victim.defenseRate !== 1 || victim.flatDefense !== 0 || victim.allowLoseHP !== true ||
      victim.hpMax !== stockFighterHpLimit(victim) || !Number.isFinite(victim.hp) || (victim.hp <= 0 && !isZeroHpGuardSurvivor(victim)) || victim.hp > victim.hpMax ||
      !Number.isFinite(victim.energy) || victim.energy < 0 ||
      ![attacker.x, attacker.y, victim.x, victim.y].every(Number.isFinite) ||
      !validDirection(attacker.facing) || !validDirection(victim.facing)) return null;
  const attacks = narutoGuard ? ICHIGO_GUARD_ATTACKS : NARUTO_GUARD_ATTACKS;
  const attack = signedFinish?.hitVO??(Object.hasOwn(attacks, attacker.actionLabel) ? attacks[attacker.actionLabel] : null);
  const body = readStockGuardBody(victim.frame, profile);
  if (!attack || (!signedFinish&&!attack.frames.includes(attacker.frame)) || !body ||
      !(victim.pose === "guard" && isGuardFrame(victim.frame, profile) && victim.actionLabel === "防御" ||
        victim.pose === "guard-recovery" && victim.frame === profile.recovery && victim.actionLabel === "防御恢复")) return null;
  const hitRect = signedFinish?.hitRect??positiveIntersection(worldRect(attack.rectangle, attacker), worldRect(body, victim));
  if (!hitRect) return null;
  const hitCenter = Object.freeze({ x: hitRect.x + hitRect.width / 2, y: hitRect.y + hitRect.height / 2 });
  const wallRecoil=stockHitWallRecoil(attacker,victim,attack,speedPlusDefault);
  const base = { hitVO: attack, hitRect, hitCenter, wallRecoil,
    attackerQiGain: Math.min(attack.power * 0.17, 15), victimQiGain: Math.min(attack.power * 0.08, 20) };
  if (victim.defenseActive !== true || stockGuardRearHit(victim, attacker)) {
    return Object.freeze({ ...base, kind: "unblocked", reason: victim.defenseActive === true ? "rear" : "startup" });
  }
  const chip = attack.power * 0.05;
  if (victim.hp <= chip) {
    // Mode22 Ichigo: the chip itself dispatches DIE before spending any
    // stamina, then doHurt takes the ordinary grounded J1 death timeline.
    if(narutoGuard){
      // The verified formal local pair: first chip reaches zero *before*
      // stamina accounting or the later break-defence extra debit. Signed
      // guard geometry and a warm current frame are required.
      if(!allowNarutoJ1FatalChip||attacker.slot!=="p1"||victim.slot!=="p2"||attack.id!=="k1"||
        attacker.y!==570||victim.y!==570||attacker.inAir||victim.inAir||
        attacker.isTouchSide||victim.isTouchSide||attacker.cachedBodyFrame!==attacker.frame||
        victim.cachedBodyFrame!==victim.frame)return null;
      return Object.freeze({...base,kind:"unblocked",reason:"lethal-chip",chip,firstChip:chip,energyBefore:victim.energy});
    }
    return Object.freeze({ ...base, kind: "unblocked", reason: "lethal-chip", chip });
  }
  const {energyCost,breakGuard,extraChip}=stockLightGuardLoss(attack.power,victim.hp,victim.energy);
  // Unlike the ordinary chip above, doBreakDefense only clamps HP; it does not dispatch DIE.
  if (victim.hp <= chip + extraChip && (narutoGuard || !allowZeroHpBreak || victim[guardLife] === undefined)) return null;
  const contact = Object.freeze({
    ...base, kind: breakGuard ? "break" : "block", chip, extraChip, energyCost,
    hpBefore: victim.hp, hpAfter: Math.max(0, victim.hp - chip - extraChip),
    energyBefore: victim.energy, energyAfter: Math.max(0, victim.energy - energyCost),
    hitGap: 4, holdAnimation: breakGuard ? 42 : 5,
    vectorX: (breakGuard ? Math.max(5, Math.min(10, attack.hitx)) : attack.hitx) * attacker.facing,
    dampingX: (breakGuard ? 0.1 : 1) * speedPlusDefault * 2,
    guardFx: STOCK_NARUTO_LIGHT_GUARD_FX, effectFacing: attacker.facing,
    // Separate only on actual guard break; never play the normal hit effect.
    breakFx: breakGuard ? Object.freeze({ effectClass: "XG_mfdjx", symbolId: 679,
      soundId: 6, freezeMs: 500, shakeX: 6, shakeMs: 400, facing: victim.facing }) : null,
  });
  if (contact.hpAfter === 0) survivingBreaks.set(contact, victim[guardLife]);
  return contact;
}

/** Apply a routine guard hit only. The break branch needs the hurt host. */
export function applyStockGuardContact(victim, receipt) {
  if (receipt?.kind !== "block" || victim.canBeHit !== true || victim.hp !== receipt.hpBefore ||
      victim.energy !== receipt.energyBefore) return null;
  return {
    ...victim, hp: receipt.hpAfter, energy: receipt.energyAfter,
    qi: Math.min(300, victim.qi + receipt.victimQiGain), energyCooldown: 24,
    defenseHiting: true, defenseHold: receipt.holdAnimation, defenseHit: receipt.hitVO,
    canBeHit: false, hitGap: receipt.hitGap,
    vecX: receipt.vectorX, vecY: 0, dampingX: receipt.dampingX, dampingY: 0,
  };
}
