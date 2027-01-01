// The host owns input priority, collision order, clock, HP and energy settlement.
// Hooks may return undefined to defer; null contact/body or false draw are final.
import { enterKarinFirstJ, stepKarinFirstJ, enterKarinForcedJ2, readKarinFirstJHitVO, readKarinChainHitVO } from "./stock-karin-first-j.mjs";
import { enterKarinGround, stepKarinGround, sampleKarinGround, hasKarinGroundGrant, chooseKarinGround } from "./stock-karin-ground.mjs";
import { advanceKarinProjectile, fireKarinProjectile, sampleKarinProjectile, hitKarinProjectile } from "./stock-karin-projectiles.mjs";
import { stepKarinGroundDash, isKarinGroundDashReceipt,stepKarinAirDash,isKarinAirDashReceipt } from "./stock-ground-dash.mjs";
import { stockSecondJIntersection } from "./stock-second-j.mjs";

import { karinFloorThrows } from "./stock-karin-throws.mjs";
import { sampleStockThrowButton } from "./stock-throw-input.mjs";
import { stepStockAssistOrdinaryVictim,beginStockAssistOrdinaryVictim } from "./stock-assist-ordinary-hurt.mjs";

import {enterKarinNeutralBisha,stepKarinNeutralBisha,isKarinNeutralBishaClock,spawnKarinNeutralAttacker,
 advanceKarinNeutralAttacker,sampleKarinNeutralAttacker} from "./stock-karin-neutral-bisha.mjs";

import {enterKarinUpperBisha,stepKarinUpperBisha,isKarinUpperBishaClock,hasKarinUpperFreeGrant,sampleKarinUpperBisha} from "./stock-karin-upper-bisha.mjs";

import {enterKarinSuperBisha,stepKarinSuperBisha,isKarinSuperBishaClock,spawnKarinSuperAttacker,advanceKarinSuperAttacker,sampleKarinSuperAttacker,confirmKarinSuperHit} from "./stock-karin-super-bisha.mjs";

import {karinDefense,isKarinDefenseActor,clearKarinDefense,isKarinDefenseEntry} from "./stock-karin-defense.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {isOriginalKarinAir} from "./original-stock-karin.mjs";
import {readStockFirstJHitVO} from "./stock-first-j.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {createJumpPreviewState,stepJumpPreview,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {enterKarinAir,stepKarinAir,sampleKarinAirJ,fireKarinAirU,stepKarinAirU,sampleKarinAirU,hitKarinAirU} from "./stock-karin-air.mjs";

export const id = "karin", symbol = 425, hurtFrame = 989, idleFrames = 15;
const directions = (entry, mode) => mode === 40 && !!entry.karinDirections;
const airHurts=new WeakSet();
function airHurtTarget(entry,a){
 if(!isOriginalKarinAir(entry.karinAir)||a?.id!==id||a.actorSymbol!=null&&a.actorSymbol!==symbol||a.slot!=="p2")return false;
 return a.active==="move"&&!!a.move?.jumpState&&(a.inAir||a.move.jumpState.phase==="landing")||
  a.active==="dash"&&a.airDash&&isKarinAirDashReceipt(a.karinDash)&&a.karinDash.frame===a.frame&&a.frame>=32&&a.frame<36;
}
// Retain the original physical state of an actual airy ordinary hurt. The
// public host still owns the signed contact, HP, Qi, and the common hurt hold.
function airHurtState(entry,a,hit){
 if(!isOriginalKarinAir(entry.karinAir)||a?.id!==id||a.actorSymbol!=null&&a.actorSymbol!==symbol||a.slot!=="p2")return undefined;
 const owned=airHurts.has(a.karinAirHurt);
 // A new real contact replaces the preceding victim state. Do not leave
 // an earlier airborne receipt attached to a later grounded/heavy hurt.
 if(!a.inAir||hit?.kind!=="hit"||hit.attacker!=="p1"||hit.target!=="p2"||hit.hitVO!==readStockFirstJHitVO("ichigo")||hit.hpAfter<=0)return owned?{karinAirHurt:null}:undefined;
 const before=owned?a.karinAirHurt:a.karinAir??a.move?.jumpState;
 const state=Object.freeze({from:a.active, jumpTimes:before?.jumpTimes??0,airHitTimes:before?.airHitTimes??(a.karinAirSpent?0:1),spent:a.karinAirSpent===true});airHurts.add(state);
 return {actorSymbol:symbol,karinAirHurt:state,karinDash:null,airDash:false,grounded:false,canBeHit:false,isAllowBeHit:false,isApplyG:true,gravityEnabled:true,isCross:false,isDashing:false,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0};
}
function stepAirVictim(entry,a,c){
 if(!isOriginalKarinAir(entry.karinAir)||a.slot!=="p2"||a.active!=="candidate-hurt"||!airHurts.has(a.karinAirHurt))return undefined;
 const src=a.karinAirHurt,phys=stepStockJumpPhysics(createStockJump(id,a),{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 const age=a.hurtAge+Number(c.animation),gap=Math.max(0,4-age),frame=hurtFrame+Math.min(7,age);
 const actor={...a,...phys,hurtAge:age,frame,grounded:!phys.inAir,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame};
 if(age<=a.hurtHold)return actor;
 const walking=createStockWalk(id,actor),start=createJumpPreviewState(walking),resumed={...actor,karinAirHurt:null,karinDefenseResume:true,canBeHit:false,isAllowBeHit:false,hitGap:0,justDefenseFrames:6};
 // hurtResume sets _isTouchFloor=true if the actual fighter is now down;
 // otherwise idle calls fall and preserves the remaining airborne counters.
 if(!phys.inAir)return {...resumed,...walking,move:start,active:"move",actionState:0,actionLabel:"站立",cachedBodyFrame:1,idleFrame:3,grounded:true,karinAirSpent:false};
 const move=resumeJumpFromAction(start,{...phys,airHitTimes:src.airHitTimes},c.tick,{fromFrame:frame,jumpTimes:src.jumpTimes,event:"karin-air-hurt-end"});
 return {...resumed,...move.actor,move,active:"move",frame:move.actor.frame,actionLabel:"落",cachedBodyFrame:null,grounded:false,karinAirSpent:src.spent};
}
// Actor projection recreates pose, not FighterMain energy.
const keepEnergy=(entry,a)=>entry.karinChain?{energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true}:{};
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
  if(a.karinSuperHold!=null&&a.active==="hurt"){
    const n=stepStockAssistOrdinaryVictim(a,clock,{holdKey:"karinSuperHold",resumeKey:"karinSuperResume"});
    return {actor:a,next:n.karinSuperHold==null?{...n,karinSuperHurtId:null}:n};
  }
  if(a.karinSuperHold!=null)return {actor:{...a,karinSuperHold:null,karinSuperHurtId:null}};
  if(a.karinSuperResume&&clock.animation)return {actor:{...a,karinSuperResume:false,canBeHit:true,isAllowBeHit:true}};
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
    karinGround:null,candidateJ:null,karinDash:null,karinThrow:null,karinUpperBisha:null,karinHeal:null,vec2X:0,damping2X:0,
    cachedBodyFrame:n.bodyWarm?n.frame:null,isCross:false,isDashing:false,isApplyG:true,gravityEnabled:true,
    canBeHit:a.canBeHit!==false||a.active==="dash",isAllowBeHit:a.isAllowBeHit!==false||a.active==="dash"};
  return n.phase==="idle"?clear({...actor,karinNeutralBisha:null}):actor;
}
function upperCast(entry,a,input,clock,constrainedX,clear){
  const p=entry.karinUpperBisha;if(!p||clock.mode!==40||a.slot!=="p2")return undefined;
  const prior=a.active==="karin-upper-bisha"?a.karinUpperBisha:null,
    entered=enterKarinUpperBisha(p,{...a,actorSymbol:symbol,x:constrainedX},input,{enabled:clock.actionEnabled!==false,speedPlus:clock.speedPlus??.5});
  if(!prior&&!entered)return undefined;
  const n=entered??stepKarinUpperBisha(p,prior,{animation:clock.animation,x:constrainedX,y:a.y});
  // FighterCtrler.addHpPercent uses hpMax (not remaining HP), then BaseGameSprite caps.
  const requested=a.hpMax*n.healPercent,hp=Math.min(a.hpMax,a.hp+requested),heal=requested>0?Object.freeze({
    frame:n.frame,loop:n.loops,before:a.hp,requested,after:hp,delta:hp-a.hp}):null;
  const actor={...a,...n,hp,qi:entered?entered.qi:a.qi,karinUpperBisha:n,karinHeal:heal,active:"karin-upper-bisha",
    karinGround:null,candidateJ:null,karinDash:null,karinThrow:null,karinNeutralBisha:null,vec2X:0,damping2X:0,
    cachedBodyFrame:n.bodyWarm?n.frame:null,isCross:false,isDashing:false,isApplyG:true,gravityEnabled:true,
    canBeHit:a.canBeHit!==false||a.active==="dash",isAllowBeHit:a.isAllowBeHit!==false||a.active==="dash"};
  return n.phase==="idle"?clear({...actor,karinUpperBisha:null,karinHeal:null}):actor;
}
// F744 setAllAct is an authored grant. Normalize only once an actually
// supported action can consume it; unpayable super/empty input leaves the loop live.
function releaseUpper(entry,a,b,input,clock,constrainedX,clear,bodyOf,move){
  if(clock.mode!==40||clock.actionEnabled===false||a.slot!=="p2"||a.active!=="karin-upper-bisha"||
     a.frame!==a.karinUpperBisha?.frame||!hasKarinUpperFreeGrant(entry.karinUpperBisha,a.karinUpperBisha))return undefined;
  const actor=clear({...a,karinUpperBisha:null,karinHeal:null});
  // Original catch is tried before other ground actions. Only a real caught
  // opponent ends the cast, not a horizontal button alone or expired buffer.
  if(input.left||input.right){
    const caught=pollThrow(entry,actor,b,input,clock,bodyOf,constrainedX,clear).next;
    if(caught)return {next:caught};
  }
  if(input.super)return undefined;
  // renderFloorAction enters defense before jumpDown. On the bottom the
  // latter rejects, while the former still consumes F744. A real roof
  // drop may supersede that guard on the same callback.
  if(input.down&&!input.up&&!input.attack&&!input.skill&&!input.assist&&isKarinDefenseEntry(entry)){
    if(input.jump){const next=dropFromGrantedRoof(actor,b,input,clock);if(next)return {next};}
    const camera={zoom:clock.camera.zoom,autoZoomMin:1,screenRect:clock.camera.targetRect},
      fixed=resolveStagePosition({...actor,isFighter:true},{stage:clock.stage,camera});
    const next=karinDefense.step(entry,actor,{...input,jump:false},clock,fixed,clear);
    if(next&&!next.grant)return {next};
    return undefined;
  }
  const dash=stepKarinGroundDash(entry,{...actor,actorSymbol:symbol},b,input,clock);
  if(dash)return {next:dash};
  if(entry.karinDirections&&chooseKarinGround(entry.karinDirections,{...actor,actorSymbol:symbol},input,{enabled:true}))return {actor};
  if(input.attack&&!input.up&&!input.down&&!input.jump&&!input.assist&&!input.guard)return {actor};
  if(input.jump&&!input.attack&&!input.skill&&!input.assist||!input.attack&&!input.skill&&!input.assist&&!input.up&&!input.down&&(input.left!==input.right)) {
    const next=move(actor,b,input,clock);
    if(next.pose==="walk"||next.pose==="jump")return {next};
  }
  return undefined;
}
function upperContact(entry,a,b,world,bodyOf){
  if(!entry.karinUpperBisha||world.mode!==40||a.active!=="karin-upper-bisha")return undefined;
  if(!world.animation||!a.alive||!b.alive||b.id!=="ichigo"||b.cachedBodyFrame!==b.frame||b.hitGap>0||b.canBeHit===false||b.isAllowBeHit===false)return null;
  const h=sampleKarinUpperBisha(entry.karinUpperBisha,a.karinUpperBisha,a,bodyOf(b));
  return h?{...h,karinUpperBisha:true}:null;
}
function superCast(entry,a,target,input,clock,constrainedX,clear){
  const p=entry.karinSuperBisha;if(!p||clock.mode!==40||a.slot!=="p2")return undefined;
  const prior=a.active==="karin-super-bisha"?a.karinSuperBisha:null;
  const entered=prior?null:enterKarinSuperBisha(p,{...a,actorSymbol:symbol,x:constrainedX},input,{entry,enabled:clock.actionEnabled!==false,speedPlus:clock.speedPlus??.5});
  if(!prior&&!entered)return undefined;
  const n=entered??stepKarinSuperBisha(p,prior,{animation:clock.animation,x:constrainedX,y:a.y,
    confirmation:a.karinSuperConfirmation,targetHurtId:target.karinSuperHurtId});
  const actor={...a,...n,...(entered?clearKarinDefense(a):{}),qi:entered?entered.qi:a.qi,karinSuperBisha:n,karinSuperConfirmation:entered?null:a.karinSuperConfirmation,
    active:"karin-super-bisha",karinGround:null,candidateJ:null,karinDash:null,karinThrow:null,karinNeutralBisha:null,
    karinUpperBisha:null,karinHeal:null,vec2X:0,damping2X:0,cachedBodyFrame:n.bodyWarm?n.frame:null,
    isCross:false,isDashing:false,isApplyG:true,gravityEnabled:true,
    canBeHit:a.canBeHit!==false||a.active==="dash",isAllowBeHit:a.isAllowBeHit!==false||a.active==="dash"};
  return n.phase==="idle"?clear({...actor,karinSuperBisha:null,karinSuperConfirmation:null}):actor;
}
function advanceSuper(entry,old,next,clock,target,bodyOf){
  const p=entry.karinSuperBisha;if(!p||clock.mode!==40||old.slot!=="p2")return next;
  const shots=(old.karinSuperShots??[]).map(q=>advanceKarinSuperAttacker(p,q,{animation:clock.animation,target,body:bodyOf(target),
    speedPlus:clock.speedPlus??.5})).filter(Boolean);
  const spawn=next.active==="karin-super-bisha"?spawnKarinSuperAttacker(p,next.karinSuperBisha,{...next,actorSymbol:symbol},target,clock.tick):null;
  if(spawn)shots.push(spawn);
  return {...next,karinSuperShots:Object.freeze(shots)};
}
function superContact(entry,owner,victim,world,bodyOf){
  if(!entry.karinSuperBisha||world.mode!==40||!world.animation)return null;
  for(const q of owner.karinSuperShots??[]){
    const hit=sampleKarinSuperAttacker(entry.karinSuperBisha,q,victim,bodyOf(victim),world);
    if(hit)return {hit,facing:q.facing};
  }
  return null;
}
function superConfirmation(entry,owner,sample,receipt){
  return confirmKarinSuperHit(entry.karinSuperBisha,owner.karinSuperBisha,sample,receipt);
}
// Any later real hurt receipt, including an independently scheduled assist,
// replaces FighterMain.hurtHit. Guard receipts do not create a hurtHit.
function reconcileExternalContacts(pair){
  if(pair.p1.karinSuperHurtId==null)return pair;
  const last=[...(pair.contacts??[])].reverse().find(h=>h.target==="p1"&&["hit","steel"].includes(h.kind));
  if(!last||last.id===pair.p1.karinSuperHurtId&&[309,377].includes(last.detachedSymbol))return pair;
  return {...pair,p1:{...pair.p1,karinSuperHold:null,karinSuperHurtId:null}};
}
function beginSuperHold(victim,hit){
  return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:Math.max(4,Math.round(hit.hitVO.hurtTime*.03)+3),holdKey:"karinSuperHold"}),
    karinSuperHurtId:hit.id,karinSuperResume:false};
}
function neutralCasterOnly(entry,battle,animation){
  const z=battle.p2.karinSuperBisha,superPack=entry?.karinSuperBisha;
  if(z?.casterOnly&&isKarinSuperBishaClock(superPack,z)){
    const a=battle.p2,n=stepKarinSuperBisha(superPack,z,{animation,worldRan:false});
    return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:Object.freeze([]),p2:{...a,...n,qi:a.qi,
      karinSuperBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
  }
  const a=battle.p2,u=a.karinUpperBisha,upper=entry?.karinUpperBisha;
  if(u?.casterOnly&&isKarinUpperBishaClock(upper,u)){
    const n=stepKarinUpperBisha(upper,u,{animation,worldRan:false});
    return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:Object.freeze([]),
      p2:{...a,...n,qi:a.qi,karinUpperBisha:n,karinHeal:null,cachedBodyFrame:n.bodyWarm?n.frame:null}};
  }
  const p=entry?.karinNeutralBisha,s=a.karinNeutralBisha;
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
function dropFromGrantedRoof(a,b,input,c){
  const prior=createJumpPreviewState({...createStockWalk(id,a),actionState:a.actionState}),camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
  const n=stepJumpPreview(prior,input,{world:c.tick,animation:c.animation,targetX:b.x,stage:c.stage,camera,
    speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5,enabled:c.actionEnabled!==false,jumpEnabled:true,roofDropEnabled:true});
  // Never consume a grant when the authentic jump controller rejects the
  // actual platform geometry (e.g. main ground).
  if(n.evidence.event!=="drop")return undefined;
  return {...a,...clearKarinDefense(a),...n.actor,move:n,active:"move",grounded:!n.actor.inAir,cachedBodyFrame:c.animation?n.actor.frame:a.cachedBodyFrame};
}
function stepDefense(entry,a,b,input,c,fixed,clear){
  if(!isKarinDefenseEntry(entry)||c.mode!==40||a.slot!=="p2")return {actor:a};
  if(a.karinDefenseResume&&c.animation)a={...a,karinDefenseResume:false,canBeHit:true,isAllowBeHit:true};
  // Original renderFloorAction enters defense before checking jumpDown.
  // A fresh warmed stand may do both on the same real callback. The native
  // floor gate still rejects a drop on the main floor, leaving defense.
  if(c.actionEnabled!==false&&a.active==="move"&&!a.move?.jumpState&&a.pose==="idle"&&a.frame===1&&a.grounded&&!a.inAir&&a.vecX===0&&a.vecY===0&&input.down&&input.jump&&!input.up&&!input.attack&&!input.skill&&!input.super&&!input.assist){
    const next=dropFromGrantedRoof(a,b,input,c);if(next)return {actor:a,next};
    input={...input,jump:false};
  }
  const g=karinDefense.step(entry,a,input,c,fixed,clear);
  if(g?.grant==="roof-drop")return {actor:a,next:dropFromGrantedRoof(a,b,input,c)};
  if(g?.grant)return {actor:a};
  return {actor:a,next:g??undefined};
}
function guardSample(entry,a,b,world){
  if(world.mode!==40||a.id!=="ichigo"||!isKarinDefenseActor(b))return undefined;
  return karinDefense.sample(entry,a,b);
}
function guardResolve(entry,h,a,b){
  return isKarinDefenseActor(b)?karinDefense.resolve(entry,h,a,b):null;
}
function stepAir(entry,a,input,c){
  const p=entry.karinAir;if(!p||c.mode!==40||a.slot!=="p2")return undefined;
  const options={animation:c.animation,enabled:c.actionEnabled!==false,stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5,x:a.x,y:a.y};
  const prior=a.active==="karin-air"?a.karinAir:null;
  const n=prior?stepKarinAir(p,prior,input,options):enterKarinAir(p,{...a,actorSymbol:symbol},input,options);
  if(!n)return undefined;
  const gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),actor={...a,...n,active:"karin-air",karinAir:n,karinAirSpent:true,karinGround:null,candidateJ:null,grounded:!n.inAir,cachedBodyFrame:n.bodyWarm?n.frame:null,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
  if(n.phase!=="fall")return actor;
  const walk=createJumpPreviewState(createStockWalk(id,n)),next=resumeJumpFromAction(walk,n,c.tick,{fromFrame:n.fromFrame,jumpTimes:0,event:"karin-air-end",deferLanding:true});
  return {...actor,...next.actor,move:next,active:"move",karinAir:null,grounded:!n.inAir,cachedBodyFrame:null};
}
function stepGround(entry, a, target, input, clock, constrainedX, clear, move) {
  const dash = stepKarinGroundDash(entry, { ...a, actorSymbol: symbol }, target, input, clock);
  if (dash) return dash;
  const air=stepAir(entry,a,input,clock);if(air)return air;
  const airDash=stepKarinAirDash(entry,{...a,actorSymbol:symbol},target,input,clock);if(airDash)return airDash;
  const prior = a.active === "karin-ground" ? a.karinGround : null;
  const packs = entry.karinDirections, enabled = clock.actionEnabled !== false;
  if (prior && a.frame === prior.frame && input.jump && !input.attack && !input.skill && !input.super && !input.assist &&
      enabled && hasKarinGroundGrant(packs[prior.group], prior, "jump")) {
    return move(clear(a), target, input, clock);
  }
  const speedPlus = clock.speedPlus ?? .5;
  const entered = enterKarinGround(packs, { ...a, actorSymbol: symbol }, input, { enabled, x: constrainedX, speedPlus });
  if (!entered && !prior) return entry.karinAir&&a.active==="move"&&a.move?.jumpState?.inAir?move(a,target,input,{...clock,karinAirJump:true}):undefined;
  const n = entered ?? stepKarinGround(packs[prior.group], prior, {
    animation: clock.animation, constrainedX, target, stage: clock.stage, speedPlus
  });
  const actor = { ...a, ...n, ...(entered?clearKarinDefense(a):{}), candidateJ: null, karinGround: n, qi: Math.min(300, a.qi + n.qiDelta),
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
  const opts = {animation: clock.animation, stage: clock.stage, speedPlus: clock.speedPlus ?? .5};
  const shots = (old.karinShots ?? []).map(q => advanceKarinProjectile(pack, q, opts)).filter(Boolean);
  const spawn = fireKarinProjectile(pack, next.karinGround, { ...next, actorSymbol: symbol }, clock.tick);
  // Original GameMainLogicCtrler renders the appended sprite in the same live vector.
  if (spawn) {
    const shot = advanceKarinProjectile(pack, spawn, opts);
    if (shot) shots.push(shot);
  }
  const air=entry.karinAir,airShots=(old.karinAirShots??[]).map(q=>stepKarinAirU(air,q,{animation:clock.animation,stage:clock.stage,speedPlus:clock.speedPlus??.5})).filter(Boolean);
  const airSpawn=air&&fireKarinAirU(air,next.karinAir,{...next,actorSymbol:symbol},clock.tick);
  if(airSpawn)airShots.push(airSpawn);
  const returned=next.active==="move"&&next.grounded&&next.pose==="idle";
  return {...next,karinShots:Object.freeze(shots),karinAirShots:Object.freeze(airShots),...(returned?{karinAirSpent:false}:{})};
}

function draw(entry, ctx, a, x, y) {
  if(isKarinDefenseActor(a)&&isKarinDefenseEntry(entry))return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
  if(a.active==="karin-super-bisha"&&entry.karinSuperBisha)return entry.karinSuperBisha.draw(ctx,a.frame,x,y,a.facing);
  if(a.active==="karin-upper-bisha"&&entry.karinUpperBisha)return entry.karinUpperBisha.draw(ctx,a.frame,x,y,a.facing,a.karinUpperBisha.childTick);
  if(a.active==="karin-neutral-bisha"&&entry.karinNeutralBisha)return entry.karinNeutralBisha.draw(ctx,a.frame,x,y,a.facing);
  if(a.active==="karin-throw"&&entry.karinThrows)return entry.karinThrows.draw(ctx,a.frame,x,y,a.facing);
  if (a.active === "dash" && (isKarinGroundDashReceipt(a.karinDash)||isKarinAirDashReceipt(a.karinDash)))
    return entry.dash.draw(ctx, { frame: a.frame, x, y, facing: a.facing });
  if(a.active==="karin-air"&&entry.karinAir)return entry.karinAir.draw(ctx,a.frame,x,y,a.facing);
  if (a.active === "karin-ground" && entry.karinDirections)
    return entry.karinDirections[a.karinGround.group].draw(ctx, a.frame, x, y, a.facing);
}

function body(entry, a) {
  if(isKarinDefenseActor(a)&&isKarinDefenseEntry(entry))return entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="karin-super-bisha"&&entry.karinSuperBisha)return entry.karinSuperBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="karin-upper-bisha"&&entry.karinUpperBisha)return entry.karinUpperBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="karin-neutral-bisha"&&entry.karinNeutralBisha)return entry.karinNeutralBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="karin-throw"&&entry.karinThrows)return entry.karinThrows.bodyArea(a.frame,a.x,a.y,a.facing);
  if (a.active === "dash" && (isKarinGroundDashReceipt(a.karinDash)||isKarinAirDashReceipt(a.karinDash))) return entry.dash.body(a);
  if(a.active==="karin-air"&&entry.karinAir)return entry.karinAir.bodyArea(a.frame,a.x,a.y,a.facing);
  if (a.active === "karin-ground" && entry.karinDirections)
    return entry.karinDirections[a.karinGround.group].bodyArea(a.frame, a.x, a.y, a.facing);
}

const edges = r => ({ left: r.x, top: r.y, right: r.x + r.width, bottom: r.y + r.height });
function contact(entry, a, b, mode, bodyOf) {
  if (mode !== 40 || a.id !== id || b.id !== "ichigo" || !(b.hp >= 0) || b.cachedBodyFrame !== b.frame ||
      b.hitGap || b.canBeHit === false || b.isAllowBeHit === false) return undefined;
  if(entry.karinAir&&a.active==="karin-air")return a.cachedBodyFrame===a.frame?sampleKarinAirJ(entry.karinAir,a.karinAir,a,bodyOf(b)):null;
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
  const air=entry.karinAir,airShots=[...(owner.karinAirShots??[])];
  for(const [i,q] of airShots.entries()){
    const h=sampleKarinAirU(air,q,victim,bodyOf(victim),world),next=h&&hitKarinAirU(air,q,h);
    if(!next)continue;airShots[i]=next;
    return {state:{karinShots:Object.freeze(shots),karinAirShots:Object.freeze(airShots)},hit:h,facing:q.facing,symbol,gain:h.hitVO.power*.1};
  }
  return {state:{karinShots:Object.freeze(shots),karinAirShots:Object.freeze(airShots)}};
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
  if(entry.karinAir)for(const f of [92,96,100,104,129,130])extra[f]=entry.karinAir.sound(f);
  const ids = [...base, ...Object.keys(extra).map(Number)];
  return { ids, buffers: { ...buffers, ...extra }, cues: frame => ids.includes(frame) ? [frame] : [] };
}

export { enterKarinFirstJ as enterJ, stepKarinFirstJ as stepJ, readKarinFirstJHitVO as readHitVO };
export const ground = Object.freeze({ directions, keepEnergy, stepGround, advanceShots, draw, body,airHurtTarget,airHurtState,stepVictim:stepAirVictim, chainArt, chainOptions,
  contact, projectileContact, audio,pollThrow,throwContact,stepThrowVictim,beginThrowHold,neutralCast,neutralCasterOnly,advanceNeutral,neutralContact,upperCast,releaseUpper,upperContact,superCast,advanceSuper,superContact,superConfirmation,beginSuperHold,reconcileExternalContacts,stepDefense,guardSample,guardResolve,clearDefense:clearKarinDefense,
  breakDefenseFreeze:h=>h?.kind==="break"&&h.attacker==="p1"&&h.target==="p2"&&h.id==="k1"&&h.effectType===2,
  ownsEnergyTick:(old,next)=>isKarinAirDashReceipt(next.karinDash)&&next.karinDash!==old.karinDash,
  ownsDefenseEnergy:(old,next)=>next.active==="karin-guard"||old.active==="karin-guard"&&next.active==="move"&&next.pose==="idle" });
