import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
// Independent Ulquiorra #373 ground dash source clock; the stage pays the old vector
// before FighterMcCtrler's F24/F29 callbacks. No ordinary Ichigo timeline.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {resolveStagePosition,XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
const F=Object.freeze,live=new WeakSet(),receipts=new WeakSet();
const own=s=>{live.add(s);return F(s);};
export const isStockUlquiorraDash=s=>s?.active==="dash"&&(live.has(s)||live.has(s.ulquiorraDash)&&s.ulquiorraDash.frame===s.frame);
export const isStockUlquiorraDashReceipt=r=>receipts.has(r);
const event=(type,a,frame=a.frame)=>F({type,frame,seat:2,x:a.x,y:a.y,facing:a.facing,airborne:a.airDash===true});
function finish(s,events){
 const {ulquiorraDash,ulquiorraDashReceipt,...clean}=s;
 const actor=own(clean),r=F({fighter:"ulquiorra",seat:2,frame:events.at(-1)?.type==="dash-idle"?32:s.frame,
  phase:s.active==="move"?"idle":s.frame<24?"startup":s.frame<29?"motion":"brake",events:F(events)});
 receipts.add(r);return F({actor,receipt:r});
}
function animation(s,{animation},events){
 if(!animation)return finish(s,events);
 s={...stepStockGuardEnergyAnimation(s),frame:s.frame+1,cachedBodyFrame:s.frame+1};
 if(s.frame===24){s={...s,vecX:48*s.facing,dampingX:0,isDashing:true,isCross:true,canBeHit:false,isAllowBeHit:false,bishaGranted:true,bishaUpGranted:true,bishaSuperGranted:true};
  events.push(event("dash-launch",s));
 }else if(s.frame===29){s={...s,dampingX:Math.abs(s.vecX)*.5,actionState:0,isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false};
  events.push(event("dash-stop",s));
 }else if(s.frame===32){events.push(event("dash-idle",s));const airborne=s.airDash===true&&s.inAir===true;s={...s,frame:airborne?55:1,pose:airborne?"jump":"idle",active:"move",actionLabel:airborne?"落":"站立",actionState:0,airReturn:airborne,airDash:false,
  cachedBodyFrame:airborne?55:1,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,isCross:false,isDashing:false,canBeHit:true,isAllowBeHit:true,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,idleFrame:3};}
 return finish(s,events);
}
const physics=(a,{stage=XIANSHI_STAGE,camera,speedPlus=.5}={})=>{
 const sc=camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera;
 const fixed=resolveStagePosition({...a,isFighter:true},{stage,camera:sc,speedPlus});
 return {...advanceStockWalkPosition(fixed,{speedPlus}),grounded:!fixed.inAir};
};
export function enterUlquiorraDash(pack,a,input,opts={}){
 if(!isOriginalArcadeCandidateDash(pack,"ulquiorra")||opts.enabled===false||a?.id!=="ulquiorra"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==373||
  !a.alive||!a.grounded||a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0||
  input?.dash!==true||input.down||input.attack||input.skill||input.super||input.assist||
  !Number.isFinite(a.energy)||(a.energy<20&&a.energyOverLoad)||a.dashUsed===true)return null;
 const p=physics(a,opts);if(!p.grounded)return null;
 const facing=Number(input.right===true)-Number(input.left===true)||a.facing;
 const energy=p.energy-20,s={...p,frame:23,active:"dash",pose:"dash",airReturn:false,actionLabel:"瞬步",actionState:15,facing,vecX:0,vecY:0,dampingX:0,dampingY:0,
  energy:Math.max(0,energy),energyMax:p.energyMax??100,energyOverLoad:p.energyOverLoad||energy<0,energyCooldown:24,
  cachedBodyFrame:null,isDashing:false,isCross:false,isApplyG:false,canBeHit:false,isAllowBeHit:false,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,dashUsed:true};
 return animation(s,opts,[event("dash-enter",s)]);
}
export function stepUlquiorraDash(pack,s,opts={}){
 if(!isOriginalArcadeCandidateDash(pack,"ulquiorra")||!isStockUlquiorraDash(s))throw Error("Expected owned Ulquiorra source dash");
 if(opts.worldRan===false)return F({actor:s,receipt:null});
 const p=s.airDash?{...stepStockJumpPhysics(s,{stage:opts.stage,camera:opts.camera?.targetRect?{zoom:opts.camera.zoom,autoZoomMin:1,screenRect:opts.camera.targetRect}:opts.camera,speedPlus:opts.speedPlus??.5}),grounded:!s.inAir}:physics(s,opts);
 if(s.airDash)return animation({...p,grounded:!p.inAir},opts,[]);
 if(!p.grounded)return null; // This independent proof owns ground only.
 const direction=Math.sign(p.vecX);p.vecX=direction*Math.max(0,Math.abs(p.vecX)-(p.dampingX??0));
 return animation(p,opts,[]);
}

export function enterUlquiorraAirDash(pack,clip,a,input,opts={}){
 const k=a?.move?.jumpState;
 if(!isOriginalArcadeCandidateDash(pack,"ulquiorra")||!isOriginalAirDashClip(clip)||opts.enabled===false||a?.id!=="ulquiorra"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==373||!a.alive||!a.inAir||a.grounded||a.active!=="move"||!k||k.fighter!=="ulquiorra"||!["rise","midair","fall","descent"].includes(k.phase)||k.horizontalAirGrant!==true||k.jumpTimes<1||a.ulquiorraAirSpent||input?.dash!==true||input.up||input.down||input.jump||input.attack||input.skill||input.super||input.assist||!Number.isFinite(a.energy)||(a.energy<30&&a.energyOverLoad))return null;
 const p=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage:opts.stage,camera:opts.camera?.targetRect?{zoom:opts.camera.zoom,autoZoomMin:1,screenRect:opts.camera.targetRect}:opts.camera,speedPlus:opts.speedPlus??.5});
 if(!p.inAir)return null;
 const energy=a.energy-30,s={...a,...p,frame:23,active:"dash",pose:"dash",airReturn:false,actionLabel:"瞬步",actionState:15,airDash:true,grounded:false,jumpTimes:0,airHitTimes:k.airHitTimes??1,facing:a.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,
 energy:Math.max(0,energy),energyOverLoad:a.energyOverLoad||energy<0,energyCooldown:24,cachedBodyFrame:null,isDashing:false,isCross:false,isApplyG:false,canBeHit:false,isAllowBeHit:false,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,dashUsed:true};
 return animation(s,opts,[event("dash-enter",s)]);
}
export function cancelUlquiorraDash(a,kind="cancel"){
 if(!isStockUlquiorraDash(a))return null;
 const r=F({fighter:"ulquiorra",seat:2,frame:a.frame,phase:kind,events:F([event("dash-"+kind,a)])});receipts.add(r);return r;
}
export function stepTrainingUlquiorraDash(pack,a,input,c,airClip){
 if(a.slot!=="p2"||a.id!=="ulquiorra"||a.actorSymbol!=null&&a.actorSymbol!==373||c.mode!==40)return null;
 const prior=isStockUlquiorraDash(a),opts={stage:c.stage,camera:c.camera,speedPlus:c.speedPlus??.5,animation:c.animation,enabled:c.actionEnabled!==false},r=prior?stepUlquiorraDash(pack,{...a,ulquiorraDash:a.ulquiorraDash},opts):a.inAir?enterUlquiorraAirDash(pack,airClip,a,input,opts):enterUlquiorraDash(pack,a,input,opts);
 if(!r)return null;
 if(r.actor.airReturn){const s=r.actor,walk=createJumpPreviewState(createStockWalk("ulquiorra",s)),j=createStockJump("ulquiorra",{...s,fighter:"ulquiorra",controllerOnFloor:false});const move=resumeJumpFromAction(walk,j,c.tick,{fromFrame:32,jumpTimes:0,event:"ulquiorra-air-dash-end"});
  return {...a,...s,...move.actor,move,active:"move",grounded:!s.inAir,ulquiorraDash:null,ulquiorraDashReceipt:r.receipt,airReturn:false,dashUsed:input.dash===true,cachedBodyFrame:move.actor.frame};}
 return {...a,...r.actor,ulquiorraDash:r.actor.active==="dash"?r.actor:null,ulquiorraDashReceipt:r.receipt,dashUsed:input.dash===true,grounded:r.actor.grounded,actionState:r.actor.actionState};
}
