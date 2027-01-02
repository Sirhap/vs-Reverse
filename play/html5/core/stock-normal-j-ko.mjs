import {isArcadeRenjiSecondRoundEnrollment,qualifyArcadeRenjiSecondGroundK1} from "./stock-arcade-bleach-second-round-enrollment.mjs";
import {readStockArcadeBleachOrdinaryRoundRole,readStockArcadeBleachOrdinaryRoundSource,qualifyStockArcadeBleachOrdinaryGroundK1} from "./stock-arcade-bleach-ordinary-round-role.mjs";
import {readIchigoWanjieFirstJHitVO} from "./stock-ichigo-wanjie-first-j.mjs";
import {readRenjiFirstJHitVO} from "./stock-renji-first-j.mjs";
import {claimMode22SasukeFatal} from "./stock-mode22-sasuke-player.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {claimStockTeamReversedBaseJ} from "./stock-team-ichigo-mirror.mjs";
import {readLeeFirstJHitVO} from "./stock-lee-first-j.mjs";
import {claimStockTeamPlayerCandidateContact} from "./stock-team-player-candidate.mjs";
import {claimStockTeamCandidateContact} from "./stock-training-candidate-lane.mjs";
import {isArcadeNarutoDownShot,isNarutoDownShotActive} from "./stock-arcade-naruto-down-u.mjs";
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {claimArcadeNarutoFatal,isArcadeNarutoPlayer,readArcadeNarutoPlayerJ} from "./stock-arcade-naruto-player.mjs";
import {claimBleachNarutoFatal,claimBleachNarutoLockedHit} from "./stock-arcade-bleach-naruto-strike.mjs";
// Verified ordinary single-mode branch: a source-verified grounded
// normal J1/J2 fatal contact, without trades, guard, super, or airborne victims.
// It does not run movement, the HUD card, the timer, or the existing duel.

import {readArcadeTieredSurface} from "./stock-arcade-tiered-movement.mjs";
import {claimArcadeCandidateHit,ownsArcadeSakuraSkill2MiddleFatalHit,claimArcadeSakuraSkill2LockedFinalHit} from "./stock-arcade-candidate-strike.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {isRoundCandidate,isForestRoundCandidate,isMatchingForestEnrollment} from "./stock-arcade-round-candidate.mjs";
import {isStockArcadeCandidateFirstStage,isStockArcadeNarutoFirstStage,isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import { isZeroHpGuardSurvivor, resolveStockGuardContact } from "./stock-guard.mjs";
import { isGetsugaZeroHpSurvivor } from "./stock-ichigo-ground-u-guard.mjs";
import {resolveStockFirstJContact} from "./stock-first-j.mjs";

const profile = (data) => Object.freeze({ ...data, win: Object.freeze(data.win) });
const fighters = Object.freeze({
  ichigo: profile({
    actorSymbol: 642, hurt: 777, bounce: 805, down: 814, unusedLose: 971,
    hurtShape: Object.freeze([454, 454, 456, 456, 458, 458, 458, 458]),
    bounceShape: 474, downShape: 476, deathVoiceId: 4,
    win: { first: 941, stop: 963, soundFrame: 946, soundId: 535, soundOutPoint: null },
  }),
  naruto: profile({
    actorSymbol: 737, hurt: 1033, bounce: 1061, down: 1070, unusedLose: 1228,
    hurtShape: Object.freeze([598, 598, 600, 600, 602, 602, 602, 602]),
    bounceShape: 607, downShape: 609, deathVoiceId: 1,
    win: { first: 1198, stop: 1220, soundFrame: 1203, soundId: 679, soundOutPoint: 111063 },
  }),
});
// The outer F2 actors are independent; numbers refer to their own SWF namespace.
const candidateFighters = Object.freeze({
  uryuu:profile({actorSymbol:387,heavy:2,hurt:985,hurtShape:Object.freeze([368,368,370,370,370,370,370,370]),bounce:1013,bounceShape:372,down:1022,downShape:376,deathVoiceId:2,win:{first:1149,stop:1176}}),
  renji:profile({actorSymbol:696,heavy:3,hurt:1035,hurtShape:Object.freeze([603,603,605,605,607,607,607,607]),bounce:1063,bounceShape:622,down:1072,downShape:624,deathVoiceId:1,win:{}}),
  chad:profile({actorSymbol:541,heavy:5,hurt:859,hurtShape:Object.freeze([468,468,470,470,472,472,472,472]),bounce:887,bounceShape:485,down:896,downShape:487,deathVoiceId:1,win:{first:1021,stop:1140}}),
  ichigo_zero:profile({actorSymbol:270,heavy:3,hurt:604,hurtShape:Object.freeze([207,207,211,211,213,213,213,213]),bounce:632,bounceShape:228,down:641,downShape:230,deathVoiceId:3,win:{first:767,stop:789}}),
  madara:profile({actorSymbol:906,heavy:4,hurt:935,hurtShape:Object.freeze([762,762,764,764,766,766,764,764]),bounce:963,bounceShape:775,down:972,downShape:777,deathVoiceId:3,win:{first:1114,stop:1148}}),
  pain:profile({actorSymbol:622,heavy:3,hurt:1151,hurtShape:Object.freeze([596,596,597,597,598,598,598,598]),bounce:1179,bounceShape:606,down:1188,downShape:607,deathVoiceId:1,win:{first:1323,stop:1345}}),
  konan:profile({actorSymbol:561,heavy:1,hurt:946,hurtShape:Object.freeze([506,506,508,508,510,510,510,510]),bounce:974,bounceShape:515,down:983,downShape:517,deathVoiceId:1,win:{first:1117,stop:1186}}),
  naruto_xianren:profile({actorSymbol:539,heavy:3,hurt:1091,hurtShape:Object.freeze([482,482,484,484,486,486,486,486]),bounce:1119,bounceShape:499,down:1128,downShape:501,deathVoiceId:null,win:{first:1241,stop:1276}}),
  jiraiya:profile({actorSymbol:371,heavy:4,hurt:1001,hurtShape:Object.freeze([367,367,367,367,367,367,367,367]),bounce:1029,bounceShape:367,down:1038,downShape:367,deathVoiceId:1,win:{first:1198,stop:1220}}),
  orochimaru:profile({actorSymbol:559,heavy:3,hurt:1022,hurtShape:Object.freeze([501,501,503,503,503,503,503,503]),bounce:1050,bounceShape:509,down:1059,downShape:511,deathVoiceId:4,win:{first:1220,stop:1253}}),
  itachi:profile({actorSymbol:566,heavy:4,hurt:968,hurtShape:Object.freeze([520,520,522,522,520,520,520,520]),bounce:996,bounceShape:535,down:1005,downShape:537,deathVoiceId:3,win:{first:1140,stop:1162}}),
  karin:profile({actorSymbol:425,heavy:3,hurt:989,hurtShape:Object.freeze([381,381,383,383,383,383,383,383]),bounce:1018,bounceShape:389,down:1025,downShape:387,deathVoiceId:null,win:{first:1150,stop:1219}}),
  sasuke_xz:profile({actorSymbol:602,heavy:3,hurt:1312,hurtShape:Object.freeze([538,538,540,540,542,542,542,542]),bounce:1340,bounceShape:557,down:1349,downShape:559,deathVoiceId:1,win:{first:1521,stop:1543}}),
  juggo:profile({actorSymbol:505,heavy:5,hurt:1085,hurtShape:Object.freeze([474,474,474,476,476,476,476,476]),bounce:1114,bounceShape:481,down:1121,downShape:483,deathVoiceId:1,win:{first:1258,stop:1280}}),
  gaara:profile({actorSymbol:500,heavy:4,hurt:1005,hurtShape:Object.freeze([474,474,476,476,476,476,476,476]),bounce:1034,bounceShape:478,down:1041,downShape:481,deathVoiceId:1,win:{first:1192,stop:1214}}),
  temari:profile({actorSymbol:505,heavy:3,hurt:978,hurtShape:Object.freeze([429,429,431,431,433,433,433,433]),bounce:1006,bounceShape:446,down:1015,downShape:448,deathVoiceId:1,win:{first:1141,stop:1178}}),
  killerbee:profile({actorSymbol:759,heavy:5,hurt:1018,hurtShape:Object.freeze([700,700,700,702,702,702,702,702]),bounce:1046,bounceShape:709,down:1055,downShape:707,deathVoiceId:null,win:{first:1182,stop:1204}}),
  lee: profile({actorSymbol:472,heavy:3,hurt:987,hurtShape:Object.freeze([443,443,445,445,445,445,445,445]),bounce:1015,bounceShape:447,down:1024,downShape:451,deathVoiceId:1,win:{first:1158,stop:1180}}),
  neji: profile({actorSymbol:539,heavy:3,hurt:962,hurtShape:Object.freeze([495,495,497,497,497,497,497,497]),bounce:990,bounceShape:499,down:999,downShape:503,deathVoiceId:null,win:{first:1158,stop:1172}}),
  kakashi: profile({actorSymbol:642,heavy:3,hurt:1164,hurtShape:Object.freeze([530,530,532,532,534,534,534,534]),bounce:1193,bounceShape:549,down:1200,downShape:551,deathVoiceId:null,win:{first:1329,stop:1351}}),
  sakura: profile({ actorSymbol:629, heavy:2, hurt:932, hurtShape:Object.freeze([538,538,540,540,542,542,542,542]),
    bounce:961,bounceShape:557,down:968,downShape:559,deathVoiceId:null,unusedLose:1127,
    win:{first:1097,stop:1119,soundFrame:1100,soundId:589} }),
  sasuke: profile({ actorSymbol:548, heavy:3, hurt:798, hurtShape:Object.freeze([411,411,413,413,415,415,415,415]),
    bounce:826,bounceShape:428,down:835,downShape:430,deathVoiceId:1,unusedLose:999,
    win:{first:969,stop:991,soundFrame:972,soundId:465} }),
});
const normal = (id, actionLabel, first, last, power, hitType, hitx, hurtTime) =>
  Object.freeze({ id, actionLabel, first, last, power, hitType, hitx, hity: 0, hurtTime, hurtType: 0, isBreakDef: false });
const attacks = Object.freeze({
  ichigo: Object.freeze([
    normal("k1", "砍1", 131, 132, 40, 1, 3, 300),
    normal("k2", "砍2", 148, 149, 50, 1, 2, 400),
  ]),
  naruto: Object.freeze([normal("k1", "砍1", 132, 133, 20, 2, 2, 300)]),
});
const sourceHitKeys = Object.freeze(["id", "power", "hitType", "hitx", "hity", "hurtTime", "hurtType", "isBreakDef"]);

export const STOCK_NORMAL_J_KO_SOURCE = Object.freeze({
  mode: 21,
  fighters,
  // FightUI.playKO/koBack: normal impact vs normal announcer are different
  // sounds. The 500ms gate is source elapsed time, not 30 guessed wall ticks.
  presentation: Object.freeze({
    startCardAfterMs: 500,
    impactArt: "xg_hitover", impactArtId: 217, impactSound: "snd_over_hit", impactSoundId: 2218,
    announcer: "snd_ko", announcerSoundId: 2216, enhancedSoundId: 2217,
    rootSymbol: 194, koCardFirst: 145, koCardComplete: 190,
    timeOverCardFirst: 220, timeOverCardComplete: 263,
    oneFighterZoom: 3.5, normalDeadWinnerDelaySeconds: 2,
  }),
  landing: Object.freeze({
    effect: "xg_hitfloor_low", effectId: 261, sound: "snd_hitfloor_low", soundId: 22,
    shakeY: 2, dampingX: 2, delayField: 2, laterCallbacks: 3,
  }),
});
const field = Object.freeze({ startState: 21, downState: 23, deadState: 30 });
const owned = new WeakSet();
export const ownsStockTeamNormalJKo=(death,resources)=>owned.has(death)&&death.mode===12&&death.teamReadyReceipt===resources?.receipt&&ownsStockTeamReadyReceipt(resources,death.teamReadyReceipt);
export const ownsStockNormalJKo = (state,mode,mission,entry) => owned.has(state)&&state.mode===mode&&
  (!state.candidateEntry||state.mission===mission&&state.candidateEntry===entry&&isRoundCandidate(entry));

function actorProfile(actor) {
  if (!actor || typeof actor.fighterId !== "string" || !Object.hasOwn(fighters, actor.fighterId)) return null;
  const p = fighters[actor.fighterId];
  return p.actorSymbol === actor.actorSymbol ? p : null;
}
function own(state) {
  const value = Object.freeze(state);
  owned.add(value);
  return value;
}
function event(type, body = {}) {
  return Object.freeze({ type, ...body });
}
const result = (state, events = []) => Object.freeze({ state, events: Object.freeze(events) });
const direction = (value) => value === 1 || value === -1;

/**
 * Consume a verified source DIE for this narrow lane, not a zero-HP guess.
 * Feed the pre-contact actor snapshots (DIE dispatch precedes isAlive=false)
 * and an authored ordinary hit receipt. An earlier timeout, settled result,
 * ambiguous pair or held HP lock cannot be overridden by this lane.
 */
export function beginStockNormalJKo(input) {
  const {
    mode, autoEndRoundAble, endLocked, isTimerOver, dieDispatched,
    singleOpposingNormalContact, allowLoseHPBefore, attacker, victim, hit,
  } = input ?? {};
  const pair=mode===12&&ownsStockTeamReadyReceipt(input.teamResources,input.teamResources?.receipt)?input.teamResources.teams.map(t=>t[0].id).join(":"):null;
  const reverse=pair==="naruto:ichigo"&&(attacker?.seat===1&&attacker.fighterId==="naruto"&&victim?.fighterId==="ichigo"||attacker?.seat===2&&attacker.fighterId==="ichigo"&&victim?.fighterId==="naruto");
  const team=pair==="ichigo:naruto"||reverse;
  if ((mode === 20 ? !isStockArcadeNarutoFirstStage(input.mission) : mode !== 21 && mode !== 22&&!team) || autoEndRoundAble !== true || endLocked !== false || isTimerOver !== false ||
      dieDispatched !== true || singleOpposingNormalContact !== true || allowLoseHPBefore !== true) return null;
  const a = actorProfile(attacker);
  const b = actorProfile(victim);
  if (!a || !b || attacker.fighterId === victim.fighterId ||
      (attacker.seat !== 1 && attacker.seat !== 2) || victim.seat !== 3 - attacker.seat ||
      attacker.alive !== true || victim.alive !== true ||
      attacker.grounded !== true || victim.grounded !== true || !direction(attacker.facing) ||
      attacker.actionState !== 10 || !Number.isInteger(attacker.frame)) return null;
  if(team&&(input.teamResources.teams[attacker.seat-1][0].id!==attacker.fighterId||input.teamResources.teams[victim.seat-1][0].id!==victim.fighterId))return null;
  // The Mode22 and Mode12 branches prove the main Xianshi floor, not platform/air deaths.
  if ((mode === 22 || mode === 20 || mode===12) && (attacker.y !== 570 || victim.y !== 570 ||
      !Number.isFinite(attacker.x) || !Number.isFinite(victim.x))) return null;
  const source = attacks[attacker.fighterId].find((row) =>
    row.actionLabel === attacker.actionLabel && row.first <= attacker.frame && attacker.frame <= row.last &&
    sourceHitKeys.every((key) => row[key] === hit?.hitVO?.[key]));
  if (!source || (mode === 22 && source.id !== "k1") || !Number.isFinite(victim.hp) ||
      (victim.hp <= 0 && !(mode === 22 && (isZeroHpGuardSurvivor(victim) || isGetsugaZeroHpSurvivor(victim)))) || victim.hp > source.power ||
      hit.hpBefore !== victim.hp || hit.hpAfter !== 0 || hit.rawDamage !== source.power ||
      hit.hurtVelocity?.x !== source.hitx * attacker.facing || hit.hurtVelocity?.y !== 0) return null;

  if(mode===21&&attacker.fighterId==="ichigo"&&victim.fighterId==="naruto"&&
    victim.active==="guard"&&victim.defenseActive===true&&hit.firstChip!==2)return null;
  if(hit.firstChip!==undefined){
    // Verify actual signed guard intersection and first debit, not an
    // arbitrary 0-HP marker or a second (break-defence) chip.
    if(mode!==21||attacker.seat!==1||victim.seat!==2||attacker.fighterId!=="ichigo"||
      victim.fighterId!=="naruto"||hit.reason!=="lethal-chip"||hit.firstChip!==2)return null;
    const guard=resolveStockGuardContact({animationTick:true,attacker,victim,allowNarutoJ1FatalChip:true});
    if(guard?.firstChip!==hit.firstChip||guard.hitVO!==hit.hitVO||guard.energyBefore!==hit.energyBefore||
      !["x","y","width","height"].every(k=>guard.hitRect[k]===hit.hitRect?.[k]))return null;
  }
  if(reverse&&!claimStockTeamReversedBaseJ(hit,input.teamResources,attacker,victim))return null;
  const issued=team?teamTerminal(input.teamResources,attacker,victim,source.power):{};
  return makeGroundDeath(mode,attacker,victim,source,hit.hurtVelocity,b,reverse?{...issued,teamBaseWinner:attacker.fighterId}:issued);
}

// Both original J1 intersections are sampled before either beHit. In formal
// #642/#737 Xianshi only, the first fatal receipt owns DIE and locks both
// life bars. Re-read geometry from the two pre-contact signed actor snapshots
// rather than treating a fabricated scalar HP or a second DIE as admission.
export function beginStockReciprocalJ1Ko({mode,p1,p2}={}){
  if(![21,22].includes(mode)||p1?.slot!=="p1"||p2?.slot!=="p2"||
    p1.fighterId!=="ichigo"||p2.fighterId!=="naruto"||
    ![p1,p2].every(a=>actorProfile(a)&&a.grounded===true&&!a.inAir&&a.y===570&&
      a.alive===true&&a.hp>0&&a.cachedBodyFrame===a.frame&&!a.isTouchSide&&a.actionLabel==="砍1"))return null;
  const sample=(attacker,victim)=>resolveStockFirstJContact({animationTick:true,attacker,victim});
  const forward=sample(p1,p2),reverse=sample(p2,p1);
  if(!forward||!reverse)return null;
  const seat=forward.hpAfter===0?1:reverse.hpAfter===0?2:0;
  if(!seat)return null;
  const attacker=seat===1?p1:p2,victim=seat===1?p2:p1,hit=seat===1?forward:reverse;
  return makeGroundDeath(mode,{...attacker,seat},{...victim,seat:3-seat},hit.hitVO,hit.hurtVelocity,
    actorProfile(victim),{reciprocalGroundJ:true});
}

// True Mode22 P1 #548 or P2 #737 ordinary-J death. Only the exact signed
// sampled geometry contact may issue one DIE; no structural receipt or TEAM
// qualification can be borrowed into this single-match owner.
export const ownsStockMode22SasukeGroundKo=(death,resources)=>owned.has(death)&&death.mode===22&&death.mode22Resources===resources&&isOriginalMode22SasukePlayerEntry(death.mode22Entry);
const sasukeMode22GroundJ=Object.freeze({
 k1:Object.freeze({label:"砍1",frames:[167,168,169],power:20,hitType:2,hitx:4,hurtTime:300}),
 k2:Object.freeze({label:"砍2",frames:[192,193,198,199],power:30,hitType:2,hitx:6,hurtTime:500}),
 k3:Object.freeze({label:"砍3",frames:[230,231,232],power:80,hitType:6,hitx:8,hurtTime:500})
});
export function beginStockMode22SasukeGroundKo({resources,receipts,entry,attacker,victim,hit}={}){
 const vo=hit?.hitVO,source=attacker?.id==="sasuke"?sasukeMode22GroundJ[vo?.id]:attacker?.id==="naruto"&&vo?.id==="k1"?{label:"砍1",frames:[132,133],power:20,hitType:2,hitx:2,hurtTime:300}:null;
 if(!source||resources?.mode!==22||!ownsStockBattleLoadingReceipts(resources,receipts)||resources.p1.candidate!==entry||!isOriginalMode22SasukePlayerEntry(entry)||
    ![attacker,victim].every(a=>a?.alive===true&&a.grounded===true&&!a.inAir&&a.y===570&&Number.isFinite(a.x)&&a.cachedBodyFrame===a.frame)||
    attacker.slot===victim.slot||!(attacker.slot==="p1"&&attacker.id==="sasuke"&&victim.slot==="p2"&&victim.id==="naruto"||attacker.slot==="p2"&&attacker.id==="naruto"&&victim.slot==="p1"&&victim.id==="sasuke")||
    attacker.actionState!==10||attacker.actionLabel!==source.label||!source.frames.includes(attacker.frame)||
    hit?.kind!=="ko"||hit.attacker!==attacker.slot||hit.target!==victim.slot||hit.sourceFrame!==attacker.frame||vo.power!==source.power||vo.hitType!==source.hitType||vo.hitx!==source.hitx||vo.hity!==0||vo.hurtType!==0||vo.hurtTime!==source.hurtTime||vo.isBreakDef!==false||
    hit.hpBefore!==victim.hp||victim.hp<=0||victim.hp>source.power||hit.hpAfter!==0||hit.rawDamage!==source.power||hit.hurtVelocity?.x!==source.hitx*attacker.facing||hit.hurtVelocity?.y!==0||
    !claimMode22SasukeFatal(hit,resources,entry,attacker,victim))return null;
 const seat=attacker.slot==="p1"?1:2;
 return makeGroundDeath(22,{fighterId:attacker.id,seat},{fighterId:victim.id,seat:3-seat},hit.hitVO,hit.hurtVelocity,candidateFighters[victim.id]??fighters.naruto,
    {mode22Entry:entry,mode22Resources:resources});
}

// GameEndCtrl stores the defeated fighter *inside* DIE. The actual fighter
// then finishes beHit(), and the attacker hit(). Never infer these three
// different quantities from HP loss (overkill is charged at authored power).
function teamTerminal(resources,attacker,victim,power){
 if(![attacker.qi,victim.qi].every(q=>Number.isFinite(q)&&q>=0&&q<=300))return null;
 const after=(before,delta)=>Math.min(300,before+delta);
 return {teamReadyReceipt:resources.receipt,loserQiAtDie:victim.qi,
   loserQiAfter:after(victim.qi,Math.min(20,power*.08)),winnerQiAfter:after(attacker.qi,Math.min(15,power*.17))};
}

// Team candidates never borrow an Arcade mission receipt. Source geometry is
// consumed once from the actual active team slot's own signed ordinary-J wall.
export function beginStockTeamCandidateGroundKo({resources,member,entry,attacker,victim,hit}={}){
 if(!ownsStockTeamReadyReceipt(resources,resources?.receipt)||!resources.teams[1].includes(member)||
    !["chad","sasuke"].includes(entry?.id)||(member.pack.candidate??member.pack.stageTwo)!==entry||
    !isRoundCandidate(entry,member.id)||member.cacheKey!==victim?.teamActorKey||
    resources.teams[0][0].cacheKey!==attacker?.teamActorKey||attacker.id!=="ichigo"||victim.id!==entry.id||
    attacker.slot!=="p1"||victim.slot!=="p2"||attacker.alive!==true||victim.alive!==true||
    ![attacker,victim].every(a=>a.grounded===true&&!a.inAir&&a.y===570&&Number.isFinite(a.x)&&a.cachedBodyFrame===a.frame)||
    attacker.actionState!==10||attacker.actionLabel!=="砍1"||![131,132].includes(attacker.frame)||
    hit?.kind!=="ko"||hit.target!=="p2"||hit.attacker!=="p1"||hit.sourceFrame!==attacker.frame||hit.hpBefore!==victim.hp||victim.hp<=0||hit.hpAfter!==0||
    hit.hitVO?.hurtType!==0||hit.hitVO.hity!==0||hit.hitVO.hitType!==1||hit.hitVO.power<victim.hp||
    hit.hurtVelocity?.x!==hit.hitVO.hitx*attacker.facing||hit.hurtVelocity?.y!==0||
    !claimStockTeamCandidateContact(hit,resources,entry,attacker,victim))return null;
 return makeGroundDeath(12,{fighterId:"ichigo",seat:1},{fighterId:entry.id,seat:2},hit.hitVO,hit.hurtVelocity,candidateFighters[entry.id],
   {...teamTerminal(resources,attacker,victim,hit.hitVO.power),teamMemberKey:member.cacheKey,candidateEntry:entry});
}

// Mode12 reverse candidate death: the source Naruto ordinary marker was
// sampled against the actual signed P1 member's body, not an Arcade mission.
export const supportsTeamPlayerOrdinaryDefeat=id=>["chad","renji","lee","neji","kakashi"].includes(id);
export function beginStockTeamPlayerCandidateGroundKo({resources,member,opponent,entry,attacker,victim,hit}={}){
 if(!ownsStockTeamReadyReceipt(resources,resources?.receipt)||!resources.teams[0].includes(member)||!resources.teams[1].includes(opponent)||
    !supportsTeamPlayerOrdinaryDefeat(entry?.id)||member.pack.stageTwo!==entry||!isForestRoundCandidate(entry,member.id)||
    member.cacheKey!==victim?.teamActorKey||opponent.cacheKey!==attacker?.teamActorKey||opponent.id!=="naruto"||
    attacker.id!=="naruto"||victim.id!==entry.id||attacker.slot!=="p2"||victim.slot!=="p1"||
    attacker.alive!==true||victim.alive!==true||![attacker,victim].every(a=>a.grounded===true&&!a.inAir&&a.y===570&&Number.isFinite(a.x)&&a.cachedBodyFrame===a.frame)||
    attacker.actionState!==10||attacker.actionLabel!=="砍1"||![132,133].includes(attacker.frame)||hit?.kind!=="ko"||
    hit.attacker!=="p2"||hit.target!=="p1"||hit.sourceFrame!==attacker.frame||hit.hpBefore!==victim.hp||victim.hp<=0||
    hit.hpAfter!==0||hit.rawDamage!==20||victim.hp>20||!sourceHitKeys.every(key=>hit.hitVO?.[key]===attacks.naruto[0][key])||
    hit.hurtVelocity?.x!==hit.hitVO.hitx*attacker.facing||hit.hurtVelocity?.y!==0||
    !claimStockTeamPlayerCandidateContact(hit,resources,member,opponent,entry,attacker,victim))return null;
 return makeGroundDeath(12,{fighterId:"naruto",seat:2},{fighterId:entry.id,seat:1},hit.hitVO,hit.hurtVelocity,candidateFighters[entry.id],
    {...teamTerminal(resources,attacker,victim,hit.hitVO.power),teamMemberKey:member.cacheKey,teamCandidateSeat:1,candidateEntry:entry});
}

// Reverse roles: the signed P1 Lee J1 kills native P2 Naruto. Preserve the
// native victim's pose/voice table; P1 owns the strike, not the death art.
export function beginStockTeamLeeVictoryKo({resources,member,opponent,entry,attacker,victim,hit}={}){
 if(!ownsStockTeamReadyReceipt(resources,resources?.receipt)||!resources.teams[0].includes(member)||!resources.teams[1].includes(opponent)||
    member.id!=="lee"||member.pack.stageTwo!==entry||!isForestRoundCandidate(entry,"lee")||opponent.id!=="naruto"||
    attacker?.id!=="lee"||victim?.id!=="naruto"||attacker.slot!=="p1"||victim.slot!=="p2"||attacker.teamActorKey!==member.cacheKey||victim.teamActorKey!==opponent.cacheKey||
    ![attacker,victim].every(a=>a.alive===true&&a.grounded===true&&!a.inAir&&a.y===570&&Number.isFinite(a.x)&&a.cachedBodyFrame===a.frame)||
    attacker.actionState!==10||attacker.actionLabel!=="砍1"||![150,151].includes(attacker.frame)||attacker.candidateJ?.frame!==attacker.frame||
    !hit?.hitVO||hit.hitVO!==readLeeFirstJHitVO(entry.firstJ,attacker.candidateJ)||hit.kind!=="ko"||hit.attacker!=="p1"||hit.target!=="p2"||
    hit.sourceFrame!==attacker.frame||hit.hpBefore!==victim.hp||!(victim.hp>0&&victim.hp<=20)||hit.hpAfter!==0||hit.rawDamage!==20||
    hit.hurtVelocity?.x!==hit.hitVO.hitx*attacker.facing||hit.hurtVelocity?.y!==0||
    !claimStockTeamPlayerCandidateContact(hit,resources,member,opponent,entry,attacker,victim))return null;
 return makeGroundDeath(12,{fighterId:"lee",seat:1},{fighterId:"naruto",seat:2},hit.hitVO,hit.hurtVelocity,fighters.naruto,
    {...teamTerminal(resources,attacker,victim,hit.hitVO.power),teamMemberKey:opponent.cacheKey,teamWinnerEntry:entry});
}

// Candidate admissions are issued ONLY by the matching signed strike; passing a JS hitVO
// and hp==0, or using another roll, never creates a result for these fighters.
export function beginArcadeCandidateGroundKo({mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver,allowLoseHPBefore}={}){
  const forest=isForestRoundCandidate(entry,mission?.p2?.fighter);
  // F323 Type2 rehit during its own F315 ordinary lift. Source DIE does
  // not teleport to ground; prove finite ground return under the same
  // authored hurt-clock before entering the existing grounded death tail.
  if(ownsArcadeSakuraSkill2MiddleFatalHit(hit,mission,entry,victim,attacker)){
    if(forest||resources?.mode!==20||resources.mission!==mission||resources.p2?.candidate!==entry||
      !ownsStockBattleLoadingReceipts(resources,receipts)||!isStockArcadeCandidateFirstStage(mission)||
      autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||allowLoseHPBefore!==true)return null;
    const stage=resources.map.stage,hurt={...victim,vecX:hit.pushX,vecY:-4,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,isApplyG:true};
    let a=hurt;for(let i=0;i<32;i++)a=stepStockJumpPhysics(a,{stage,speedPlus:.5});
    // A still airborne F16 death needs the original separate fly path.
    if(a.inAir||!a.isTouchBottom||!claimArcadeCandidateHit(hit,mission,entry,victim))return null;
    return makeGroundDeath(20,{fighterId:attacker.id,seat:2},{fighterId:victim.id,seat:1},hit.hitVO,
      {x:hit.pushX,y:-4},fighters.ichigo,{mission,candidateEntry:entry,sakuraSkill2Middle:true,sakuraSkill2Cast:attacker.skill2,stage});
  }
  const tiered=[3,4,5,6].includes(mission?.index),floor=tiered?readArcadeTieredSurface(victim,resources?.map):victim?.platformContact;
  const supported=forest&&isMatchingForestEnrollment(mission,entry,resources,receipts)&&floor&&
    (tiered?readArcadeTieredSurface(attacker,resources.map)===floor&&[attacker,victim].every(a=>a?.grounded===true):
      resources.map.stage.floors.includes(floor)&&[attacker,victim].every(a=>a?.platformContact===floor&&a.grounded===true&&a.isTouchBottom===false&&a.inAir===false&&a.y===floor.y&&a.x>floor.xFrom&&a.x<floor.xTo));
  if(!(forest?supported:isStockArcadeCandidateFirstStage(mission)&&isRoundCandidate(entry,mission.p2.fighter))||
    entry.id==="sakura"&&!entry.actor.reactions||autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||allowLoseHPBefore!==true||
    !hit||!attacker||!victim||hit.target!==victim.id||hit.attacker!==attacker.id||hit.attacker===hit.target||
    ![entry.id,"ichigo"].includes(hit.attacker)||![entry.id,"ichigo"].includes(hit.target)||
    victim.alive!==true||victim.hp!==hit.hpBefore||!(victim.hp>0)||hit.hpAfter!==0||hit.power<victim.hp||
    hit.hitVO?.hurtType!==0||hit.hitVO.hity!==0||![1,2].includes(hit.hitVO.hitType)||
    !forest&&(victim.isTouchBottom!==true||victim.y!==570||attacker.y!==570)||victim.isTouchSide!==hit.wall||
    forest&&(![attacker,victim].every(a=>a.heavy===(a.id==="ichigo"?3:candidateFighters[a.id]?.heavy)&&a.actorSymbol===(a.id==="ichigo"?642:candidateFighters[a.id]?.actorSymbol))||
      // This branch verifies a supported platform KO, not flight after a platform edge.
      !(tiered&&floor===resources.map.stage)&&!staysOnFloor(victim,hit,floor))||
    attacker.actorSymbol!==(candidateFighters[attacker.id]??fighters.ichigo).actorSymbol||
    (victim.heavy!==undefined&&candidateFighters[victim.id]&&victim.heavy!==candidateFighters[victim.id].heavy)||
    !claimArcadeCandidateHit(hit,mission,entry,victim))return null;
  const seat=attacker.id==="ichigo"?1:2;
  return makeGroundDeath(20,{fighterId:attacker.id,seat},{fighterId:victim.id,seat:3-seat},hit.hitVO,
    {x:hit.pushX,y:0},candidateFighters[victim.id]??fighters.ichigo,{mission,candidateEntry:entry,...(forest?{forestStage:resources.map.stage}:{})});
}
export function beginArcadeBleachGroundKo({mission,entry,resources,receipts,hit,victim,attacker,downShot,autoEndRoundAble,endLocked,isTimerOver}={}){
  if(!isStockArcadeBleachFirstStage(mission)||!isMatchingForestEnrollment(mission,entry,resources,receipts)||autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||!hit||hit.hpAfter!==0||victim?.hp!==hit.hpBefore||victim.alive!==true||!(victim.hp>0)||hit.hitVO?.hurtType!==0||hit.hitVO.hity!==0||![1,2,3,4].includes(hit.hitVO.hitType)||hit.hitVO.power<victim.hp)return null;
  const stage=resources.map.stage,roles=[attacker,victim];
  // The transformed player is still the same Naruto. A first-form source or
  // rebadged one-tail character must never authorize this F135–137 contact.
  const form=attacker?.actorSymbol===1302&&attacker.slot==="p1"&&isArcadeNarutoPlayer(attacker,mission)&&
    [135,136,137].includes(hit.frame)&&hit.frame===attacker.frame&&hit.hitVO===readArcadeNarutoPlayerJ(attacker,mission)?.hitVO&&hit.detached!==true;
  const fourth=attacker?.actorSymbol===1858&&attacker.slot==="p1"&&isArcadeNarutoPlayer(attacker,mission)&&attacker.formCut>=1&&attacker.formCut<=3&&
    (attacker.formCut===1?[132,133,134,135]:attacker.formCut===2?[155,156]:[174,175,176]).includes(hit.frame)&&hit.frame===attacker.frame&&hit.hitVO===readArcadeNarutoPlayerJ(attacker,mission)?.hitVO&&hit.detached!==true;
  if(!roles.every(a=>a?.grounded===true&&a.inAir===false&&a.isTouchBottom===true&&!a.isTouchSide&&a.y===stage.playerBottom&&a.x>stage.left&&a.x<stage.right&&(a.id==="naruto"?(a.actorSymbol===737&&a.heavy===3||a===attacker&&(form&&a.heavy===4||fourth&&a.heavy===5)):a.id===entry.id&&candidateFighters[a.id]?.actorSymbol===a.actorSymbol&&candidateFighters[a.id]?.heavy===a.heavy)))return null;
  const seat=attacker.id==="naruto"?1:2,down=seat===1&&hit.detached===true&&hit.frame===445&&hit.hitVO.id==="zh2"&&hit.hitVO.power===20&&hit.hitVO.hitx===5&&hit.hitVO.hurtTime===300&&isArcadeNarutoDownShot(downShot)&&((downShot.phase==="hit"&&downShot.left===0&&downShot.frame===10)||(isNarutoDownShotActive(downShot)&&Number.isInteger(downShot.left)&&downShot.left>=1&&downShot.left<=4))&&downShot.hpMax===200&&downShot.hp>0&&downShot.hp<=200&&(attacker.active==="naruto-down-u"&&attacker.frame>=445||attacker.active==="move"&&attacker.pose==="idle");
  if(hit.hitVO.id==="zh2"&&!down||hit.hitVO.hitType!==(seat===1?(fourth&&attacker.formCut===3?3:form||fourth||down||hit.detached===true&&hit.frame===408&&hit.hitVO.id==="zh1"?1:2):({uryuu:4,chad:2,ichigo_zero:1})[entry.id])||attacker.slot===victim.slot||attacker.slot!==(seat===1?"p1":"p2"))return null;
  const args={mission,entry,resources,receipts,attacker,victim,...(down?{downShot}:{})};
  if(!(seat===1?claimBleachNarutoFatal(hit,args):claimArcadeNarutoFatal(hit,args)))return null;
  return makeGroundDeath(20,{fighterId:attacker.id,seat},{fighterId:victim.id,seat:3-seat},hit.hitVO,{x:seat===1?hit.pushX:hit.hurtVelocity.x,y:0},candidateFighters[victim.id]??fighters.naruto,{mission,candidateEntry:entry,forestStage:stage});
}
// Ordinary direct k1 only, with an independently authorized second-stage
// enrollment. Do not weaken the first-stage or Team fatal admission.
export function beginArcadeRenjiSecondGroundKo({mission,entry,resources,receipts,hit,victim,attacker,autoEndRoundAble,endLocked,isTimerOver,simultaneous=false,counterContact=false}={}){
  const role=readStockArcadeBleachOrdinaryRoundRole({mission,entry,resources,receipts});
  if(!role)return null;
  const stage=resources.map.stage,argsForShape={role,mode:resources.mode,stage,attacker,victim,hit,autoEndRoundAble,endLocked,isTimerOver,simultaneous,counterContact},
    proof=role.id==="renji"?qualifyArcadeRenjiSecondGroundK1(argsForShape):qualifyStockArcadeBleachOrdinaryGroundK1(argsForShape);
  if(!["renji","ichigo_wanjie"].includes(role.id)&&proof?.seat!==1)return null;
  if(!proof)return null;
  const {seat,pushX,wallRecoil}=proof;
  const player=seat===1,source=player?readArcadeNarutoPlayerJ(attacker,mission)?.hitVO:role.id==="ichigo_wanjie"?readIchigoWanjieFirstJHitVO(entry.firstJ,attacker.candidateJ):readRenjiFirstJHitVO(entry.firstJ,attacker.candidateJ);
  if(source!==hit.hitVO||!isArcadeNarutoPlayer(player?attacker:victim,mission))return null;
  const args={mission,entry,resources,receipts,attacker,victim};
  if(!(player?claimBleachNarutoFatal(hit,args):claimArcadeNarutoFatal(hit,args)))return null;
  return makeGroundDeath(20,{fighterId:attacker.id,seat},{fighterId:victim.id,seat:3-seat},source,{x:pushX,y:0},
    player?role.death:fighters.naruto,{mission,candidateEntry:entry,forestStage:stage,...(wallRecoil?{wallRecoil}:{})});
}
function staysOnFloor(victim,hit,floor){
  const hold=Math.max(4,Math.round(hit.hurtTime/1000*30)+3)+1;
  let x=victim.x,v=hit.pushX;
  for(let i=1;i<=2*(hold+4);i++){
    x+=v*.5;if(x<=floor.xFrom||x>=floor.xTo)return false;
    v=Math.sign(v)*Math.max(0,Math.abs(v)-(i<=2*hold ? .1 : 2));
  }
  return true;
}
function makeGroundDeath(mode,attacker,victim,source,velocity,b,extra={}){
  if(mode===12&&!extra?.teamReadyReceipt)return null;
  // Controller lost raw HP, dispatched DIE, and then entered normal hurt.
  // 300ms->12; 400ms->15, with renderHurtAnimate's post-decrement.
  const initialHold = Math.max(4, Math.round(source.hurtTime / 1000 * 30) + 3);
  return own({
    mode, ...extra, result: Object.freeze({ cause: "ko", winner: attacker.seat, loser: victim.seat, draw: false, isTimerOver: false }),
    actionEnabled: false, allowLoseHP: false, loserAlive: false, loserHp: 0,
    loserFighterId: victim.fighterId, winnerFighterId: attacker.fighterId,
    age: 0, initialHold, landOn: initialHold + 1,
    phase: "beaten", actionState: field.startState, frame: b.hurt, shape: b.hurtShape[0],
    hitGapInitial: 4, hurtVelocity: Object.freeze({ ...velocity }),
    hurtDamping: Object.freeze({ x: 0.1, y: 0.5 }),
  });
}

// Original renderHit still operates after GameEndCtrl locks HP. The warm
// corpse can only receive the one remaining same-cast F329 window; reset the
// ordinary hurt clock without changing the old winner/KO-card authority.
export function refreshStockSakuraSkill2LockedHurt(death,hit,a,v){
 const stage=death?.stage,vo=hit?.hitVO;
 if(!owned.has(death)||death.sakuraSkill2Middle!==true||death.sakuraSkill2LockedFinal===true||
    death.mode!==20||death.result.winner!==2||death.result.loser!==1||death.phase!=="beaten"||death.age!==6||death.frame!==783||
    death.sakuraSkill2Cast!==a?.skill2||a.id!=="sakura"||a.actorSymbol!==629||a.slot!=="p2"||a.frame!==329||a.cachedBodyFrame!==329||
    a.actionState!==11||a.alive!==true||a.grounded!==true||a.inAir!==false||a.isTouchBottom!==true||a.isTouchSide!==false||a.y!==stage.playerBottom||
    v?.id!=="ichigo"||v.actorSymbol!==642||v.slot!=="p1"||v.alive!==false||v.isAlive!==false||v.hp!==0||v.pose!=="ko-hurt"||v.actionState!==21||
    v.frame!==783||v.cachedBodyFrame!==783||v.hitGap!==0||v.isAllowBeHit!==true||v.inAir!==true||v.grounded!==false||v.isTouchBottom!==false||v.isTouchSide!==false||
    v.y>=a.y||v.facing!==-a.facing||Math.sign(v.x-a.x)!==a.facing||v.steel!==false||v.defending!==false||v.hurtOverride!==false||
    v.defenseRate!==1||v.flatDefense!==0||hit?.frame!==329||hit.window!==329||hit.sourceAction!=="sakura-skill2"||hit.wall!==false||
    hit.hpBefore!==0||hit.hpAfter!==0||hit.power!==60||vo?.id!=="kj2"||vo.hitType!==3||vo.hitx!==4||vo.hity!==-5||vo.hurtTime!==500||
    vo.hurtType!==0||vo.isBreakDef!==false||hit.pushX!==4*a.facing)return null;
 const velocity=fighters.ichigo,initialHold=Math.round(vo.hurtTime*.03)+3;
 const hurt={...v,vecX:hit.pushX,vecY:-8,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,isApplyG:true};
 let ground=hurt;for(let i=0;i<2*(initialHold+1);i++)ground=stepStockJumpPhysics(ground,{stage,speedPlus:.5});
 // Do not claim the independently-authored airborne fly/death branch.
 if(ground.inAir||!ground.isTouchBottom||!claimArcadeSakuraSkill2LockedFinalHit(hit,death.mission,death.candidateEntry,v,a))return null;
 return own({...death,sakuraSkill2LockedFinal:true,age:0,initialHold,landOn:initialHold+1,phase:"beaten",frame:velocity.hurt,
  shape:velocity.hurtShape[0],hurtVelocity:Object.freeze({x:hit.pushX,y:-8})});
}
// World physics of the independently signed F323 ordinary-airborne KO.
export function stepStockSakuraSkill2KoHurtWorld(death,actor,{stage,camera}={}){
  if(!owned.has(death)||death.sakuraSkill2Middle!==true||death.phase!=="beaten"||stage!==death.stage||
     actor?.id!=="ichigo"||actor.actorSymbol!==642||actor.slot!=="p1"||actor.alive!==false||actor.hp!==0||
     actor.frame!==death.frame||actor.actionState!==21)return null;
  return stepStockJumpPhysics(actor,{stage,camera:camera?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:undefined,speedPlus:.5});
}
/**
 * Advance only when the loser actually receives an animation callback, after
 * the KO-card thaw and world geometry exactly as source. A midair victim at
 * the landing branch needs the separate hurtFly/landing/slowdown logic; this
 * kernel reports the unsupported branch instead of painting dead on the spot.
 */
export function advanceStockGroundJDeath(state, { animationTick = false, grounded } = {}) {
  if (!owned.has(state)) throw new TypeError("expected an admitted normal ground-J KO");
  if (animationTick !== true || state.phase === "dead" ||
      state.phase === "needs-hurt-flight" || state.phase === "needs-ground-proof") return result(state);
  const age = state.age + 1;
  const p = fighters[state.loserFighterId]??candidateFighters[state.loserFighterId]??readStockArcadeBleachOrdinaryRoundSource(state.loserFighterId)?.death;
  if (age < state.landOn) {
    const step = Math.min(age, 7);
    return result(own({ ...state, age, frame: p.hurt + step, shape: p.hurtShape[step] }));
  }
  if (age === state.landOn) {
    // It is on this exact callback that renderHurtAnimate() checks isInAir.
    if (grounded !== true) {
      const phase = grounded === false ? "needs-hurt-flight" : "needs-ground-proof";
      return result(own({ ...state, age, phase }), [event("needs-grounded-death-proof", { phase })]);
    }
    return result(own({ ...state, age, phase: "bounce", frame: p.bounce, shape: p.bounceShape }), [
      event("floor-impact", STOCK_NORMAL_J_KO_SOURCE.landing),
      event("death-voice", { soundId: p.deathVoiceId, voiceType: 2, volume: 1 }),
    ]);
  }
  const downOn = state.landOn + STOCK_NORMAL_J_KO_SOURCE.landing.laterCallbacks;
  if (age < downOn) return result(own({ ...state, age }));
  if (age === downOn) return result(own({
    ...state, age, phase: "down", actionState: field.downState, frame: p.down, shape: p.downShape,
  }), [event("hurt-down")]);
  return result(own({ ...state, age, phase: "dead", actionState: field.deadState }), [event("dead")]);
}

/** Same on KO or timeout once FightUI's finishBack reached GameEndCtrl. */
export function readStockNormalJWinnerPose(winner, { winnerUiReleased = false } = {}) {
  const p = actorProfile(winner);
  if (!p || winnerUiReleased !== true || !Number.isInteger(winner.actionState) ||
      winner.actionState === 12 || winner.actionState === 13 || winner.actionState === 50) return null;
  return Object.freeze({ label: "胜利", actionState: 61, ...p.win });
}

// GameEndCtrl locks HP, not pair collision. doHurt enters the original beaten
// frame again; the already-issued round result and card remain unchanged.
export function refreshStockGroundJLockedNarutoHurt(death,hit,attacker,victim){
 if(!owned.has(death)||death.phase!=="beaten"||death.age<4||death.result.winner!==1||death.winnerFighterId!=="naruto"||!isStockArcadeBleachFirstStage(death.mission)||
    !claimBleachNarutoLockedHit(hit,death,attacker,victim))return null;
 const p=candidateFighters[death.loserFighterId];
 return own({...death,age:0,phase:"beaten",actionState:21,frame:p.hurt,shape:p.hurtShape[0],hurtVelocity:Object.freeze({x:hit.pushX,y:0})});
}
