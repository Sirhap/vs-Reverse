// #966 original F356 招2; simultaneous embedded StartSound at F366.
import {isOriginalSasukeZyDownU} from "./original-stock-sasuke-zy.mjs";
const F=Object.freeze,owners=new WeakMap(),own=(p,s)=>(owners.set(s,p),F(s));
const hit=F({id:"zh2",power:160,hitType:9,hitx:10,hity:-5,hurtTime:0,hurtType:1,isBreakDef:true});
const wants=i=>i?.down===true&&i.skill===true&&![i.up,i.left,i.right,i.jump,i.attack,i.super,i.dash].some(Boolean);
export const ownsSasukeZyDownU=(p,s)=>isOriginalSasukeZyDownU(p)&&owners.get(s)===p;
export function enterSasukeZyDownU(p,a,input,{enabled=true}={}){
 if(!isOriginalSasukeZyDownU(p)||!enabled||!wants(input)||a?.id!=="sasuke_zy"||a.actorSymbol!==966||!a.alive||!a.grounded||a.inAir||![1,-1].includes(a.facing)||a.vecY!==0||a.vecX!==0||![a.x,a.y].every(Number.isFinite)||
  !(a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.actionState===0))return null;
 return own(p,{pose:"attack",actionLabel:"招2",actionState:11,frame:356,x:a.x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,bodyWarm:false,qiDelta:0,soundFrame:null,shine:null});
}
export function stepSasukeZyDownU(p,s,{worldRan=true,animation=false,constrainedX=s?.x}={}){
 if(!ownsSasukeZyDownU(p,s)||!Number.isFinite(constrainedX))return null;if(!worldRan)return s;
 const frame=s.frame+Number(animation);
 if(frame===393)return own(p,{...s,x:constrainedX,frame:1,pose:"idle",actionLabel:"站立",actionState:0,qiDelta:0,soundFrame:null,shine:null,bodyWarm:false});
 return own(p,{...s,x:constrainedX,frame,actionState:frame>=384?40:11,qiDelta:animation&&frame===357?10:0,soundFrame:animation&&[358,366].includes(frame)?frame:null,shine:animation&&frame===372?9720574:null,bodyWarm:animation||s.bodyWarm});
}
export const readSasukeZyDownUHitVO=(p,s)=>ownsSasukeZyDownU(p,s)&&s.bodyWarm&&[371,372,373,374].includes(s.frame)?hit:null;
export const sasukeZyDownUGrant=(p,s,kind)=>ownsSasukeZyDownU(p,s)&&s.actionState===11&&s.frame>=375&&s.frame<384&&["j1","super-bisha"].includes(kind);
