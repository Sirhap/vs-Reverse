import {readStockRukiaFreeAirSource} from "./stock-rukia-free-air-source.mjs";
import {ownsStockRukiaShikaiDownJGrant} from "./stock-rukia-shikai-down-j.mjs";
import {isStockRukiaShikaiJump} from "./stock-rukia-shikai-jump.mjs";
import {isStockRukiaShikaiHost} from "./stock-rukia-shikai-host.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
// Gigai #499 main-floor 瞬步, not the teleporter used during 砍下.
// F29 calls setBishaUP too, but #499 has no 上必杀 label: checkFrame rejects it.
import {readStockRukiaWalkBody,STOCK_RUKIA_WALK as W} from "./stock-rukia-walk.mjs";
import {readStockRukiaPush,isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {STOCK_RUKIA_JUMP as K} from "./stock-rukia-jump.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const own=new WeakSet(),f=Object.freeze,ev=(type,frame,extra={})=>f({type,frame,...extra});
const result=(s,events)=>{own.add(s);return f({state:f(s),events:f(events)});};
export const isStockRukiaDash=s=>own.has(s)&&s.actorSymbol===499&&s.phase==="dash";
export const isStockRukiaShikaiDash=s=>own.has(s)&&s.actorSymbol===952&&s.phase==="dash";
export const isStockRukiaShikaiAirDash=s=>own.has(s)&&s.actorSymbol===952&&s.phase==="air-dash";
export const isStockRukiaShikaiAirDashFall=s=>own.has(s)&&s.actorSymbol===952&&s.airDash===true&&s.phase==="fall";
export const isStockRukiaShikaiDashReturn=s=>own.has(s)&&s.actorSymbol===952&&s.phase==="return";
export const ownsStockRukiaShikaiDashBisha=s=>isStockRukiaShikaiDash(s)&&s.cross&&s.frame>=34&&s.frame<45;
const airborne=s=>own.has(s)&&s.phase==="air-dash";
export const isStockRukiaAirDashFall=s=>own.has(s)&&s.airDash===true&&s.phase==="fall";
export const ownsStockRukiaDashBisha=s=>(isStockRukiaDash(s)||airborne(s)&&s.inAir===false)&&s.cross&&s.frame>=29&&s.frame<38;
export const dashCanReceiveAttack=s=>isStockRukiaDash(s)&&s.canBeHit&&s.bodyWarm;
function animate(s,events){
 const frame=++s.frame;
 if(s.actorSymbol===952){
   s.bodyWarm=true;
   if(frame===34){s.vecX=22.5*s.facing;s.cross=true;events.push(ev("shikai-dash-launch",34,{x:s.x,y:s.y,facing:s.facing,effect:s.inAir?365:386,sound:18}));}
   if(frame>=43&&frame<=47)s.childFrame=frame-41;
   if(frame===45){s.dampingX=Math.abs(s.vecX)*.5;s.cross=false;s.canBeHit=s.allowBeHit=true;s.actionState=0;events.push(ev("shikai-dash-stop",45));}
   if(frame===48){
     if(s.airDash){Object.assign(s,{phase:"fall",pose:"jump",frame:68,actionLabel:"落",actionState:0,vecX:0,isApplyG:true,childFrame:3,bodyWarm:true});events.push(ev("shikai-dash-fall",48,{fallFrame:68}));}
     else{Object.assign(s,{phase:"return",pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,isApplyG:true,childFrame:null});events.push(ev("shikai-dash-idle",48));}
   }
   return;
 }
 s.bodyWarm=true;
 if(frame===29){s.vecX=W.speed*3*s.facing;s.cross=true;events.push(ev("dash-launch",frame,{x:s.x,y:s.y,facing:s.facing,effect:s.inAir?365:386,sound:18}));}
 if(frame===38){s.dampingX=Math.abs(s.vecX)*.5;s.cross=false;s.canBeHit=true;s.actionState=0;events.push(ev("dash-stop",frame));}
 if(frame===43&&s.airDash){
   Object.assign(s,{phase:"fall",pose:"fall",frame:K.drop,actionLabel:"落",actionState:0,isApplyG:true,vecX:0,bodyWarm:false});
   events.push(ev("dash-fall",43,{fallFrame:K.drop}));return;
 }
 if(frame===43){s.phase="idle";s.pose="idle";s.frame=1;s.vecX=0;s.dampingX=0;events.push(ev("dash-idle",43));}
}
export function enterStockRukiaDash(prior,held={}, {energy,energyOverLoad=false,enabled=true,preempted=false,animation=false,speedPlus=.5,constrainedX}={}){
 if(!enabled||preempted||!held.dash||held.down||!prior||!Number.isFinite(energy)||energy<0||energy<20&&energyOverLoad||
    prior.y!==XIANSHI_STAGE.playerBottom||!Number.isFinite(constrainedX??prior.x))return null;
 try{readStockRukiaWalkBody(prior);}catch{return null;}
 // FighterKeyCtrl.moveLEFT/moveRIGHT both reject simultaneous A+D.
 const facing=!!held.right===!!held.left?prior.facing:held.right?1:-1;
 const s={id:"rukia",fighterId:"rukia",actorSymbol:499,phase:"dash",pose:"dash",actionLabel:"瞬步",actionState:15,
   frame:28,x:(constrainedX??prior.x)+prior.vecX*speedPlus,y:prior.y,facing,vecX:0,vecY:0,dampingX:0,bodyWarm:false,cross:false,canBeHit:false};
 const events=[ev("dash-enter",28,{energyBefore:energy,energyAfter:Math.max(0,energy-20),energyOverLoad:energyOverLoad||energy<20})];
 if(animation)animate(s,events);return result(s,events);
}
export function enterStockRukiaShikaiDash(prior,held={}, {energy,energyOverLoad=false,enabled=true,animation=false,speedPlus=.5,constrainedX}={}){
 const fromDownJ=ownsStockRukiaShikaiDownJGrant(prior,"dash");
 if(!fromDownJ&&(!isStockRukiaShikaiHost(prior)||!["idle","walk"].includes(prior.phase))||prior.casterOnly||!enabled||!held.dash||held.down||held.attack||held.skill||held.super||held.jump||held.assist||!Number.isFinite(energy)||energy<0||energy<20&&energyOverLoad||
    prior.y!==XIANSHI_STAGE.playerBottom||!Number.isFinite(constrainedX??prior.x))return null;
 const facing=!!held.right===!!held.left?prior.facing:held.right?1:-1;
 const s={...prior,phase:"dash",pose:"dash",actionState:15,actionLabel:"瞬步",frame:33,x:(constrainedX??prior.x)+(prior.vecX+prior.vec2X)*speedPlus,
   vec2X:Math.sign(prior.vec2X)*Math.max(0,Math.abs(prior.vec2X)-.9*speedPlus/.5),facing,vecX:0,vecY:0,dampingX:0,bodyWarm:false,cross:false,canBeHit:false,allowBeHit:false,isApplyG:false,idleChildFrame:null,childFrame:0};
 const events=[ev("shikai-dash-enter",33,{energyBefore:energy,energyAfter:Math.max(0,energy-20),energyOverLoad:energyOverLoad||energy<20,...(fromDownJ?{from:"shikai-down-j",grantFrame:prior.frame}:{})})];
 if(animation)animate(s,events);return result(s,events);
}
const newBody=f({x:-227/20,y:-890/20,width:1319*21528/65536/20,height:810*72356/65536/20});
export function readStockRukiaShikaiDashBody(s){
 if(!(isStockRukiaShikaiDash(s)||isStockRukiaShikaiAirDash(s))||!s.bodyWarm)return null;
 const r=stockSecondJWorldRect(newBody,s);return f({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
}
export function pushStockRukiaShikaiDash(s,push){
 if(!isStockRukiaShikaiDash(s)||s.cross||!isStockRukiaPushForOwner(push,s))return null;
 return result({...s,x:push.xA},[]).state;
}
export function stepStockRukiaDash(p,{animation=false,worldRan=true,constrainedX,speedPlus=.5}={}){
 if(!isStockRukiaDash(p)&&!isStockRukiaShikaiDash(p))throw TypeError("Expected genuine Rukia dash");
 if(!worldRan)return f({state:p,events:f([])});
 const s={...p,x:(constrainedX??p.x)+(p.vecX+(p.actorSymbol===952?p.vec2X:0))*speedPlus,vecX:Math.sign(p.vecX)*Math.max(0,Math.abs(p.vecX)-p.dampingX*speedPlus/.5)},events=[];
 if(p.actorSymbol===952)s.vec2X=Math.sign(p.vec2X)*Math.max(0,Math.abs(p.vec2X)-.9*speedPlus/.5);
 if(animation)animate(s,events);return result(s,events);
}
export function pushStockRukiaDashPair(p,b,options){
 if(!isStockRukiaDash(p)||p.cross||!p.bodyWarm)return null;
 const push=readStockRukiaPush(p,b,options);if(!push)return null;
 const a=f({...p,x:push.xA});own.add(a);return f({p1:a,push});
}

// doDashAir keeps facing, consumes the last jump and suspends gravity.
// Only renderFloorAction polls the F29 floor supers; airborne actionState 15
// is NOT FighterActionState.isAttacking. F43 idle() re-enables gravity and
// calls the real fall() while the controller has not touched floor.
// The transformed controller uses the SAME F33 timeline in air, but
// doDashAir never changes direct and spends 30 plus the remaining jump.
export function enterStockRukiaShikaiAirDash(prior,held={}, {energy,energyOverLoad=false,enabled=true,animation=false,camera,speedPlus=.5}={}){
 if(!isStockRukiaShikaiJump(prior)||!enabled||!held.dash||held.down||held.attack||held.skill||held.super||prior.jumpTimes<1||
    held.jump&&prior.jumpGranted||!["rise","midair","descent","fall"].includes(prior.phase)||!Number.isFinite(energy)||energy<0||energy<30&&energyOverLoad)return null;
 const p=stepStockJumpPhysics(prior,{camera,speedPlus});if(!p.inAir)return null;
 const s={...p,airDash:true,phase:"air-dash",pose:"dash",frame:33,actionLabel:"瞬步",actionState:15,vecX:0,vecY:0,dampingX:0,dampingY:0,jumpTimes:0,
   isApplyG:false,canBeHit:false,allowBeHit:false,bodyWarm:false,cross:false,childFrame:0,jumpGranted:false,quickJumpGranted:false,
   jumping:false,falling:false,horizontalAirGrant:false,landingGrant:false};
 const events=[ev("shikai-air-dash-enter",33,{grantFrame:prior.frame,energyBefore:energy,energyAfter:Math.max(0,energy-30),energyOverLoad:energyOverLoad||energy<30})];
 if(animation)animate(s,events);return result(s,events);
}
export function stepStockRukiaShikaiAirDash(prior,{animation=false,worldRan=true,camera,speedPlus=.5}={}){
 if(!isStockRukiaShikaiAirDash(prior))throw TypeError("Expected genuine transformed airborne dash");
 if(!worldRan)return f({state:prior,events:f([])});
 const s=stepStockJumpPhysics(prior,{camera,speedPlus}),events=[];
 if(animation)animate(s,events);return result(s,events);
}
export function enterStockRukiaAirDash(prior,held={}, {energy,energyOverLoad=false,enabled=true,animation=false,camera,speedPlus=.5}={}){
 if(!enabled||!held.dash||held.down||held.attack||held.skill||held.super||!prior||!Number.isFinite(prior.jumpTimes)||prior.jumpTimes<1||
    held.jump&&prior.jumpGranted||!Number.isFinite(energy)||energy<0||energy<30&&energyOverLoad)return null;
 const from=readStockRukiaFreeAirSource(prior);
 if(!from||from==="air-dash-fall"||from==="drop")return null;
 const p=stepStockJumpPhysics(prior,{camera,speedPlus});if(!p.inAir)return null;
 const s={...p,fighterId:"rukia",actorSymbol:499,airDash:true,phase:"air-dash",pose:"dash",frame:28,actionLabel:"瞬步",actionState:15,
   vecX:0,vecY:0,dampingX:0,dampingY:0,jumpTimes:0,isApplyG:false,canBeHit:false,bodyWarm:false,cross:false};
 const events=[ev("air-dash-enter",28,{from,grantFrame:prior.frame,energyBefore:energy,energyAfter:Math.max(0,energy-30),energyOverLoad:energyOverLoad||energy<30})];
 if(animation)animate(s,events);return result(s,events);
}
export function stepStockRukiaAirDash(p,{animation=false,worldRan=true,camera,speedPlus=.5,held={}}={}){
 if(!own.has(p)||!p.airDash||!["air-dash","fall","landing"].includes(p.phase))throw TypeError("Expected original airborne dash");
 if(!worldRan)return f({state:p,events:f([])});
 const s=stepStockJumpPhysics(p,{camera,speedPlus}),events=[];
 if(s.phase==="fall"){
   if(!s.inAir){
     Object.assign(s,{phase:"landing",pose:"landing",frame:K.land,actionLabel:"落地",vecX:0,vecY:0,dampingX:0,dampingY:0,airHitTimes:1,jumpTimes:K.capacity,landingAttackDelay:1,landingAttackGranted:false});
     events.push(ev("land",K.land,{x:s.x,y:s.y,soundId:17,effectId:196}));
   }else s.x+=(Number(!!held.right)-Number(!!held.left))*W.speed*speedPlus;
 }
 if(animation){
   if(s.phase==="air-dash")animate(s,events);
   else if(s.phase==="landing"){
     if(!s.landingAttackGranted)s.landingAttackGranted=s.landingAttackDelay--<=0;
     if(++s.frame===K.landIdleCallback){Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,landingAttackGranted:false});events.push(ev("idle",1,{callbackFrame:K.landIdleCallback}));}
   }
 }
 return result(s,events);
}
