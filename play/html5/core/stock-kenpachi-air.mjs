// Native F2/#503 doAirAttack/doAirSkill and root callbacks F80–132.
import {isOriginalKenpachiAirJ,isOriginalKenpachiAirU} from "./original-stock-kenpachi.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const states=new WeakMap(),F=Object.freeze,own=(p,s)=>(states.set(s,p),F(s));
export const isKenpachiAir=(p,s)=>!!s&&states.get(s)===p&&(isOriginalKenpachiAirJ(p)||isOriginalKenpachiAirU(p));
export const isKenpachiAirFloorReceipt=s=>states.has(s)&&s.phase==="floor"&&s.event==="touch-floor";
const cue=new Set([82,101,103,117]),hit=(id,power,hitType,hitx,hity,hurtTime,hurtType)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef:false});
const hits=F({tkatm:hit("tk",70,6,0,15,500,0),tz1atm:hit("tz1",20,4,0,30,300,0),tzatm:hit("tz",130,5,10,0,0,1)});
function enter(s,j){return {...s,group:j?"air-j":"air-u",frame:j?80:98,phase:j?"air-j":"air-u",pose:"attack",actionState:j?10:11,actionLabel:j?"跳砍":"跳招",vecX:0,vecY:j?0:-3,dampingX:0,dampingY:0,jumping:false,falling:false,actionFrom:s.phase,jumpTimes:0,airHitTimes:0,skillGrant:false,floorGrant:false,shadow:!j,shine:null,childTick:0,qiDelta:0,soundFrame:null,event:null,bodyWarm:false};}
function advance(p,n,animation){
 if(!animation)return own(p,n);
 n.frame++;n.bodyWarm=true;
 if(n.frame===87)n.skillGrant=true;
 if(n.frame===94)Object.assign(n,{phase:"fall",frame:58,pose:"jump",actionLabel:"落",actionState:0,falling:true,skillGrant:false});
 if(n.frame===99)n.qiDelta=5;
 if(n.frame===113)n.frame=105; // Original loop("跳招20") re-enters F105.
 if(n.frame===105){n.floorGrant=true;n.vecY=30;n.childTick=0;}
 else if(n.frame>105&&n.frame<113)n.childTick++;
 if(n.frame===117)n.shine=0xffffff;
 if(n.frame===121)n.actionState=40;
 if(n.frame===132)Object.assign(n,{phase:"idle",frame:1,pose:"idle",actionLabel:"站立",actionState:0});
 if(cue.has(n.frame))n.soundFrame=n.frame;
 return own(p,n);
}
function steer(n,input,speed,enabled){
 if(enabled&&n.phase==="air-j")n.x+=(Number(input.right===true)-Number(input.left===true))*10*speed;
 return n;
}
export function tickKenpachiAir(e,a,input,{animation=false,enabled=true,stage,camera,speedPlus=.5}={}){
 if(!isOriginalKenpachiAirJ(e?.kenpachiAirJ)||!isOriginalKenpachiAirU(e?.kenpachiAirU)||a?.id!=="kenpachi"||a.slot!=="p2"||a.actorSymbol!==503||!a.alive)return null;
 const prior=a.kenpachiAir,p=prior?.group==="air-u"?e.kenpachiAirU:e.kenpachiAirJ;
 if(a.active==="kenpachi-air"){
  if(!isKenpachiAir(p,prior))return null;
  let n={...stepStockJumpPhysics({...prior,x:a.x,y:a.y},{stage,camera,speedPlus}),qiDelta:0,soundFrame:null,shine:null,event:null};
  if(n.floorGrant&&!n.inAir){Object.assign(n,{frame:115,phase:"floor",actionLabel:"跳招3",shadow:false,childTick:0,floorGrant:false,vecX:0,vecY:0,jumpTimes:2,airHitTimes:1,event:"touch-floor"});return advance(p,n,animation);}
  if(enabled&&prior.skillGrant&&input.skill)return advance(e.kenpachiAirU,enter(n,false),animation);
  return advance(p,steer(n,input,speedPlus,enabled),animation);
 }
 const k=a.move?.jumpState;if(!enabled||a.active!=="move"||a.grounded||!a.inAir||a.kenpachiAirSpent||k?.fighter!=="kenpachi"||!["rise","midair","descent","fall"].includes(k.phase)||(k.airHitTimes??1)<=0||(!input.attack&&!input.skill))return null;
 const phys=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus});if(!phys.inAir)return null;
 const j=input.attack;return advance(j?e.kenpachiAirJ:e.kenpachiAirU,steer(enter(phys,j),input,speedPlus,enabled),animation);
}
export function sampleKenpachiAir(p,s,a,b){
 if(!isKenpachiAir(p,s)||s.frame!==a.frame||!s.bodyWarm||a.cachedBodyFrame!==a.frame||!b)return null;
 const h=hits[p.attackLabel(a.frame)],g=p.attackArea(a.frame,a.x,a.y,a.facing);
 if(!h||!g)return null;
 const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height}),rect=stockSecondJIntersection(box(g),box(b));
 return rect?F({hitVO:h,rect}):null;
}
