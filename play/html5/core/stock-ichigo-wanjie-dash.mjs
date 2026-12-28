// Independent Bankai #1168 ground dash source clock; the stage pays the old vector
// before FighterMcCtrler's F36/F45 callbacks. No ordinary Ichigo timeline.
import {hasBankaiAirDashGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {isIchigoWanjieThirdJ} from "./stock-ichigo-wanjie-third-j.mjs";
import {isIchigoNeutralBankai} from "./stock-ichigo-neutral-bankai.mjs";
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {resolveStagePosition,XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
const F=Object.freeze,live=new WeakSet(),receipts=new WeakSet();
const own=s=>{live.add(s);return F(s);};
export const isStockIchigoWanjieDash=s=>live.has(s)&&s.active==="dash";
export const isStockIchigoWanjieDashReceipt=r=>receipts.has(r);
const seat=a=>a.slot==="p1"?1:2;
const event=(type,a,frame=a.frame)=>F({type,frame,seat:seat(a),x:a.x,y:a.y,facing:a.facing,...(a.airDash&&a.inAir?{airborne:true}:{})});
function finish(s,events){
 const actor=own(s),r=F({fighter:"ichigo_wanjie",seat:seat(s),frame:events.at(-1)?.type==="dash-idle"?50:s.frame,
  phase:s.active==="move"?"idle":s.frame<36?"startup":s.frame<45?"motion":"brake",events:F(events)});
 receipts.add(r);return F({actor,receipt:r});
}
function animation(s,{animation,tick},events){
 if(!animation)return finish(s,events);
 s={...stepStockGuardEnergyAnimation(s),frame:s.frame+1,cachedBodyFrame:s.frame+1};
 if(s.frame===36){s={...s,vecX:12*2.3*s.facing,dampingX:0,isDashing:true,isCross:true,canBeHit:false,isAllowBeHit:false,bishaGranted:true,bishaUpGranted:true,bishaSuperGranted:true};
  events.push(event("dash-launch",s));
 }else if(s.frame===45){s={...s,dampingX:Math.abs(s.vecX)*.5,actionState:0,isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false};
  events.push(event("dash-stop",s));
 }else if(s.frame===50&&s.airDash){
  events.push(event("dash-idle",s));
  const move=resumeJumpFromAction(s.move,{...s.move.jumpState,x:s.x,y:s.y,inAir:s.inAir,isTouchBottom:s.isTouchBottom,platformContact:s.platformContact,isTouchSide:s.isTouchSide,facing:s.facing,vecX:0,vecY:0,dampingX:0,dampingY:0,gravity:0},tick,{fromFrame:50,jumpTimes:0,event:"dash-end"});
  s={...s,...move.actor,move,airDash:false,active:"move",actionState:0,actionLabel:"落",cachedBodyFrame:move.actor.frame,grounded:!move.actor.inAir,isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,isApplyG:true,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false};
 }else if(s.frame===50){events.push(event("dash-idle",s));s={...s,frame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,
  cachedBodyFrame:1,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,isCross:false,isDashing:false,canBeHit:true,isAllowBeHit:true,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,idleFrame:3};}
 return finish(s,events);
}
const physics=(a,{stage=XIANSHI_STAGE,camera,speedPlus=.5}={})=>{
 const sc=camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera;
 const fixed=resolveStagePosition({...a,isFighter:true},{stage,camera:sc,speedPlus});
 return {...advanceStockWalkPosition(fixed,{speedPlus}),grounded:!fixed.inAir};
};
export function enterIchigoWanjieDash(pack,a,input,opts={}){
 const air=a?.slot==="p1"&&a.active==="move"&&a.inAir&&a.actorSymbol===1168&&hasBankaiAirDashGrant(a.move)&&isOriginalAirDashClip(opts.airDashClip);
 const fromThird=a?.slot==="p1"&&a.active==="bankai-j3"&&isIchigoWanjieThirdJ(a.bankaiJ3,opts.thirdPack)&&a.frame===a.bankaiJ3.frame&&a.frame>=191&&a.frame<201&&a.bankaiJ3.grants?.dash==="瞬步";
 if(!isOriginalArcadeCandidateDash(pack,"ichigo_wanjie")||opts.enabled===false||a?.id!=="ichigo_wanjie"||!(a.slot==="p2"||a.slot==="p1"&&isIchigoNeutralBankai(a.bankai,opts.transformPack))||a.actorSymbol!=null&&a.actorSymbol!==1168||
  !a.alive||!air&&(a.inAir||!a.grounded||!(fromThird||a.active==="move"&&["idle","walk"].includes(a.pose)&&a.actionState===0))||
  input?.dash!==true||input.down||air&&input.up||input.attack||input.skill||input.super||input.assist||
  !Number.isFinite(a.energy)||(a.energy<(air?30:20)&&a.energyOverLoad)||a.dashUsed===true)return null;
 const fx=air?stepStockJumpPhysics({...a.move.jumpState,x:a.x,y:a.y},{camera:opts.camera?.targetRect?{zoom:opts.camera.zoom,autoZoomMin:1,screenRect:opts.camera.targetRect}:opts.camera,stage:opts.stage,speedPlus:opts.speedPlus}):null;
 if(air&&!fx.inAir)return null;
 const p=air?{...a,x:fx.x,y:fx.y,grounded:false,inAir:true,isTouchBottom:false,platformContact:fx.platformContact,isTouchSide:fx.isTouchSide,move:{...a.move,jumpState:{...fx,jumpTimes:0}},airDash:true}:physics(a,opts);if(!air&&!p.grounded)return null;
 const facing=air?a.facing:Number(input.right===true)-Number(input.left===true)||a.facing;
 const energy=p.energy-(air?30:20),s={...p,...(fromThird?{bankaiJ3:null}:{}),frame:35,active:"dash",pose:"dash",actionLabel:"瞬步",actionState:15,facing,vecX:0,vecY:0,dampingX:0,dampingY:0,
  energy:Math.max(0,energy),energyMax:p.energyMax??100,energyOverLoad:p.energyOverLoad||energy<0,energyCooldown:24,
  cachedBodyFrame:null,isDashing:false,isCross:false,isApplyG:false,canBeHit:false,isAllowBeHit:false,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,dashUsed:true};
 return animation(s,opts,[event("dash-enter",s)]);
}
export function stepIchigoWanjieDash(pack,s,opts={}){
 if(!isOriginalArcadeCandidateDash(pack,"ichigo_wanjie")||!isStockIchigoWanjieDash(s))throw Error("Expected owned Bankai source dash");
 if(opts.worldRan===false)return F({actor:s,receipt:null});
 const at=s.slot==="p1"&&[opts.position?.x,opts.position?.y].every(Number.isFinite)?{...s,x:opts.position.x,y:opts.position.y}:s;
 const p=physics(at,opts);
 if(!s.airDash&&!p.grounded)return null;
 const direction=Math.sign(p.vecX);p.vecX=direction*Math.max(0,Math.abs(p.vecX)-(p.dampingX??0));
 return animation(p,opts,[]);
}

export function interruptIchigoWanjieDash(pack,s,kind){
 if(!isOriginalArcadeCandidateDash(pack,"ichigo_wanjie")||!isStockIchigoWanjieDash(s)||!(kind==="cancel"&&s.frame>=36&&s.frame<45||kind==="hurt"&&s.frame>=45&&s.frame<50))return null;
 const r=F({fighter:"ichigo_wanjie",seat:seat(s),frame:s.frame,phase:kind,events:F([event("dash-"+kind,s)])});receipts.add(r);return r;
}
