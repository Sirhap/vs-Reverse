// Ordinary #561: source FighterMcCtrler.renderAirAction's final W/S+L poll.
// Share the signed common ghost resource/clock/physics; no substitute cue.
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isOriginalKonanMotion,isOriginalKonanAirJ,isOriginalKonanAirU} from "./original-stock-konan.mjs";
import {stepStockGhost,isFirstGhostActive} from "./stock-first-ghost-step.mjs";
import {hasKonanAirMovementReceipt,retireKonanAirMovementReceipt} from "./jump-preview-state.mjs";
import {isKonanAirJ,retireKonanAirJ} from "./stock-konan-air-j.mjs";
import {isKonanAirU,retireKonanAirU} from "./stock-konan-air-u.mjs";
import {isKonanGroundDashReceipt,retireKonanAirDashReceipt} from "./stock-ground-dash.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {STOCK_JUMP_PROFILES} from "./stock-jump.mjs";

// Signed motion manifest: F58 and F68 are direct source paper/shape layers.
const profile=STOCK_JUMP_PROFILES.konan,vertical=Object.freeze({requireAir:true,frames:Object.freeze({launch:profile.frames.launch,fall:profile.frames.fall}),speed:profile.speed,children:()=>0});
const owners=new WeakMap();
function ownedMove(a){const m=a.move;return a.active==="move"&&a.pose==="jump"&&hasKonanAirMovementReceipt(m)&&m.actor.id==="konan"&&m.jumpState.fighter==="konan"&&m.jumpState.inAir&&m.actor.frame===a.frame&&m.jumpState.frame===a.frame&&m.actor.facing===a.facing;}
export function stepKonanAirGhost(actor,target,input,opts,entry){
 if(opts.mode!==40||opts.stage!==XIANSHI_STAGE||!isOriginalArcadeSecondFighter(entry,"konan")||!isOriginalKonanMotion(entry.movement)||!isOriginalKonanAirJ(entry.konanAirJ)||!isOriginalKonanAirU(entry.konanAirU)||actor.id!=="konan"||actor.slot!=="p2"||
  !actor.alive||actor.actorSymbol!=null&&actor.actorSymbol!==561)return null;
 const old=actor.ghostStep;
 if(isFirstGhostActive(actor)){
  if(owners.get(old)!==entry)return null;
  const n=stepStockGhost(actor,target,input,{...opts,vertical});
  if(n&&n.ghostStep!==old){owners.delete(old);if(isFirstGhostActive(n))owners.set(n.ghostStep,entry);}
  return n&&{...n,gravityEnabled:n.isApplyG};
 }
 if(!opts.canStart||opts.actionEnabled===false||!input.dash||!!input.up===!!input.down||!actor.inAir||actor.grounded)return null;
 let a={...actor,actorSymbol:561},physics=null,retire;
 if(ownedMove(actor))retire=()=>retireKonanAirMovementReceipt(actor.move);
 else if(actor.actorSymbol===561&&actor.active==="konan-air-j"&&isKonanAirJ(entry.konanAirJ,actor.konanAirJ)&&actor.frame===actor.konanAirJ.frame&&actor.facing===actor.konanAirJ.facing){
  physics={...actor.konanAirJ,horizontalAirGrant:actor.konanAirJ.horizontalAirGrant===true};retire=()=>retireKonanAirJ(entry.konanAirJ,actor.konanAirJ);
 }else if(actor.actorSymbol===561&&actor.active==="konan-air-u"&&isKonanAirU(entry.konanAirU,actor.konanAirU)&&actor.frame===actor.konanAirU.frame&&actor.facing===actor.konanAirU.facing){
  physics={...actor.konanAirU,horizontalAirGrant:false};retire=()=>retireKonanAirU(entry.konanAirU,actor.konanAirU);
 }else if(actor.actorSymbol===561&&actor.active==="dash"&&actor.airDash&&actor.move?.jumpState&&isKonanGroundDashReceipt(entry.dash,actor.konanDash)&&actor.konanDash.frame===actor.frame){
  physics={...actor.move.jumpState,vecX:actor.vecX,vecY:actor.vecY,dampingX:actor.dampingX,dampingY:actor.dampingY,isApplyG:actor.isApplyG,gravity:actor.gravity??actor.move.jumpState.gravity,horizontalAirGrant:false};
  retire=()=>retireKonanAirDashReceipt(entry.dash,actor);
 }else return null;
 // A failed shared resource/physics poll leaves the original action untouched.
 // Only a successful ghost admission destroys the live source capability.
 if(physics)a={...a,active:"move",pose:"jump",move:{...a.move,jumpState:physics}};
 const n=stepStockGhost(a,target,input,{...opts,vertical});if(!n)return null;
 if(!retire())throw Error("Expected live ordinary Konan ghost source");
 owners.set(n.ghostStep,entry);
 return {...n,konanDash:null,konanAirJ:null,konanAirU:null,konanAirInterruptedCue:null,candidateJ:null,airDash:false,isDashing:false,gravityEnabled:n.isApplyG};
}
