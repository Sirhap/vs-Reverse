// Original ordinary Karin #425: W+I F668 cut-in, F721 Type5 contact,
// F729 上必杀2 loop gives one 3% max-HP heal at F736, ten loops, F744 setAllAct.
import {isOriginalKarinUpperBisha} from "./original-stock-karin.mjs";
import {hasKarinChainGrant} from "./stock-karin-first-j.mjs";
import {isKarinGroundDashReceipt} from "./stock-ground-dash.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,live=new WeakMap(),own=(p,s)=>(live.set(s,p),F(s));
const hitVO=F({id:"sbs",power:100,hitType:5,hitx:15,hity:-5,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
export const isKarinUpperBishaClock=(p,s)=>isOriginalKarinUpperBisha(p)&&live.get(s)===p;
export const hasKarinUpperFreeGrant=(p,s)=>isKarinUpperBishaClock(p,s)&&s.phase==="cast"&&s.free===true;
export function enterKarinUpperBisha(p,a,i,{enabled=true,speedPlus=.5}={}){
 if(!enabled||!isOriginalKarinUpperBisha(p)||a?.id!=="karin"||a.actorSymbol!==425||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<100||![1,-1].includes(a.facing)||i?.super!==true||i.up!==true||i.down)return null;
 const ordinary=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasKarinChainGrant(a.candidateJ,"upper-bisha"),dash=a.active==="dash"&&isKarinGroundDashReceipt(a.karinDash)&&a.frame>=25&&a.frame<32;
 const released=a.active==="karin-upper-bisha"&&a.karinUpperBisha?.frame===a.frame&&hasKarinUpperFreeGrant(p,a.karinUpperBisha);
 if(!ordinary&&!chain&&!dash&&!released)return null;
 return own(p,{id:"karin",actorSymbol:425,x:a.x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,qi:a.qi-100,frame:668,pose:"bisha",phase:"cast",actionLabel:"上必杀",actionState:12,vecX:0,vecY:0,dampingX:0,dampingY:0,casterOnly:false,bodyWarm:!!p.bodyArea(668,a.x,a.y,a.facing),loops:0,free:false,healPercent:0,childTick:0,cues:F([]),shine:null});
}
export function stepKarinUpperBisha(p,s,{animation=false,worldRan=true,paused=false,x=s?.x,y=s?.y}={}){
 if(!isKarinUpperBishaClock(p,s)||s.phase!=="cast")throw TypeError("Original Karin upper Bisha clock");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,x,y,cues:F([]),shine:null,healPercent:0};
 if(animation){
  ++n.frame;
  if(n.frame===670)n.casterOnly=true;
  if(n.frame===718)n.casterOnly=false;
  if([675,721,732].includes(n.frame))n.cues=F([n.frame]);
  if(n.frame===728)n.loops=0;
  if(n.frame===735)n.shine=11401981;
  if(n.frame===736)n.healPercent=.03;
  if(n.frame===744)n.free=true;
  if(n.frame===753&&++n.loops<10)n.frame=729;
  if(n.frame===761)Object.assign(n,{frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立",free:false});
  else if(n.frame>=729)n.actionLabel="上必杀2";
  n.childTick=n.frame>=730&&n.frame<744?n.frame-730:0;
  n.bodyWarm=n.frame===1||!!p.bodyArea(n.frame,x,y,n.facing);
 }
 return own(p,n);
}
export function sampleKarinUpperBisha(p,s,a,targetBody){
 if(!isKarinUpperBishaClock(p,s)||s.phase!=="cast"||s.casterOnly||s.frame!==a.frame||p.attackLabel(s.frame)!=="sbsatm")return null;
 const area=p.attackArea(s.frame,a.x,a.y,a.facing),rect=area&&intersectStockBodies(area,targetBody);
 return rect?F({hitVO,rect,sourceFrame:s.frame}):null;
}
