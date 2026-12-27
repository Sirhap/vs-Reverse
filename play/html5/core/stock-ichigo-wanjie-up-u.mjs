// #1168 招3 rises diagonally under its own velocity; the jump controller owns the physical endpoint.
import {isOriginalIchigoWanjieUpU} from "./original-stock-ichigo-wanjie.mjs";
import {isIchigoWanjieThirdJ} from "./stock-ichigo-wanjie-third-j.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,v)=>{const s=F(v);owned.set(s,p);return s;},vo=F({id:"zh3",power:80,hitType:6,hitx:4,hity:-4,hurtTime:0,hurtType:1,isBreakDef:false});
export const isIchigoWanjieUpU=(s,p)=>owned.has(s)&&owned.get(s)===p&&isOriginalIchigoWanjieUpU(p);
export function enterIchigoWanjieUpU(p,a,input,{thirdPack,enabled=true,worldRan=true}={}){
 const chain=isIchigoWanjieThirdJ(a,thirdPack)&&a.frame>=191&&a.frame<=200&&a.grants?.zhao3==="招3";
 if(!isOriginalIchigoWanjieUpU(p)||!enabled||!worldRan||a?.id!=="ichigo_wanjie"||a.actorSymbol!==1168||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||
  !input?.skill||!input.up||input.down||input.jump||input.attack||input.dash||input.super||input.catch||!(chain||a.alive&&a.grounded&&!a.inAir&&a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose)&&!a.move?.jumpState))return null;
 return own(p,{id:a.id,actorSymbol:1168,x:a.x,y:a.y,facing:a.facing,frame:427,pose:"attack",actionLabel:"招3",actionState:11,velocity:null,shadow:false,shine:false,cue:null,qiDelta:0,gravity:null,airAttack:null});
}
export function stepIchigoWanjieUpU(p,s,{animation=false,worldRan=true,x=s?.x,y=s?.y}={}){
 if(!isIchigoWanjieUpU(s,p)||s.pose==="handoff"||![x,y].every(Number.isFinite))return null;if(!worldRan)return s;
 const f=s.frame+Number(animation);
 return own(p,{...s,x,y,frame:f,pose:f===453?"handoff":"attack",actionState:f===453?null:f>=444?40:11,
 velocity:animation&&f===434?F([18*s.facing,-18]):animation&&f===443?F([0,0]):null,
 shadow:f>=434&&f<443,shine:animation&&f===434,cue:animation&&f===428?761:animation&&f===434?882:null,
 qiDelta:animation&&f===428?5:0,gravity:animation&&f===434?false:null,airAttack:f>=445&&f<453?"跳砍":null});
}
export const readIchigoWanjieUpUHitVO=(p,s)=>isIchigoWanjieUpU(s,p)&&s.frame>=434&&s.frame<=437?vo:null;

const hits=new WeakMap();
export function makeBankaiUpUHit(p,a,b,h){
 if(!isIchigoWanjieUpU(a.bankaiUpU,p)||readIchigoWanjieUpUHitVO(p,a.bankaiUpU)!==h.hitVO||h.id!=="zh3")return null;
 hits.set(h,b);return h;
}
export const isBankaiUpUHit=(h,v)=>hits.has(h)&&hits.get(h)===v;
