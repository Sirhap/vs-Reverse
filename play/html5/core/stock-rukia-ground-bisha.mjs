// First-form #499 ground 必杀. Input priority and the actual stage pause live in
// the owning Mode40 encounter; this reducer never advances the victim clock.
import {ownsStockRukiaDashBisha} from "./stock-rukia-dash.mjs";
import {readStockRukiaBishaWallKick} from "./stock-rukia-ground-bisha-hit.mjs";
import {readStockRukiaPush} from "./stock-rukia-body-pair.mjs";
import {readStockRukiaWalkBody} from "./stock-rukia-walk.mjs";
import {isStockRukiaJ3Action} from "./stock-rukia-j3.mjs";
import {ownsStockRukiaDownJGrant} from "./stock-rukia-down-j.mjs";
import {XIANSHI_STAGE as stage,stageFloorHitTest} from "./xianshi-stage.mjs";
const freeze=Object.freeze,owned=new WeakSet();
const box=(a,d,x,y)=>freeze({x:(x-11)/20,y:(y-474)/20,width:1319*a/65536/20,height:810*d/65536/20});
const first=box(137923,85668,163,-700),second=box(221152,152728,163,-1059);
const markers=new Map([[593,first],[594,first],[595,second],[596,second]]);
export const STOCK_RUKIA_GROUND_BISHA=freeze({id:"bs",actor:499,outerFrame:2,start:543,last:625,idleCallback:626,cost:100,
  hitVO:freeze({id:"bs",power:280,hitType:5,hitx:20,hity:0,hurtTime:0,hurtType:1,isBreakDef:false})});
const own=s=>{freeze(s);owned.add(s);return s;};
const event=(type,frame,data={})=>freeze({type,frame,...data});
const emit=(s,events)=>freeze({state:own(s),receipt:freeze({sourceFrame:s.frame,events:freeze(events)})});
const floor=(x,y)=>y===stage.playerBottom||stage.floors.some(f=>f.y===y&&stageFloorHitTest(f,x,y,5));
const damp=(v,rate)=>Math.sign(v)*Math.max(0,Math.abs(v)-rate);
function animate(s,e){
  const f=++s.frame;s.bodyWarm=(f<546||f>=592)&&f<626;
  if(f===547){s.casterOnly=true;e.push(event("bisha-start",f,{sound:8,face:"bsface1",focusOne:false}));}
  if(f===554)e.push(event("swing",f,{sound:284}));
  if(f===592){s.casterOnly=false;e.push(event("bisha-end",f),event("swing",f,{sound:285}));}
  if(f===593){s.vecX=-10*s.facing;s.dampingX=2;e.push(event("swing",f,{sound:82}),event("shine",f,{color:2679032}));}
  if(f===599){s.actionState=40;e.push(event("end-act",f));}
  if(f===626){Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,vecX:0,dampingX:0});e.push(event("idle",1,{callbackFrame:f}));}
}
export function enterStockRukiaGroundBisha(prior,held={},{
  qi=0,enabled=true,preempted=false,animation=false,speedPlus=.5,constrainedX,
}={}){
  if(!enabled||preempted||held.super!==true||held.up||held.down||held.assist||held.attack||held.skill||held.jump||held.dash||
    !Number.isFinite(qi)||qi<100||qi>300||!Number.isFinite(speedPlus)||speedPlus<=0||!prior)return null;
  const x=constrainedX??prior.x;
  if(!Number.isFinite(x)||!floor(x,prior.y))return null;
  let from;
  if(isStockRukiaJ3Action(prior)&&prior.frame>=220&&prior.frame<236&&prior.actionGrants.bisha==="必杀")from="j3";
  else if(ownsStockRukiaDashBisha(prior))from="dash";
  else if(ownsStockRukiaDownJGrant(prior)&&prior.actionGrants.bisha==="必杀")from="down-j";
  else{
    try{readStockRukiaWalkBody(prior);}catch{return null;}
    from=prior.pose==="walk"?"walk":"stand";
  }
  const v2=prior.vec2X??0;
  const s={id:"rukia",fighterId:"rukia",actorSymbol:499,x:x+(prior.vecX+v2)*speedPlus,y:prior.y,facing:prior.facing,
    vecX:0,bodyWarm:false,vec2X:damp(v2,.9*speedPlus/.5),dampingX:0,phase:"ground-bisha",pose:"ground-bisha",frame:543,
    actionLabel:"必杀",actionState:12,from,qi:qi-100,casterOnly:false};
  const events=[event("bisha-request",543,{from,grantFrame:prior.frame,qiBefore:qi,qiAfter:s.qi})];
  if(animation)animate(s,events);return emit(s,events);
}
export function applyStockRukiaBishaWallKick(a,c){
  const kick=readStockRukiaBishaWallKick(c,a);return kick===null?a:own({...a,vec2X:kick});
}
export function pushStockRukiaBishaPair(a,b,options){
  if(!owned.has(a)||!a.bodyWarm)return null;
  const push=readStockRukiaPush(a,b,options);return push?freeze({p1:own({...a,x:push.xA}),push}):null;
}
export function readStockRukiaBishaMarker(s){
  return owned.has(s)&&s.phase==="ground-bisha"&&!s.casterOnly?markers.get(s.frame)??null:null;
}
export function stepStockRukiaGroundBisha(prior,{worldRan=true,animation=false,paused=false,speedPlus=.5,constrainedX}={}){
  if(!owned.has(prior)||prior.phase!=="ground-bisha")throw new TypeError("Expected original ground bisha state");
  if(paused||(!worldRan&&!prior.casterOnly))return freeze({state:prior,receipt:null});
  const s={...prior},events=[];
  // EffectCtrl.justRenderAnimate never calls BaseGameSprite.renderVelocity.
  if(!prior.casterOnly){
    if(!Number.isFinite(speedPlus)||speedPlus<=0||!Number.isFinite(constrainedX??s.x))throw new RangeError("Invalid native motion");
    s.x=(constrainedX??s.x)+(s.vecX+s.vec2X)*speedPlus;
    s.vecX=damp(s.vecX,s.dampingX*speedPlus/.5);s.vec2X=damp(s.vec2X,.9*speedPlus/.5);
  }
  if(animation)animate(s,events);return emit(s,events);
}
