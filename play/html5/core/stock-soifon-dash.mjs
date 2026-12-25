// Independent Soifon #492 ground dash source clock; the stage pays the old vector
// before FighterMcCtrler's F35/F42 callbacks. No ordinary Ichigo timeline.
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {resolveStagePosition,XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
const F=Object.freeze,live=new WeakSet(),receipts=new WeakSet();
const own=s=>{live.add(s);return F(s);};
export const isStockSoifonDash=s=>live.has(s)&&s.active==="dash";
export const isStockSoifonDashReceipt=r=>receipts.has(r);
const event=(type,a,frame=a.frame)=>F({type,frame,seat:2,x:a.x,y:a.y,facing:a.facing});
function finish(s,events){
 const actor=own(s),r=F({fighter:"soifon",seat:2,frame:events.at(-1)?.type==="dash-idle"?44:s.frame,
  phase:s.active==="move"?"idle":s.frame<35?"startup":s.frame<42?"motion":"brake",events:F(events)});
 receipts.add(r);return F({actor,receipt:r});
}
function animation(s,{animation},events){
 if(!animation)return finish(s,events);
 s={...stepStockGuardEnergyAnimation(s),frame:s.frame+1,cachedBodyFrame:s.frame+1};
 if(s.frame===35){s={...s,vecX:12*2.4*s.facing,dampingX:0,isDashing:true,isCross:true,canBeHit:false,isAllowBeHit:false,bishaGranted:false,bishaUpGranted:true,bishaSuperGranted:false,attackGranted:"砍2"};
  events.push(event("dash-launch",s));
 }else if(s.frame===42){s={...s,dampingX:Math.abs(s.vecX)*.5,actionState:0,isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,attackGranted:null};
  events.push(event("dash-stop",s));
 }else if(s.frame===44){events.push(event("dash-idle",s));s={...s,frame:1,pose:"idle",active:"move",actionLabel:"站立",actionState:0,
  cachedBodyFrame:1,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,isCross:false,isDashing:false,canBeHit:true,isAllowBeHit:true,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,idleFrame:3};}
 return finish(s,events);
}
const physics=(a,{stage=XIANSHI_STAGE,camera,speedPlus=.5}={})=>{
 const sc=camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera;
 const fixed=resolveStagePosition({...a,isFighter:true},{stage,camera:sc,speedPlus});
 return {...advanceStockWalkPosition(fixed,{speedPlus}),grounded:!fixed.inAir};
};
export function enterSoifonDash(pack,a,input,opts={}){
 if(!isOriginalArcadeCandidateDash(pack,"soifon")||opts.enabled===false||a?.id!=="soifon"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==492||
  !a.alive||!a.grounded||a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0||
  input?.dash!==true||input.down||input.attack||input.skill||input.super||input.assist||
  !Number.isFinite(a.energy)||(a.energy<20&&a.energyOverLoad)||a.dashUsed===true)return null;
 const p=physics(a,opts);if(!p.grounded)return null;
 const facing=Number(input.right===true)-Number(input.left===true)||a.facing;
 const energy=p.energy-20,s={...p,frame:34,active:"dash",pose:"dash",actionLabel:"瞬步",actionState:15,facing,vecX:0,vecY:0,dampingX:0,dampingY:0,
  energy:Math.max(0,energy),energyMax:p.energyMax??100,energyOverLoad:p.energyOverLoad||energy<0,energyCooldown:24,
  cachedBodyFrame:null,isDashing:false,isCross:false,isApplyG:false,canBeHit:false,isAllowBeHit:false,bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,attackGranted:null,dashUsed:true};
 return animation(s,opts,[event("dash-enter",s)]);
}
export function stepSoifonDash(pack,s,opts={}){
 if(!isOriginalArcadeCandidateDash(pack,"soifon")||!isStockSoifonDash(s))throw Error("Expected owned Soifon source dash");
 if(opts.worldRan===false)return F({actor:s,receipt:null});
 const p=physics(s,opts);
 if(!p.grounded)return null; // This independent proof owns ground only.
 const direction=Math.sign(p.vecX);p.vecX=direction*Math.max(0,Math.abs(p.vecX)-(p.dampingX??0));
 return animation(p,opts,[]);
}
