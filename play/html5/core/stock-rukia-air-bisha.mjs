import {isStockRukiaAirDashFall} from "./stock-rukia-dash.mjs";
// Independent #499 sbs, not grounded bs. Engine gives a jumping fighter one air
// attack; the live W+J grants F317–323 are a separate _doingAction admission.
import {getStockRukiaAirBishaWallKick} from "./stock-rukia-air-bisha-hit.mjs";
import {readStockRukiaPush} from "./stock-rukia-body-pair.mjs";
import {stepStockRukiaJump,STOCK_RUKIA_JUMP as K} from "./stock-rukia-jump.mjs";
import {stepStockRukiaUpJ} from "./stock-rukia-up-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const freeze=Object.freeze,owners=new WeakSet();
const event=(type,frame,fields={})=>freeze({type,frame,...fields});
const finish=(s,e)=>{freeze(s);owners.add(s);return freeze({state:s,receipt:freeze({sourceFrame:s.frame,events:freeze(e)})});};
const HIT=freeze({id:"sbs",power:240,hitType:5,hitx:15,hity:10,hurtTime:0,hurtType:1,isBreakDef:false,checkDirect:true});
export const STOCK_RUKIA_AIR_BISHA=freeze({actor:499,outerFrame:2,first:635,last:699,fallAt:700,cost:100,hitVO:HIT});
// SWF matrix (a,b,c,d,tx,ty), not an axis-aligned approximation. The negative
// x shear moves the left edge, while the positive y shear expands height.
const marker=(a,b,c,d,x,y)=>freeze({x:(x-11+810*c/65536)/20,y:(y-474)/20,
 width:(1319*a-810*c)/65536/20,height:(1319*b+810*d)/65536/20});
const early=marker(98262,1,-1,164964,248,-65),late=marker(166959,3,-2,268544,235,-55);
export const readStockRukiaAirBishaMarker=s=>owners.has(s)&&s.phase==="air-bisha"&&s.frame>=680&&s.frame<=683?(s.frame<682?early:late):null;
export const isStockRukiaAirBishaState=s=>owners.has(s);
const own=s=>{freeze(s);owners.add(s);return s;};
export function applyStockRukiaAirBishaWallKick(a,c){
 const x=getStockRukiaAirBishaWallKick(c,a);return x===null?a:own({...a,vec2X:x,damping2X:.9});
}
export function pushStockRukiaAirBishaPair(a,b,opts){
 if(!owners.has(a)||a.phase!=="air-bisha"||!a.bodyWarm)return null;
 const push=readStockRukiaPush(a,b,opts);return push?freeze({p1:own({...a,x:push.xA}),push}):null;
}
function animate(s,e){
 if(s.phase==="air-bisha"){
   const f=++s.frame;s.bodyWarm=f>=678&&f<700;
   if(f===637){s.casterOnly=true;e.push(event("swing",f,{sound:284}),event("air-bisha-start",f,{sound:8,face:"bsface1"}));}
   if(f===675)e.push(event("swing",f,{sound:285}));
   if(f===678){s.casterOnly=false;s.vecX=-12*s.facing;s.vecY=-14;s.dampingX=s.dampingY=.5;e.push(event("air-bisha-end",f));}
   if(f===680)e.push(event("swing",f,{sound:82}));
   if(f===685)e.push(event("shine",f,{color:2679032,alpha:.2}));
   if(f===691){s.actionState=40;e.push(event("end-act",f));}
   if(f===700){Object.assign(s,{phase:"fall",pose:"fall",frame:K.drop,actionLabel:"落",actionState:0,vecX:0});
     e.push(event("air-bisha-fall",K.drop,{callbackFrame:f}));}
 }else if(s.phase==="landing"){
   if(!s.landingAttackGranted)s.landingAttackGranted=s.landingAttackDelay--<=0;
   if(++s.frame===K.landIdleCallback){Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,landingAttackGranted:false});e.push(event("idle",1,{callbackFrame:K.landIdleCallback}));}
 }
}
export function enterStockRukiaAirBisha(prior,held={}, {qi=0,enabled=true,preempted=false,worldRan=true,animation=false,camera,speedPlus=.5}={}){
 if(!worldRan||!enabled||preempted||held.super!==true||held.assist||!prior||!Number.isFinite(qi)||qi<100||qi>300)return null;
 let from;
 if(prior.phase==="up-j"&&prior.frame>=317&&prior.frame<324&&prior.actionGrants?.bishaAIR==="空中必杀"&&prior.actionGrants.bishaAIRQi===100){
   // F317 grants skillAIR and bishaAIR, not attackAIR. Air skill polls first.
   if(held.skill)return null;
   try{stepStockRukiaUpJ(prior,{worldRan:false});}catch{return null;}from="up-j";
 }else if(isStockRukiaAirDashFall(prior)){
   if(held.skill||held.attack)return null;from="air-dash-fall";
 }else if(["rise","midair","descent"].includes(prior.phase)){
   if(held.skill||held.attack)return null;
   try{stepStockRukiaJump(prior,{},{worldRan:false});}catch{return null;}from="jump";
 }else return null;
 const physical=stepStockJumpPhysics(prior,{camera,speedPlus});
 if((from==="jump"||from==="air-dash-fall")&&!physical.inAir)return null; // F53's launch itself is still grounded until the next outer callback.
 const s={...physical,id:"rukia",fighterId:"rukia",actorSymbol:499,from,phase:"air-bisha",pose:"air-bisha",actionLabel:"空中必杀",
   frame:635,actionState:12,vecX:0,vecY:0,dampingX:0,dampingY:0,airHitTimes:0,jumpTimes:0,bodyWarm:false,casterOnly:false,qi:qi-100};
 const e=[event("air-bisha-request",635,{from,grantFrame:prior.frame,qiBefore:qi,qiAfter:s.qi})];if(animation)animate(s,e);return finish(s,e);
}
export function stepStockRukiaAirBisha(prior,{worldRan=true,paused=false,animation=false,camera,speedPlus=.5,held={}}={}){
 if(!owners.has(prior)||prior.phase==="idle")throw new TypeError("Expected owned airborne bisha");
 if(paused||!worldRan&&!prior.casterOnly)return freeze({state:prior,receipt:null});
 const s=prior.casterOnly?{...prior}:stepStockJumpPhysics(prior,{camera,speedPlus}),e=[];
 if(prior.phase==="fall"){
   if(!s.inAir){
     Object.assign(s,{phase:"landing",pose:"landing",frame:K.land,actionLabel:"落地",vecX:0,vecY:0,dampingX:0,dampingY:0,
       jumpTimes:K.capacity,airHitTimes:1,landingAttackDelay:1,landingAttackGranted:false});e.push(event("land",K.land,{soundId:17,effectId:196,x:s.x,y:s.y}));
   }else s.x+=(Number(!!held.right)-Number(!!held.left))*6*speedPlus;
 }
 if(animation)animate(s,e);return finish(s,e);
}
