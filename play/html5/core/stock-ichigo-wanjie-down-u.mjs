import {hasBankaiOwnGuardGrant} from "./stock-ichigo-bankai-own-guard.mjs";
// #1168 original 招2, independent of #642 S+U and its alternate contact branches.
import {isOriginalIchigoWanjieDownU} from "./original-stock-ichigo-wanjie.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,v)=>{const s=F(v);owned.set(s,p);return s;},vo=F({id:"zh2",power:80,hitType:6,hitx:5,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
export const isIchigoWanjieDownU=(s,p)=>owned.has(s)&&owned.get(s)===p&&isOriginalIchigoWanjieDownU(p);
export function enterIchigoWanjieDownU(p,a,input,{guardPack,enabled=true,worldRan=true}={}){
 const fromGuard=hasBankaiOwnGuardGrant(a,guardPack);
 if(!isOriginalIchigoWanjieDownU(p)||!enabled||!worldRan||a?.id!=="ichigo_wanjie"||a.actorSymbol!==1168||!a.alive||!a.grounded||a.inAir||!(fromGuard||a.active==="move"&&a.actionState===0&&!a.move?.jumpState&&["idle","walk"].includes(a.pose))||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||!input?.skill||!input.down||input.up||input.jump||input.attack||input.dash||input.super||input.catch)return null;
 return own(p,{id:a.id,actorSymbol:1168,x:a.x,y:a.y,facing:a.facing,frame:347,pose:"attack",actionLabel:"招2",actionState:11,vecX:0,dampingX:0,shadow:false,shine:null,cue:null,qiDelta:0,dashEffect:false});
}
export function stepIchigoWanjieDownU(p,s,{animation=false,worldRan=true,x=s?.x}={}){
 if(!isIchigoWanjieDownU(s,p)||s.pose==="idle"||!Number.isFinite(x))return null;if(!worldRan)return s;
 const f=s.frame+Number(animation);
 return own(p,{...s,x,frame:f===373?1:f,pose:f===373?"idle":"attack",actionLabel:f===373?"站立":"招2",actionState:f===373?0:f>=356?40:11,
  vecX:animation&&f===353?78*s.facing:null,dampingX:animation&&f===356?24:null,
  shadow:f>=353&&f<361,shine:animation&&f===353?1183014:null,cue:animation&&f===349?761:animation&&f===353?867:null,qiDelta:animation&&f===348?10:0,dashEffect:animation&&f===353});
}
export const readIchigoWanjieDownUHitVO=(p,s)=>isIchigoWanjieDownU(s,p)&&[354,355].includes(s.frame)?vo:null;

const hits=new WeakMap();
export function makeBankaiDownUHit(p,a,b,h){
 if(!isIchigoWanjieDownU(a.bankaiDownU,p)||readIchigoWanjieDownUHitVO(p,a.bankaiDownU)!==h.hitVO||h.id!=="zh2")return null;
 hits.set(h,b);return h;
}
export const isBankaiDownUHit=(h,v)=>hits.has(h)&&hits.get(h)===v;
