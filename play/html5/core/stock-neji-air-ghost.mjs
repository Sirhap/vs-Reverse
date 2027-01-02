// Ordinary #539: source FighterMcCtrler.renderAirAction's final W/S+L poll.
// Share the signed common ghost resource/clock/physics; no substitute cue.
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isOriginalNejiMotion,isOriginalNejiAir} from "./original-stock-neji.mjs";
import {stepStockGhost,isFirstGhostActive} from "./stock-first-ghost-step.mjs";
import {hasNejiAirMovementReceipt,retireNejiAirMovementReceipt} from "./jump-preview-state.mjs";
import {isNejiAirJ,retireNejiAirJ} from "./stock-neji-air-j.mjs";
import {isNejiAirU,retireNejiAirU} from "./stock-neji-air-u.mjs";
import {isNejiAirDashReceipt,retireNejiAirDashReceipt} from "./stock-ground-dash.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {STOCK_JUMP_PROFILES} from "./stock-jump.mjs";

// Signed motion manifest: F50 and F60 each have four child frames (one-based).
const profile=STOCK_JUMP_PROFILES.neji,vertical=Object.freeze({requireAir:true,frames:Object.freeze({launch:profile.frames.launch,fall:profile.frames.fall}),speed:profile.speed,children:()=>4});
const owners=new WeakMap();
function ownedMove(a){const m=a.move;return a.active==="move"&&a.pose==="jump"&&hasNejiAirMovementReceipt(m)&&m.actor.id==="neji"&&m.jumpState.fighter==="neji"&&m.jumpState.inAir&&m.actor.frame===a.frame&&m.jumpState.frame===a.frame&&m.actor.facing===a.facing;}
export function stepNejiAirGhost(actor,target,input,opts,entry){
 if(opts.mode!==40||opts.stage!==XIANSHI_STAGE||!isOriginalArcadeSecondFighter(entry,"neji")||!isOriginalNejiMotion(entry.movement)||!isOriginalNejiAir(entry.nejiAir)||actor.id!=="neji"||actor.slot!=="p2"||
  !actor.alive||actor.actorSymbol!=null&&actor.actorSymbol!==539)return null;
 const old=actor.ghostStep;
 if(isFirstGhostActive(actor)){
  if(owners.get(old)!==entry)return null;
  const n=stepStockGhost(actor,target,input,{...opts,vertical});
  if(n&&n.ghostStep!==old){owners.delete(old);if(isFirstGhostActive(n))owners.set(n.ghostStep,entry);}
  return n&&{...n,gravityEnabled:n.isApplyG};
 }
 if(!opts.canStart||opts.actionEnabled===false||!input.dash||!!input.up===!!input.down||!actor.inAir||actor.grounded)return null;
 let a={...actor,actorSymbol:539},physics=null,retire;
 if(ownedMove(actor))retire=()=>retireNejiAirMovementReceipt(actor.move);
 else if(actor.actorSymbol===539&&actor.active==="neji-air-j"&&isNejiAirJ(entry.nejiAir,actor.nejiAirJ)&&actor.frame===actor.nejiAirJ.frame&&actor.facing===actor.nejiAirJ.facing){
  physics={...actor.nejiAirJ,horizontalAirGrant:false};retire=()=>retireNejiAirJ(entry.nejiAir,actor.nejiAirJ);
 }else if(actor.actorSymbol===539&&actor.active==="neji-air-u"&&isNejiAirU(entry.nejiAir,actor.nejiAirU)&&actor.frame===actor.nejiAirU.frame&&actor.facing===actor.nejiAirU.facing){
  physics={...actor.nejiAirU,horizontalAirGrant:false};retire=()=>retireNejiAirU(entry.nejiAir,actor.nejiAirU);
 }else if(actor.actorSymbol===539&&actor.active==="dash"&&actor.airDash&&actor.move?.jumpState&&isNejiAirDashReceipt(entry.dash,actor.nejiDash)&&actor.nejiDash.frame===actor.frame){
  physics={...actor.move.jumpState,vecX:actor.vecX,vecY:actor.vecY,dampingX:actor.dampingX,dampingY:actor.dampingY,isApplyG:actor.isApplyG,gravity:actor.gravity??actor.move.jumpState.gravity,horizontalAirGrant:false};
  retire=()=>retireNejiAirDashReceipt(entry.dash,actor);
 }else return null;
 // A failed shared resource/physics poll leaves the original action untouched.
 // Only a successful ghost admission destroys the live source capability.
 if(physics)a={...a,active:"move",pose:"jump",move:{...a.move,jumpState:physics}};
 const n=stepStockGhost(a,target,input,{...opts,vertical});if(!n)return null;
 if(!retire())throw Error("Expected live ordinary Neji ghost source");
 owners.set(n.ghostStep,entry);
 return {...n,nejiDash:null,nejiAirJ:null,nejiAirU:null,nejiAirInterruptedCue:null,candidateJ:null,airDash:false,isDashing:false,gravityEnabled:n.isApplyG};
}
