// Independent #270 ground dash source clock; the stage pays the old vector
// before FighterMcCtrler's F29/F38 callbacks. No ordinary Ichigo timeline.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {resolveStagePosition,XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {hasIchigoZeroGroundGrant} from "./stock-ichigo-zero-first-j.mjs";
import {hasZeroProjectileGrant} from "./stock-ichigo-zero-ground-projectiles.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
const F=Object.freeze,live=new WeakSet(),receipts=new WeakSet();
const own=s=>{live.add(s);return F(s);};
export const isStockIchigoZeroDash=s=>live.has(s)&&s.active==="dash";
export const isStockIchigoZeroDashReceipt=r=>receipts.has(r);
export function hasZeroGroundDashBishaGrant(a){const s=a?.zeroGroundDash;return isStockIchigoZeroDash(s)&&a.active==="dash"&&a.frame===s.frame&&s.bishaGranted&&s.frame>=29&&s.frame<38;}
export function endZeroGroundDash(a,kind="cancel"){const s=a?.zeroGroundDash;if(!isStockIchigoZeroDash(s)||a.frame!==s.frame||!["cancel","hurt"].includes(kind)||kind==="cancel"&&!hasZeroGroundDashBishaGrant(a))return null;
 const r=F({fighter:"ichigo_zero",seat:2,frame:s.frame,phase:kind,events:F([event("dash-"+kind,a)])});receipts.add(r);return r;
}
const event=(type,a,frame=a.frame)=>F({type,frame,seat:2,x:a.x,y:a.y,facing:a.facing});
function finish(s,events){
 const actor=own(s),r=F({fighter:"ichigo_zero",seat:2,frame:events.at(-1)?.type==="dash-idle"?43:s.frame,
  phase:s.active==="move"?"idle":s.frame<29?"startup":s.frame<38?"motion":"brake",events:F(events)});
 receipts.add(r);return F({actor,receipt:r});
}
function animation(s,{animation},events){
 if(!animation)return finish(s,events);
 s={...stepStockGuardEnergyAnimation(s),frame:s.frame+1,cachedBodyFrame:s.frame+1};
 if(s.frame===29){s={...s,vecX:17.5*s.facing,dampingX:0,isDashing:true,isCross:true,canBeHit:false,isAllowBeHit:false,bishaGranted:true};
  events.push(event("dash-launch",s));
 }else if(s.frame===38){s={...s,dampingX:Math.abs(s.vecX)*.5,actionState:0,isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,bishaGranted:false};
  events.push(event("dash-stop",s));
 }else if(s.frame===43){events.push(event("dash-idle",s));s={...s,frame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,
  cachedBodyFrame:1,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,isCross:false,isDashing:false,canBeHit:true,isAllowBeHit:true,bishaGranted:false,idleFrame:3};}
 return finish(s,events);
}
const physics=(a,{stage=XIANSHI_STAGE,camera,speedPlus=.5}={})=>{
 const sc=camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera;
 const fixed=resolveStagePosition({...a,isFighter:true},{stage,camera:sc,speedPlus});
 return {...advanceStockWalkPosition(fixed,{speedPlus}),grounded:!fixed.inAir};
};
export function enterIchigoZeroDash(pack,a,input,opts={}){
 if(!isOriginalArcadeCandidateDash(pack,"ichigo_zero")||opts.enabled===false||a?.id!=="ichigo_zero"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==270||
  !a.alive||!a.grounded||a.inAir||
  input?.dash!==true||input.down||input.attack||input.skill||input.super||input.assist||input.jump||
  !Number.isFinite(a.energy)||(a.energy<20&&a.energyOverLoad)||a.dashUsed===true)return null;
 const free=a.active==="move"&&["idle","walk"].includes(a.pose)&&a.actionState===0,chain=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasIchigoZeroGroundGrant(a.candidateJ,"瞬步"),
   upper=a.active==="zero-ground-projectile"&&a.frame===a.zeroGroundProjectile?.frame&&hasZeroProjectileGrant(opts.entry?.zeroGroundProjectiles,a.zeroGroundProjectile,"瞬步");
 if(!free&&!chain&&!upper)return null;const p=physics(a,opts);if(!p.grounded)return null;
 const facing=Number(input.right===true)-Number(input.left===true)||a.facing;
 const energy=p.energy-20,s={...p,frame:28,active:"dash",pose:"dash",actionLabel:"瞬步",actionState:15,facing,vecX:0,vecY:0,dampingX:0,dampingY:0,
  energy:Math.max(0,energy),energyMax:p.energyMax??100,energyOverLoad:p.energyOverLoad||energy<0,energyCooldown:24,
  cachedBodyFrame:null,isDashing:false,isCross:false,isApplyG:false,canBeHit:false,isAllowBeHit:false,bishaGranted:false,dashUsed:true};
 return animation(s,opts,[event("dash-enter",s)]);
}
export function stepIchigoZeroDash(pack,s,opts={}){
 if(!isOriginalArcadeCandidateDash(pack,"ichigo_zero")||!isStockIchigoZeroDash(s))throw Error("Expected owned Zero source dash");
 if(opts.worldRan===false)return F({actor:s,receipt:null});
 const actual=opts.actor;if(actual&&(actual.id!==s.id||actual.slot!==s.slot||actual.frame!==s.frame||actual.active!=="dash"))return null;
 const p=physics(actual?{...s,x:actual.x,y:actual.y,vec2X:actual.vec2X??0,damping2X:actual.damping2X??0,energy:actual.energy,energyOverLoad:actual.energyOverLoad}:s,opts);
 if(!p.grounded)return null; // This independent proof owns ground only.
 const direction=Math.sign(p.vecX);p.vecX=direction*Math.max(0,Math.abs(p.vecX)-(p.dampingX??0));
 return animation(p,opts,[]);
}
