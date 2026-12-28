// F2/#373 neutral I: root-only expanding beam, no detached attacker.
import {isOriginalUlquiorraNeutralBisha} from "./original-stock-ulquiorra.mjs";
import {hasUlquiorraGroundChainGrant} from "./stock-ulquiorra-first-j.mjs";
import {isStockUlquiorraDash} from "./stock-ulquiorra-dash.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakMap(),own=(p,s)=>(live.set(s,p),F(s));
const rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const hit=F({id:"bs",power:280,hitType:5,hitx:25,hity:0,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
export const isUlquiorraNeutralBishaClock=(p,s)=>isOriginalUlquiorraNeutralBisha(p)&&live.get(s)===p;
export function enterUlquiorraNeutralBisha(pack,a,input,{enabled=true,speedPlus=.5}={}){
 if(!enabled||!isOriginalUlquiorraNeutralBisha(pack)||a?.id!=="ulquiorra"||a.actorSymbol!==373||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<100||![1,-1].includes(a.facing)||input?.super!==true||input.up||input.down)return null;
 const ordinary=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasUlquiorraGroundChainGrant(a.candidateJ,"neutral-bisha"),dash=isStockUlquiorraDash(a)&&a.bishaGranted===true&&a.frame>=24&&a.frame<29;
 if(!ordinary&&!chain&&!dash)return null;
 return own(pack,{id:"ulquiorra",actorSymbol:373,x:a.x+(chain||dash||a.pose==="walk"?(a.vecX??0)*speedPlus:0),y:a.y,facing:a.facing,qi:a.qi-100,frame:473,pose:"bisha",actionLabel:"必杀",actionState:12,vecX:0,dampingX:0,vecY:0,casterOnly:false,bodyWarm:true,cues:F([]),shine:null});
}
export function stepUlquiorraNeutralBisha(pack,s,{animation=false,worldRan=true,paused=false}={}){
 if(!isUlquiorraNeutralBishaClock(pack,s)||s.pose!=="bisha")throw TypeError("Original Ulquiorra I clock");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,cues:[],shine:null};
 if(animation){++n.frame;n.bodyWarm=n.frame<475||n.frame>=500;switch(n.frame){
 case 476:n.casterOnly=true;break;
 case 477:case 498:n.cues.push(n.frame);break;
 case 499:n.casterOnly=false;break;
 case 504:n.shine=0xff0000;break;
 case 521:n.actionState=40;break;
 case 532:Object.assign(n,{frame:1,pose:"idle",actionLabel:"站立",actionState:0});break;
 }}
 n.cues=F(n.cues);return own(pack,n);
}
export function sampleUlquiorraNeutralBisha(pack,s,a,targetBody){
 if(!isUlquiorraNeutralBishaClock(pack,s)||s.frame<503||s.frame>510||s.frame!==a.frame||pack.attackLabel(s.frame)!=="bsatm")return null;
 const intersection=stockSecondJIntersection(rect(pack.attackArea(s.frame,a.x,a.y,a.facing)),rect(targetBody));
 return intersection?F({hitVO:hit,rect:intersection}):null;
}
