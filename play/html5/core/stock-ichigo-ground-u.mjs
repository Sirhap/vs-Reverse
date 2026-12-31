import {XIANSHI_STAGE,stageFloorHitTest} from "./xianshi-stage.mjs";
import {STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {hasIchigoDownUGroundUGrant} from "./stock-ichigo-down-u.mjs";
import {STOCK_J_ACTION} from "./stock-j-action.mjs";
import { stockSecondJIntersection, stockSecondJWorldRect } from "./stock-second-j.mjs";

// The host issues this first-form action at its native command boundary. Unlike
// a frame number or a label, the tag survives world spreads but not serialization.
const ichigoGroundUActionTag=Symbol("Original P1 neutral ground U");
export const isStockIchigoGroundUAction=a=>a?.active==="ground-u"&&a[ichigoGroundUActionTag]===true;

// Original BVN 3.3 first-form #642 placement/timeline and Bullet.as.
const projectile = Object.freeze({
  symbol: 107, marker: "zh1atm", localX: 1374/20, localY: -140/20,
  outerX: 20/20, outerY: -479/20, start: 10, add: 1, max: 20, holdSeconds: 60, hits: 1,
  loopAt: 4, hitAt: 5, removeAt: 8,
  // #107's "main" child #16 places the #15 collision rectangle.
  rect: Object.freeze({ x: -946/20, y: -729/20, width: 1319*52412/65536/20, height: 810*119652/65536/20 }),
  hitVO: Object.freeze({ id: "zh1", power: 80, hitType: 5, hitx: 3, hity: 0, hurtTime: 300,
    hurtType: 1, isBreakDef: false }),
});
export const STOCK_ICHIGO_GROUND_U = Object.freeze({
  entry: 274, qiFrame: 275, endAct: 284, idle: 299, actionLabel: "招1", projectile,
});
const cues = Object.freeze({
  276: Object.freeze({ type: "sound", sourceFrame: 276, id: 84 }),
  279: Object.freeze({ type: "sound", sourceFrame: 279, id: 87, inPoint44100: 2800 }),
  280: Object.freeze({ type: "shine", sourceFrame: 280, color: 9697014, alpha: .2 }),
  281: Object.freeze({ type: "fire", sourceFrame: 281, marker: projectile.marker }),
});
const projectiles=new WeakSet();
export const isStockGroundProjectile=shot=>projectiles.has(shot);
const own=shot=>{const frozen=Object.freeze(shot);projectiles.add(frozen);return frozen;};
const advanceOwned=(prior,next)=>projectiles.has(prior)?own(next):Object.freeze(next);
const validFacing = d => d === 1 || d === -1;
// The host's signed Xianshi, Forest, Konoha, Soul Society, or Sword Tomb stage is propagated unchanged from
// the original map pack. The multi-platform maps use original cached platform contact and
// the same strict horizontal edges as GameLogic.isInAir.
export function isTrainingIchigoGroundFloor(actor,stage){
  if(!actor?.grounded||actor.inAir||!Number.isFinite(actor.x)||!Number.isFinite(actor.y))return false;
  if(stage===XIANSHI_STAGE)return actor.y===stage.playerBottom&&actor.x>stage.floors[0].xTo&&actor.x<stage.floors[1].xFrom;
  if(!["senlin","muyecun","liuhunjie","jianchang"].includes(stage?.id)||actor.x<=stage.left||actor.x>=stage.right)return false;
  if(actor.y===stage.playerBottom)return actor.isTouchBottom===true;
  const floor=actor.platformContact;
  return !!floor&&stage.floors.includes(floor)&&actor.y===floor.y&&stageFloorHitTest(floor,actor.x,actor.y,5);
}

// F135 sets zhao1 and attack (砍2), but NOT catch2. The floor poll checks
// neutral J before neutral U, and each successful doAction clears all grants.
const hasJ1GroundUGrant=a=>a?.active==="attack"&&a.pose==="attack"&&a.actionState===10&&
  a.actionLabel===STOCK_J_ACTION.label&&Number.isInteger(a.frame)&&
  a.frame>=STOCK_J_ACTION.grant&&a.frame<=STOCK_J_ACTION.last&&
  a.actionGrants?.zhao1===STOCK_ICHIGO_GROUND_U.actionLabel;
const neutral=a=>a?.actionState===0&&a.active==="move"&&a.pose==="idle"&&a.frame===1;

// setMoveAction grants 招1 and catch2. The caller must first arbitrate
// any earlier catch (or prove its rejection) and spend the preceding vector.
const walking=a=>a?.actionState===0&&a.active==="move"&&a.pose==="walk"&&
  Number.isInteger(a.frame)&&a.frame>=STOCK_WALK_PROFILES.ichigo.walkStart&&a.frame<STOCK_WALK_PROFILES.ichigo.loopFrame&&
  a.vecX===STOCK_WALK_PROFILES.ichigo.speed*a.facing&&a.vecY===0;
// First-form grounded neutral, explicitly admitted walk or source F135/F328 follow grant.
export function enterStockIchigoGroundU(actor, sample, { actionEnabled = false, animation = false, allowJ1Link = false, allowDownULink = false, allowWalk = false } = {}) {
  const j1=allowJ1Link&&hasJ1GroundUGrant(actor),downU=allowDownULink&&hasIchigoDownUGroundUGrant(actor);
  if (!actionEnabled || sample?.skill !== true || sample.up || sample.down || (sample.attack&&!downU&&(!j1||!sample.jump)) ||
      actor?.id !== "ichigo" || !validFacing(actor.facing) || !actor.alive || !actor.grounded ||
      actor.inAir || (!neutral(actor)&&!j1&&!downU&&!(allowWalk&&walking(actor)))) return null;
  const entered = { ...actor, active: "ground-u", pose: "ground-u", frame: STOCK_ICHIGO_GROUND_U.entry,
    actionLabel: STOCK_ICHIGO_GROUND_U.actionLabel, actionState: 11, vecX: 0, vecY: 0,dampingX:0,dampingY:0,
    actionGrants:Object.freeze({}),j1Active:false,j2Active:false,swingFrame:null,swingSoundId:null,
    attackEvent: null, steelBody: false, cue: null, ...(downU?{downUCue:null,downULaunch:false,downUChecker:false,downUTriggered:false,downUShadow:false}:{}) };
  return animation ? advanceStockIchigoGroundU(entered, { animation }) : entered;
}

// Keep the native command admission separate from the pure timeline above:
// constructing a standalone sprite fixture cannot impersonate the live P1.
export function enterLocalIchigoGroundU(actor,sample,context){
  const j1=context.mode===40&&hasJ1GroundUGrant(actor),downU=context.mode===40&&hasIchigoDownUGroundUGrant(actor);
  const walk=context.mode===40&&context.trainingWalkU===true;
  if(![22,40].includes(context.mode)||actor.slot!=="p1"||!context.actionEnabled||
    (!j1&&!downU&&(sample.jump||sample.dash||!walk&&(sample.left||sample.right)))||sample.assist||sample.super||
    sample.special||sample.burst)return null;
  if(context.mode===40&&!isTrainingIchigoGroundFloor(actor,context.stage))return null;
  const skill=enterStockIchigoGroundU(actor,sample,{...context,allowJ1Link:j1,allowDownULink:downU,allowWalk:walk});
  return skill?{...skill,[ichigoGroundUActionTag]:true,
    cachedBodyFrame:context.animation?skill.frame:actor.cachedBodyFrame}:null;
}

// The host owns physics, interruption, and rebuilding movement on idle.
export function advanceStockIchigoGroundU(actor, { animation = false } = {}) {
  const { entry, qiFrame, endAct, idle } = STOCK_ICHIGO_GROUND_U;
  if (actor?.active !== "ground-u" || actor.frame < entry || actor.frame >= idle)
    throw new TypeError("expected an active Ichigo ground U");
  if (!animation) return { ...actor, cue: null };
  const frame = actor.frame + 1;
  if (frame === idle) {
    const {[ichigoGroundUActionTag]:tag,...released}=actor;
    return { ...released, active: "move", pose: "idle", frame: 1, cachedBodyFrame: 1,
    actionState: 0, actionLabel: "站立", justDefenseFrames: 6, cue: null };
  }
  return { ...actor, frame, cachedBodyFrame: frame, cue: cues[frame] ?? null,
    ...(frame === endAct ? { actionState: 40 } : {}),
    ...(frame === qiFrame ? { qi: Math.min(300, (actor.qi ?? 0) + 5) } : {}),
  };
}

// Horizontal, non-piercing projectiles that loop in flight and have no
// timeout label or clash branch.
export function createStockGroundProjectile(profile, owner, id, powerRate = 1) {
  const facing = owner?.facing;
  if (!validFacing(facing) || !owner.slot || !id || ![1,1.3].includes(powerRate) ||
      ![owner.x, owner.y].every(Number.isFinite) || profile?.hits !== 1)
    throw new TypeError("expected an authored single-contact projectile and source owner");
  return own({ profile, id, ...(powerRate!==1?{powerRate}:{}), owner: owner.slot, team: owner.team ?? owner.slot, facing,
    x: owner.x + profile.localX * facing + profile.outerX, y: owner.y + profile.localY + profile.outerY,
    velocity: profile.start * facing, ...(Number.isFinite(profile.startY)?{velocityY:profile.startY}:{}), ttl: profile.holdSeconds * 60, frame: 1, phase: "flight" });
}

// The host runs one 60 Hz movement step and marks actual 30 Hz animation beats.
export function advanceStockGroundProjectile(shot, { stage, speedPlus = .5, animation = false } = {}) {
  let { x, y, velocity, velocityY, ttl, frame, phase } = shot;
  const p = shot.profile;
  if (phase === "flight") {
    if (![stage?.left, stage?.right, stage?.bottom, stage?.playerBottom, speedPlus].every(Number.isFinite))
      throw new TypeError("projectile flight requires live stage bounds and speed");
    // This projectile's allowCrossMapBottom is false. Base position fix
    // precedes Bullet.render's own floor/edge check.
    y = Math.min(y, stage.bottom);
    x += velocity * speedPlus;
    if(Number.isFinite(velocityY)){y+=velocityY*speedPlus;velocityY=Math.max(-999,Math.min(p.maxY??999,velocityY+2*p.addY*speedPlus));}
    velocity = shot.facing * Math.min(p.max, velocity * shot.facing + 2 * p.add * speedPlus);
    if (--ttl <= 0) return null;
    if (y > stage.playerBottom) {
      phase = "hit";
      frame = p.hitAt;
    } else if (x < stage.left - 20 || x > stage.right + 20 || y > stage.bottom + 20) {
      return null;
    }
  }
  if (animation) {
    frame++;
    if (phase === "flight" && frame === p.loopAt) frame = 1;
    else if (phase === "hit" && frame >= p.removeAt) return null;
  }
  return advanceOwned(shot,{ ...shot, x, y, velocity,...(Number.isFinite(velocityY)?{velocityY}:{}), ttl, frame, phase });
}

// The target body is sampled after post-animation body push. The host applies
// the appropriate guard, hurt or steel branch and credits the owner once.
export function resolveStockGroundProjectileContact(shot, target, { animation = false } = {}) {
  const result = { projectile: shot, contact: null };
  if (!animation || shot?.phase !== "flight" || !target?.slot || target.canBeHit !== true ||
      target.slot === shot.owner || (target.team ?? target.slot) === shot.team) return result;
  const hitRect = stockSecondJIntersection(stockSecondJWorldRect(shot.profile.rect, shot), target.body);
  if (!hitRect) return result;
  const hitVO = shot.powerRate ? Object.freeze({...shot.profile.hitVO,powerRate:shot.powerRate}) : shot.profile.hitVO;
  return Object.freeze({
    projectile: advanceOwned(shot,{ ...shot, phase: "hit", frame: shot.profile.hitAt }),
    contact: Object.freeze({ sourceOwner: shot.owner, projectileId: shot.id, target: target.slot,
      hitVO, hitRect, ownerQiDelta: hitVO.power * .1 }),
  });
}
