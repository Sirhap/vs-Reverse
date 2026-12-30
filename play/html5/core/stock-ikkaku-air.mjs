// Original Ikkaku #437 F89/F107 and independent F119 loop/F128 floor.
import {isOriginalIkkakuAir} from "./original-stock-ikkaku.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const live=new WeakMap(),F=Object.freeze,own=(p,s)=>(live.set(s,p),F(s));
export const isIkkakuAir=(p,s)=>!!s&&live.get(s)===p&&isOriginalIkkakuAir(p);
export const isIkkakuAirFloorReceipt=s=>live.has(s)&&s.phase==="floor"&&s.event==="touch-floor";
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef:false});
const hits={tk:vo("tk",50,6,5,5,400,0),tz1:vo("tz1",10,1,10,10,500,0),tz:vo("tz",80,3,10,-10,0,1)};
const strike=f=>f===93||f===94?hits.tk:f>=113&&f<=126?hits.tz1:f>=131&&f<=133?hits.tz:null;
function enter(n,j){return {...n,group:j?"air-j":"air-u",phase:j?"air-j":"air-u",frame:j?89:107,pose:"attack",actionLabel:j?"跳砍":"跳招",actionState:j?10:11,vecX:0,vecY:j?0:-5,dampingX:0,dampingY:0,airMove:j,shadow:!j,jumpTimes:0,airHitTimes:0,skillGrant:false,floorGrant:false,bodyWarm:false,soundFrame:null,event:null,shake:false};}
function advance(p,n,animation){
 if(!animation)return own(p,n);
 if(++n.frame===93)Object.assign(n,{vecX:-5*n.facing,vecY:-5,dampingX:.5,dampingY:.5,airMove:false});
 if(n.frame===98)n.skillGrant=true;
 if(n.frame===102)Object.assign(n,{phase:"fall",frame:65,pose:"jump",actionState:0,actionLabel:"落",falling:true,skillGrant:false,airMove:false});
 if(n.frame===113)Object.assign(n,{vecX:10*n.facing,vecY:10,dampingX:0,dampingY:0,floorGrant:true});
 if(n.frame===126)n.frame=119;
 if(n.frame===148)Object.assign(n,{phase:"idle",frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0});
 n.bodyWarm=!!p.bodyArea(n.frame,n.x,n.y,n.facing);n.soundFrame=p.sound(n.frame)?n.frame:null;return own(p,n);
}
const steer=(n,input,speed,enabled)=>(enabled&&n.airMove?n.x+=(Number(input.right===true)-Number(input.left===true))*11*speed:0,n);
export function tickIkkakuAir(e,a,input,{animation=false,enabled=true,stage,camera,speedPlus=.5}={}){
 const p=e?.ikkakuAir;if(!isOriginalIkkakuAir(p)||a?.id!=="ikkaku"||a.slot!=="p2"||a.actorSymbol!==437||!a.alive)return null;
 if(a.active==="ikkaku-air"){
  const old=a.ikkakuAir;if(!isIkkakuAir(p,old)||a.frame!==old.frame)return null;
  let n={...stepStockJumpPhysics({...old,x:a.x,y:a.y},{stage,camera,speedPlus}),soundFrame:null,event:null,shake:false};
  if(n.floorGrant&&!n.inAir){Object.assign(n,{frame:128,phase:"floor",actionLabel:"跳招1",floorGrant:false,shadow:false,vecX:0,vecY:0,jumpTimes:2,airHitTimes:1,event:"touch-floor",shake:true,bodyWarm:!!p.bodyArea(128,n.x,n.y,n.facing)});return advance(p,n,animation);}
  if(enabled&&old.skillGrant&&input.skill)return advance(p,enter(n,false),animation);
  return advance(p,steer(n,input,speedPlus,enabled),animation);
 }
 const k=a.move?.jumpState;if(!enabled||a.active!=="move"||a.grounded||!a.inAir||a.ikkakuAirSpent||k?.fighter!=="ikkaku"||!["rise","midair","descent","fall"].includes(k.phase)||k.airHitTimes<=0||(!input.attack&&!input.skill)||input.super||input.dash)return null;
 const phys=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus});if(!phys.inAir)return null;
 return advance(p,steer(enter(phys,input.attack===true),input,speedPlus,enabled),animation);
}
export function sampleIkkakuAir(p,s,a,b,{animation}={}){
 if(!animation||!isIkkakuAir(p,s)||s.frame!==a.frame||a.cachedBodyFrame!==a.frame||!s.bodyWarm||!b)return null;
 const h=strike(s.frame),r=p.attackArea(s.frame,a.x,a.y,a.facing),box=q=>({left:q.x,top:q.y,right:q.x+q.width,bottom:q.y+q.height}),rect=r&&stockSecondJIntersection(box(r),box(b));
 return h&&rect?F({hitVO:h,rect}):null;
}
