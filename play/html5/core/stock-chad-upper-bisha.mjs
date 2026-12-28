// Original #541 W+I: three independent expanding root marker windows, not a projectile.
import {isOriginalChadUpperBisha} from "./original-stock-chad.mjs";
import {isChadDashReceipt} from "./stock-ground-dash.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const states=new WeakMap(),F=Object.freeze,own=(p,s)=>{states.set(s,p);return F(s);};
const first=F({id:"sbs1",power:100,hitType:5,hitx:10,hity:-10,hurtTime:1000,hurtType:0,isBreakDef:false,isBisha:true});
const last=F({id:"sbs",power:120,hitType:5,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
export const isChadUpperBishaClock=(p,s)=>isOriginalChadUpperBisha(p)&&states.get(s)===p;
export function enterChadUpperBisha(pack,a,i,{enabled=true}={}){
 if(!enabled||!isOriginalChadUpperBisha(pack)||a?.id!=="chad"||a.actorSymbol!==541||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<100||![1,-1].includes(a.facing)||i?.super!==true||i.up!==true)return null;
 const ordinary=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),dash=a.active==="dash"&&isChadDashReceipt(a.chadDash)&&a.chadDash.frame===a.frame&&a.frame>=33&&a.frame<44;
 if(!ordinary&&!dash)return null;
 return own(pack,{id:"chad",actorSymbol:541,x:a.x+(dash||a.pose==="walk"?(a.vecX??0)*.5:0),y:a.y,facing:a.facing,qi:a.qi-100,frame:628,pose:"bisha",actionLabel:"上必杀",actionState:12,vecX:0,casterOnly:false,bodyWarm:true,cues:F([]),shine:null});
}
export function stepChadUpperBisha(pack,s,{animation=false,worldRan=true,paused=false}={}){
 if(!isChadUpperBishaClock(pack,s)||s.pose!=="bisha")throw TypeError("Original Chad W+I");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,cues:[],shine:null};if(animation){const f=++n.frame;n.bodyWarm=f<630||f>=646;
  if(f===630)n.casterOnly=true;if(f===646)n.casterOnly=false;
  if([643,649,653,657].includes(f))n.cues.push(f);if(f===649)n.shine=F([1818876]);
  if(f===666)n.actionState=40;if(f===692)Object.assign(n,{frame:1,pose:"idle",actionLabel:"站立",actionState:0});
 }n.cues=F(n.cues);return own(pack,n);
}
export const readChadUpperBishaHitVO=(p,s)=>isChadUpperBishaClock(p,s)&&!s.casterOnly?(p.attackLabel(s.frame)==="sbs1atm"?first:p.attackLabel(s.frame)==="sbsatm"?last:null):null;
export function sampleChadUpperBisha(p,s,a,target){
 const vo=readChadUpperBishaHitVO(p,s);if(!vo||a.frame!==s.frame||!target)return null;const m=p.attackArea(a.frame,a.x,a.y,a.facing);if(!m)return null;
 const r=stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return r?F({hitVO:vo,rect:r,sourceFrame:s.frame}):null;
}
