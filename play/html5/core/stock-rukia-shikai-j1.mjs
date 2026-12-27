// Genuine in-match outer F3, #952 neutral first slash. No alternate-roster,
// old form's attack, fresh spawn, or unproved follow-up is accepted here.
import {stockRukiaJ1GuardWallRecoil} from "./stock-rukia-j1-guard.mjs";
import {shikaiJ1WallRecoil} from "./stock-rukia-shikai-j1-hit.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {isStockRukiaShikaiJump} from "./stock-rukia-shikai-jump.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE as stage} from "./xianshi-stage.mjs";
import {isStockRukiaShikaiHost} from "./stock-rukia-shikai-host.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,owned=new WeakSet(),none=f({});
const grants=f({1:f({attack:"砍2",zhao1:"招1"}),2:f({attack:"砍3",skill1:"砍技1",bishaSUPER:"超必杀"}),
 3:f({attack:"砍4",skill1:"砍技1",zhao3:"招3"}),4:f({bisha:"必杀",skill2:"砍技2",zhao1:"招1"})});
const body=f({x:-227/20,y:-890/20,width:1319*21528/65536/20,height:810*72356/65536/20});
const seal=s=>{owned.add(s);return f(s);},event=(type,frame,extra={})=>f({type,frame,...extra});
const emit=(s,e)=>f({state:seal(s),receipt:f({sourceFrame:s.frame,events:f(e)})});
export const isStockRukiaShikaiJ1=s=>owned.has(s);
export const isStockRukiaShikaiLandingJ1=s=>owned.has(s)&&s.phase==="shikai-j1"&&s.chainIndex===1&&s.landingSlash===true;
export function ownsStockRukiaShikaiSwordGrant(s,grant){
 return owned.has(s)&&s.phase==="shikai-j1"&&Object.hasOwn(s.actionGrants,grant);
}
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
const profiles=f({
  1:{start:151,move:151,grant:160,idle:171,active:[155,156],soundFrame:154,sounds:[72],speed:2,damping:.2},
  2:{start:178,move:182,grant:190,idle:197,active:[182,183,184],soundFrame:182,sounds:[72],speed:.5,damping:.05},
  3:{start:212,move:214,grant:222,end:227,idle:232,active:[217,218,219],soundFrame:213,sounds:[143],speed:1,damping:.1},
  4:{start:246,move:249,grant:259,end:265,idle:272,active:[254,255,256],soundFrame:253,sounds:[142,143],speed:2,damping:.1},
});
export function shikaiChainIndex(s){return owned.has(s)?s.chainIndex??1:null;}
function stepFrame(s,events){
 const i=s.chainIndex??1,p=profiles[i];
 ++s.frame;s.bodyWarm=true;s.attackActive=p.active.includes(s.frame);
 if(s.frame===p.move){s.vecX=9*p.speed*s.facing;s.dampingX=9*p.damping;}
 if(s.frame===p.soundFrame)for(const soundId of p.sounds)events.push(event("swing",s.frame,{soundId,chain:"shikai-j1"}));
 if(s.frame===p.grant)s.actionGrants=grants[i];
 if(s.frame===p.end){s.actionState=40;s.actionGrants=none;}
 if(s.frame===p.idle){
   Object.assign(s,{phase:"return",pose:"idle",vecX:0,dampingX:0,actionState:0,actionGrants:none,actionLabel:"站立",bodyWarm:false});
   events.push(event("shikai-j1-end",s.frame,{toFrame:1,chainIndex:i}));
 }
}
export function pollStockRukiaShikaiJ1(host,held={},{
 enabled=true,worldRan=true,paused=false,alive=true,grounded=true,preempted=false,animation=false,constrainedX,speedPlus=.5,camera,
}={}){
 const landing=isStockRukiaShikaiJump(host)&&host.phase==="landing"&&host.inAir===false&&host.landingAttackGranted===true&&host.frame>=75&&host.frame<78&&host.y===stage.playerBottom;
 if(!landing&&(!isStockRukiaShikaiHost(host)||!["idle","walk"].includes(host.phase))||host.casterOnly||!enabled||!alive||!grounded||paused||!worldRan||preempted||
   held.attack!==true||(landing?["up","down","jump","assist"]:["left","right","up","down","jump","dash","skill","super","assist"]).some(k=>held[k])||
   !Number.isFinite(constrainedX??host.x)||!Number.isFinite(speedPlus)||speedPlus<=0)return null;
 // The delayed touchFloor grant is owned by this landing, not a new idle.
 // Pay one original physics callback; doAction then clears that grant.
 const physical=landing?stepStockJumpPhysics({...host,x:constrainedX??host.x},{camera,speedPlus}):null;
 if(physical&&(physical.inAir||physical.y!==stage.playerBottom))return null;
 // World moves on the old vectors BEFORE doAction/砍1's immediate F151 callback.
 const s={...host,...(physical??{}),x:physical?.x??(constrainedX??host.x)+(host.vecX+host.vec2X)*speedPlus,vec2X:physical?.vec2X??decay(host.vec2X,.9*speedPlus/.5),
   ...(landing?{landingAttackGranted:false,landingAttackDelay:0,vecY:0,childFrame:null}:{}),
   phase:"shikai-j1",pose:"attack",chainIndex:1,landingSlash:landing,frame:151,actionLabel:"砍1",actionState:10,vecX:18*host.facing,dampingX:1.8,
   bodyWarm:false,idleChildFrame:null,idleFacingTicks:0,attackActive:false,actionGrants:none};
 const e=[event("shikai-j1",151,{from:host.phase,grantFrame:host.frame})];
 if(animation)stepFrame(s,e);return emit(s,e);
}
export function stepStockRukiaShikaiJ1(p,{held={},animation=false,worldRan=true,paused=false,constrainedX,speedPlus=.5}={}){
 if(!owned.has(p)||p.phase!=="shikai-j1")throw TypeError("Expected live transformed slash");
 if(!worldRan||paused)return f({state:p,receipt:null});
 if(!Number.isFinite(constrainedX??p.x)||!Number.isFinite(speedPlus)||speedPlus<=0)throw TypeError("Invalid slash step");
 const s={...p,x:(constrainedX??p.x)+(p.vecX+p.vec2X)*speedPlus,vecX:decay(p.vecX,p.dampingX*speedPlus/.5),
   vec2X:decay(p.vec2X,.9*speedPlus/.5)};
 const e=[],i=p.chainIndex??1;
 if(i<4&&p.actionGrants.attack===`砍${i+1}`&&held.attack===true&&
    !["left","right","up","down","jump","dash","skill","super","assist"].some(k=>held[k])){
  const from=p.frame,next=profiles[i+1];
  Object.assign(s,{chainIndex:i+1,frame:next.start,actionLabel:`砍${i+1}`,actionState:10,actionGrants:none,attackActive:false,bodyWarm:false,vecX:0,dampingX:0});
  e.push(event("shikai-chain",next.start,{from,chainIndex:i+1}));
 }
 if(animation)stepFrame(s,e);return emit(s,e);
}
