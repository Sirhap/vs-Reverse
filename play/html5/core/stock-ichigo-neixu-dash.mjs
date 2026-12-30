// Independent inner-hollow #729 ground dash source clock; the stage pays the old vector
// before FighterMcCtrler's F29/F38 callbacks. No ordinary Ichigo timeline.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {hasIchigoNeixuGroundGrant} from "./stock-ichigo-neixu-first-j.mjs";
import {hasNeixuDirectionGrant} from "./stock-ichigo-neixu-direction-j.mjs";
import {hasNeixuGroundProjectileGrant} from "./stock-ichigo-neixu-ground-projectiles.mjs";
import {isOriginalIchigoNeixuDash} from "./original-stock-ichigo-neixu.mjs";
import {resolveStagePosition,XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
const F=Object.freeze,live=new WeakSet(),receipts=new WeakSet();
const valid=p=>isOriginalIchigoNeixuDash(p)||isOriginalArcadeCandidateDash(p,"ichigo_neixu");
const own=s=>{live.add(s);return F(s);};
export const isStockIchigoNeixuDash=s=>live.has(s)&&s.active==="dash";
export const isStockIchigoNeixuDashReceipt=r=>receipts.has(r);
export const hasNeixuDashBishaGrant=a=>isStockIchigoNeixuDash(a?.neixuDash)&&a.active==="dash"&&a.frame===a.neixuDash.frame&&a.frame>=29&&a.frame<38&&a.bishaGranted;
export function endNeixuDash(a,kind="cancel"){if(!isStockIchigoNeixuDash(a?.neixuDash)||kind==="cancel"&&!hasNeixuDashBishaGrant(a))return null;const r=F({fighter:"ichigo_neixu",seat:2,frame:a.frame,phase:kind,events:F([event("dash-"+kind,a)])});receipts.add(r);return r;}
const event=(type,a,frame=a.frame)=>F({type,frame,seat:2,x:a.x,y:a.y,facing:a.facing});
function finish(s,events){
 const actor=own(s),r=F({fighter:"ichigo_neixu",seat:2,frame:events.at(-1)?.type==="dash-idle"?42:s.frame,
  phase:s.active==="move"?"idle":s.frame<29?"startup":s.frame<38?"motion":"brake",events:F(events)});
 receipts.add(r);return F({actor,receipt:r});
}
function animation(s,{animation},events){
 if(!animation)return finish(s,events);
 s={...stepStockGuardEnergyAnimation(s),frame:s.frame+1,cachedBodyFrame:s.frame+1};
 if(s.frame===29){s={...s,vecX:9*2.5*s.facing,dampingX:0,isDashing:true,isCross:true,canBeHit:false,isAllowBeHit:false,bishaGranted:true,bishaUpGranted:true,bishaSuperGranted:true};
  events.push(event("dash-launch",s));
 }else if(s.frame===38){s={...s,dampingX:Math.abs(s.vecX)*.5,actionState:0,isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false};
  events.push(event("dash-stop",s));
 }else if(s.frame===42){events.push(event("dash-idle",s));s={...s,frame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,
  cachedBodyFrame:1,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,isCross:false,isDashing:false,canBeHit:true,isAllowBeHit:true,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,idleFrame:3};}
 return finish(s,events);
}
const physics=(a,{stage=XIANSHI_STAGE,camera,speedPlus=.5}={})=>{
 const sc=camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera;
 const fixed=resolveStagePosition({...a,isFighter:true},{stage,camera:sc,speedPlus});
 return {...advanceStockWalkPosition(fixed,{speedPlus}),grounded:!fixed.inAir};
};
export function enterIchigoNeixuDash(pack,a,input,opts={}){
 if(!valid(pack)||opts.enabled===false||!["ichigo_neixu","ichigo_zero"].includes(a?.id)||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==729||
  !a.alive||!a.grounded||a.inAir||
  input?.dash!==true||input.down||input.attack||input.skill||input.super||input.assist||input.jump||
  !Number.isFinite(a.energy)||(a.energy<20&&a.energyOverLoad)||a.dashUsed===true)return null;
 const e=opts.entry,j=a.active==="zero-neixu-j"?a.zeroNeixuJ:a.candidateJ,free=a.active==="move"&&["idle","walk"].includes(a.pose)&&a.actionState===0,
 chain=["candidate-j","zero-neixu-j"].includes(a.active)&&j?.frame===a.frame&&hasIchigoNeixuGroundGrant(j,"瞬步"),direction=a.active==="neixu-direction-j"&&a.frame===a.neixuDirectionJ?.frame&&hasNeixuDirectionGrant(e?.neixuDirectionJ,a.neixuDirectionJ,"瞬步"),skill=a.active==="neixu-ground-projectile"&&a.frame===a.neixuGroundProjectile?.frame&&hasNeixuGroundProjectileGrant(e?.neixuGroundProjectiles,a.neixuGroundProjectile,"瞬步");
 if(!free&&!chain&&!direction&&!skill)return null;const p=physics(a,opts);if(!p.grounded)return null;
 const facing=Number(input.right===true)-Number(input.left===true)||a.facing;
 const energy=p.energy-20,s={...p,frame:28,active:"dash",pose:"dash",actionLabel:"瞬步",actionState:15,facing,vecX:0,vecY:0,dampingX:0,dampingY:0,
  energy:Math.max(0,energy),energyMax:p.energyMax??100,energyOverLoad:p.energyOverLoad||energy<0,energyCooldown:24,
  cachedBodyFrame:null,isDashing:false,isCross:false,isApplyG:false,canBeHit:false,isAllowBeHit:false,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,dashUsed:true};
 return animation(s,opts,[event("dash-enter",s)]);
}
export function stepIchigoNeixuDash(pack,s,opts={}){
 if(!valid(pack)||!isStockIchigoNeixuDash(s))throw Error("Expected owned inner-hollow source dash");
 if(opts.worldRan===false)return F({actor:s,receipt:null});
 const actual=opts.actor;if(actual&&(actual.id!==s.id||actual.slot!==s.slot||actual.frame!==s.frame||actual.active!=="dash"))return null;
 const p=physics(actual?{...s,x:actual.x,y:actual.y,energy:actual.energy,energyOverLoad:actual.energyOverLoad}:s,opts);
 if(!p.grounded)return null; // This independent proof owns ground only.
 const direction=Math.sign(p.vecX);p.vecX=direction*Math.max(0,Math.abs(p.vecX)-(p.dampingX??0));
 return animation(p,opts,[]);
}
