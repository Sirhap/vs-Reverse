import {stockFighterHpLimit} from "./stock-fighter-life.mjs";
// Stock #107, standard Type5 impact on one warmed, living first-form CPU
// on the open Xianshi main floor. Do not adapt grounded HurtType=0 to this hit.
import {STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {STOCK_ICHIGO_GROUND_U,isStockGroundProjectile,isTrainingIchigoGroundFloor,resolveStockGroundProjectileContact} from "./stock-ichigo-ground-u.mjs";
import {STOCK_RUKIA_AIR_U_HIT} from "./stock-rukia-air-u-hit-spec.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";

const contacts=new WeakMap(),targets=new WeakMap();
const targetQiDelta=STOCK_ICHIGO_GROUND_U.projectile.hitVO.power*.08;
export const isIchigoGroundUHit=(hit,target)=>contacts.has(hit)&&(target===undefined||contacts.get(hit)===target);
export const ichigoGroundUHitStage=(hit,target)=>isIchigoGroundUHit(hit,target)?targets.get(target):undefined;

const walk=STOCK_WALK_PROFILES.naruto;
const walkFrame=f=>Number.isInteger(f)&&f>=walk.walkStart&&f<walk.loopFrame;
function supportedPose(actor,mainFloor,animation){
  const {pose,frame,cachedBodyFrame:cached,actionLabel}=actor;
  const idle=pose==="idle"&&frame===1&&actionLabel==="站立";
  if(!mainFloor)return idle&&cached===1;
  const walking=pose==="walk"&&walkFrame(frame)&&actionLabel==="走"&&
    actor.vecX===walk.speed*actor.facing&&actor.vecY===0&&
    (actor.vec2X??0)===0&&(actor.vec2Y??0)===0&&(actor.damping2X??0)===0&&(actor.damping2Y??0)===0;
  // A world-only change of input can leave the previous pose's cached bdmn
  // for one beat. Preserve flight; collision itself is animation-only.
  return (idle||walking)&&(frame===cached||(!animation&&
    ((idle&&walkFrame(cached))||(walking&&frame===walk.walkStart&&cached===1))));
}

export function groundedNarutoGroundUTarget(actor,stage,mainFloor=false,animation=true,training=false){
  const warmHurt=training&&actor?.active==="hurt"&&actor.actionState===21&&actor.actionLabel==="被打"&&
    actor.pose==="hurt"&&actor.frame===actor.cachedBodyFrame&&actor.frame>=1034&&actor.frame<=1040;
  const ordinary=actor?.active==="move"&&actor.actionState===0&&supportedPose(actor,mainFloor,animation);
  // At a stable physical Sword Tomb wall, FighterMcCtrler.beHit checks
  // BaseGameSprite owner before wall recoil. #107's owner here is Bullet;
  // Bullet.hit exhausts its sole contact, so its hit state renders stopped.
  const swordWall=training&&stage?.id==="jianchang"&&actor?.pose==="idle"&&actor.frame===1&&
    actor.vecX===0&&actor.vecY===0&&(actor.x===stage.left+10||actor.x===stage.right-10);

  if((stage!==XIANSHI_STAGE&&!(training&&["senlin","muyecun","liuhunjie","jianchang"].includes(stage?.id)))||actor?.id!=="naruto"||actor.slot!=="p2"||(!ordinary&&!warmHurt)||
    !actor.grounded||actor.inAir||!actor.alive||(actor.facing!==-1&&(!mainFloor||actor.facing!==1))||
    (training?!isTrainingIchigoGroundFloor(actor,stage):actor.y!==stage.playerBottom||(mainFloor?!(actor.x>stage.floors[0].xTo&&actor.x<stage.floors[1].xFrom):actor.x!==stage.p2pos.x))||(actor.isTouchSide&&!swordWall)||actor.steelBody||actor.defenseActive||actor.hurtOverride||
    // Current Level-6 neutral controller cannot choose an original super.
    // Do not mint an unsupported 100-Qi CPU hit. Mode40 starts with a
    // full 300-Qi human meter and applies the original fighter clamp.
    !Number.isFinite(actor.qi??0)||(actor.qi??0)<0||(!training&&(actor.qi??0)+targetQiDelta>=100)||(training&&(actor.qi??0)>300)||
    actor.canBeHit===false||actor.hitGap>0||(training?actor.hp<0:actor.hp<=80)||actor.hp>stockFighterHpLimit(actor)||!Number.isFinite(actor.hp))return null;
  // Canonical naruto.swf (73028bff…79ad), #737: F1 and F10–23 all place
  // depth 32 bdmn #9 with the identical fixed matrix (26443,0,0,72356,-245,-416).
  // The shared rectangle is transformed at this callback's post-push position.
  const localBody=warmHurt?readNarutoSecondJTargetBody(actor.frame):readStockFirstJFrame("naruto",1).body;
  const target=Object.freeze({...actor,fighterId:"naruto",actorSymbol:737,body:stockSecondJWorldRect(localBody,actor),
    canBeHit:true,hitGap:0});
  targets.set(target,stage);return target;
}

export function admitIchigoGroundUHit(shot,target,owner,c){
  if(!isStockGroundProjectile(shot)||!targets.has(target)||targets.get(target)!==c.stage||shot.profile!==STOCK_ICHIGO_GROUND_U.projectile||shot.facing!==-target.facing||shot.owner!=="p1"||
    target.frame!==target.cachedBodyFrame||owner.id!=="ichigo"||owner.slot!==shot.owner||!c.animation||![22,40].includes(c.mode)||!c.actionEnabled)return null;
  const found=resolveStockGroundProjectileContact(shot,target,c);
  if(!found.contact)return null;
  const {hitVO,hitRect}=found.contact;
  const damage=Math.trunc(hitVO.power*(hitVO.powerRate??1));
  // GameLogic.checkFighterDie explicitly returns false in Mode40, even
  // at zero HP. BaseGameSprite.loseHp still clamps raw HP to zero.
  const trainingLivingZero=c.mode===40&&target.hp<=damage;
  if(target.hp<=damage&&!trainingLivingZero)return null; // ordinary fatal fly remains separate
  const hpAfter=Math.max(0,target.hp-damage);
  const hit=Object.freeze({...found.contact,id:hitVO.id,kind:"hit",attacker:"p1",target:"p2",sourceFrame:shot.frame,
    sourceAction:"ground-u",sourceActorFrame:owner.frame,hitType:hitVO.hitType,
    hitCenter:Object.freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    victim:Object.freeze({x:target.x,y:target.y,facing:target.facing,pose:target.pose,frame:target.frame,
      cachedBodyFrame:target.cachedBodyFrame,vecX:target.vecX}),
    hpBefore:target.hp,hpAfter,hpLost:target.hp-hpAfter,rawDamage:damage,
    ...(trainingLivingZero?{trainingLivingZero:true}:{}),
    hurtVelocity:Object.freeze({x:hitVO.hitx*shot.facing,y:hitVO.hity}),targetQiDelta,
    effect:STOCK_RUKIA_AIR_U_HIT.effect});
  contacts.set(hit,target);
  return Object.freeze({hit,projectile:found.projectile});
}
