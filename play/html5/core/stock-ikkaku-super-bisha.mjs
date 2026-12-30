import {hasIkkakuGroundDashBishaGrant} from "./stock-ground-dash.mjs";
import {hasIkkakuGuardGrant} from "./stock-ikkaku-defense.mjs";
// Ikkaku #437's 300-Qi super, native cbs1 then cbs marker windows.
import {isOriginalIkkakuSuperBisha} from "./original-stock-ikkaku.mjs";
import {hasIkkakuChainGrant} from "./stock-ikkaku-first-j.mjs";
import {isIkkakuDirection} from "./stock-ikkaku-direction.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakMap(),own=(pack,s)=>(live.set(s,pack),F(s));
const first=F({id:"cbs1",power:100,hitType:6,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false,isBisha:true});
const final=F({id:"cbs",power:100,hitType:7,hitx:15,hity:-5,hurtTime:0,hurtType:1,isBreakDef:true,isBisha:true});
export const isIkkakuSuperBisha=(p,s)=>isOriginalIkkakuSuperBisha(p)&&live.get(s)===p;
function grant(e,a){
 if(hasIkkakuGroundDashBishaGrant(a))return "瞬步";
 if(hasIkkakuGuardGrant(a))return a.actionLabel;
 if(a.active==="move"&&a.actionState===0&&a.pose==="idle")return a.pose;
 const j=a.candidateJ,q=a.ikkakuDirection;
 if(a.active==="candidate-j"&&a.frame===j?.frame&&hasIkkakuChainGrant(j,"super-bisha"))return a.actionLabel;
 if(a.active==="ikkaku-direction"&&a.frame===q?.frame&&isIkkakuDirection(e,q)&&q.group==="up-j"&&q.frame>=257&&q.frame<263)return a.actionLabel;
}
export function enterIkkakuSuperBisha(e,a,input,{enabled=true,x=a?.x}={}){
 const p=e?.ikkakuSuperBisha;
 if(!enabled||!isOriginalIkkakuSuperBisha(p)||a?.id!=="ikkaku"||a.actorSymbol!==437||a.slot!=="p2"||!a.alive||
    !a.grounded||a.inAir||!Number.isFinite(a.qi)||a.qi<300||!Number.isFinite(x)||!Number.isFinite(a.y)||![1,-1].includes(a.facing)||
    input.super!==true||input.down!==true||input.jump||input.dash&&!hasIkkakuGroundDashBishaGrant(a)||input.assist)return null;
 const from=grant(e,a);if(!from)return null;
 return own(p,{x,y:a.y,facing:a.facing,from,frame:727,pose:"bisha",actionLabel:"超必杀",actionState:13,qi:a.qi-300,
  vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,cutInStart:false,cutInEnd:false,
  bodyWarm:!!p.bodyArea(727,x,a.y,a.facing),soundFrame:null,soundCount:0});
}
export function stepIkkakuSuperBisha(p,s,{animation=false,worldRan=true,paused=false,constrainedX=s?.x}={}){
 if(!isIkkakuSuperBisha(p,s)||s.pose!=="bisha")throw TypeError("Expected the signed Ikkaku super Bisha");
 if(paused||!worldRan&&!s.casterOnly)return s;
 if(!Number.isFinite(constrainedX))throw TypeError("Invalid Ikkaku motion");
 const n={...s,x:constrainedX,cutInStart:false,cutInEnd:false,soundFrame:null,soundCount:0};
 if(animation){
  switch(++n.frame){
   case 729:n.casterOnly=true;n.cutInStart=true;break;
   case 771:n.casterOnly=false;n.cutInEnd=true;break;
   case 807:n.actionState=40;break;
   case 822:Object.assign(n,{pose:"idle",frame:1,actionState:0,actionLabel:"站立"});break;
  }
  n.bodyWarm=n.pose!=="idle"&&!!p.bodyArea(n.frame,n.x,n.y,n.facing);
  if(p.sound(n.frame)){n.soundFrame=n.frame;n.soundCount=p.sound(n.frame,1)?2:1;}
 }
 return own(p,n);
}
export function sampleIkkakuSuperBisha(p,s,a,target,{animation}={}){
 if(!animation||!isIkkakuSuperBisha(p,s)||s.casterOnly||s.pose!=="bisha"||s.frame<775||s.frame>793||
    a.frame!==s.frame||a.cachedBodyFrame!==a.frame||!s.bodyWarm||!target)return null;
 const mark=p.attackArea(s.frame,a.x,a.y,a.facing),box=q=>({left:q.x,top:q.y,right:q.x+q.width,bottom:q.y+q.height});
 const rect=mark&&stockSecondJIntersection(box(mark),box(target));return rect?F({hitVO:s.frame<=787?first:final,rect,ikkakuBisha:true}):null;
}
