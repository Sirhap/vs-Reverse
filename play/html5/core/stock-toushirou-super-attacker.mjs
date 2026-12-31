// Original FighterAttacker.init/renderAnimate and ordinary #612 bsmc #471.
// Detached from actor at F704, including subsequent movement/interruption.
import {isOriginalToushirouSuperBisha} from "./original-stock-toushirou.mjs";
import {isToushirouBisha} from "./stock-toushirou-neutral-bisha.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const own=new WeakMap(),issued=new WeakSet(),freeze=Object.freeze;
const brand=(p,s)=>(own.set(s,p),freeze(s));
export const isToushirouSuperAttacker=(p,s)=>isOriginalToushirouSuperBisha(p)&&own.get(s)===p;
const cbs1=freeze({id:"cbs1",power:10,hitType:4,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:false,isBisha:true});
const cbs=freeze({...cbs1,id:"cbs",power:300,hitType:5,hity:-10,hurtTime:0,hurtType:1,isBreakDef:true});
export function fireToushirouSuperAttacker(p,cast,owner,target){
 if(!isOriginalToushirouSuperBisha(p)||!isToushirouBisha(p,cast)||cast.fireFrame!==704||cast.frame!==704||
    issued.has(cast)||owner?.id!=="toushirou"||owner.actorSymbol!==612||owner.slot!=="p2"||owner.frame!==704||
    owner.facing!==cast.facing||!owner.alive||target?.id!=="ichigo"||target.slot!=="p1"||!target.alive||
    ![owner.x,owner.y,target.x,target.y].every(Number.isFinite))return null;
 const spec=p.attackerSpec();if(!spec)return null;
 const direction=owner.facing,delta=(target.x-owner.x)*direction+10,dy=target.y-30-owner.y;
 // FighterAttacker's Y range is intentionally relative to target, not owner.
 const y=target.y+(dy < -200?-200:dy>200?200:-30);
 issued.add(cast);
 return brand(p,{symbol:spec.symbol,sourceFrame:704,owner:"p2",x:owner.x+direction*Math.min(400,Math.max(0,delta)),
    y,facing:direction,frame:1,shine:false});
}
export function stepToushirouSuperAttacker(p,s,{animation=false,worldRan=true,paused=false}={}){
 if(!isToushirouSuperAttacker(p,s))return null;
 if(paused||!worldRan)return s;
 if(!animation)return brand(p,{...s,shine:false});
 const frame=s.frame+1;if(frame>=p.attackerSpec().remove)return null;
 return brand(p,{...s,frame,shine:frame===87});
}
export function sampleToushirouSuperAttacker(p,s,target,body,{animation=false}={}){
 if(!animation||!isToushirouSuperAttacker(p,s)||target?.id!=="ichigo"||target.slot!=="p1"||!target.alive||
   target.canBeHit===false||target.isAllowBeHit===false||target.hitGap||target.cachedBodyFrame!==target.frame||!body)return null;
 const mark=p.attackerArea(s.frame,s.x,s.y,s.facing),rect=mark&&intersectStockBodies(mark,body);
 if(!rect)return null;
 const hitVO=mark.name==="cbs1atm"?cbs1:mark.name==="cbsatm"?cbs:null;
 return hitVO?freeze({hitVO,rect,sourceFrame:704,childFrame:s.frame,detachedSymbol:471,ownerQiGain:hitVO.power*.13}):null;
}
