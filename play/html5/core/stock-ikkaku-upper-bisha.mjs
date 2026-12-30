import {hasIkkakuGroundDashBishaGrant} from "./stock-ground-dash.mjs";
// Ikkaku #437's authored upper 100-Qi Bisha, root F631–695.
import {isOriginalIkkakuUpperBisha} from "./original-stock-ikkaku.mjs";
import {isIkkakuDirection} from "./stock-ikkaku-direction.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakMap(),own=(pack,s)=>(live.set(s,pack),F(s));
const hitVO=F({id:"sbs",power:300,hitType:5,hitx:5,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
export const isIkkakuUpperBisha=(p,s)=>isOriginalIkkakuUpperBisha(p)&&live.get(s)===p;
function grant(e,a){
 if(hasIkkakuGroundDashBishaGrant(a))return "瞬步";
 if(a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose))return a.pose;
 const q=a.ikkakuDirection;
 if(a.active==="ikkaku-direction"&&a.frame===q?.frame&&isIkkakuDirection(e,q)&&q.group==="up-j-22"&&q.frame>=282&&q.frame<287)return a.actionLabel;
}
export function enterIkkakuUpperBisha(e,a,input,{enabled=true,x=a?.x}={}){
 const p=e?.ikkakuUpperBisha;
 if(!enabled||!isOriginalIkkakuUpperBisha(p)||a?.id!=="ikkaku"||a.actorSymbol!==437||a.slot!=="p2"||!a.alive||
    !a.grounded||a.inAir||!Number.isFinite(a.qi)||a.qi<100||!Number.isFinite(x)||!Number.isFinite(a.y)||![1,-1].includes(a.facing)||
    input.super!==true||input.up!==true||input.down||input.jump||input.dash&&!hasIkkakuGroundDashBishaGrant(a)||input.assist)return null;
 const from=grant(e,a);if(!from)return null;
 return own(p,{x,y:a.y,facing:a.facing,from,frame:631,pose:"bisha",actionLabel:"上必杀",actionState:12,qi:a.qi-100,
  vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,cutInStart:false,cutInEnd:false,shine:true,
  bodyWarm:!!p.bodyArea(631,x,a.y,a.facing),soundFrame:null});
}
export function stepIkkakuUpperBisha(p,s,{animation=false,worldRan=true,paused=false,constrainedX=s?.x}={}){
 if(!isIkkakuUpperBisha(p,s)||s.pose!=="bisha")throw TypeError("Expected the signed Ikkaku upper Bisha");
 if(paused||!worldRan&&!s.casterOnly)return s;
 if(!Number.isFinite(constrainedX))throw TypeError("Invalid Ikkaku motion");
 const n={...s,x:constrainedX,cutInStart:false,cutInEnd:false,shine:false,soundFrame:null};
 if(animation){
  switch(++n.frame){
   case 633:n.casterOnly=true;n.cutInStart=true;break;
   case 658:n.casterOnly=false;n.cutInEnd=true;break;
   case 661:n.shine=true;break;
   case 676:n.actionState=40;break;
   case 695:Object.assign(n,{pose:"idle",frame:1,actionState:0,actionLabel:"站立"});break;
  }
  n.bodyWarm=n.pose!=="idle"&&!!p.bodyArea(n.frame,n.x,n.y,n.facing);
  n.soundFrame=p.sound(n.frame)?n.frame:null;
 }
 return own(p,n);
}
export function sampleIkkakuUpperBisha(p,s,a,target,{animation}={}){
 if(!animation||!isIkkakuUpperBisha(p,s)||s.casterOnly||s.pose!=="bisha"||s.frame<661||s.frame>668||
    a.frame!==s.frame||a.cachedBodyFrame!==a.frame||!s.bodyWarm||!target)return null;
 const mark=p.attackArea(s.frame,a.x,a.y,a.facing),box=q=>({left:q.x,top:q.y,right:q.x+q.width,bottom:q.y+q.height});
 const rect=mark&&stockSecondJIntersection(box(mark),box(target));return rect?F({hitVO,rect,ikkakuBisha:true}):null;
}
