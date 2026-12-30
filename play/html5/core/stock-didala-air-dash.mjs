// #524 瞬步. doDashAir keeps the current facing and spends the unused jump.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {hasDidalaAirDashGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {advanceDidalaTeleportFrame} from "./stock-didala-dash.mjs";

const clocks=new WeakMap();

export function stepDidalaAirDash(entry,a,input,c){
 const pack=entry.dash,old=a.didalaDash?.airDash?a.didalaDash:null;
 if(c.mode!==40||a.id!=="didala"||a.slot!=="p2"||!a.alive||a.actorSymbol!=null&&a.actorSymbol!==524||
    !isOriginalArcadeCandidateDash(pack,"didala")||!pack.sourceMoveOnly)return null;
 const jump=a.move?.jumpState;
 if(old){
  if(clocks.get(old)!==pack||a.active!=="candidate-dash"||a.frame!==old.frame||a.facing!==old.facing)
   throw TypeError("Invalid Didala air dash clock");
 }else if(!input.dash||input.down||input.attack||input.skill||a.dashUsed||c.actionEnabled===false||
    a.active!=="move"||!a.inAir||a.grounded||a.didalaAirSpent||!hasDidalaAirDashGrant(a.move)||
    input.jump&&jump.jumpGranted||!Number.isFinite(a.energy)||a.energy<30&&a.energyOverLoad)return null;

 // The world spends the previous velocity before the fighter applies the frame script.
 const n=stepStockJumpPhysics({...(old??jump),x:a.x,y:a.y,facing:a.facing},c);
 if(!old){
  if(!n.inAir)return null;
  Object.assign(n,{airDash:true,frame:pack.first,phase:"dash",vecX:0,vecY:0,dampingX:0,dampingY:0,
   gravity:0,isApplyG:false,jumpTimes:0,jumping:false,falling:false,horizontalAirGrant:false,jumpGranted:false});
  a={...a,energy:Math.max(0,a.energy-30),energyOverLoad:a.energyOverLoad===true||a.energy<30,energyCooldown:24};
 }
 Object.assign(n,advanceDidalaTeleportFrame(pack,n,c.animation));
 const dashUsed=input.dash===true&&(!old||a.dashUsed);
 if(n.frame===pack.idle){
  // doAction clears touchFloor, so F44 calls fall() even if the dash just touched a roof.
  const move=resumeJumpFromAction(a.move,{...n,airDash:false,gravity:0},c.tick,
   {fromFrame:pack.idle,jumpTimes:0,event:"dash-end",deferLanding:true});
  return {...a,...move.actor,move,active:"move",grounded:!n.inAir,didalaDash:null,dashUsed,
   actionState:0,actionLabel:"落",cachedBodyFrame:move.actor.frame,
   isApplyG:true,gravityEnabled:true,canBeHit:true,isAllowBeHit:true};
 }
 clocks.set(n,pack);
 return {...a,x:n.x,y:n.y,vecX:n.vecX,vecY:n.vecY,gravity:n.gravity,isTouchSide:n.isTouchSide,
  inAir:n.inAir,grounded:!n.inAir,isTouchBottom:n.isTouchBottom,platformContact:n.platformContact,
  active:"candidate-dash",pose:"dash",actionState:15,actionLabel:"瞬步",frame:n.frame,dashUsed,
  didalaDash:Object.freeze(n),cachedBodyFrame:c.animation?n.frame:old?a.cachedBodyFrame:null,
  isCross:false,isApplyG:false,gravityEnabled:false,canBeHit:false,isAllowBeHit:false};
}
