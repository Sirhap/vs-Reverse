import {hasUlquiorraDefenseGrant} from "./stock-ulquiorra-defense.mjs";
// #373 S+I expands its own root attack matrix; no detached projectile or checker branch.
import {isOriginalUlquiorraSuperBisha} from "./original-stock-ulquiorra.mjs";
import {hasUlquiorraGroundChainGrant} from "./stock-ulquiorra-first-j.mjs";
import {isStockUlquiorraDash} from "./stock-ulquiorra-dash.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakMap(),own=(p,s)=>(live.set(s,p),F(s)),rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const hits=F({cbsatm:F({id:"cbs",power:50,hitType:4,hitx:10,hity:-.1,hurtTime:1000,hurtType:0,isBreakDef:false,isBisha:true}),cbs1atm:F({id:"cbs1",power:150,hitType:5,hitx:30,hity:-10,hurtTime:0,hurtType:1,isBreakDef:true,isBisha:true})});
export const isUlquiorraSuperBishaClock=(p,s)=>isOriginalUlquiorraSuperBisha(p)&&live.get(s)===p;
export function enterUlquiorraSuperBisha(p,a,i,{enabled=true,speedPlus=.5}={}){
 if(!enabled||!isOriginalUlquiorraSuperBisha(p)||a?.id!=="ulquiorra"||a.actorSymbol!==373||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<300||![1,-1].includes(a.facing)||i?.super!==true||i.down!==true||i.up)return null;
 const stand=a.active==="move"&&a.pose==="idle"&&a.actionState===0,chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasUlquiorraGroundChainGrant(a.candidateJ,"super-bisha"),dash=isStockUlquiorraDash(a)&&a.bishaSuperGranted===true&&a.frame>=24&&a.frame<29;
 const guard=hasUlquiorraDefenseGrant(a);if(!stand&&!chain&&!dash&&!guard)return null;
 return own(p,{id:"ulquiorra",actorSymbol:373,x:a.x+(chain||dash||guard?(a.vecX??0)*speedPlus:0),y:a.y,facing:a.facing,qi:a.qi-300,frame:674,pose:"bisha",actionLabel:"超必杀",actionState:13,vecX:0,vecY:0,dampingX:0,casterOnly:false,focusOne:false,bodyWarm:true,cues:F([]),shine:null,childFrame:null});
}
export function stepUlquiorraSuperBisha(p,s,{animation=false,worldRan=true,paused=false}={}){
 if(!isUlquiorraSuperBishaClock(p,s)||s.pose!=="bisha")throw TypeError("Original Ulquiorra S+I clock");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n={...s,cues:[],shine:null};if(animation){++n.frame;n.bodyWarm=n.frame<676||n.frame>=754;n.childFrame=n.frame>=758&&n.frame<=801?Math.min(40,n.frame-756):null;
 switch(n.frame){case 676:n.cues.push(676);break;case 677:n.casterOnly=n.focusOne=true;break;case 754:n.casterOnly=n.focusOne=false;break;case 758:n.cues.push(758);n.shine=0;break;case 789:n.actionState=40;break;case 810:Object.assign(n,{frame:1,pose:"idle",actionLabel:"站立",actionState:0});break;}}
 n.cues=F(n.cues);return own(p,n);
}
export function sampleUlquiorraSuperBisha(p,s,a,targetBody){if(!isUlquiorraSuperBishaClock(p,s)||s.casterOnly||s.frame!==a.frame)return null;const hitVO=hits[p.attackLabel(s.frame)],r=hitVO&&stockSecondJIntersection(rect(p.attackArea(s.frame,a.x,a.y,a.facing)),rect(targetBody));return r?F({hitVO,rect:r}):null;}
