import {ownsGigaiIncomingSteelContact} from "./stock-rukia-naruto-practice.mjs";
import {readStockRukiaPush} from "./stock-rukia-body-pair.mjs";
import {ownsStockRukiaDashBisha} from "./stock-rukia-dash.mjs";
import {superBishaWallKick} from "./stock-rukia-super-bisha-hit.mjs";
// Gigai #499 S+I. Floor, guard and J3 have distinct grants; walking has
// bisha and bishaUP only. No bankai, debug grant, or air-super fallback.
import {readStockRukiaWalkBody} from "./stock-rukia-walk.mjs";
import {isStockRukiaGuardPose} from "./stock-rukia-guard.mjs";
import {isStockRukiaJ3Action} from "./stock-rukia-j3.mjs";
import {XIANSHI_STAGE as stage,stageFloorHitTest} from "./xianshi-stage.mjs";
const freeze=Object.freeze,owners=new WeakSet(),own=s=>{owners.add(s);return freeze(s);};
const ev=(type,frame,rest={})=>freeze({type,frame,...rest});
const done=(s,events)=>freeze({state:own(s),receipt:freeze({sourceFrame:s.frame,events:freeze(events)})});
const damp=(v,delta)=>Math.sign(v)*Math.max(0,Math.abs(v)-delta);
const box=(b,ty)=>freeze({x:-2632/20,y:(ty-474+1319*b/65536)/20,width:810*398604/65536/20,height:-1319*b/65536/20});
const small=box(-44568,509),tall=freeze([box(-397060,486),box(-419759,485),box(-436768,488)]);
const makeVO=(id,power,hitType,hitx,hity,hurtType)=>freeze({id,power,hitType,hitx,hity,hurtType,hurtTime:0,isBreakDef:false});
export const STOCK_RUKIA_SUPER_BISHA=freeze({actor:499,form:2,first:726,last:822,callback:823,cost:300,
  initial:makeVO("cbs1",20,4,1,0,0),final:makeVO("cbs",450,8,3,-15,1)});
export const isStockRukiaSuperBishaState=s=>owners.has(s);
// Original #499 root F768–776 BDMN symbol5, matrix 21528,72356,-66,-416.
export function readStockRukiaSuperBishaSteelBody(s){
 if(!owners.has(s)||s.phase!=="super-bisha"||!s.steel||!s.superSteel||!s.bodyWarm||s.casterOnly||s.frame<768||s.frame>776)return null;
 return freeze({x:(-66-11)/20,y:(-416-474)/20,width:1319*21528/65536/20,height:810*72356/65536/20});
}
export function applyStockRukiaSuperBishaSteelHit(s,c){
 if(!owners.has(s)||!ownsGigaiIncomingSteelContact(c,s))throw Error("Unsigned #499 steel contact");
 return own({...s,hitGap:4,allowBeHit:false,canBeHit:false});
}
export function readStockRukiaSuperBishaMarker(s){
 if(!owners.has(s)||s.phase!=="super-bisha")return null;
 const f=s.frame;return f>=769&&f<=790?small:f>=791&&f<=796?tall[Math.floor((f-791)/2)]:null;
}
export function applyStockRukiaSuperBishaWallKick(a,c){
 const x=superBishaWallKick(c,a);return x===null?a:own({...a,vec2X:x});
}
export function pushStockRukiaSuperBishaPair(a,b,opts){
 if(!owners.has(a)||!a.bodyWarm)return null;
 const push=readStockRukiaPush(a,b,opts);return push?freeze({p1:own({...a,x:push.xA}),push}):null;
}
function animate(s,events){
 if(s.hitGap>0){s.hitGap--;s.allowBeHit=s.canBeHit=s.hitGap===0;}
 const f=++s.frame;s.bodyWarm=f<=727||f>=768&&f<=822;
 if(f===729){s.casterOnly=true;events.push(ev("super-bisha-start",f,{face:"bsface2",focusOne:true,effect:841,sound:4}));}
 if(f===767){s.casterOnly=false;s.superSteel=s.steel=true;events.push(ev("super-bisha-end",f),ev("steel",f,{on:true,super:true,color:0xffff00}));}
 if(f===777){s.superSteel=s.steel=false;events.push(ev("steel",f,{on:false}));}
 if(f===785)events.push(ev("super-swing",f,{sound:330}));
 if(f===790||f===791||f===806)events.push(ev("super-shine",f,{color:f===791?11598072:0xffffff,alpha:f===791?.2:.3}));
 if(f===801){s.actionState=40;events.push(ev("end-act",f));}
 if(f===823){Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0});events.push(ev("idle",1,{callbackFrame:f}));}
}
export function enterStockRukiaSuperBisha(p,held={}, {qi=0,enabled=true,preempted=false,animation=false,speedPlus=.5,constrainedX}={}){
 if(!p||!enabled||preempted||held.super!==true||held.down!==true||held.assist||qi!==300||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 const x=constrainedX??p.x;if(!Number.isFinite(x)||!(p.y===stage.playerBottom||stage.floors.some(f=>p.y===f.y&&stageFloorHitTest(f,x,p.y,5))))return null;
 // Caller arbitrates the two higher-priority catches; later J/U/K cannot
 // consume the super in the same world. Up+Down still polls super first.
 let from;
 if(isStockRukiaJ3Action(p)&&p.actionGrants.bishaSuper==="超必杀"&&p.frame>=220&&p.frame<236)from="j3";
 else if(ownsStockRukiaDashBisha(p))from="dash";
 else if(isStockRukiaGuardPose(p)&&(p.pose==="guard"||p.pose==="guard-recovery")&&!p.defenseHiting)from="guard";
 else{
   try{readStockRukiaWalkBody(p);}catch{return null;}if(p.pose!=="idle")return null;from="stand";
 }
 const residual=p.vec2X??0;
 const s={id:"rukia",fighterId:"rukia",actorSymbol:499,x:x+(p.vecX+residual)*speedPlus,y:p.y,facing:p.facing,vecX:0,vec2X:damp(residual,.9*speedPlus/.5),
   frame:726,phase:"super-bisha",pose:"super-bisha",actionState:13,actionLabel:"超必杀",casterOnly:false,bodyWarm:false,steel:false,superSteel:false,hitGap:0,allowBeHit:true,canBeHit:true,from,qi:0};
 const events=[ev("super-bisha-request",726,{from,grantFrame:p.frame,qiBefore:qi,qiAfter:0}),ev("super-swing",726,{sound:330})];
 if(animation)animate(s,events);return done(s,events);
}
export function stepStockRukiaSuperBisha(p,{worldRan=true,paused=false,animation=false,constrainedX,speedPlus=.5}={}){
 if(!owners.has(p)||p.phase!=="super-bisha")throw new TypeError("Expected owned super bisha");
 if(paused||!worldRan&&!p.casterOnly)return freeze({state:p,receipt:null});
 const s={...p},events=[];
 if(!p.casterOnly){s.x=(constrainedX??p.x)+p.vec2X*speedPlus;s.vec2X=damp(p.vec2X,.9*speedPlus/.5);}
 if(animation)animate(s,events);return done(s,events);
}
