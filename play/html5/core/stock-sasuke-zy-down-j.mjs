// #966 genuine F252 砍技1; F278 砍技12 has no native input grant.
import {isOriginalSasukeZyDownJ} from "./original-stock-sasuke-zy.mjs";
const F=Object.freeze,owners=new WeakMap(),own=(p,s)=>(owners.set(s,p),F(s));
const hit=F({id:"kj1",power:80,hitType:5,hitx:-10,hity:0,hurtTime:600,hurtType:0,isBreakDef:false});
const wants=i=>i?.down===true&&i.attack===true&&![i.up,i.left,i.right,i.jump,i.skill,i.super,i.dash].some(Boolean);
export const ownsSasukeZyDownJ=(p,s)=>isOriginalSasukeZyDownJ(p)&&owners.get(s)===p;
export function enterSasukeZyDownJ(p,a,input,{enabled=true}={}){
 if(!isOriginalSasukeZyDownJ(p)||!enabled||!wants(input)||a?.id!=="sasuke_zy"||a.actorSymbol!==966||!a.alive||!a.grounded||a.inAir||![1,-1].includes(a.facing)||
  a.vecY!==0||a.vecX!==0||![a.x,a.y].every(Number.isFinite)||!(a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.actionState===0))return null;
 // Guard admission requires a future signed native #966 defense grant. Do not
 // let a generic Boolean or another shape's guard packet authorize it.
 return own(p,{pose:"attack",actionLabel:"砍技1",actionState:11,frame:252,x:a.x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,bodyWarm:false,qiDelta:0,soundFrame:null,shine:null});
}
export function stepSasukeZyDownJ(p,s,{worldRan=true,animation=false,constrainedX=s?.x,speedPlus=.5}={}){
 if(!ownsSasukeZyDownJ(p,s)||!Number.isFinite(constrainedX)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 if(!worldRan)return s;
 const frame=s.frame+Number(animation),x=constrainedX+s.vecX*speedPlus,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(frame===277)return own(p,{...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,qiDelta:0,soundFrame:null,shine:null,bodyWarm:false});
 const fire=animation&&frame===256;
 return own(p,{...s,x,frame,actionState:frame>=271?40:11,vecX:fire?-6*s.facing:vecX,dampingX:fire?1:s.dampingX,qiDelta:animation&&frame===253?10:0,
  soundFrame:animation&&[253,256].includes(frame)?frame:null,shine:fire?16777215:null,bodyWarm:animation||s.bodyWarm});
}
export const readSasukeZyDownJHitVO=(p,s)=>ownsSasukeZyDownJ(p,s)&&s.bodyWarm&&[256,257,258].includes(s.frame)?hit:null;
export const sasukeZyDownJGrant=(p,s,kind)=>ownsSasukeZyDownJ(p,s)&&s.actionState===11&&s.frame>=266&&s.frame<271&&["j1","dash","upper-bisha","super-bisha"].includes(kind);
