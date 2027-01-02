import {ownsKenshinBdz} from "./stock-training-kenshin-wankai.mjs";
import {isBankaiFullTransform} from "./stock-ichigo-wanjie-full-transform.mjs";
import {isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {ownsNarutoFourTail} from "./stock-arcade-naruto-four-tail-clock.mjs";
import {isIchigoDownTransform} from "./stock-ichigo-down-transform.mjs";
import {isIchigoNeutralBankai} from "./stock-ichigo-neutral-bankai.mjs";
// Canonical first-form BVN 3.3 local pair. GameMainLogicCtrler.as:95–129
// performs both actor updates before checkBodyHit; its lines 148–273 are
// translated below. Also FighterCtrler.as:403–454, BaseGameSprite.as:233–259.
// This phase does not advance timers, recache geometry, or apply attack hits.

export const STOCK_BODY_ACTORS = Object.freeze({ ichigo: 642, naruto: 737, rukia: 499 });

function fighter(a, extra) {
  return a && (Object.hasOwn(STOCK_BODY_ACTORS, a.fighterId) ? (a.actorSymbol === STOCK_BODY_ACTORS[a.fighterId] || a.fighterId==="rukia" && a.actorSymbol===952 && a.heavy===2) : extra===a) && a.destroyed === false &&
    typeof a.isTouchSide === "boolean" && typeof a.isCross === "boolean" &&
    Number.isFinite(a.x) && Number.isFinite(a.vecX) &&
    Number.isFinite(a.heavy) && a.heavy > 0 &&
    Number.isFinite(a.speedPlus) && a.speedPlus >= 0;
}

function knownBody(body) {
  return body && [body.x, body.y, body.width, body.height,
    body.x + body.width, body.y + body.height].every(Number.isFinite) &&
    body.width > 0 && body.height > 0;
}

export function intersectStockBodies(a, b) {
  if (!knownBody(a) || !knownBody(b)) return null;
  const x = Math.max(a.x, b.x);
  const y = Math.max(a.y, b.y);
  const width = Math.min(a.x + a.width, b.x + b.width) - x;
  const height = Math.min(a.y + a.height, b.y + b.height) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : null;
}

function split(vector, a, b) {
  // First-form admission binds each fighter's actual weight. Keep the game's
  // live heavy ratio/limits; do not silently infer a unit/default weight.
  const shareA = Math.max(0.1, Math.min(0.9, b.heavy / a.heavy * 0.5));
  if (a.isTouchSide && b.isTouchSide) return [vector, vector];
  if (a.isTouchSide) return [0, vector];
  if (b.isTouchSide) return [vector, 0];
  return [vector * shareA, vector * (1 - shareA)];
}

/**
 * Resolve only the source push phase, in canonical team order A then B.
 * Both actors must have rendered/animated already. vecX is each actor's
 * present raw primary velocity at this phase, not a pixel delta or the
 * previous velocity the actor's physics already spent. body is original
 * cached bdmn in world space (null if the original cache is absent); never
 * pass a raster rectangle, camera box or guessed hurtbox. A source flag
 * must be supplied even when false. No guessed bodies/weights/timing.
 *
 * Output changes authoritative physics X only. The original does not
 * change display anchors until BaseGameSprite.render on its next callback;
 * sampled hit rectangles in the same world step use the new physical X.
 */
export function resolveStockBodyPush(actorA,actorB,options){return push(actorA,actorB,options);}
export function resolveStockVillageBodyPush(a,b,options,entry){
  if(!isOriginalArcadeCandidateEntry(entry,b?.fighterId)||a?.fighterId!=="ichigo"||b.actorSymbol!==(entry.id==="sakura"?629:548)||
    a.heavy!==3||b.heavy!==(entry.id==="sakura"?2:3))return null;
  return push(a,b,options,b);
}
// Same selected #618 seat after its signed outer F3 handoff. The source
// retains weight 2, and the new cached #1411 bdmn supplies real geometry.
export function resolveStockKenshinBdzBodyPush(a,b,options,entry){
  if(!isOriginalArcadeSecondFighter(entry,"kenshin")||!ownsKenshinBdz(entry,b)||a?.fighterId!=="ichigo"||a.actorSymbol!==642||a.heavy!==3||b.heavy!==2)return null;
  return push(a,b,options,b);
}
export function resolveStockForestBodyPush(a,b,options,entry){
  if(!isOriginalArcadeSecondFighter(entry,b?.fighterId)||a?.fighterId!=="ichigo"||b.actorSymbol!==({ichigo_xuhua:2310,kenpachi:503,ichigo_wanjie:1168,ichigo_xuhua_half:1855,ichigo_neixu:729,kenshin:618,byakuya:640,mayuri:474,ulquiorra:373,soifon:492,kakashi_sw:551,byakuya_wanjie:1054,aizen:638,didala:524,grimmjow:515,ikkaku:437,toushirou:612,toushirou_wanjie:894,yin:435,orihime:503,naruto_yw:1302,obito:449,renji:696,ichigo_zero:270,chad:541,uryuu:387,madara:906,konan:561,pain:622,orochimaru:559,kakashi:642,lee:472,neji:539,temari:505,killerbee:759,gaara:500,karin:425,sasuke_xz:602,sasuke_zy:966,juggo:505,itachi:566,naruto_xianren:539,jiraiya:371})[entry.id]||
     a.heavy!==3||b.heavy!==(["toushirou","ulquiorra"].includes(entry.id)?2:entry.id==="toushirou_wanjie"?4:entry.id==="yin"?2:entry.id==="orihime"?1:entry.id==="naruto_yw"?4:entry.id==="obito"?3:entry.id==="uryuu"?2:entry.id==="konan"?1:entry.id==="killerbee"||entry.id==="juggo"||entry.id==="chad"||entry.id==="kenpachi"?5:entry.id==="gaara"||entry.id==="itachi"||entry.id==="jiraiya"||entry.id==="madara"?4:3))return null;
  return push(a,b,options,b);
}
// Exact reverse team order: candidate P1 and Naruto P2. Keep A/B source
// physics order; swapping the Arcade roles would change equal-X/push cases.
export function resolveStockTransformedBankaiBodyPush(a,b,options,pack,end){
  const form=isIchigoNeutralBankai(end,pack)?["ichigo_wanjie",1168,3]:isIchigoDownTransform(end,pack)?["ichigo_xuhua_half",1855,3]:isBankaiFullTransform(end,pack)?["ichigo_xuhua",2310,4]:null;
  if(!form||end.pose!=="idle"||end.actor!==form[1]||a?.fighterId!==form[0]||a.actorSymbol!==form[1]||a.heavy!==form[2]||b?.fighterId!=="naruto"||b.actorSymbol!==737||b.heavy!==3)return null;
  return push(a,b,options,a);
}
// Actual Mode22 source role, without borrowing a TEAM/P2 admission.
export function resolveStockMode22SasukeBodyPush(a,b,options,entry){
  if(!isOriginalMode22SasukePlayerEntry(entry)||a?.fighterId!=="sasuke"||a.actorSymbol!==548||a.heavy!==3||b?.fighterId!=="naruto"||b.actorSymbol!==737||b.heavy!==3)return null;
  return push(a,b,options,a);
}
export function resolveStockTeamPlayerCandidateBodyPush(a,b,options,entry){
  const profile=({ichigo_zero:[270,3],chad:[541,5],renji:[696,3],sasuke:[548,3],lee:[472,3],neji:[539,3],kakashi:[642,3],gaara:[500,4],temari:[505,3],killerbee:[759,5]})[entry?.id];
  if(!profile||!(entry.id==="sasuke"?isOriginalArcadeCandidateEntry(entry,a?.fighterId):isOriginalArcadeSecondFighter(entry,a?.fighterId))||a.actorSymbol!==profile[0]||a.heavy!==profile[1]||
    !(b?.fighterId==="naruto"&&b.actorSymbol===737||entry.id==="lee"&&b?.fighterId==="ichigo"&&b.actorSymbol===642)||b.heavy!==3)return null;
  return push(a,b,options,a);
}
// Both actual team seats can be original candidate actors. The authenticated
// pair is deliberately limited to the witnessed Chad or Lee / Sasuke roles.
export function resolveStockTeamDualCandidateBodyPush(a,b,options,p1,p2){
  const expected=p1?.id==="chad"?[541,5]:p1?.id==="lee"?[472,3]:p1?.id==="renji"?[696,3]:null;
  const signedOpponent=p2?.id==="sasuke"?isOriginalArcadeCandidateEntry(p2,"sasuke")&&b?.fighterId==="sasuke"&&b.actorSymbol===548&&b.heavy===3:
    p1?.id==="lee"&&isOriginalArcadeSecondFighter(p2,"chad")&&b?.fighterId==="chad"&&b.actorSymbol===541&&b.heavy===5;
  if(!expected||!signedOpponent||!isOriginalArcadeSecondFighter(p1,a?.fighterId)||
    a.fighterId!==p1.id||a.actorSymbol!==expected[0]||a.heavy!==expected[1])return null;
  return push(a,b,options,a,b);
}
export function resolveStockBleachFirstBodyPush(a,b,options,entry){
  if(a?.fighterId==="naruto"&&(a.actorSymbol===1302&&a.heavy===4&&a.formHandoff?.phase==="idle"&&ownsNarutoWankai(a.formHandoff,a.wankaiPack)||a.actorSymbol===1858&&a.heavy===5&&a.fourHandoff?.phase==="idle"&&ownsNarutoFourTail(a.fourHandoff,a.fourPack))){
    if(!isOriginalArcadeSecondFighter(entry,b?.fighterId)||b.actorSymbol!==({uryuu:387,chad:541,ichigo_zero:270})[entry.id]||b.heavy!==({uryuu:2,chad:5,ichigo_zero:3})[entry.id])return null;
    const form={...a,fighterId:a.actorSymbol===1858?"naruto_sw":"naruto_yw"};return push(form,b,options,form,b);
  }
  if(!isOriginalArcadeSecondFighter(entry,b?.fighterId)||a?.fighterId!=="naruto"||a.actorSymbol!==737||a.heavy!==3||b.actorSymbol!==({aizen:638,yin:435,toushirou_wanjie:894,ichigo_xuhua:2310,kenpachi:503,ichigo_wanjie:1168,renji:696,uryuu:387,chad:541,ichigo_zero:270})[entry.id]||b.heavy!==({aizen:3,yin:2,toushirou_wanjie:4,ichigo_xuhua:4,kenpachi:5,ichigo_wanjie:3,renji:3,uryuu:2,chad:5,ichigo_zero:3})[entry.id])return null;
  return push(a,b,options,b);
}
import {ownsNarutoWankai} from "./stock-arcade-naruto-wankai-clock.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
function push(actorA, actorB, {renderHit,gameSpeedPlus}={},extra,extraB=extra){
  if (renderHit !== true || !Number.isFinite(gameSpeedPlus) || gameSpeedPlus < 0 ||
      actorA === actorB || !fighter(actorA,extra) || !fighter(actorB,extraB) ||
      actorA.isCross || actorB.isCross) return null;
  const overlap = intersectStockBodies(actorA.body, actorB.body);
  if (!overlap) return null;

  const { x: oldA, vecX: va } = actorA;
  const { x: oldB, vecX: vb } = actorB;
  const aOnLeft = oldA < oldB; // equal X intentionally takes the else arm
  if (aOnLeft
    ? ((va < 0 && va < vb) || (vb > 0 && vb > va))
    : ((va > 0 && va > vb) || (vb < 0 && vb < va))) return null;

  let xA = oldA;
  let xB = oldB;
  let moved = false;
  // BaseGameSprite.move scales and applies each call separately. Retain the
  // exact operation order rather than summing coefficients before translating.
  const moveA = amount => {
    if (amount !== 0) {
      xA += amount * actorA.speedPlus;
      moved = true;
    }
  };
  const moveB = amount => {
    if (amount !== 0) {
      xB += amount * actorB.speedPlus;
      moved = true;
    }
  };

  if (overlap.width > 2) {
    const [a, b] = split(5 * gameSpeedPlus, actorA, actorB);
    moveA(aOnLeft ? -a : a);
    moveB(aOnLeft ? b : -b);
  }
  if (va !== 0) {
    const [a, b] = split(va, actorA, actorB);
    moveB(b);
    moveA(-a);
  }
  if (vb !== 0) {
    const [a, b] = split(vb, actorA, actorB);
    moveA(a);
    moveB(-b);
  }
  if (!moved) return null;
  return Object.freeze({
    xA, xB, dxA: xA - oldA, dxB: xB - oldB, overlap: Object.freeze(overlap),
  });
}
