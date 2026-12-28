import {hasUlquiorraAirJBishaGrant} from "./stock-ulquiorra-air-j.mjs";
// #373 aerial I: F628 downward root move, true floor-gated F643; not a timer landing.
import {isOriginalUlquiorraAirBisha} from "./original-stock-ulquiorra.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,s)=>(owned.set(s,p),F(s)),rect=r=>r&&({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
const hits=F({kbsatm:F({id:"kbs",power:10,hitType:1,hitx:13,hity:13,hurtTime:500,hurtType:0,isBreakDef:false,isBisha:true}),kbs1atm:F({id:"kbs1",power:250,hitType:5,hitx:20,hity:5,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true})});
export const isUlquiorraAirFloorReceipt=s=>owned.has(s)&&s.phase==="floor"&&s.floorEvent===true;
export const isUlquiorraAirBishaClock=(p,s)=>isOriginalUlquiorraAirBisha(p)&&owned.get(s)===p;
function advance(p,s,animation){const n={...s,cues:[],floorEvent:false,loopEvent:false};
 if(animation){n.frame++;n.bodyWarm=n.frame<606||n.frame>=628;switch(n.frame){
 case 606:n.casterOnly=true;break;
 case 624:n.casterOnly=false;break;
 case 628:Object.assign(n,{vecX:15*n.facing,vecY:15,dampingX:0,dampingY:0,floorGrant:true});n.cues.push(628);break;
 case 642:Object.assign(n,{frame:629,shadow:true,loopEvent:true});break;
 case 660:Object.assign(n,{frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,shadow:false});break;
 }}
 n.cues=F(n.cues);return own(p,n);
}
export function enterUlquiorraAirBisha(p,a,input,{enabled=true,animation=false,stage,camera,speedPlus=.5,airJPack}={}){
 const grant=hasUlquiorraAirJBishaGrant(airJPack,a),k=grant?a.ulquiorraAirJ:a?.move?.jumpState;
 if(!enabled||!isOriginalUlquiorraAirBisha(p)||a?.id!=="ulquiorra"||a.actorSymbol!==373||a.slot!=="p2"||!a.alive||!a.inAir||a.grounded||!grant&&(a.active!=="move"||!k||k.fighter!=="ulquiorra"||!["rise","midair","descent","fall"].includes(k.phase)||a.ulquiorraAirSpent||(k.airHitTimes??1)<=0)||input?.super!==true||input.attack||input.skill||!Number.isFinite(a.qi)||a.qi<100)return null;
 const phys=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus});if(!phys.inAir)return null;
 return advance(p,{...phys,id:"ulquiorra",actorSymbol:373,phase:"air-bisha",frame:604,actionLabel:"空中必杀",actionState:12,pose:"air-bisha",qi:a.qi-100,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,airHitTimes:0,jumping:false,falling:false,bodyWarm:true,casterOnly:false,floorGrant:false,shadow:false},animation);
}
export function stepUlquiorraAirBisha(p,s,{animation=false,worldRan=true,paused=false,stage,camera,speedPlus=.5,x=s?.x,y=s?.y}={}){
 if(!isUlquiorraAirBishaClock(p,s)||!["air-bisha","floor"].includes(s.phase))throw TypeError("Original Ulquiorra air I clock");
 if(paused||!worldRan&&!s.casterOnly)return s;
 const n=s.casterOnly?s:stepStockJumpPhysics({...s,x,y},{stage,camera,speedPlus});
 if(s.floorGrant&&!n.inAir)return own(p,{...n,phase:"floor",frame:643,actionLabel:"空中必杀2",vecX:0,vecY:0,dampingX:0,dampingY:0,shadow:true,floorGrant:false,floorEvent:true,loopEvent:false,cues:F([]),bodyWarm:true});
 return advance(p,n,animation);
}
export function sampleUlquiorraAirBisha(p,s,a,targetBody){if(!isUlquiorraAirBishaClock(p,s)||s.casterOnly||s.frame!==a.frame)return null;const hitVO=hits[p.attackLabel(s.frame)],r=hitVO&&stockSecondJIntersection(rect(p.attackArea(s.frame,a.x,a.y,a.facing)),rect(targetBody));return r?F({hitVO,rect:r}):null;}
