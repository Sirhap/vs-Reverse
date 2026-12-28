import {isOriginalUlquiorraAirU} from "./original-stock-ulquiorra.mjs";
import {hasUlquiorraAirJBishaGrant} from "./stock-ulquiorra-air-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,s)=>(owned.set(s,p),F(s));const hit=F({id:"tz",power:130,hitType:5,hitx:5,hity:10,hurtTime:0,hurtType:1,isBreakDef:false});
export const isUlquiorraAirUClock=(p,s)=>isOriginalUlquiorraAirU(p)&&owned.get(s)===p;
function advance(p,s,animation){const n={...s,soundFrame:null,qiDelta:0};if(animation){n.frame++;switch(n.frame){
 case 94:n.qiDelta=5;break;case 96:case 103:n.soundFrame=n.frame;break;case 97:n.vecY=-5;n.dampingY=.5;break;case 102:n.actionState=40;break;
 case 112:Object.assign(n,{frame:55,phase:"fall",pose:"jump",actionState:0,actionLabel:"落",falling:true});break;}}return own(p,n);}
export function enterUlquiorraAirU(p,a,i,{animation=false,enabled=true,stage,camera,speedPlus=.5,airJPack}={}){
 const grant=hasUlquiorraAirJBishaGrant(airJPack,a),k=grant?a.ulquiorraAirJ:a?.move?.jumpState;
 if(!enabled||!isOriginalUlquiorraAirU(p)||a?.id!=="ulquiorra"||a.actorSymbol!==373||a.slot!=="p2"||!a.alive||!a.inAir||a.grounded||!grant&&(a.active!=="move"||!k||k.fighter!=="ulquiorra"||!["rise","midair","descent","fall"].includes(k.phase)||a.ulquiorraAirSpent||(k.airHitTimes??1)<=0)||!i?.skill||i.attack||i.super)return null;
 const phys=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus});if(!phys.inAir)return null;
 return advance(p,{...phys,id:"ulquiorra",actorSymbol:373,phase:"air-u",frame:93,actionLabel:"跳招",actionState:11,pose:"attack",vecX:0,vecY:-1,dampingX:0,dampingY:0,jumpTimes:0,airHitTimes:0,isApplyG:true,jumping:false,falling:false},animation);
}
export function stepUlquiorraAirU(p,s,a,{animation=false,worldRan=true,stage,camera,speedPlus=.5}={}){
 if(!isUlquiorraAirUClock(p,s)||s.phase!=="air-u")throw TypeError("signed #373 air U");if(!worldRan)return s;
 const n=stepStockJumpPhysics({...s,x:a.x,y:a.y},{stage,camera,speedPlus});if(!n.inAir)return own(p,{...n,phase:"fall",frame:60,pose:"jump",actionLabel:"落地",actionState:0,soundFrame:null,qiDelta:0});
 return advance(p,n,animation);
}
export function sampleUlquiorraAirU(p,s,a,b){if(!isUlquiorraAirUClock(p,s)||s.frame!==a.frame||a.cachedBodyFrame!==a.frame||!b)return null;const g=p.attackArea(s.frame,a.x,a.y,a.facing);if(!g)return null;const r=x=>({left:x.x,top:x.y,right:x.x+x.width,bottom:x.y+x.height}),rect=stockSecondJIntersection(r(g),r(b));return rect?F({hitVO:hit,rect}):null;}
