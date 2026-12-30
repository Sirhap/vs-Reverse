import {hasIkkakuGroundDashBishaGrant} from "./stock-ground-dash.mjs";
// Ikkaku #437's neutral 100-Qi Bisha, original 571–621.
import {isOriginalIkkakuGroundBisha} from "./original-stock-ikkaku.mjs";
import {hasIkkakuChainGrant} from "./stock-ikkaku-first-j.mjs";
import {isIkkakuDirection} from "./stock-ikkaku-direction.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakMap(),own=(pack,s)=>(live.set(s,pack),F(s));
const hitVO=F({id:"bs",power:250,hitType:5,hitx:15,hity:0,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
export const isIkkakuGroundBisha=(p,s)=>isOriginalIkkakuGroundBisha(p)&&live.get(s)===p;
function grant(e,a){
 if(hasIkkakuGroundDashBishaGrant(a))return "瞬步";
 if(a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose))return a.pose;
 const j=a.candidateJ,q=a.ikkakuDirection;
 if(a.active==="candidate-j"&&a.frame===j?.frame&&hasIkkakuChainGrant(j,"neutral-bisha"))return a.actionLabel;
 if(a.active==="ikkaku-direction"&&a.frame===q?.frame&&isIkkakuDirection(e,q)&&
    (q.group==="up-j"&&q.frame>=257&&q.frame<263||q.group==="down-j"&&q.frame>=347&&q.frame<353))return a.actionLabel;
}
export function enterIkkakuGroundBisha(e,a,input,{enabled=true,x=a?.x}={}){
 const p=e?.ikkakuGroundBisha;
 if(!enabled||!isOriginalIkkakuGroundBisha(p)||a?.id!=="ikkaku"||a.actorSymbol!==437||a.slot!=="p2"||!a.alive||
    !a.grounded||a.inAir||!Number.isFinite(a.qi)||a.qi<100||!Number.isFinite(x)||!Number.isFinite(a.y)||![1,-1].includes(a.facing)||
    input.super!==true||input.up||input.down||input.jump||input.dash&&!hasIkkakuGroundDashBishaGrant(a)||input.assist)return null;
 const from=grant(e,a);if(!from)return null;
 return own(p,{x,y:a.y,facing:a.facing,from,frame:571,pose:"bisha",actionLabel:"必杀",actionState:12,qi:a.qi-100,
  vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,cutInStart:false,cutInEnd:false,shine:false,dust:false,
  bodyWarm:!!p.bodyArea(571,x,a.y,a.facing),soundFrame:null});
}
export function stepIkkakuGroundBisha(p,s,{animation=false,worldRan=true,paused=false,constrainedX=s?.x,speedPlus=.5}={}){
 if(!isIkkakuGroundBisha(p,s)||s.pose!=="bisha")throw TypeError("Expected the signed Ikkaku neutral Bisha");
 if(paused||!worldRan&&!s.casterOnly)return s;
 if(!Number.isFinite(constrainedX)||!Number.isFinite(speedPlus)||speedPlus<=0)throw TypeError("Invalid Ikkaku motion");
 const x=constrainedX+(s.casterOnly?0:s.vecX*speedPlus),vecX=s.casterOnly?s.vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/.5);
 const n={...s,x,vecX,cutInStart:false,cutInEnd:false,shine:false,dust:false,soundFrame:null};
 if(animation){
  switch(++n.frame){
   case 574:n.casterOnly=true;n.cutInStart=true;break;
   case 597:n.casterOnly=false;n.cutInEnd=true;n.shine=true;break;
   case 598:n.dust=true;break;
   case 599:n.vecX=150*n.facing;n.dampingX=15;break;
   case 610:n.actionState=40;break;
   case 621:Object.assign(n,{pose:"idle",frame:1,actionState:0,actionLabel:"站立",vecX:0,dampingX:0});break;
  }
  n.bodyWarm=n.pose!=="idle"&&!!p.bodyArea(n.frame,n.x,n.y,n.facing);
  n.soundFrame=p.sound(n.frame)?n.frame:null;
 }
 return own(p,n);
}
export function sampleIkkakuGroundBisha(p,s,a,target,{animation}={}){
 if(!animation||!isIkkakuGroundBisha(p,s)||s.casterOnly||s.pose!=="bisha"||s.frame<599||s.frame>606||
    a.frame!==s.frame||a.cachedBodyFrame!==a.frame||!s.bodyWarm||!target)return null;
 const mark=p.attackArea(s.frame,a.x,a.y,a.facing),box=q=>({left:q.x,top:q.y,right:q.x+q.width,bottom:q.y+q.height});
 const rect=mark&&stockSecondJIntersection(box(mark),box(target));return rect?F({hitVO,rect,ikkakuBisha:true}):null;
}
