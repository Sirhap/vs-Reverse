// Genuine outer F2 #499 only. The old timeline never returns to its own idle:
// doWanKai() replaces the nested MovieClip at F1097; F1098–1111 aren't played.
import {ownsStockRukiaEarlyJ1} from "./stock-rukia-j1.mjs";
import {readStockRukiaWalkBody} from "./stock-rukia-walk.mjs";
import {XIANSHI_STAGE as stage,stageFloorHitTest} from "./xianshi-stage.mjs";
const freeze=Object.freeze,owned=new WeakSet();
const own=s=>{owned.add(s);return freeze(s);};
const event=(type,frame,more={})=>freeze({type,frame,...more});
const emit=(state,events)=>freeze({state:own(state),receipt:freeze({sourceFrame:state.frame,events:freeze(events)})});
export const STOCK_RUKIA_WANKAI=freeze({actor:499,outerFrame:2,first:1077,start:1080,handoff:1097,nextOuter:3,nextActor:952,nextOpening:1035,cost:300});
export const isStockRukiaWanKaiState=s=>owned.has(s);
export const isStockRukiaWanKaiHandoff=s=>owned.has(s)&&s.phase==="handoff";
const reject=reason=>freeze({consumed:true,motion:null,reason});
function animate(s,events){
 const f=++s.frame;
 if(f===1080){s.casterOnly=true;events.push(event("wankai-start",f,{face:"bsface2",faceBitmap:3,focusOne:true,effect:841,sound:4}));}
 if(f===1097){s.phase="handoff";events.push(event("wankai-handoff",f,{fromOuter:2,toOuter:3,fromActor:499,toActor:952,toLabel:"开场",toFrame:1035}));}
}
/** null = lower-priority controls may run. Matched input with insufficient
 * qi still consumes this poll; the original checkDoWankai returns true even
 * when doWaiKaiAction exits early. No false J or K is synthesized. */
export function pollStockRukiaWanKai(p,held={}, {qi=0,enabled=true,worldRan=true,paused=false,alive=true,animation=false,constrainedX,speedPlus=.5}={}){
 if(!enabled||!worldRan||paused||!alive||held.attack!==true||held.jump!==true)return null;
 const x=constrainedX??p?.x;
 if(!Number.isFinite(x)||!Number.isFinite(speedPlus)||speedPlus<=0||!(p?.y===stage.playerBottom||stage.floors.some(f=>p?.y===f.y&&stageFloorHitTest(f,x,p.y,5))))return null;
 const early=ownsStockRukiaEarlyJ1(p);
 if(!early){try{readStockRukiaWalkBody(p);}catch{return null;}if(p.pose!=="idle"||p.frame!==1)return null;}
 // Neutral means neither vertical direction, not "no horizontal direction".
 // #499 has no 万解W or 万解S label. On early 砍1 the missing label still
 // consumes the current poll, but the genuine attack timeline keeps playing.
 if(held.up||held.down)return early?reject("missing-label"):null;
 if(qi!==300)return reject("insufficient-qi");
 const residual=p.vec2X??0,from=early?"j1":"stand";
 const s={id:"rukia",fighterId:"rukia",actorSymbol:499,outerFrame:2,x:x+(p.vecX+residual)*speedPlus,y:p.y,facing:p.facing,vecX:0,vec2X:Math.sign(residual)*Math.max(0,Math.abs(residual)-.9*speedPlus/.5),
  pose:"wankai",phase:"wankai",frame:1077,actionState:50,actionLabel:"万解",casterOnly:false,allowBeHit:false,from};
 const events=[event("wankai-request",1077,{from,grantFrame:p.frame,qiBefore:300,qiAfter:0})];
 if(animation)animate(s,events);return freeze({consumed:true,motion:emit(s,events)});
}
export function stepStockRukiaWanKai(p,{animation=false,worldRan=true,paused=false,constrainedX,speedPlus=.5}={}){
 if(!owned.has(p)||p.phase!=="wankai")throw TypeError("Expected live #499 WanKai before its F1097 handoff");
 if(paused||!p.casterOnly&&!worldRan)return freeze({state:p,receipt:null});
 const s={...p},events=[];
 if(!p.casterOnly){s.x=(constrainedX??p.x)+p.vec2X*speedPlus;s.vec2X=Math.sign(p.vec2X)*Math.max(0,Math.abs(p.vec2X)-.9*speedPlus/.5);}
 if(animation)animate(s,events);return emit(s,events);
}
