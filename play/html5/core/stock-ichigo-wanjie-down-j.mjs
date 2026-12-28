import {hasBankaiOwnGuardGrant} from "./stock-ichigo-bankai-own-guard.mjs";
// External F3 #1168 砍技1 has neither first-form steel nor its knockdown.
import {isOriginalIchigoWanjieDownJ} from "./original-stock-ichigo-wanjie.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,values)=>{const s=F(values);owned.set(s,p);return s;};
const hit=F({id:"kj1",power:80,hitType:5,hitx:-2,hity:0,hurtTime:600,hurtType:0,isBreakDef:true});
export const isIchigoWanjieDownJ=(s,p)=>owned.has(s)&&owned.get(s)===p&&isOriginalIchigoWanjieDownJ(p);
export function enterIchigoWanjieDownJ(p,a,input,{guardPack,enabled=true,worldRan=true}={}){
 const fromGuard=hasBankaiOwnGuardGrant(a,guardPack);
 if(!isOriginalIchigoWanjieDownJ(p)||!enabled||!worldRan||a?.id!=="ichigo_wanjie"||a.actorSymbol!==1168||!a.alive||!a.grounded||a.inAir||
  !(fromGuard||a.active==="move"&&a.actionState===0&&a.pose==="idle"&&a.frame===1)||![1,-1].includes(a.facing)||
  ![a.x,a.y,a.qi].every(Number.isFinite)||!input?.attack||!input.down||input.up||input.jump||input.super||input.assist||input.skill||input.dash||input.catch)return null;
 return own(p,{id:a.id,actorSymbol:1168,pose:"attack",actionLabel:"砍技1",actionState:11,frame:204,x:a.x,y:a.y,facing:a.facing,qi:a.qi,
  vecX:0,vecY:0,dampingX:0,steelBody:false,soundFrame:null,shakeY:0,shine:null});
}
export function stepIchigoWanjieDownJ(p,s,{animation=false,worldRan=true,constrainedX=s?.x}={}){
 if(!isIchigoWanjieDownJ(s,p)||s.pose==="idle"||!Number.isFinite(constrainedX))return null;if(!worldRan)return s;
 const frame=s.frame+Number(animation);if(frame===232)return own(p,{...s,x:constrainedX,frame:1,pose:"idle",actionLabel:"站立",actionState:0,shakeY:0,soundFrame:null,shine:null});
 return own(p,{...s,x:constrainedX,frame,actionState:frame>=219?40:11,qi:animation&&frame===205?Math.min(300,s.qi+10):s.qi,soundFrame:animation&&[212,213].includes(frame)?frame:null,
  shakeY:animation&&frame===214?3:0,shine:animation&&frame===215?1183014:null});
}
export const readIchigoWanjieDownJHitVO=(p,s)=>isIchigoWanjieDownJ(s,p)&&s.frame>=216&&s.frame<=218?hit:null;
