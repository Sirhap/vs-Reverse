import {enterIchigoAirU,advanceIchigoAirU} from "./stock-ichigo-air-u.mjs";
import {enterIchigoAirJ,stepIchigoAirJ} from "./stock-ichigo-air-j.mjs";
import {enterIchigoUpU,advanceIchigoUpU,hasIchigoUpUJumpGrant} from "./stock-ichigo-up-u.mjs";
import {enterIchigoDownU,advanceIchigoDownU} from "./stock-ichigo-down-u.mjs";
import {enterIchigoUpJ,advanceIchigoUpJ,hasIchigoUpJJumpGrant} from "./stock-ichigo-up-j.mjs";
import {enterIchigoDownJ,advanceIchigoDownJ} from "./stock-ichigo-down-j.mjs";
import {enterIchigoThirdJ,stepIchigoThirdJ,stepIchigoThirdJHurt} from "./stock-ichigo-third-j.mjs";
import {enterIchigoThrow,stepIchigoThrow,stepIchigoThrowHeld} from "./stock-ichigo-throw.mjs";
import {pollNarutoTrainingThrow1} from "./stock-naruto-training-throw1.mjs";
import {localStockCatchKnownFailed,ichigoTrainingCatchRelation,localStockWorldBody} from "./local-duel-contact.mjs";
import {appendStockHurtDamage} from "./stock-naruto-zhao3-victim.mjs";
import * as ichigoJ from "./stock-j-action.mjs";
import * as ichigoChain from "./stock-j-chain-action.mjs";
import {enterLocalIchigoGroundU,advanceStockIchigoGroundU,isStockIchigoGroundUAction} from "./stock-ichigo-ground-u.mjs";
import {newGetsugaGuardLife,beginIchigoGroundURecoveryCallback,stepIchigoGroundUGuardBreak,stepIchigoGroundUGuardEnergy} from "./stock-ichigo-ground-u-guard.mjs";
import {isStockNarutoGroundUFlyState,stepStockNarutoGroundUFly} from "./stock-naruto-ground-u-fly.mjs";
import * as guard from "./stock-guard.mjs";
import { createStockWalk, advanceStockWalkPosition } from "./stock-walk.mjs";
import { createJumpPreviewState, jumpPreviewDrawable, stepJumpPreview } from "./jump-preview-state.mjs";
import { DEFAULT_STAGE_SPEED_PLUS, resolveStagePosition } from "./xianshi-stage.mjs";

export {isStockIchigoGroundUAction};

const idleLabel = "站立";
const attackLabel = "砍1";
const primaryStop = { vecX: 0, vecY: 0 };

export function createLocalStockActor(id, position) {
  const current = createStockWalk(id, position);
  return { ...current, slot: position.slot, hp: 1000, energy: id==="uryuu"?150:100, ...(id==="uryuu"?{energyMax:150}:{}), actionState: 0,
    ...(id === "ichigo" && position.slot === "p1" ? guard.newIchigoGuardLife() : {}),
    ...(id === "naruto" && position.slot === "p2" ? newGetsugaGuardLife() : {}),
    cachedBodyFrame: 1, actionLabel: idleLabel, alive: true, grounded: true,
    active: "move", move: createJumpPreviewState(current), idleFrame: 2, justDefenseFrames: 0, attackEvent: null };
}

export function neutralActor(actor, animation) {
  const current = createStockWalk(actor.id, { x: actor.x, y: actor.y, facing: actor.facing });
  return { ...actor, ...current, ...primaryStop, grounded: true, active: "move", childFrame:0,
    move: createJumpPreviewState(current), actionState: 0, cachedBodyFrame: 1,
    actionLabel: idleLabel, idleFrame: animation ? 3 : 2, justDefenseFrames: 6, attackEvent: null };
}

function bakeMove(actor, moved, animation) {
  const { actor: displayActor, evidence } = moved;
  const frame = displayActor.frame;
  const idleFrame = displayActor.pose === "idle" ? actor.pose !== "idle"
    ? animation ? 3 : 2 : animation ? (actor.idleFrame % 12) + 1 : actor.idleFrame : actor.idleFrame;
  return { ...actor, ...displayActor, move: moved, cachedBodyFrame: animation ? frame :
    actor.cachedBodyFrame, actionLabel: displayActor.pose === "idle" ? idleLabel :
    displayActor.pose === "walk" ? "走" : "跳", actionState: evidence.action ?? 0,
    grounded: !displayActor.inAir, idleFrame,
    justDefenseFrames: displayActor.pose === "idle" && actor.pose !== "idle" ? 6 : Math.max(0, (actor.justDefenseFrames ?? 0)-1),
    attackEvent: null,...(actor.airJSpent!==undefined?{airJSpent:displayActor.inAir?actor.airJSpent:false}:{}) };
}

function stageCamera(camera) {
  return { zoom: camera.zoom, autoZoomMin: 1, screenRect: camera.targetRect };
}

function decay(v, d) {
  return Math.sign(v) * Math.max(0, Math.abs(v) - Math.max(0,d));
}

function stockAttack(args, maybeNaruto) {
  const { actor, sample, animation } = args;
  if (actor.id === "ichigo") {
    const next = ichigoChain.readStockJChainAction(actor, sample, { alive: true, grounded: actor.grounded }) === "砍2"
      ? ichigoChain.enterStockJChainAction(actor) : actor;
    const advanced = next.actionLabel === "砍2"
      ? ichigoChain.advanceStockJChainAction(next, { animation })
      : ichigoJ.advanceStockJAction(next, { animation });
    return { ...advanced, attackEvent: next === actor ? null : 144 };
  }
  if (!maybeNaruto) throw new TypeError("Naruto attack cannot run without an approved controller");
  return { ...maybeNaruto.advanceNarutoJ1Action(actor, { animation }), attackEvent: null };
}

/** Create the source control adapter for the signed role capabilities.
 * Narrowly supports actual source idle/walk/first jump, grounded J, Naruto
 * block and normal hurt. Never paints a state the asset catalog didn't admit. */
export function makeLocalStockStep({ narutoJ = null, capabilities }) {
  const step = (actor, opponent, sample, context) => {
    const { animation, camera, tick, speedPlus=.5 } = context;
    actor=beginIchigoGroundURecoveryCallback(actor,animation);
    if(actor.throwResumePending&&animation)actor={...actor,throwResumePending:false,canBeHit:true,isAllowBeHit:true};
    if(actor.j3HurtResume&&animation)actor={...actor,j3HurtResume:false,canBeHit:true,isAllowBeHit:true};
    if(actor.active==="ichigo-air-j-hurt"||actor.active==="ichigo-j3-hurt"||actor.active==="ichigo-up-j-hurt"||actor.active==="ichigo-down-u-hurt")return stepIchigoThirdJHurt(actor,context);
    const accepted = capabilities[actor.slot];
    if(actor.active==="ground-u-fly"&&isStockNarutoGroundUFlyState(actor.groundUFly)){
      const {state,receipt}=stepStockNarutoGroundUFly(actor.groundUFly,{animation,camera:stageCamera(camera)});
      const next={...actor,...state,groundUFly:state,groundUFlyEvents:receipt.events};
      if(state.phase!=="idle"||state.justHurtResume)return next;
      const {groundUFly,groundUFlyEvents,...released}=next;
      return neutralActor(released,animation);
    }
    if(actor.active==="ichigo-air-u")return advanceIchigoAirU(actor,context);
    const airU=enterIchigoAirU(actor,sample,context);if(airU)return airU;
    if(actor.active==="ichigo-air-j")return stepIchigoAirJ(actor,sample,context);
    const airJ=enterIchigoAirJ(actor,sample,context);if(airJ)return airJ;
    const fixed = resolveStagePosition({ ...actor, isFighter: true }, { stage:context.stage, camera: stageCamera(camera),speedPlus });
    const moved = advanceStockWalkPosition(fixed,{speedPlus});
    const grounded = !moved.inAir;
    let now = { ...moved, grounded, attackEvent: null, swingFrame: null, throwCue:false };
    if(actor.slot==="p2"&&actor.id==="naruto"&&context.narutoThrow1){
      const pack=context.narutoThrow1,{actor:polled,next:s}=pollNarutoTrainingThrow1(pack,actor,opponent,sample,context,localStockWorldBody,fixed.x);
      actor=polled;now={...now,narutoCatchJ:polled.narutoCatchJ};
      if(s){
        const e=animation?guard.stepStockGuardEnergyAnimation({...now,actionState:11}):now;
        const hitGap=Math.max(0,(actor.hitGap??0)-Number(animation));
        const next={...e,...s,hitGap,canBeHit:hitGap===0,isAllowBeHit:hitGap===0,narutoThrow1:s,narutoThrow1Pack:pack,qi:Math.min(300,(actor.qi??0)+s.qiDelta),active:"naruto-throw1",pose:"attack",cachedBodyFrame:s.bodyWarm?s.frame:null,attackEvent:actor.active==="naruto-throw1"?null:520};
        return s.phase==="idle"?neutralActor({...next,narutoThrow1:null,narutoThrow1Pack:null},animation):next;
      }
    }
    // F259/F383 explicitly call setJump(), after the previous attack ends.
    // FighterKeyCtrl.jump excludes J, not S, and neither recovery grants
    // jumpDown. Consume the real grant through the common ground controller
    // from the previous physical position; its world poll spends vectors once.
    if(context.mode===40&&context.actionEnabled!==false&&actor.id==="ichigo"&&actor.slot==="p1"&&
       actor.alive&&grounded&&accepted.includes("jump")&&sample.jump&&!sample.attack&&
       (context.ichigoUpJ===true&&hasIchigoUpJJumpGrant(actor)||context.ichigoUpU===true&&hasIchigoUpUJumpGrant(actor))){
      const seed=createJumpPreviewState({...createStockWalk(actor.id,actor),
        vecX:actor.vecX,vecY:actor.vecY,gravity:actor.gravity,isTouchBottom:actor.isTouchBottom,
        platformContact:actor.platformContact,actionState:actor.actionState});
      const jump=stepJumpPreview(seed,{...sample,down:false},{world:tick,animation,targetX:opponent.x,
        stage:context.stage,camera:stageCamera(camera),speedPlus,actorSpeedPlus:speedPlus,
        fighterSpeed:context.fighterSpeed,enabled:true,jumpEnabled:true,airJumpEnabled:context.ichigoAirJump===true});
      if(jump.jumpState)return bakeMove({...actor,active:"move",actionGrants:Object.freeze({}),
        upJCue:null,upJShine:false,upUCue:null,upUFire:false,upUShine:false,justDefenseFrames:0},jump,animation);
    }
    if(actor.active==="ichigo-up-u"){
      const next=advanceIchigoUpU(now,{animation});return next.active==="move"?neutralActor(next,animation):next;
    }
    if(actor.active==="ichigo-down-u"){
      const upU=enterIchigoUpU(now,sample,{enabled:context.actionEnabled!==false&&context.ichigoUpU===true});
      if(upU)return advanceIchigoUpU(upU,{animation,entered:true});
      if(accepted.includes("ichigo-ground-u")){const skill=enterLocalIchigoGroundU(now,sample,context);if(skill)return skill;}
      const next=advanceIchigoDownU(now,{animation,speedPlus,target:opponent});return next.active==="move"?neutralActor(next,animation):next;
    }
    if(actor.active==="ichigo-up-j"){
      const next=advanceIchigoUpJ(now,{animation});return next.active==="move"?neutralActor(next,animation):next;
    }
    if(actor.active==="ichigo-down-j"){
      const next=advanceIchigoDownJ(now,{animation,speedPlus});return next.active==="move"?neutralActor(next,animation):next;
    }
    if(actor.active==="ichigo-throw"){
      const next=stepIchigoThrow(now,animation);return next.active==="move"?neutralActor(next,animation):next;
    }
    if(actor.active==="throw-held"){
      const next=stepIchigoThrowHeld(now,animation);return next.active==="move"?neutralActor(next,animation):next;
    }
    if(isStockIchigoGroundUAction(now)){
      const next=advanceStockIchigoGroundU(now,{animation});
      if(next.active==="ground-u")return next;
      return neutralActor(next,animation);
    }
    const ichigoGuard = actor.id === "ichigo" && actor.slot === "p1" && (context.mode===22&&accepted.includes("ichigo-guard")||context.mode===40&&context.ichigoOwnGuard===true);
    const enterIchigoGuard = ichigoGuard && context.actionEnabled !== false && actor.alive &&
      actor.active === "move" && actor.actionState === 0 && !actor.move.jumpState &&
      grounded && sample.down && !sample.jump;
    if (animation && ichigoGuard && now.guardProfile === guard.ICHIGO_GUARD_PROFILE && !actor.downJEnergyRecovery &&
        now.active !== "guard" && !enterIchigoGuard) now = guard.stepStockGuardEnergyAnimation(now);

    if (actor.active === "ground-u-guard-break") {
      const next=stepIchigoGroundUGuardBreak(now,animation);
      return next.active==="move"?neutralActor(next,animation):next;
    }
    if (actor.active === "hurt") {
      const hurtAge = actor.hurtAge + Number(animation);
      if (hurtAge > actor.hurtHold) return neutralActor({...now,downJGuardBreak:false,bankaiBishaGuardBreak:false}, animation);
      const frame = (actor.id === "ichigo" ? 777 : 1033) + Math.min(hurtAge, 7);
      return { ...now, frame, hurtAge, actionState: 21, actionLabel: "被打",
        vecX: decay(now.vecX, 0.1*speedPlus/.5), hitGap: Math.max(0, (actor.downJGuardBreak||actor.bankaiBishaGuardBreak?10:4) - hurtAge),
        cachedBodyFrame: animation ? frame : now.cachedBodyFrame };
    }

    if (actor.active === "attack") {
      const upU=enterIchigoUpU(now,sample,{enabled:context.actionEnabled!==false&&context.ichigoUpU===true});
      if(upU)return advanceIchigoUpU(upU,{animation,entered:true});
      const downU=enterIchigoDownU(now,sample,{enabled:context.actionEnabled!==false&&context.ichigoDownU===true});
      if(downU)return advanceIchigoDownU(downU,{animation,speedPlus,target:opponent,entered:true});
      const up=enterIchigoUpJ(now,sample,{enabled:context.actionEnabled!==false&&context.ichigoUpJ===true});
      if(up)return advanceIchigoUpJ(up,{animation,entered:true});
      const down=enterIchigoDownJ(now,sample,{enabled:context.actionEnabled!==false&&context.ichigoDownJ===true});
      if(down)return advanceIchigoDownJ(down,{animation,speedPlus,entered:true});
      if(actor.id==="ichigo"&&(now.actionLabel==="砍3"||context.ichigoThirdJ===true)){
        const third=now.actionLabel==="砍3"?now:enterIchigoThirdJ(now,sample,{enabled:context.actionEnabled!==false&&context.ichigoThirdJ===true});
        if(third){
          const next=stepIchigoThirdJ(third,{animation});
          return next.pose==="idle"?neutralActor(next,animation):{...next,active:"attack",cachedBodyFrame:animation?next.frame:now.cachedBodyFrame,attackEvent:third===now?null:164};
        }
      }
      if(accepted.includes("ichigo-ground-u")){
        const skill=enterLocalIchigoGroundU(now,sample,context);
        if(skill)return skill;
      }
      const next = stockAttack({
        actor: now,
        sample: accepted.includes("ground-j2") ? sample : {},
        animation,
      }, narutoJ);
      return next.pose === "idle" ? neutralActor(next, animation) :
        { ...next, active: "attack", cachedBodyFrame: animation ? next.frame : now.cachedBodyFrame };
    }

    // touchFloor("落地") schedules setAttack after delay1; at #642 F76
    // only the basic attack is granted, not catch, skill, defense or walk.
    const ichigoTraining=context.mode===40&&actor.slot==="p1"&&actor.id==="ichigo"&&opponent.id==="naruto";
    const landing=actor.move?.jumpState;
    if(ichigoTraining&&context.ichigoAirJ===true&&context.actionEnabled!==false&&actor.alive&&grounded&&
      actor.active==="move"&&landing?.phase==="landing"&&landing.landingAttackGranted===true&&actor.frame>=76&&actor.frame<79&&
      accepted.includes("ground-j1")&&sample.attack&&!sample.up&&!sample.down&&!sample.jump){
      const entered=ichigoJ.enterStockJAction({...now,pose:"idle",actionState:0});
      const next=stockAttack({actor:entered,sample:{},animation},narutoJ);
      return {...next,active:"attack",cachedBodyFrame:animation?next.frame:now.cachedBodyFrame,attackEvent:127,airJSpent:false};
    }
    const free = !actor.move.jumpState && grounded;
    let ichigoCatchUnknown=false;
    if(ichigoTraining){
      if(!sample.attack&&now.trainingCatch!==undefined)now={...now,trainingCatch:undefined};
      const directionalJ=sample.attack&&(sample.left||sample.right)&&!sample.up&&!sample.down&&!sample.jump;
      if(free&&accepted.includes("ground-j1")&&context.actionEnabled!==false&&
        (directionalJ||sample.attack&&now.trainingCatch==="eligible")){
        // A viable earlier throw must not become a fabricated slash when
        // the target moves during the same unsupported press.
        const relation=now.trainingCatch==="eligible"?"eligible":ichigoTrainingCatchRelation(now,opponent);
        if(relation==="eligible"){
          if(context.ichigoThrow===true&&directionalJ&&now.trainingCatch!=="spent"&&!now.isTouchSide&&!opponent.isTouchSide)
            return stepIchigoThrow(enterIchigoThrow(now),animation);
          if(now.trainingCatch!=="spent")return {...neutralActor(now,animation),trainingCatch:relation};
        }
        // An unproven transient cache permits no attack on this wall, but
        // the real standing/walk animator can warm it for a later poll.
        ichigoCatchUnknown=relation==="unknown";
        if(now.trainingCatch!=="spent")now={...now,trainingCatch:relation};
      }
    }
    let ichigoUBlocked=false,trainingWalkU=false;
    if(ichigoTraining&&free&&accepted.includes("ichigo-ground-u")&&context.actionEnabled!==false){
      if(!sample.skill&&now.trainingCatchU!==undefined)now={...now,trainingCatchU:undefined};
      const directional=sample.skill&&(sample.left||sample.right);
      if(directional||sample.skill&&now.trainingCatchU==="eligible"){
        const relation=now.trainingCatchU==="eligible"?"eligible":ichigoTrainingCatchRelation(now,opponent);
        if(relation==="eligible"&&now.trainingCatchU!=="spent"&&directional&&context.ichigoThrow2===true&&now.y===context.stage.playerBottom&&opponent.y===context.stage.playerBottom&&!now.isTouchSide&&!opponent.isTouchSide)
          return stepIchigoThrow(enterIchigoThrow(now,2),animation);
        if(now.trainingCatchU!=="spent")now={...now,trainingCatchU:relation};
        // Until the signed second throw is available, keep its earlier real
        // priority for the whole press. Cold caches may warm naturally.
        if(relation==="eligible"&&!sample.attack&&now.trainingCatchU!=="spent")return {...neutralActor(now,animation),trainingCatchU:relation};
        ichigoUBlocked=relation!=="failed"&&now.trainingCatchU!=="spent";
      }
      trainingWalkU=!ichigoUBlocked&&(!directional||now.trainingCatchU==="failed"||now.trainingCatchU==="spent");
    }
    if(free&&ichigoTraining&&actor.active!=="guard"){
      const upU=enterIchigoUpU(now,sample,{enabled:context.actionEnabled!==false&&context.ichigoUpU===true});
      if(upU)return advanceIchigoUpU(upU,{animation,entered:true});
      const downU=enterIchigoDownU(now,sample,{enabled:context.actionEnabled!==false&&context.ichigoDownU===true});
      if(downU)return advanceIchigoDownU(downU,{animation,speedPlus,target:opponent,entered:true});
      const up=enterIchigoUpJ(now,sample,{enabled:context.actionEnabled!==false&&context.ichigoUpJ===true});
      if(up)return advanceIchigoUpJ(up,{animation,entered:true});
      const down=enterIchigoDownJ(now,sample,{enabled:context.actionEnabled!==false&&context.ichigoDownJ===true});
      if(down)return advanceIchigoDownJ(down,{animation,speedPlus,entered:true});
    }
    if(free&&!ichigoUBlocked&&accepted.includes("ichigo-ground-u")){
      const skill=enterLocalIchigoGroundU(now,sample,{...context,trainingWalkU});
      if(skill)return skill;
    }
    if (free && !ichigoCatchUnknown && accepted.includes("ground-j1") && sample.attack && !sample.up && !sample.down && !sample.jump) {
      const api = actor.id === "ichigo" ? ichigoJ : narutoJ;
      const read = actor.id === "ichigo" ? api?.readStockJAction : api?.readNarutoJ1Action;
      const enter = actor.id === "ichigo" ? api?.enterStockJAction : api?.enterNarutoJ1Action;
      const knownFailedCatch=actor.slot==="p2"&&(context.mode===21||context.mode===40)&&(sample.left||sample.right)&&localStockCatchKnownFailed(now,opponent);
      if (read?.(now, sample, { alive: true, grounded, enabled: true,
      ...(actor.slot==="p2"&&(context.cpuP2CatchVerified||knownFailedCatch||context.narutoThrow1&&now.narutoCatchJ?.left===0)?{catchBuffered:false}:{}) }) === attackLabel) {
        const entered = enter(now);
        const next = stockAttack({ actor: entered, sample: {}, animation }, narutoJ);
        return { ...next, active: "attack", cachedBodyFrame: animation ? next.frame : now.cachedBodyFrame,
          attackEvent: actor.id === "ichigo" ? 127 : 128 };
      }
    }

    // setDefenseAction grants jumpDown; render() excludes guard-hit stun,
    // then doJumpDown clears defense, enters F69, and keeps actionState until
    // the landing idle() callback. Only the signed stable roof guard is here.
    const firstGuard=ichigoTraining&&context.ichigoOwnGuard===true&&guard.hasFirstIchigoGuardGrant(now);
    if(firstGuard){
      const downJ=enterIchigoDownJ(now,sample,{enabled:context.actionEnabled!==false&&context.ichigoDownJ===true});if(downJ)return advanceIchigoDownJ(downJ,{animation,speedPlus,entered:true});
      const downU=enterIchigoDownU(now,sample,{enabled:context.actionEnabled!==false&&context.ichigoDownU===true});if(downU)return advanceIchigoDownU(downU,{animation,speedPlus,target:opponent,entered:true});
    }
    const guardRoofDrop=actor.active==="guard"&&actor.pose==="guard"&&actor.frame===1018&&
      actor.isDefensing&&actor.defenseActive&&!actor.defenseHiting&&actor.alive&&
      actor.vecX===0&&actor.vecY===0&&free&&!moved.isTouchBottom&&
      context.mode===40&&context.narutoAirJump===true&&actor.slot==="p2"&&actor.id==="naruto"&&
      context.actionEnabled!==false&&accepted.includes("jump")&&sample.down&&sample.jump||firstGuard&&free&&!moved.isTouchBottom&&context.actionEnabled!==false&&accepted.includes("jump")&&sample.down&&sample.jump;
    if (!guardRoofDrop && (actor.active === "guard" || enterIchigoGuard ||
        (free && actor.id === "naruto" && accepted.includes("guard") && sample.down &&
         (!sample.jump||context.mode===40&&context.narutoAirJump===true&&moved.isTouchBottom)))) {
      const seed = actor.active === "guard" ? now : {
        ...now, ...guard.createStockGuard(now, { profile: enterIchigoGuard ? guard.ICHIGO_GUARD_PROFILE : undefined }),
        justDefenseFrames: now.justDefenseFrames ?? 0,
      };
      const base = { ...seed, vecX: decay(seed.vecX,(seed.dampingX??0)*speedPlus/.5), grounded };
      // Continue the prior Naruto path unchanged; the explicitly admitted P1
      // lane follows the original global action enable (round or lock).
      const options = { enabled: !ichigoGuard || context.actionEnabled !== false };
      const polled = guard.pollStockGuard(base, sample, options);
      const next = animation ? guard.stepStockGuardAnimation(polled, sample, options) : polled;
      return next.pose === "idle" ? neutralActor(next, animation) :
        { ...next, active: "guard", cachedBodyFrame: animation ? next.frame : now.cachedBodyFrame };
    }

    // The jump/world adapter spends movement itself. Reconcile the previous
    // post-body-push x/y without spending this callback's vectors twice.
    const priorMove = guardRoofDrop?createJumpPreviewState({...createStockWalk(actor.id,moved),actionState:actor.actionState}):
      { ...actor.move, actor: { ...actor.move.actor, x: actor.x, y: actor.y },
      jumpState: actor.move.jumpState ? { ...actor.move.jumpState, x: actor.x, y: actor.y } : null };
    const next = stepJumpPreview(priorMove, sample, { world: tick, animation, targetX: opponent.x,
      stage:context.stage, camera: stageCamera(camera),speedPlus,actorSpeedPlus:speedPlus, fighterSpeed:context.fighterSpeed, groundJumpTimes:context.groundJumpTimes, enabled:context.actionEnabled!==false, jumpEnabled: accepted.includes("jump"), roofDropEnabled:context.mode===40&&context.konanGuardRoofDrop===true&&actor.id==="konan"&&(actor.actorSymbol==null||actor.actorSymbol===561)&&actor.slot==="p2"||context.mode===20&&context.arcadeNarutoRoofDrop===true&&actor.id==="naruto"&&actor.slot==="p2"||context.mode===40&&context.uryuuGuardRoofDrop===true&&actor.id==="uryuu"&&actor.actorSymbol===387&&actor.slot==="p2"||context.mode===22&&context.cpuP2CatchVerified===true&&((actor.id==="naruto"&&actor.slot==="p2")||(actor.id==="ichigo"&&actor.slot==="p1")), airJumpEnabled:context.mode===40&&((context.roleAirJump===true&&actor.slot==="p2")||(context.narutoAirJump===true&&["naruto","renji","chad"].includes(actor.id)&&actor.slot==="p2")||
        (context.ichigoAirJump===true&&(actor.id==="ichigo"||context.bankaiAirJump===true&&(actor.id==="ichigo_wanjie"&&actor.actorSymbol===1168||actor.id==="ichigo_xuhua"&&actor.actorSymbol===2310))&&actor.slot==="p1")||((context.didalaAirJump===true&&actor.id==="didala"||context.kenpachiAirJump===true&&actor.id==="kenpachi"||context.ikkakuAirJump===true&&actor.id==="ikkaku"||context.yinAirJump===true&&actor.id==="yin"||context.karinAirJump===true&&actor.id==="karin"||context.ulquiorraAirJump===true&&actor.id==="ulquiorra"||context.sasukeAirJump===true&&actor.id==="sasuke"||context.sasukeXzAirJump===true&&actor.id==="sasuke_xz"||context.zeroAirJump===true&&actor.id==="ichigo_zero")&&actor.slot==="p2"))||context.mode===20&&context.arcadeNarutoJump===true&&actor.id==="naruto"&&actor.slot==="p1" });
    const movementActor=guardRoofDrop?{...actor,active:"move",defenseActive:false,isDefensing:false,
      defenseHiting:false,defenseHold:0,guardAdvance:0,defenseDelay:0,recoveryDelay:0,defenseHit:null}:actor;
    return bakeMove(ichigoTraining?{...movementActor,trainingCatch:now.trainingCatch,trainingCatchU:now.trainingCatchU}:movementActor, next, animation);
  };
  return (actor,opponent,sample,context)=>{
    const next=stepIchigoGroundUGuardEnergy(actor,step(actor,opponent,sample,context),context.animation);
    if(!context.animation||!actor.downJEnergyRecovery)return next;
    const e=guard.stepStockGuardEnergyAnimation({...next,actionState:next.active==="move"?actor.actionState:next.actionState});
    return {...e,actionState:next.actionState,downJEnergyRecovery:e.energyCooldown>0||e.energy<e.energyMax};
  };
}

export function localStockDrawable(actor) {
  if(actor.active==="suigetsu-hurt"||actor.active==="obito-hurt"||actor.active==="uryuu-assist-hurt"||actor.active==="yachiru-assist-hurt"||actor.active==="kenpachi-guard-break"||actor.active==="byakuya-guard-break"||actor.active==="white2-guard-break"||actor.active==="minato-guard-break"||actor.active==="shishio-guard-break"||actor.active==="byakuya-assist-hurt"||actor.active==="white2-assist-hurt"||actor.active==="minato-assist-hurt"||actor.active==="shishio-assist-hurt"||actor.active==="madara-guard-break"||actor.active==="madara-assist-hurt"||actor.active==="nemu-guard-break"||actor.active==="nemu-assist-hurt"||actor.active==="tsuchikage-guard-break"||actor.active==="tsuchikage-assist-hurt"||actor.active==="kimimaro-guard-break"||actor.active==="kimimaro-assist-hurt"||actor.active==="jiraiya-guard-break"||actor.active==="jiraiya-assist-hurt"||actor.active==="soifon-guard-break"||actor.active==="rangiku-assist-hurt"||actor.active==="yamamoto-guard-break"||actor.active==="padipata-guard-break"||actor.active==="temari-assist-hurt"||actor.active==="hinata-assist-hurt"||actor.active==="ino-assist-hurt"||actor.active==="stake-assist-hurt"||actor.active==="yin-guard-break"||actor.active==="grimmjow-assist-hurt")return {...actor,timeline:"hurt",visualFrame:actor.frame};
  if(actor.active==="suigetsu-fall"||actor.active==="suigetsu-land")return {...actor,timeline:"jump",visualFrame:actor.frame};
  if(actor.active==="shikamaru-bind")return {...actor,timeline:"hurt",visualFrame:actor.frame};
  if(actor.active==="ichigo-air-j-hurt"||actor.active==="ichigo-j3-hurt"||actor.active==="ichigo-up-j-hurt"||actor.active==="ichigo-down-u-hurt")return {...actor,timeline:"hurt",visualFrame:actor.frame};
  if(actor.active==="sai-hurt")return {...actor,timeline:"hurt",visualFrame:actor.frame};
  if(actor.active==="rangiku-fall"||actor.active==="rangiku-land")return {...actor,timeline:"jump",visualFrame:actor.frame,childFrame:actor.childFrame??0};
  if(actor.active==="temari-fall"||actor.active==="temari-land")return {...actor,timeline:"jump",visualFrame:actor.frame,childFrame:actor.childFrame??0};
  if(actor.active==="sai-fall"||actor.active==="sai-land")return {...actor,timeline:"jump",visualFrame:actor.frame};
  if(actor.active==="zhao3-interrupted")return {...actor,timeline:"hurt",visualFrame:actor.frame};
  if(actor.active==="zhao3-hurt"||actor.active==="zhao3-fly"){
    if(actor.frame>=777&&actor.frame<=789)return {...actor,timeline:"hurt",visualFrame:Math.min(784,actor.frame)};
    if(actor.frame>=805&&actor.frame<=822)return {...actor,timeline:"ko-actor",visualFrame:actor.frame<814?805:814};
  }
  if(actor.active==="naruto-air-j"&&actor.pose==="jump")return {...actor,timeline:"jump",visualFrame:actor.frame};
  if(actor.active==="zhao3"&&actor.pose==="jump")return {...actor,timeline:"jump",visualFrame:actor.frame};
  if (actor.active === "move") return { ...jumpPreviewDrawable(actor.move, actor.idleFrame), x: actor.x, y: actor.y };
  if(actor.active==="ground-u-guard-break"||actor.active==="throw-held")return {...actor,timeline:"hurt",visualFrame:actor.frame};
  if(actor.active==="ground-u-fly"&&actor.frame===1)
    return {...actor,timeline:"stand",visualFrame:1};
  const timeline = actor.active === "attack" && actor.actionLabel === "砍3" ? "third-j" : actor.active === "attack" && actor.actionLabel === "砍2" ? "chain" : actor.active;
  return { ...actor, timeline, visualFrame: actor.frame };
}

export function applyLocalStockHurt(actor, hit) {
  const frame = actor.id === "ichigo" ? 777 : 1033;
  const clearGuard = actor.active === "guard" ? {
    defenseActive: false, isDefensing: false, defenseHiting: false, defenseHold: 0, defenseHit: null, canBeHit: true,
  } : {};
  return { ...actor, ...clearGuard, ...(actor.active==="naruto-throw1"?{narutoThrow1:null,narutoThrow1Pack:null}:{}), ...(actor.id==="ichigo"&&actor.slot==="p1"?{currentHurtDamage:appendStockHurtDamage(actor,hit)}:{}), hp: hit.hpAfter, actionState: 21, actionLabel: "被打", active: "hurt",
    pose: "hurt", frame, childFrame:0, cachedBodyFrame: null, hurtAge: 0, hitGap: 4,steelBody:false,
    hurtHold: Math.max(4, Math.round(hit.hitVO.hurtTime / 1000 * 30) + 3),
    vecX: hit.hurtVelocity.x, vecY: hit.hurtVelocity.y };
}
