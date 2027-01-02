// Pure adapter for the opt-in original walk + one natural ground jump preview.
// Caller owns camera/world scheduling, input sampling, assets and Canvas/DOM.
import { createStockWalk, stepStockWalk, STOCK_WALK_PROFILES } from "./stock-walk.mjs";
import {
  createStockJump, pollStockJump, readStockJump, stepStockJumpAnimation,
  stepStockJumpPhysics, STOCK_JUMP_PROFILES,
} from "./stock-jump.mjs";
import { DEFAULT_STAGE_SPEED_PLUS, XIANSHI_STAGE } from "./xianshi-stage.mjs";

// Original root depth 23, verified against the nested placement/tag stream.
// Naruto keeps symbol #49 from F64 into F69 instead of placing it again.
// These source child clips loop without a "stop": four frames except Killer Bee's six.
const CHILD_BY_ROOT = Object.freeze({
  kenshin_bdz:Object.freeze({47:643,52:644,57:644}),
  kenshin:Object.freeze({53:30,58:30}), // original four-frame midair child
  ichigo_neixu_wanjie:Object.freeze({43:767,48:772,53:772}),
  ichigo_neixu:Object.freeze({52:295,58:298,63:298}), // original inner hollow 6/3 frame child loops
  ichigo_xuhua:Object.freeze({60:1895}), // original F5 fall child four frames
  ichigo_xuhua_half:Object.freeze({57:1208}), // original half-hollow four-callback fall child
  ichigo_wanjie:Object.freeze({76:692}), // original Bankai four-callback fall child
  ichigo_zero:Object.freeze({}), // source #270 jump is direct shapes
  madara:Object.freeze({46:40,51:45,56:45}),
  byakuya_wanjie:Object.freeze({46:672,51:672,56:49}),
  kakashi_sw:Object.freeze({65:42}),
  soifon:Object.freeze({}), // source jump shapes are direct.
  ulquiorra_guiren:Object.freeze({46:399,47:399,48:399,49:399,50:399,56:399,57:399,58:399,59:399,60:399}),
  ulquiorra:Object.freeze({40:29,45:29}),
  mayuri:Object.freeze({73:40,74:40,75:40,76:40,77:40}),
  byakuya:Object.freeze({51:44,56:44,61:49}),
  kenpachi:Object.freeze({53:43,58:43,63:50,64:50,65:50,66:50,67:50}),
  aizen:Object.freeze({58:37,63:37}),
  didala:Object.freeze({45:15,46:15,47:15,48:15,49:15,65:41,66:41,67:41,68:41,69:41}),
  grimmjow:Object.freeze({57:47,62:52,67:52}),
  ikkaku:Object.freeze({55:38,60:43,65:43}),
  toushirou:Object.freeze({}),
  toushirou_wanjie:Object.freeze({37:638,38:638,39:638,40:638,45:638,50:643}),
  yin:Object.freeze({55:34,60:34,65:34,66:39,67:39,68:39,69:39}),
  orihime:Object.freeze({}),
  naruto_sw:Object.freeze({...Object.fromEntries(Array.from({length:14},(_,i)=>[55+i,1344])),...Object.fromEntries(Array.from({length:6},(_,i)=>[69+i,1349]))}),
  naruto_yw:Object.freeze({70:781,71:781,72:781,73:781,74:781,75:781}),
  obito:Object.freeze({}),
  renji:Object.freeze({55:43,60:43,65:48}),
  chad:Object.freeze({57:44,62:49,67:44}),
  uryuu:Object.freeze({53:42,58:47,63:47}),
  konan:Object.freeze({}), // original jump is direct shapes
  pain:Object.freeze({46:33,51:36,56:36}),
  orochimaru:Object.freeze({52:41,57:46,62:46}), // original four-cel nested jump clips
  jiraiya:Object.freeze({}), // masked direct jump poses
  naruto_xianren:Object.freeze({55:40,60:51,65:51}),
  itachi:Object.freeze({}), // direct jump shapes F41–65
  juggo:Object.freeze({49:40,54:40,59:45}),
  sasuke_zy:Object.freeze({}), // direct jump roots; #575 is the eight-frame walk clip.
  sasuke_xz:Object.freeze({40:38,45:38,50:44}),
  karin:Object.freeze({54:34,59:39,64:39}),
  temari:Object.freeze({51:43}),
  killerbee:Object.freeze({40:35,45:35,50:38,55:38,60:43,61:43,62:43,63:43,64:43,65:43}),
  gaara:Object.freeze({50:42,55:42,60:47}),
  neji:Object.freeze({50:48,55:53,60:53}),
  kakashi: Object.freeze({}), // all jump poses are direct shapes in the base movie
  lee: Object.freeze({}), // jump poses are direct shapes in outer F2/#472
  sakura: Object.freeze({}), // all jump poses are direct shapes, no child clip
  sasuke: Object.freeze({ 57:40, 62:43, 67:43 }),
  ichigo: Object.freeze({ 59: 57, 69: 64 }),
  naruto: Object.freeze({ 59: 44, 64: 49, 69: 49 }),
});
function advanceVisibleChild(fighter, oldRoot, root, prior) {
  const source = CHILD_BY_ROOT[fighter];
  const symbol = source[root];
  if (symbol === undefined) return 0;
  const length=fighter==="ichigo_neixu"?(symbol===295?6:3):fighter==="mayuri"?3:fighter==="kenpachi"?(symbol===50?9:6):fighter==="kenshin_bdz"||fighter==="killerbee"||fighter==="juggo"||fighter==="naruto_xianren"&&symbol===51?6:4;
  const before=source[oldRoot]===symbol&&prior>=1&&prior<=length?prior:1;
  return before===length?1:before+1;
}

function toJumpActor(actor,groundJumpTimes) {
  // Do not copy a previous jump's transient grants or animation frame counts
  // from the walk projection. Carry physical fields and an explicitly retained
  // controller actionState (guard-to-drop does not call idle).
  return createStockJump(actor.id, {
    x: actor.x, y: actor.y, facing: actor.facing, frame: actor.frame, actionState:actor.actionState??0,
    vecX: actor.vecX, vecY: actor.vecY, inAir: actor.inAir ?? false,
    gravity: actor.gravity ?? 0, isTouchBottom: actor.isTouchBottom ?? false,
    isTouchSide: actor.isTouchSide ?? false, platformContact: actor.platformContact ?? null,
    ...(groundJumpTimes===undefined?{}:{jumpTimes:groundJumpTimes}),
  });
}

function projectWalk(actor, physics) {
  const { x, y, vecX, vecY, gravity, platformContact, isTouchBottom, isTouchSide, inAir } = physics;
  return { ...actor, x, y, vecX, vecY, gravity, platformContact, isTouchBottom, isTouchSide, inAir };
}

function projectJump(actor, jump) {
  return { ...projectWalk(actor, jump), facing: jump.facing, frame: jump.frame,
    pose: "jump", footstepFrame: null };
}

function returnToWalk(actor, jump, animation) {
  const walk = createStockWalk(actor.id, { x: jump.x, y: jump.y, facing: jump.facing });
  // FighterMcCtrler.renderAnimate() sees "站立" after F79 invokes idle(),
  // so the fresh idle-facing counter already receives this callback.
  return { ...projectWalk(walk, jump), idleFacingTicks: Number(animation) };
}

function prepareStageCamera(camera) {
  if (!camera) return undefined;
  const screenRect = camera.screenRect ?? camera.targetRect;
  const { zoom, autoZoomMin = 1 } = camera;
  if (!screenRect || !Number.isFinite(screenRect.x) || !(screenRect.width > 0) ||
      !Number.isFinite(zoom) || !(zoom > 0)) {
    throw new TypeError("expected untweened stage camera rectangle and zoom");
  }
  return { zoom, autoZoomMin, screenRect };
}

// Only a live, native landing with the delayed floor-action grant can start J.
// A copied step or an invented landing frame does not carry this capability.
const didalaAirDashGrants=new WeakSet();
const ikkakuAirDashGrants=new WeakSet(),karinAirDashGrants=new WeakSet();
const yinAirDashGrants=new WeakSet();
export const hasYinAirDashGrant=move=>yinAirDashGrants.has(move);
export const hasKarinAirDashGrant=move=>karinAirDashGrants.has(move);
export const hasIkkakuAirDashGrant=move=>ikkakuAirDashGrants.has(move);
export const hasDidalaAirDashGrant=move=>didalaAirDashGrants.has(move);
const kenshinAirDashGrants=new WeakSet(),kenshinFreeAir=new WeakSet();
export const hasKenshinFreeAir=move=>kenshinFreeAir.has(move);
export const hasKenshinAirDashGrant=move=>kenshinAirDashGrants.has(move);
const kenpachiAirDashGrants=new WeakSet();
export const hasKenpachiAirDashGrant=move=>kenpachiAirDashGrants.has(move);
const landingAttacks=new WeakSet(),zeroAirDashGrants=new WeakSet(),sasukeAirDashGrants=new WeakSet(),sasukeXzAirDashGrants=new WeakSet(),chadAirDashGrants=new WeakSet(),bankaiAirDashGrants=new WeakSet(),bankaiNeutralAir=new WeakSet();
export const hasZeroAirDashGrant=move=>zeroAirDashGrants.has(move);
export const hasSasukeAirDashGrant=move=>sasukeAirDashGrants.has(move);
export const hasSasukeXzAirDashGrant=move=>sasukeXzAirDashGrants.has(move);
export const hasChadAirDashGrant=move=>chadAirDashGrants.has(move);
// Stock jump retains the source air-hit budget; only moves issued by this
// original jump adapter may spend it. A cloned actor/frame is not a grant.
const stockAirStrikeGrants=new WeakSet(),itachiAirDashGrants=new WeakSet(),byakuyaAirDashGrants=new WeakSet(),juggoAirDashGrants=new WeakSet(),byakuyaGroundBishaGrants=new WeakSet();
export const hasJuggoAirDashGrant=move=>juggoAirDashGrants.has(move);
export const hasByakuyaGroundBishaGrant=move=>byakuyaGroundBishaGrants.has(move);
export const hasByakuyaAirDashGrant=move=>byakuyaAirDashGrants.has(move);
export const hasItachiAirDashGrant=move=>itachiAirDashGrants.has(move);
export const hasStockAirStrikeGrant=(move,fighter)=>stockAirStrikeGrants.has(move)&&move.actor.id===fighter;
const konanAirDashGrants=new WeakSet(),konanAirMovementReceipts=new WeakSet();
export const hasKonanAirMovementReceipt=move=>konanAirMovementReceipts.has(move);
export function retireKonanAirMovementReceipt(move){
 if(!konanAirMovementReceipts.delete(move))return false;
 stockAirStrikeGrants.delete(move);konanAirDashGrants.delete(move);return true;
}
export const hasKonanAirDashGrant=move=>konanAirDashGrants.has(move);
export function consumeKonanAirStrikeGrant(move){
 if(!hasStockAirStrikeGrant(move,"konan"))return false;
 return retireKonanAirMovementReceipt(move);
}
export function consumeKonanAirDashGrant(move){
 if(!konanAirDashGrants.has(move))return false;
 return retireKonanAirMovementReceipt(move);
}
export const hasItachiAirStrikeGrant=move=>hasStockAirStrikeGrant(move,"itachi");
const toushirouAirDashGrants=new WeakSet(),gaaraAirDashGrants=new WeakSet(),gaaraAirMovementReceipts=new WeakSet(),nejiAirDashGrants=new WeakSet(),nejiAirMovementReceipts=new WeakSet();
export const hasNejiAirDashGrant=move=>nejiAirDashGrants.has(move);
export const hasNejiAirMovementReceipt=move=>nejiAirMovementReceipts.has(move);
export function retireNejiAirMovementReceipt(move){
 if(!nejiAirMovementReceipts.delete(move))return false;
 stockAirStrikeGrants.delete(move);nejiAirDashGrants.delete(move);return true;
}
export function consumeNejiAirStrikeGrant(move){
 if(!hasStockAirStrikeGrant(move,"neji"))return false;
 return retireNejiAirMovementReceipt(move);
}
export const hasGaaraAirMovementReceipt=move=>gaaraAirMovementReceipts.has(move);
export function retireGaaraAirMovementReceipt(move){
 if(!gaaraAirMovementReceipts.delete(move))return false;
 stockAirStrikeGrants.delete(move);gaaraAirDashGrants.delete(move);return true;
}
export const hasGaaraAirDashGrant=move=>gaaraAirDashGrants.has(move);
export const hasToushirouAirDashGrant=move=>toushirouAirDashGrants.has(move);
export const hasBankaiAirDashGrant=move=>bankaiAirDashGrants.has(move);
export const hasBankaiNeutralAir=move=>bankaiNeutralAir.has(move);
export const hasJumpLandingAttack=move=>landingAttacks.has(move);
export const consumeKakashiAirStrikeGrant=move=>hasStockAirStrikeGrant(move,"kakashi")&&stockAirStrikeGrants.delete(move);
export const consumeKakashiLandingAttack=move=>hasJumpLandingAttack(move)&&move.actor.id==="kakashi"&&landingAttacks.delete(move);
export const consumeKonanLandingAttack=move=>hasJumpLandingAttack(move)&&move.actor.id==="konan"&&landingAttacks.delete(move);
function seal(actor, jumpState, releaseRequired, row) {
  const sealed=Object.freeze({
    actor: Object.freeze(actor),
    jumpState: jumpState ? Object.freeze(jumpState) : null,
    releaseRequired,
    evidence: Object.freeze(row),
  });
  if(actor.id==="byakuya"&&!jumpState&&["idle","walk"].includes(actor.pose))byakuyaGroundBishaGrants.add(sealed);
  if(jumpState?.phase==="landing"&&jumpState.landingAttackGranted&&jumpState.controllerOnFloor&&!jumpState.inAir)
    landingAttacks.add(sealed);
  if(actor.id==="didala"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)didalaAirDashGrants.add(sealed);
  if(actor.id==="ikkaku"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)ikkakuAirDashGrants.add(sealed);
  if(actor.id==="yin"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)yinAirDashGrants.add(sealed);
  if(actor.id==="karin"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)karinAirDashGrants.add(sealed);
  if(actor.id==="kenshin"&&jumpState?.inAir&&["rise","midair","descent","fall","drop"].includes(jumpState.phase))kenshinFreeAir.add(sealed);
  if(actor.id==="kenshin"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)kenshinAirDashGrants.add(sealed);
  if(actor.id==="konan"&&jumpState?.inAir&&["rise","midair","descent","fall","drop"].includes(jumpState.phase))konanAirMovementReceipts.add(sealed);
  if(actor.id==="konan"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)konanAirDashGrants.add(sealed);
  if(actor.id==="kenpachi"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)kenpachiAirDashGrants.add(sealed);
  if(actor.id==="ichigo_zero"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)zeroAirDashGrants.add(sealed);
  if(actor.id==="sasuke"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)sasukeAirDashGrants.add(sealed);
  if(actor.id==="sasuke_xz"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)sasukeXzAirDashGrants.add(sealed);
  if(actor.id==="chad"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)chadAirDashGrants.add(sealed);
  if(STOCK_JUMP_PROFILES[actor.id]?.airHitCapacity&&jumpState?.airHitTimes>0&&["rise","midair","descent","fall"].includes(jumpState.phase))stockAirStrikeGrants.add(sealed);
  if(actor.id==="byakuya"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)byakuyaAirDashGrants.add(sealed);
  if(actor.id==="juggo"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)juggoAirDashGrants.add(sealed);
  if(actor.id==="itachi"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)itachiAirDashGrants.add(sealed);
  if(actor.id==="toushirou"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)toushirouAirDashGrants.add(sealed);
  if(actor.id==="gaara"&&jumpState?.inAir&&["rise","midair","descent","fall","drop"].includes(jumpState.phase))gaaraAirMovementReceipts.add(sealed);
  if(actor.id==="gaara"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)gaaraAirDashGrants.add(sealed);
  if(actor.id==="neji"&&jumpState?.inAir&&["rise","midair","descent","fall","drop"].includes(jumpState.phase))nejiAirMovementReceipts.add(sealed);
  if(actor.id==="neji"&&jumpState?.inAir&&jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)nejiAirDashGrants.add(sealed);
  if(actor.id==="ichigo_wanjie"&&jumpState?.inAir&&["rise","midair","descent","fall"].includes(jumpState.phase)){bankaiNeutralAir.add(sealed);if(jumpState.horizontalAirGrant&&jumpState.jumpTimes>0)bankaiAirDashGrants.add(sealed);}
  return sealed;
}

export function createJumpPreviewState(actor) {
  if (!actor || !Object.hasOwn(STOCK_WALK_PROFILES, actor.id) ||
      !Object.hasOwn(STOCK_JUMP_PROFILES, actor.id) ||
      ![actor.x, actor.y, actor.vecX, actor.vecY].every(Number.isFinite) ||
      (actor.facing !== 1 && actor.facing !== -1) ||
      (actor.pose !== "walk" && actor.pose !== "idle")) {
    throw new TypeError("expected an initial first-form stock walking actor");
  }
  return seal({ ...actor }, null, false, {
    tick: 0, animation: false, x: actor.x, y: actor.y, vx: actor.vecX * DEFAULT_STAGE_SPEED_PLUS,
    vy: actor.vecY * DEFAULT_STAGE_SPEED_PLUS, vecX: actor.vecX, vecY: actor.vecY,
    dx: 0, dy: 0, facing: actor.facing, actor: actor.id, pose: actor.pose,
    frame: actor.frame, childFrame: 0, jump: false, left: false, right: false, inAir: false,
    action: 0, phase: actor.pose, jumpTimes: STOCK_JUMP_PROFILES[actor.id].jumpCapacity,
    event: null,
  });
}

// One already-eligible 60 Hz world callback, with an explicit 30 Hz marker.
// Match pause/hitstop should skip this call, not advance hidden inputs.
export function stepJumpPreview(state, sample = {}, {
  world = state.evidence.tick + 1, animation = false, targetX, camera,
  enabled = true, jumpEnabled = true, airJumpEnabled=false, roofDropEnabled=false, stage = XIANSHI_STAGE,
  speedPlusDefault = DEFAULT_STAGE_SPEED_PLUS, speedPlus = speedPlusDefault,
  actorSpeedPlus = speedPlus, fighterSpeed, groundJumpTimes,
} = {}) {
  if (!Number.isSafeInteger(world) || world < 1 || world <= state.evidence.tick) {
    throw new RangeError("world callback must advance monotonically");
  }
  const input = { left: Boolean(sample.left), right: Boolean(sample.right),
    jump: Boolean(sample.jump), attack: Boolean(sample.attack), down: Boolean(sample.down) };
  const old = state.actor;
  const active = state.jumpState;
  const options = { stage, camera: prepareStageCamera(camera), enabled,
    speedPlusDefault, speedPlus, actorSpeedPlus, fighterSpeed };
  const fixed = stepStockJumpPhysics(active ?? toJumpActor(old,groundJumpTimes), options);
  let releaseRequired = input.jump && state.releaseRequired;
  let jumpState = null;
  let actor, childFrame = 0, event = null;
  let snapshot;

  // In the original ground controller, doMove() may switch timeline before
  // doJump(), but doesn't write velocity or facing. Accepted doJump() clears
  // isMoving; renderMoving() therefore never writes either on the K wall.
  // Only the rejected/not-requested route may run the normal walk controller.
  const admitGround = !active && !fixed.inAir && jumpEnabled && !releaseRequired &&
    readStockJump(fixed, input, { enabled }) === "ground";
  const admitDrop=(airJumpEnabled||roofDropEnabled)&&old.pose==="idle"&&!active&&!fixed.inAir&&jumpEnabled&&!releaseRequired&&
    readStockJump(fixed,input,{enabled})==="drop";
  if (active || admitGround || admitDrop || fixed.inAir) {
    if (admitGround) event = "admit";
    if(admitDrop)event="drop";
    // Only the signed training bridge exposes the source air/drop grants;
    // ordinary preview remains the original bounded single-jump lane.
    // A passive ledge fall grants K during this same world before polling it.
    // Only an already admitted air-jump lane may use that fresh grant.
    const admitAir = airJumpEnabled&&fixed.inAir&&!releaseRequired&&(active||jumpEnabled);
    const natural = admitGround||admitDrop||admitAir ? input : { left: input.left, right: input.right };
    const polled = pollStockJump(fixed, natural, options);
    const stepped = animation ? stepStockJumpAnimation(polled, options) : polled;
    childFrame = state.evidence.childFrame;
    // FighterMC.goFrame() immediately renders visible children. A pole/roof
    // fall can go to F69 during world input, before this wall's animate pass.
    if (fixed.frame !== polled.frame) {
      childFrame = advanceVisibleChild(old.id, fixed.frame, polled.frame, childFrame);
    }
    if (animation) {
      // FighterMC.renderAnimate renders the current visible children before
      // FighterMcCtrler's launch or midair goto, each of which renders again.
      childFrame = advanceVisibleChild(old.id, polled.frame, polled.frame, childFrame);
      if (polled.frame !== stepped.frame) {
        childFrame = advanceVisibleChild(old.id, polled.frame, stepped.frame, childFrame);
      }
    }
    snapshot = stepped;
    if (polled.phase === "landing" && active?.phase !== "landing") event = "land";
    if (polled.jumpDelay > 0 && stepped.jumpDelay === 0 && stepped.frame === STOCK_JUMP_PROFILES[old.id].frames.launch) {
      event = fixed.inAir?"air-launch":"launch";
    }
    if (active && stepped.phase === "idle" && stepped.frame === STOCK_JUMP_PROFILES[old.id].frames.idle) {
      actor = returnToWalk(old, stepped, animation);
      // Classic signed air-jump lanes re-read held K after idle restores its
      // ground grant. Only the bounded preview retains its release latch.
      releaseRequired = input.jump && !(airJumpEnabled && jumpEnabled);
      event = "idle";
    } else {
      jumpState = stepped;
      actor = projectJump(old, stepped);
    }
  } else {
    actor = stepStockWalk(projectWalk(old, fixed), {
      left: input.left, right: input.right, actionEnabled: enabled, animate: animation, targetX, fighterSpeed,
    });
    // #602 F10–13 and #566 F10–22 retain their 12-frame walk MovieClip across the root loop.
    // Source entering goFrame and looping goFrame each render the child
    // immediately; renderAnimate then advances it once on that wall.
    if((old.id==="kenshin"||old.id==="kenshin_bdz")&&actor.pose==="walk"){
      const prior=old.pose==="walk"?Math.max(1,state.evidence.childFrame):1;
      childFrame=(prior-1+Number(old.pose!=="walk")+Number(animation))%(old.id==="kenshin_bdz"?2:4)+1;
    }
    if((old.id==="sasuke_xz"||old.id==="sasuke_zy"||old.id==="itachi"||old.id==="pain")&&actor.pose==="walk"){
      const before=old.pose==="walk"?state.evidence.childFrame:1;
      const advances=Number(old.pose!=="walk")+Number(animation)+Number(animation&&old.frame===STOCK_WALK_PROFILES[old.id].loopFrame-1&&actor.frame===10);
      childFrame=(Math.max(1,before)-1+advances)%(old.id==="sasuke_zy"?8:12)+1;
    }
  }

  const row = {
    tick: world, animation: Boolean(animation), actor: actor.id,
    x: actor.x, y: actor.y, dx: actor.x - old.x, dy: actor.y - old.y,
    vx: actor.vecX * actorSpeedPlus, vy: actor.vecY * actorSpeedPlus,
    vecX: actor.vecX, vecY: actor.vecY, facing: actor.facing,
    jump: input.jump, left: input.left, right: input.right, frame: actor.frame, childFrame, pose: actor.pose,
    inAir: Boolean(actor.inAir), action: snapshot?.actionState ?? 0,
    phase: snapshot?.phase ?? actor.pose,
    jumpTimes: snapshot?.jumpTimes ?? STOCK_JUMP_PROFILES[actor.id].jumpCapacity,
    event,
  };
  return seal(actor, jumpState, releaseRequired, row);
}

// An airborne F49 idle() calls fall(), not the grounded idle projection.
// Rejoin the real jump timeline at its current physical position.
export function resumeJumpAfterDash(previous,physics,world,fromFrame=49,deferLanding=false){
  return resumeJumpFromAction(previous,{...physics,vecX:0,vecY:0,dampingX:0,dampingY:0,gravity:0},world,{fromFrame,jumpTimes:0,event:"dash-end",deferLanding});
}
export function resumeJumpFromAction(previous,physics,world,{fromFrame,jumpTimes,event="action-end",deferLanding=false,actionState=0,landAnimation=false}){
  const base={...physics,actionState,controllerOnFloor:false,jumping:false,falling:false,landingGrant:true,jumpTimes,isApplyG:true};
  // Source idle() of an air attack first calls fall() when the controller
  // has not received a floor callback, even if physics already reached Y.
  let jump=deferLanding&&!physics.inAir?{...base,phase:"fall",frame:STOCK_JUMP_PROFILES[physics.fighter].frames.fall,frameCallbacks:0,
    falling:true,jumpGranted:true,dropGranted:false,quickJumpGranted:false,horizontalAirGrant:true,vecX:0}:pollStockJump(base);
  if(landAnimation&&jump.phase==="landing")jump=stepStockJumpAnimation(jump);
  const actor=projectJump(previous.actor,jump);
  const childFrame=advanceVisibleChild(jump.fighter,fromFrame,jump.frame,0);
  return seal(actor,jump,false,{...previous.evidence,tick:world,animation:event==="land"?landAnimation:true,
    x:jump.x,y:jump.y,frame:jump.frame,phase:jump.phase,action:jump.actionState,
    childFrame,jumpTimes:jump.jumpTimes,inAir:jump.inAir,event});
}

// Ground ghost-up entered while FighterMcCtrler still remembered the floor.
// endGhostStep calls idle() (root F1, restores jump capacity), then writes
// the saved upward velocity/damping. The NEXT ordinary air poll enters F69.
// Retain that physical velocity rather than manufacturing a landing or jump.
export function resumeJumpFromGroundGhost(previous,physics,world,event="ghost-up-end"){
  const jump={...physics,phase:"idle",frame:STOCK_JUMP_PROFILES[physics.fighter].frames.idle,
    actionState:0,controllerOnFloor:true,jumping:false,falling:false,landingGrant:false,
    jumpTimes:STOCK_JUMP_PROFILES[physics.fighter].jumpCapacity,jumpGranted:true,dropGranted:true,
    quickJumpGranted:false,horizontalAirGrant:true,isApplyG:true};
  const walk=createStockWalk(jump.fighter,{x:jump.x,y:jump.y,facing:jump.facing});
  return seal(projectWalk(walk,jump),jump,false,{...previous.evidence,tick:world,animation:true,
    x:jump.x,y:jump.y,frame:jump.frame,phase:jump.phase,action:0,childFrame:0,
    jumpTimes:jump.jumpTimes,inAir:jump.inAir,event});
}

export function jumpPreviewDrawable(state, idleFrame = 2) {
  const actor = state.actor;
  const timeline = actor.pose === "walk" ? "walk" : actor.pose === "jump" ? "jump" : "stand";
  return { ...actor, timeline, visualFrame: timeline === "stand" ? idleFrame : actor.frame,
    childFrame: timeline === "jump" ? state.evidence.childFrame : 0 };
}
