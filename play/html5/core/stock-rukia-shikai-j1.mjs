// Genuine in-match outer F3, #952 neutral first slash. No alternate-roster,
// old form's attack, fresh spawn, or unproved follow-up is accepted here.
import {stockRukiaJ1GuardWallRecoil} from "./stock-rukia-j1-guard.mjs";
import {shikaiJ1WallRecoil} from "./stock-rukia-shikai-j1-hit.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {isStockRukiaShikaiHost} from "./stock-rukia-shikai-host.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,owned=new WeakSet(),none=f({}),next=f({attack:"砍2",zhao1:"招1"});
const body=f({x:-227/20,y:-890/20,width:1319*21528/65536/20,height:810*72356/65536/20});
const seal=s=>{owned.add(s);return f(s);},event=(type,frame,extra={})=>f({type,frame,...extra});
const emit=(s,e)=>f({state:seal(s),receipt:f({sourceFrame:s.frame,events:f(e)})});
export const isStockRukiaShikaiJ1=s=>owned.has(s);
export const isStockRukiaShikaiJ1Return=s=>owned.has(s)&&s.phase==="return";
export function applyStockRukiaShikaiJ1Push(s,push){
 return owned.has(s)&&isStockRukiaPushForOwner(push,s)?seal({...s,x:push.xA}):null;
}
// Axis-aligned WORLD rectangle at current facing and post-physics position.
export function readStockRukiaShikaiJ1Body(s){
 if(!owned.has(s)||!s.bodyWarm||s.phase!=="shikai-j1")return null;
 const r=stockSecondJWorldRect(body,s);return f({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
}
export function applyStockRukiaShikaiJ1Recoil(s,contact,guard){
 const vx=guard?stockRukiaJ1GuardWallRecoil(s,guard,contact):shikaiJ1WallRecoil(s,contact);return vx===null?s:seal({...s,vec2X:vx});
}
const decay=(v,amount)=>Math.sign(v)*Math.max(0,Math.abs(v)-amount);
function stepFrame(s,events){
 ++s.frame;s.bodyWarm=true;s.attackActive=s.frame===155||s.frame===156;
 if(s.frame===154)events.push(event("swing",154,{soundId:72,chain:"shikai-j1"}));
 if(s.frame===160)s.actionGrants=next;
 if(s.frame===171){
   Object.assign(s,{phase:"return",pose:"idle",vecX:0,dampingX:0,actionState:0,actionGrants:none,actionLabel:"站立",bodyWarm:false});
   events.push(event("shikai-j1-end",171,{toFrame:1}));
 }
}
export function pollStockRukiaShikaiJ1(host,held={},{
 enabled=true,worldRan=true,paused=false,alive=true,grounded=true,preempted=false,animation=false,constrainedX,speedPlus=.5,
}={}){
 if(!isStockRukiaShikaiHost(host)||!["idle","walk"].includes(host.phase)||host.casterOnly||!enabled||!alive||!grounded||paused||!worldRan||preempted||
   held.attack!==true||["left","right","up","down","jump","dash","skill","super","assist"].some(k=>held[k])||
   !Number.isFinite(constrainedX??host.x)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 // World moves on the old vectors BEFORE doAction/砍1's immediate F151 callback.
 const s={...host,x:(constrainedX??host.x)+(host.vecX+host.vec2X)*speedPlus,vec2X:decay(host.vec2X,.9*speedPlus/.5),
   phase:"shikai-j1",pose:"attack",frame:151,actionLabel:"砍1",actionState:10,vecX:18*host.facing,dampingX:1.8,
   bodyWarm:false,idleChildFrame:null,idleFacingTicks:0,attackActive:false,actionGrants:none};
 const e=[event("shikai-j1",151,{from:host.phase,grantFrame:host.frame})];
 if(animation)stepFrame(s,e);return emit(s,e);
}
export function stepStockRukiaShikaiJ1(p,{animation=false,worldRan=true,paused=false,constrainedX,speedPlus=.5}={}){
 if(!owned.has(p)||p.phase!=="shikai-j1")throw TypeError("Expected live transformed slash");
 if(!worldRan||paused)return f({state:p,receipt:null});
 if(!Number.isFinite(constrainedX??p.x)||!Number.isFinite(speedPlus)||speedPlus<=0)throw TypeError("Invalid slash step");
 const s={...p,x:(constrainedX??p.x)+(p.vecX+p.vec2X)*speedPlus,vecX:decay(p.vecX,p.dampingX*speedPlus/.5),
   vec2X:decay(p.vec2X,.9*speedPlus/.5)};
 const e=[];if(animation)stepFrame(s,e);return emit(s,e);
}
