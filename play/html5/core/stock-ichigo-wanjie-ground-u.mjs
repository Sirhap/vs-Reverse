// #1168 招1 uses a non-damaging setHitTarget checker, then its own exact alternate label.
import {isOriginalIchigoWanjieGroundU} from "./original-stock-ichigo-wanjie.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,v)=>{const s=F(v);owned.set(s,p);return s;},vo=F({id:"zh1",power:50,hitType:6,hitx:2,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
export const isIchigoWanjieGroundU=(s,p)=>owned.has(s)&&owned.get(s)===p&&isOriginalIchigoWanjieGroundU(p);
export function enterIchigoWanjieGroundU(p,a,input,{enabled=true,worldRan=true}={}){
 if(!isOriginalIchigoWanjieGroundU(p)||!enabled||!worldRan||a?.id!=="ichigo_wanjie"||a.actorSymbol!==1168||!a.alive||!a.grounded||a.inAir||a.active!=="move"||a.actionState!==0||a.move?.jumpState||
  !["idle","walk"].includes(a.pose)||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||!input?.skill||input.down||input.up||input.jump||input.attack||input.dash||input.super||input.catch)return null;
 return own(p,{id:a.id,actorSymbol:1168,x:a.x,y:a.y,facing:a.facing,frame:274,pose:"attack",actionLabel:"招1",actionState:11,vecX:0,dampingX:0,cross:false,shadow:false,cue:null,qiDelta:0,attackGrant:null});
}
// Controller render checks against an opponent's body before playing action, not damage or an attack event.
export function branchIchigoWanjieGroundU(p,s,target){
 if(!isIchigoWanjieGroundU(s,p)||s.frame<276||s.frame>=289||s.actionLabel!=="招1"||!target||![target.x,target.y,target.width,target.height].every(Number.isFinite)||!(target.width>0&&target.height>0))return null;
 const q=p.checkerArea(s.frame,s.x,s.y,s.facing);
 if(!q||Math.min(q.x+q.width,target.x+target.width)<=Math.max(q.x,target.x)||Math.min(q.y+q.height,target.y+target.height)<=Math.max(q.y,target.y))return null;
 return own(p,{...s,frame:318,actionLabel:"招13",vecX:0,dampingX:0,cross:false,shadow:false,cue:null,qiDelta:0,attackGrant:null});
}
export function stepIchigoWanjieGroundU(p,s,{animation=false,worldRan=true,x=s?.x,targetX}={}){
 if(!isIchigoWanjieGroundU(s,p)||s.pose==="idle"||!Number.isFinite(x))return null;if(!worldRan)return s;
 const f=s.frame+Number(animation),end=f===309||f===338;
 const label=end?"站立":f>=318?"招13":f>=289?"招12":"招1";
 return own(p,{...s,x,frame:end?1:f,pose:end?"idle":"attack",actionLabel:label,actionState:end?0:11,
  facing:animation&&f===319&&Number.isFinite(targetX)&&x!==targetX?Math.sign(targetX-x):s.facing,
  vecX:animation&&f===276?20.4*s.facing:null,dampingX:animation&&[290,319].includes(f)?6:null,
  cross:f>=276&&f<290,shadow:f>=276&&f<291,
  cue:animation&&f===276?716:animation&&[294,323].includes(f)?794:animation&&[295,324].includes(f)?319:null,
  qiDelta:animation&&f===275?5:0,attackGrant:f>=300&&f<309||f>=329&&f<338?"砍1":null});
}
export const readIchigoWanjieGroundUHitVO=(p,s)=>isIchigoWanjieGroundU(s,p)&&[294,295,323,324].includes(s.frame)?vo:null;
