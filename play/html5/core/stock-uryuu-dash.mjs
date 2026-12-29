// #387 ground 瞬步. The signed character sheet supplies the three root boundaries;
// F31 dash(3), F38 dashStop(), F43 idle() are from Timeline_1.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
const F=Object.freeze,owners=new WeakMap(),receipts=new WeakSet();
export const isUryuuDash=(pack,a)=>isOriginalArcadeCandidateDash(pack,"uryuu")&&a?.id==="uryuu"&&a.active==="dash"&&owners.get(a.uryuuDash)===pack&&a.uryuuDash.frame===a.frame;
export const isUryuuDashReceipt=r=>receipts.has(r);
const receipt=(a,frame,phase,type)=>{
 const r=F({fighter:"uryuu",seat:2,frame,phase,events:F(type?[F({type,seat:2,frame,x:a.x,y:a.y,facing:a.facing})]:[])});receipts.add(r);return r;
};
export const hasUryuuDashGrant=(pack,a)=>isUryuuDash(pack,a)&&a.frame>=pack.launch&&a.frame<pack.brake;
export function endUryuuDash(pack,a,phase="cancel"){
 if(!isUryuuDash(pack,a)||!(phase==="hurt"||phase==="cancel"&&hasUryuuDashGrant(pack,a)))return null;
 return receipt(a,a.frame,phase,"dash-"+phase);
}
export function stepUryuuDash(pack,a,input,c){
 if(!isOriginalArcadeCandidateDash(pack,"uryuu")||c.mode!==40||a.id!=="uryuu"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==387||!a.alive)return null;
 const prev=isUryuuDash(pack,a);
 if(!prev&&(c.actionEnabled===false||!input.dash||input.down||input.attack||input.skill||input.jump||input.super||input.assist||a.dashUsed||!a.grounded||a.inAir||a.active!=="move"||!["walk","idle"].includes(a.pose)||a.actionState!==0||!Number.isFinite(a.energy)||(a.energyOverLoad&&a.energy<20)))return null;
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera,speedPlus=c.speedPlus??.5;
 const fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera,speedPlus});if(fixed.inAir)return null;
 let s=advanceStockWalkPosition(fixed,{speedPlus}),frame=prev?a.frame:pack.first;
 if(prev)s={...s,vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-(s.dampingX??0))};
 else s={...s,active:"dash",pose:"dash",actionLabel:"瞬步",actionState:15,facing:input.right?1:input.left?-1:a.facing,
  vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:false,gravityEnabled:false,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,
  energy:Math.max(0,a.energy-20),energyMax:a.energyMax,energyOverLoad:a.energyOverLoad||a.energy<20,energyCooldown:24};
 let event=prev?null:"dash-enter",phase="startup";
 if(c.animation){
  frame++;
  if(frame===pack.launch){Object.assign(s,{vecX:s.facing*30,isCross:true,isDashing:true});event="dash-launch";phase="motion";}
  if(frame===pack.brake){Object.assign(s,{dampingX:Math.abs(s.vecX)*.5,isCross:false,isDashing:false,canBeHit:true,isAllowBeHit:true,actionState:0});event="dash-stop";phase="brake";}
  if(frame===pack.idle){Object.assign(s,{frame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,isApplyG:true,gravityEnabled:true,idleFrame:3});event="dash-idle";phase="idle";}
 }
 const state=F({frame});owners.set(state,pack);
 return {...s,frame:frame===pack.idle?1:frame,grounded:true,cachedBodyFrame:frame===pack.idle?1:frame,dashUsed:input.dash===true,uryuuDash:frame===pack.idle?null:state,uryuuDashReceipt:event?receipt(s,frame,phase,event):null};
}
