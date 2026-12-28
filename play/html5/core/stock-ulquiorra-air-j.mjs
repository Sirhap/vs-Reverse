import {isOriginalUlquiorraAirJ} from "./original-stock-ulquiorra.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,s)=>(owned.set(s,p),F(s));
const hit=F({id:"tk",power:70,hitType:6,hitx:3,hity:1,hurtTime:500,hurtType:0,isBreakDef:false});
export const isUlquiorraAirJClock=(p,s)=>isOriginalUlquiorraAirJ(p)&&owned.get(s)===p;
export const hasUlquiorraAirJBishaGrant=(p,a)=>a?.active==="ulquiorra-air-j"&&a.ulquiorraAirJ?.frame===a.frame&&isUlquiorraAirJClock(p,a.ulquiorraAirJ)&&a.frame>=84&&a.frame<88;
const airMove=(s,i,speedPlus,enabled)=>({...s,x:s.x+(enabled?Number(i?.right===true)-Number(i?.left===true):0)*12*speedPlus});
function advance(p,s,animation){const n={...s,soundFrame:null};if(animation){n.frame++;if(n.frame===79)n.soundFrame=79;if(n.frame===88)Object.assign(n,{frame:55,phase:"fall",pose:"jump",actionState:0,actionLabel:"落",falling:true});}return own(p,n);}
export function enterUlquiorraAirJ(p,a,i,{animation=false,enabled=true,stage,camera,speedPlus=.5}={}){
 const k=a?.move?.jumpState;if(!enabled||!isOriginalUlquiorraAirJ(p)||a?.id!=="ulquiorra"||a.actorSymbol!==373||a.slot!=="p2"||!a.alive||!a.inAir||a.grounded||a.active!=="move"||!k||k.fighter!=="ulquiorra"||!["rise","midair","descent","fall"].includes(k.phase)||a.ulquiorraAirSpent||(k.airHitTimes??1)<=0||!i?.attack||i.skill||i.super)return null;
 const phys=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus});if(!phys.inAir)return null;
 return advance(p,{...airMove(phys,i,speedPlus,enabled),id:"ulquiorra",actorSymbol:373,phase:"air-j",frame:77,actionLabel:"跳砍",actionState:10,pose:"attack",vecX:0,vecY:-2,dampingX:0,dampingY:.2,jumpTimes:0,airHitTimes:0,isApplyG:true,jumping:false,falling:false},animation);
}
export function stepUlquiorraAirJ(p,s,a,{animation=false,worldRan=true,stage,camera,speedPlus=.5,input={},enabled=true}={}){
 if(!isUlquiorraAirJClock(p,s)||s.phase!=="air-j")throw TypeError("signed #373 air J");if(!worldRan)return s;
 const n=stepStockJumpPhysics({...s,x:a.x,y:a.y},{stage,camera,speedPlus});
 if(!n.inAir)return own(p,{...n,phase:"fall",frame:60,pose:"jump",actionLabel:"落地",actionState:0,soundFrame:null});
 return advance(p,airMove(n,input,speedPlus,enabled),animation);
}
export function sampleUlquiorraAirJ(p,s,a,b){if(!isUlquiorraAirJClock(p,s)||s.frame!==a.frame||a.cachedBodyFrame!==a.frame||!b)return null;const g=p.attackArea(s.frame,a.x,a.y,a.facing);if(!g)return null;const r=x=>({left:x.x,top:x.y,right:x.x+x.width,bottom:x.y+x.height}),rect=stockSecondJIntersection(r(g),r(b));return rect?F({hitVO:hit,rect}):null;}
