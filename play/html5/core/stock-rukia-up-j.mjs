// #499 砍技2; animator owns the source marker, actor world owns gravity/velocity.
// An admitted ordinary skill is not a jump request; do not spend jump power,
// show a jump takeoff, or run fall() until F329 idle clears _doingAction.
import {readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {resolveStockBodyPush} from "./stock-body-push.mjs";
import {readStockRukiaWalkBody,STOCK_RUKIA_WALK as W} from "./stock-rukia-walk.mjs";
import {downJClearOfCatch} from "./stock-rukia-down-j.mjs";
import {isStockRukiaJ2Action,STOCK_RUKIA_J2} from "./stock-rukia-j2.mjs";
import {STOCK_RUKIA_JUMP as K} from "./stock-rukia-jump.mjs";
import {STOCK_RUKIA_AIR_J} from "./stock-rukia-air-j.mjs";
import {XIANSHI_STAGE as stage,stageFloorHitTest,constrainStagePosition} from "./xianshi-stage.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {makeStockRukiaGroundLauncher} from "./stock-rukia-ground-launcher-hit.mjs";

const freeze=Object.freeze,owners=new WeakSet(),none=freeze({});
const airGrants=freeze({skillAIR:"跳招",bishaAIR:"空中必杀",bishaAIRQi:100});
const ev=(type,details)=>freeze({type,...details});
const sealOwner=s=>{freeze(s);owners.add(s);return s;};
function finish(s,log){
  return freeze({state:sealOwner(s),receipt:freeze({sourceFrame:s.frame,phase:s.phase,events:freeze(log)})});
}
function stand(s,log,cb){
  Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,vecX:0,vecY:0,actionGrants:none});
  log.push(ev("idle",{frame:1,callbackFrame:cb}));
}
function animate(s,log){
  s.bodyWarm=true;
  if(s.phase==="landing"){if(++s.frame===K.landIdleCallback)stand(s,log,K.landIdleCallback);return;}
  if(s.phase!=="up-j")return;
  const frame=++s.frame;
  s.childFrame=frame>=306&&frame<=310?frame-304:0;
  if(frame===303){
    const before=s.qi;s.qi=Math.min(300,s.qi+10);log.push(ev("qi",{frame,before,gain:10,after:s.qi}));
  }else if(frame===306){
    Object.assign(s,{vecX:9*s.facing,vecY:-12,dampingX:0,dampingY:0});
    log.push(ev("swing",{frame,soundId:152}),ev("swing",{frame,soundId:143}),ev("up-j-shadow-start",{frame}));
  }else if(frame===317){
    s.dampingX=s.dampingY=1.2;s.actionGrants=airGrants;
    log.push(ev("up-j-shadow-end",{frame}));
  }else if(frame===324){
    s.actionState=40;s.actionGrants=none;
  }else if(frame===329){
    if(s.inAir){
      Object.assign(s,{phase:"fall",pose:"fall",frame:K.drop,actionLabel:"落",actionState:0,vecX:0});
      log.push(ev("up-j-fall",{frame:K.drop,callbackFrame:frame}));
    }else stand(s,log,frame);
  }
}
const restPhysics=freeze({vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,
  gravity:4,inAir:false,isFighter:true,isApplyG:true,isAlive:true});
const platformAtHeight=y=>stage.floors.find(f=>f.y===y)??null;
export function enterStockRukiaUpJ(prior,held={},{
  enabled=true,preempted=false,qi=0,animation=false,constrainedX,speedPlus=.5,target,
}={}){
  if(!enabled||preempted||held.up!==true||held.attack!==true||held.super||held.assist||
     !prior||!Number.isFinite(qi)||qi<0||qi>300)return null;
  const floor=platformAtHeight(prior.y);
  if(prior.y!==stage.playerBottom&&(!floor||!stageFloorHitTest(floor,constrainedX??prior.x,prior.y,5)))return null;
  let from;
  if(isStockRukiaJ2Action(prior)){
    if(prior.frame<STOCK_RUKIA_J2.grant||prior.frame>=STOCK_RUKIA_J2.end||prior.actionGrants.skill2!=="砍技2")return null;
    from="j2";
  }else{
    try{readStockRukiaWalkBody(prior);}catch{return null;}
    if(!downJClearOfCatch(prior,held,target,constrainedX,speedPlus))return null;
    from=prior.pose==="walk"?"walk":"stand";
  }
  const spend=prior.vecX*speedPlus;
  const s={id:"rukia",fighterId:"rukia",actorSymbol:499,x:(constrainedX??prior.x)+spend,y:prior.y,facing:prior.facing,
    ...restPhysics,vecX:0,isTouchBottom:!floor,platformContact:floor,
    frame:302,phase:"up-j",pose:"up-j",actionState:11,actionLabel:"砍技2",actionGrants:none,childFrame:0,bodyWarm:false,from,qi};
  const log=[ev("up-j-request",{frame:302,from,spend,...(from==="j2"?{grantFrame:prior.frame}:{})})];
  if(animation)animate(s,log);
  return finish(s,log);
}
// Native walk is a grounded pose, not an exemption from MapMain.isInAir.
// Carry an elevated walk's known floor cache into the first callback outside
// its strict tile bounds. FighterMcCtrler.fall() then cancels primary X and
// doAirMove may move again after the world's old vector has already been spent.
export function enterStockRukiaPlatformFall(prior,{held={},camera,animation=false,speedPlus=.5}={}){
  const floor=platformAtHeight(prior?.y);
  if(!floor)return null;
  try{readStockRukiaWalkBody(prior);}catch{return null;}
  const base={...prior,...restPhysics,platformContact:floor,isTouchBottom:false};
  if(stageFloorHitTest(floor,constrainStagePosition(stage,base,camera).x,prior.y,5))return null;
  const physics=stepStockJumpPhysics(base,{camera,speedPlus});
  if(!physics.inAir)return null;
  const s={...physics,id:"rukia",fighterId:"rukia",actorSymbol:499,from:"platform-edge",frame:K.drop,phase:"fall",
    pose:"fall",actionLabel:"落",actionState:0,actionGrants:none,childFrame:0,bodyWarm:animation,vecX:0,
    x:physics.x+(Number(!!held.right)-Number(!!held.left))*6*speedPlus};
  return finish(s,[ev("platform-fall",{frame:K.drop,x:s.x,y:s.y,spend:prior.vecX*speedPlus})]);
}

export function stepStockRukiaUpJ(prior,{worldRan=true,animation=false,camera,speedPlus=.5,held={}}={}){
  if(!owners.has(prior)||prior.phase==="idle")throw new TypeError("Expected signed live Rukia up J");
  if(!worldRan)return freeze({state:prior,receipt:null});
  const s=stepStockJumpPhysics(prior,{camera,speedPlus}),log=[];
  if(s.phase==="fall"){
    if(!s.inAir){
      Object.assign(s,{phase:"landing",pose:"landing",frame:K.land,actionLabel:"落地",vecX:0,vecY:0,dampingX:0,dampingY:0});
      log.push(ev("land",{frame:K.land,effectId:196,soundId:17,x:s.x,y:s.y}));
    }else{
      s.x+=(Number(!!held.right)-Number(!!held.left))*6*speedPlus;
    }
  }
  if(animation)animate(s,log);
  return finish(s,log);
}
// #4 shape [0,1319] x [0,810], #5 wrapper rotated/sheared,
// kj2atm MATRIX (22307,22307,-85099,85100,338,-421); outer mc (-11,-474).
const attack=freeze({x:(327-810*85099/65536)/20,y:-895/20,
  width:(1319*22307+810*85099)/65536/20,height:(1319*22307+810*85100)/65536/20});
const hitVO=freeze({id:"kj2",power:60,hitType:4,hitx:9,hity:-5,hurtTime:400,hurtType:0,isBreakDef:false});
const damage=makeStockRukiaGroundLauncher({type:"stock-rukia-up-j-contact",attack,hitVO,
  effect:STOCK_RUKIA_AIR_J.effect,heavy:false,allowAirRepeat:true,sealOwner,
  isActive:a=>owners.has(a)&&a.phase==="up-j"&&a.frame>=306&&a.frame<=310});
export const {resolve:resolveStockRukiaUpJContact,wallRecoil:applyStockRukiaUpJWallRecoil,
  begin:beginStockNarutoUpJHurt,step:stepStockNarutoUpJHurt,isContact:isStockRukiaUpJContact}=damage;

// checkBodyHit runs before checkHit on every running world. Canonical #499
// keeps the standing bdmn across this move AND #63/68–75. #737 F69/74–78
// likewise use its F1 bdmn; F1034–1040 use the separate ordinary-hurt body.
const ownBody=freeze({x:W.bounds.x,y:W.bounds.y,width:W.bounds.w,height:W.bounds.h});
export function pushStockRukiaUpJPair(a,b,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus=.5}={}){
  if(!owners.has(a)||!a.bodyWarm)return null;
  let local=null;
  if(p2Mode==="idle"&&p2Warm&&b.frame===1)local=readNarutoSecondJTargetBody(1);
  else if(p2Mode==="hurt"&&b.hurtAge>0)local=readNarutoSecondJTargetBody(b.frame);
  else if(p2Mode==="up-j-hurt"&&b.cachedBodyFrame===b.frame){
    local=b.phase==="hurt"?readNarutoSecondJTargetBody(b.frame):
      b.frame===69||b.frame>=74&&b.frame<=78?readNarutoSecondJTargetBody(1):null;
  }
  if(!local)return null;
  const actor=(p,ls,id,symbol,heavy,isTouchSide)=>({fighterId:id,actorSymbol:symbol,destroyed:false,isCross:false,
    x:p.x,vecX:p.vecX,isTouchSide,heavy,speedPlus,body:{...ls,x:p.x+ls.x*p.facing-(p.facing<0?ls.width:0),y:p.y+ls.y}});
  const push=resolveStockBodyPush(actor(a,ownBody,"rukia",499,1,p1Wall),actor(b,local,"naruto",737,3,p2Wall),
    {renderHit:true,gameSpeedPlus:speedPlus});
  return push?freeze({p1:sealOwner({...a,x:push.xA}),p2:damage.withPushedX(b,push.xB),push}):null;
}
