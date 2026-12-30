// The host owns input priority, collision order, clock, HP and energy settlement.
// Hooks may return undefined to defer; null contact/body or false draw are final.
import { enterKarinFirstJ, stepKarinFirstJ, enterKarinForcedJ2, readKarinFirstJHitVO, readKarinChainHitVO } from "./stock-karin-first-j.mjs";
import { enterKarinGround, stepKarinGround, sampleKarinGround, hasKarinGroundGrant } from "./stock-karin-ground.mjs";
import { advanceKarinProjectile, fireKarinProjectile, sampleKarinProjectile, hitKarinProjectile } from "./stock-karin-projectiles.mjs";
import { stepKarinGroundDash, isKarinGroundDashReceipt } from "./stock-ground-dash.mjs";
import { stockSecondJIntersection } from "./stock-second-j.mjs";

import { karinFloorThrows } from "./stock-karin-throws.mjs";
import { sampleStockThrowButton } from "./stock-throw-input.mjs";
import { stepStockAssistOrdinaryVictim,beginStockAssistOrdinaryVictim } from "./stock-assist-ordinary-hurt.mjs";

import {enterKarinNeutralBisha,stepKarinNeutralBisha,isKarinNeutralBishaClock,spawnKarinNeutralAttacker,
 advanceKarinNeutralAttacker,sampleKarinNeutralAttacker} from "./stock-karin-neutral-bisha.mjs";

export const id = "karin", symbol = 425, hurtFrame = 989, idleFrames = 15;
const directions = (entry, mode) => mode === 40 && !!entry.karinDirections;
const chainArt = (entry, actor) => actor.actionLabel !== "砍1" && entry.karinChain || entry.firstJ;
// An arcade opponent advances its ordinary J clock without polling training chains.
const chainOptions = (entry,input,mode) => mode === 40
  ? { input: entry.karinChain ? input : {}, chainPack: entry.karinChain }
  : { input: {}, chainPack: null };

// Poll the original 0.1s catch buffers before the common grounded J/U dispatch.
function pollThrow(entry,a,b,input,clock,bodyOf,constrainedX,clear) {
  if (!entry.karinThrows || clock.mode !== 40 || a.slot !== "p2") return {actor:a};
  const poll={wall:clock.outerTick,poll:clock.actionEnabled!==false&&a.active==="move"&&a.grounded===true};
  const attackBuffer=sampleStockThrowButton(a.karinCatchJ,input.attack,poll),
    skillBuffer=sampleStockThrowButton(a.karinCatchU,input.skill,poll);
  const actor={...a,karinCatchJ:attackBuffer,karinCatchU:skillBuffer};
  const opts={animation:clock.animation,constrainedX,speedPlus:clock.speedPlus};
  const pack=entry.karinThrows,prior=a.active==="karin-throw"?a.karinThrow:null;
  let next;
  if(prior)next=karinFloorThrows.step(prior.throwKind,pack,prior,opts);
  else if(poll.poll&&(attackBuffer.left||skillBuffer.left)&&(input.left||input.right)){
    const kind=attackBuffer.left?1:2;
    next=karinFloorThrows.enter(kind,pack,{...actor,actorSymbol:symbol},b,input,
      {...opts,attackBuffer,skillBuffer,body:bodyOf(a),targetBody:bodyOf(b)});
  }
  if(!next)return {actor};
  if(next.phase==="idle")return {actor,next:clear({...actor,karinThrow:null})};
  return {actor,next:{...actor,...next,qi:Math.min(300,a.qi+next.qiDelta),karinThrow:next,
    active:"karin-throw",cachedBodyFrame:next.bodyWarm?next.frame:null,candidateJ:null,karinGround:null}};
}

function throwContact(entry,a,b,world,bodyOf){
  if(!entry.karinThrows||world.mode!==40||a.active!=="karin-throw")return undefined;
  const h=karinFloorThrows.read(a.karinThrow.throwKind,entry.karinThrows,a.karinThrow,a,b,bodyOf(b),world);
  return h?{...h,karinThrow:true}:null;
}
function stepThrowVictim(entry,a,clock){
  if(!entry.karinThrows||clock.mode!==40||a.slot!=="p1")return {actor:a};
  if(a.karinThrowHold!=null){
    const n=stepStockAssistOrdinaryVictim(a,clock,{holdKey:"karinThrowHold",resumeKey:"karinThrowResume"});
    return {actor:a,next:a.karinCatchStopped&&n.active==="hurt"&&clock.animation?{...n,frame:777,cachedBodyFrame:777}:n};
  }
  return {actor:a.karinThrowResume&&clock.animation?{...a,karinThrowResume:false,karinCatchStopped:false,canBeHit:true,isAllowBeHit:true}:a};
}
function beginThrowHold(victim,hit,captured){
  return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:33,holdKey:"karinThrowHold"}),
    karinCatchStopped:captured};
}

function neutralCast(entry,a,input,clock,constrainedX,clear){
  const p=entry.karinNeutralBisha;if(!p||clock.mode!==40||a.slot!=="p2")return undefined;
  const prior=a.active==="karin-neutral-bisha"?a.karinNeutralBisha:null,
    src=prior??enterKarinNeutralBisha(p,{...a,actorSymbol:symbol,x:constrainedX},input,
      {entry,enabled:clock.actionEnabled!==false,speedPlus:clock.speedPlus??.5});
  if(!src)return undefined;
  const n=prior?stepKarinNeutralBisha(p,src,{animation:clock.animation,x:constrainedX,y:a.y}):src;
  const actor={...a,...n,qi:prior?a.qi:src.qi,karinNeutralBisha:n,active:"karin-neutral-bisha",
    karinGround:null,candidateJ:null,karinDash:null,karinThrow:null,vec2X:0,damping2X:0,
    cachedBodyFrame:n.bodyWarm?n.frame:null,isCross:false,isDashing:false,isApplyG:true,gravityEnabled:true,
    canBeHit:a.canBeHit!==false||a.active==="dash",isAllowBeHit:a.isAllowBeHit!==false||a.active==="dash"};
  return n.phase==="idle"?clear({...actor,karinNeutralBisha:null}):actor;
}
function neutralCasterOnly(entry,battle,animation){
  const a=battle.p2,p=entry?.karinNeutralBisha,s=a.karinNeutralBisha;
  if(!s?.casterOnly||!isKarinNeutralBishaClock(p,s))return null;
  const n=stepKarinNeutralBisha(p,s,{animation,worldRan:false});
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:Object.freeze([]),
    p2:{...a,...n,qi:a.qi,karinNeutralBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
}
function advanceNeutral(entry,old,next,clock,target){
  const p=entry.karinNeutralBisha;if(!p||clock.mode!==40||old.slot!=="p2")return next;
  const shots=(old.karinNeutralShots??[]).map(q=>advanceKarinNeutralAttacker(p,q,{animation:clock.animation})).filter(Boolean);
  const spawn=spawnKarinNeutralAttacker(p,next.karinNeutralBisha,{...next,actorSymbol:symbol},target,clock.tick);
  if(spawn)shots.push(spawn);
  return {...next,karinNeutralShots:Object.freeze(shots)};
}
function neutralContact(entry,owner,victim,world,bodyOf){
  if(!entry.karinNeutralBisha||world.mode!==40||!world.animation)return null;
  for(const q of owner.karinNeutralShots??[]){
    const hit=sampleKarinNeutralAttacker(entry.karinNeutralBisha,q,victim,bodyOf(victim),world);
    if(hit)return {hit,facing:q.facing};
  }
  return null;
}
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
  if(a.active==="karin-neutral-bisha"&&entry.karinNeutralBisha)return entry.karinNeutralBisha.draw(ctx,a.frame,x,y,a.facing);
  if(a.active==="karin-throw"&&entry.karinThrows)return entry.karinThrows.draw(ctx,a.frame,x,y,a.facing);
  if (a.active === "dash" && isKarinGroundDashReceipt(a.karinDash))
    return entry.dash.draw(ctx, { frame: a.frame, x, y, facing: a.facing });
  if (a.active === "karin-ground" && entry.karinDirections)
    return entry.karinDirections[a.karinGround.group].draw(ctx, a.frame, x, y, a.facing);
}

function body(entry, a) {
  if(a.active==="karin-neutral-bisha"&&entry.karinNeutralBisha)return entry.karinNeutralBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="karin-throw"&&entry.karinThrows)return entry.karinThrows.bodyArea(a.frame,a.x,a.y,a.facing);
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
  if(entry.karinThrows)for(const f of [535,5351,557,5571])extra[f]=entry.karinThrows.sound(f);
  const ids = [...base, ...Object.keys(extra).map(Number)];
  return { ids, buffers: { ...buffers, ...extra }, cues: frame => ids.includes(frame) ? [frame] : [] };
}

export { enterKarinFirstJ as enterJ, stepKarinFirstJ as stepJ, readKarinFirstJHitVO as readHitVO };
export const ground = Object.freeze({ directions, stepGround, advanceShots, draw, body, chainArt, chainOptions,
  contact, projectileContact, audio,pollThrow,throwContact,stepThrowVictim,beginThrowHold,neutralCast,neutralCasterOnly,advanceNeutral,neutralContact });
