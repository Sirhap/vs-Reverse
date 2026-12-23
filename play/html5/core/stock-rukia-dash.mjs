// Gigai #499 main-floor 瞬步, not the teleporter used during 砍下.
// F29 calls setBishaUP too, but #499 has no 上必杀 label: checkFrame rejects it.
import {readStockRukiaWalkBody,STOCK_RUKIA_WALK as W} from "./stock-rukia-walk.mjs";
import {readStockRukiaPush} from "./stock-rukia-body-pair.mjs";
import {stepStockRukiaJump,STOCK_RUKIA_JUMP as K} from "./stock-rukia-jump.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const own=new WeakSet(),f=Object.freeze,ev=(type,frame,extra={})=>f({type,frame,...extra});
const result=(s,events)=>{own.add(s);return f({state:f(s),events:f(events)});};
export const isStockRukiaDash=s=>own.has(s)&&s.phase==="dash";
const airborne=s=>own.has(s)&&s.phase==="air-dash";
export const isStockRukiaAirDashFall=s=>own.has(s)&&s.airDash===true&&s.phase==="fall";
export const ownsStockRukiaDashBisha=s=>(isStockRukiaDash(s)||airborne(s)&&s.inAir===false)&&s.cross&&s.frame>=29&&s.frame<38;
export const dashCanReceiveAttack=s=>isStockRukiaDash(s)&&s.canBeHit&&s.bodyWarm;
function animate(s,events){
 const frame=++s.frame;s.bodyWarm=true;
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
export function stepStockRukiaDash(p,{animation=false,worldRan=true,constrainedX,speedPlus=.5}={}){
 if(!isStockRukiaDash(p))throw TypeError("Expected genuine Rukia dash");
 if(!worldRan)return f({state:p,events:f([])});
 const s={...p,x:(constrainedX??p.x)+p.vecX*speedPlus,vecX:Math.sign(p.vecX)*Math.max(0,Math.abs(p.vecX)-p.dampingX*speedPlus/.5)},events=[];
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
export function enterStockRukiaAirDash(prior,held={}, {energy,energyOverLoad=false,enabled=true,animation=false,camera,speedPlus=.5}={}){
 if(!enabled||!held.dash||held.down||held.attack||held.skill||held.super||!prior||prior.jumpTimes<1||
    held.jump&&prior.jumpGranted||!["rise","midair","descent"].includes(prior.phase)||!Number.isFinite(energy)||energy<0||energy<30&&energyOverLoad)return null;
 try{stepStockRukiaJump(prior,{},{worldRan:false});}catch{return null;}
 const p=stepStockJumpPhysics(prior,{camera,speedPlus});if(!p.inAir)return null;
 const s={...p,fighterId:"rukia",actorSymbol:499,airDash:true,phase:"air-dash",pose:"dash",frame:28,actionLabel:"瞬步",actionState:15,
   vecX:0,vecY:0,dampingX:0,dampingY:0,jumpTimes:0,isApplyG:false,canBeHit:false,bodyWarm:false,cross:false};
 const events=[ev("air-dash-enter",28,{grantFrame:prior.frame,energyBefore:energy,energyAfter:Math.max(0,energy-30),energyOverLoad:energyOverLoad||energy<30})];
 if(animation)animate(s,events);return result(s,events);
}
export function stepStockRukiaAirDash(p,{animation=false,worldRan=true,camera,speedPlus=.5,held={}}={}){
 if(!own.has(p)||!p.airDash||!["air-dash","fall","landing"].includes(p.phase))throw TypeError("Expected original airborne dash");
 if(!worldRan)return f({state:p,events:f([])});
 const s=stepStockJumpPhysics(p,{camera,speedPlus}),events=[];
 if(s.phase==="fall"){
   if(!s.inAir){
     Object.assign(s,{phase:"landing",pose:"landing",frame:K.land,actionLabel:"落地",vecX:0,vecY:0,dampingX:0,dampingY:0,airHitTimes:1,jumpTimes:K.capacity});
     events.push(ev("land",K.land,{x:s.x,y:s.y,soundId:17,effectId:196}));
   }else s.x+=(Number(!!held.right)-Number(!!held.left))*W.speed*speedPlus;
 }
 if(animation){
   if(s.phase==="air-dash")animate(s,events);
   else if(s.phase==="landing"&&++s.frame===K.landIdleCallback){
     Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0});events.push(ev("idle",1,{callbackFrame:K.landIdleCallback}));
   }
 }
 return result(s,events);
}
