// The host owns input priority, collision order, clock, HP and energy settlement.
// Hooks may return undefined to defer; null contact/body or false draw are final.
import { enterKarinFirstJ, stepKarinFirstJ, enterKarinForcedJ2, readKarinFirstJHitVO, readKarinChainHitVO } from "./stock-karin-first-j.mjs";
import { enterKarinGround, stepKarinGround, sampleKarinGround, hasKarinGroundGrant } from "./stock-karin-ground.mjs";
import { advanceKarinProjectile, fireKarinProjectile, sampleKarinProjectile, hitKarinProjectile } from "./stock-karin-projectiles.mjs";
import { stepKarinGroundDash, isKarinGroundDashReceipt } from "./stock-ground-dash.mjs";
import { stockSecondJIntersection } from "./stock-second-j.mjs";

export const id = "karin", symbol = 425, hurtFrame = 989, idleFrames = 15;
const directions = (entry, mode) => mode === 40 && !!entry.karinDirections;
const chainArt = (entry, actor) => actor.actionLabel !== "砍1" && entry.karinChain || entry.firstJ;
// An arcade opponent advances its ordinary J clock without polling training chains.
const chainOptions = (entry,input,mode) => mode === 40
  ? { input: entry.karinChain ? input : {}, chainPack: entry.karinChain }
  : { input: {}, chainPack: null };

function stepGround(entry, a, target, input, clock, constrainedX, clear, move) {
  const dash = stepKarinGroundDash(entry, { ...a, actorSymbol: symbol }, target, input, clock);
  if (dash) return dash;
  const prior = a.active === "karin-ground" ? a.karinGround : null;
  const packs = entry.karinDirections, enabled = clock.actionEnabled !== false;
  if (prior && a.frame === prior.frame && input.jump && !input.attack && !input.skill && !input.super && !input.assist &&
      enabled && hasKarinGroundGrant(packs[prior.group], prior, "jump")) {
    return move(clear(a), target, input, clock);
  }
  const speedPlus = clock.speedPlus ?? .5;
  const entered = enterKarinGround(packs, { ...a, actorSymbol: symbol }, input, { enabled, x: constrainedX, speedPlus });
  if (!entered && !prior) return undefined;
  const n = entered ?? stepKarinGround(packs[prior.group], prior, {
    animation: clock.animation, constrainedX, target, stage: clock.stage, speedPlus
  });
  const actor = { ...a, ...n, candidateJ: null, karinGround: n, qi: Math.min(300, a.qi + n.qiDelta),
    active: "karin-ground", cachedBodyFrame: n.bodyWarm ? n.frame : null };
  if (n.pose === "handoff") {
    const j = enterKarinForcedJ2(entry.karinChain, packs[n.group], n);
    if (j) return { ...actor, ...j, active: "candidate-j", candidateJ: j, karinGround: null,
      cachedBodyFrame: clock.animation ? j.frame : null };
  }
  return n.pose === "idle" ? clear(actor) : actor;
}

function advanceShots(entry, old, next, clock) {
  const pack = entry.karinProjectiles;
  if (!pack || clock.mode !== 40 || old.slot !== "p2") return next;
  const shots = (old.karinShots ?? []).map(q => advanceKarinProjectile(pack, q, {
    animation: clock.animation, stage: clock.stage, speedPlus: clock.speedPlus ?? .5
  })).filter(Boolean);
  const spawn = fireKarinProjectile(pack, next.karinGround, { ...next, actorSymbol: symbol }, clock.tick);
  if (spawn) shots.push(spawn);
  return { ...next, karinShots: Object.freeze(shots) };
}

function draw(entry, ctx, a, x, y) {
  if (a.active === "dash" && isKarinGroundDashReceipt(a.karinDash))
    return entry.dash.draw(ctx, { frame: a.frame, x, y, facing: a.facing });
  if (a.active === "karin-ground" && entry.karinDirections)
    return entry.karinDirections[a.karinGround.group].draw(ctx, a.frame, x, y, a.facing);
}

function body(entry, a) {
  if (a.active === "dash" && isKarinGroundDashReceipt(a.karinDash)) return entry.dash.body(a);
  if (a.active === "karin-ground" && entry.karinDirections)
    return entry.karinDirections[a.karinGround.group].bodyArea(a.frame, a.x, a.y, a.facing);
}

const edges = r => ({ left: r.x, top: r.y, right: r.x + r.width, bottom: r.y + r.height });
function contact(entry, a, b, mode, bodyOf) {
  if (mode !== 40 || a.id !== id || b.id !== "ichigo" || !(b.hp >= 0) || b.cachedBodyFrame !== b.frame ||
      b.hitGap || b.canBeHit === false || b.isAllowBeHit === false) return undefined;
  if (entry.karinDirections && a.active === "karin-ground" && a.karinGround?.frame === a.frame)
    return sampleKarinGround(entry.karinDirections[a.karinGround.group], a.karinGround, a, bodyOf(b));
  if (!entry.karinChain || a.active !== "candidate-j" || a.cachedBodyFrame !== a.frame) return undefined;
  const first = a.actionLabel === "砍1", pack = chainArt(entry, a);
  const hitVO = (first ? readKarinFirstJHitVO : readKarinChainHitVO)(pack, a.candidateJ);
  const mark = pack.attackArea(a.frame, a.x, a.y, a.facing), target = bodyOf(b);
  if (!hitVO || !mark || !target) return null;
  const rect = stockSecondJIntersection(edges(mark), edges(target));
  return rect ? { hitVO, rect } : null;
}

// At most one projectile hit per animation. The host alone applies the receipt;
// even an empty trace must retain the original frozen shot list for this tick.
function projectileContact(entry, owner, victim, world, bodyOf) {
  const pack = entry.karinProjectiles;
  if (!pack || world.mode !== 40 || !world.animation) return undefined;
  const shots = [...(owner.karinShots ?? [])];
  for (let i = 0; i < shots.length; i++) {
    const q = shots[i], hit = sampleKarinProjectile(pack, q, victim, bodyOf(victim), world);
    if (!hit) continue;
    const next = hitKarinProjectile(pack, q, hit);
    if (!next) continue;
    shots[i] = next;
    return { state: { karinShots: Object.freeze(shots) }, hit, facing: q.facing, symbol, gain: hit.hitVO.power * .1 };
  }
  return { state: { karinShots: Object.freeze(shots) } };
}

function audio(entry) {
  const base = entry.karinChain ? [167, 191, 217, 219, 248, 250] : [167];
  const buffers = Object.fromEntries(base.map(f => [f, (f === 167 ? entry.firstJ : entry.karinChain).sound(f)]));
  const groups = { "down-j": [288, 308, 313], "up-j": [344, 345, 351, 352, 358, 362],
    "down-u": [446, 455], projectiles: [403, 404, 407, 410, 498, 499, 16906] };
  const extra = {};
  for (const [group, frames] of Object.entries(groups)) {
    const pack = entry.karinChain && entry.karinDirections?.[group];
    if (pack) for (const f of frames) extra[f] = pack.sound(f);
  }
  const ids = [...base, ...Object.keys(extra).map(Number)];
  return { ids, buffers: { ...buffers, ...extra }, cues: frame => ids.includes(frame) ? [frame] : [] };
}

export { enterKarinFirstJ as enterJ, stepKarinFirstJ as stepJ, readKarinFirstJHitVO as readHitVO };
export const ground = Object.freeze({ directions, stepGround, advanceShots, draw, body, chainArt, chainOptions,
  contact, projectileContact, audio });
