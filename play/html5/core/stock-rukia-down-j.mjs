import {isStockRukiaMode40DownJPair} from "./stock-rukia-naruto-practice.mjs";
// Canonical #499 ground 砍技1. Host owns the global slow/freeze clock, FX,
// training restores and arbitration. This target slice is a live grounded #737.
import {readStockRukiaWalkBody,STOCK_RUKIA_WALK as W} from "./stock-rukia-walk.mjs";
import {isStockRukiaGuardPose} from "./stock-rukia-guard.mjs";
import {isStockRukiaJ3Action,STOCK_RUKIA_J3} from "./stock-rukia-j3.mjs";
import {XIANSHI_STAGE as stage} from "./xianshi-stage.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {STOCK_RUKIA_AIR_U_HIT} from "./stock-rukia-air-u-hit-spec.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {makeStockRukiaGroundLauncher} from "./stock-rukia-ground-launcher-hit.mjs";

const freeze=Object.freeze,none=freeze({}),events=(type,data)=>freeze({type,...data});
const owners=new WeakSet();
const attack=freeze({x:-135/20,y:-1129/20,width:1319*57503/65536/20,height:810*89295/65536/20});
const stand=readStockFirstJFrame("naruto",1).body;
const ownBody=freeze({x:W.bounds.x,y:W.bounds.y,width:W.bounds.w,height:W.bounds.h});
const hitVO=freeze({id:"kj1",power:60,hitType:5,hitx:4,hity:-5,hurtTime:500,hurtType:0,isBreakDef:false});
const actionGrants=freeze({zhao3:"招3",bisha:"必杀"});
const finish=(set,data,log)=>{
  const state=freeze(data);set.add(state);
  return freeze({state,receipt:freeze({sourceFrame:state.frame,phase:state.phase,events:freeze(log)})});
};
export function readStockRukiaDownJBody(s){
  return owners.has(s)&&s.phase==="down-j"&&(s.frame<257||s.frame>261)?stockSecondJWorldRect(ownBody,s):null;
}

// Catch1 and skill1 are both granted by idle. The horizontal J buffer has
// priority at catch range; do not turn an unsupported throw into this skill.
export function downJClearOfCatch(actor,held,target,constrainedX=actor.x,speedPlus=.5){
  if(!held.left&&!held.right)return true;
  if(!target||(target.id??target.fighterId)!=="naruto"||target.pose!=="idle"||target.frame!==1)return false;
  const a=stockSecondJWorldRect(ownBody,{...actor,x:constrainedX+actor.vecX*speedPlus});
  const b=stockSecondJWorldRect(stand,target);
  return !!a&&!!b&&!stockJAllowsCatch(actor,{attackerBody:{x:a.left,width:a.right-a.left},
    targetBody:{x:b.left,width:b.right-b.left},targetY:target.y,targetActionState:0});
}

export function enterStockRukiaDownJ(prior,held={},{
  enabled=true,preempted=false,qi=0,animation=false,constrainedX,speedPlus=.5,target,
}={}){
  const guardGrant=isStockRukiaGuardPose(prior)&&["guard","guard-recovery"].includes(prior.pose)&&!prior.defenseHiting;
  // setDefenseAction grants skill1 before zhao2 and jumpDown; no upper skill
  // exists in a guard. A failed super payment does not consume the skill1 slot.
  const conflict=guardGrant?held.assist||held.super&&qi===300:["up","jump","skill","dash","super","assist"].some(k=>held[k]);
  if(!enabled||preempted||!held.down||!held.attack||conflict||
     prior?.y!==stage.playerBottom||!Number.isFinite(qi)||qi<0||qi>300)return null;
  let from="stand";
  if(isStockRukiaJ3Action(prior)){
    if(prior.frame<STOCK_RUKIA_J3.grant1||prior.frame>=STOCK_RUKIA_J3.end||prior.actionGrants.skill1!=="砍技1")return null;
    from="j3";
  }else if(isStockRukiaGuardPose(prior)){
    if(!["guard","guard-recovery"].includes(prior.pose)||prior.defenseHiting)return null;
    from="guard";
  }else{
    if(prior.pose!=="idle"||prior.vecX!==0||!downJClearOfCatch(prior,held,target,constrainedX,speedPlus))return null;
    try{readStockRukiaWalkBody(prior);}catch{return null;}
  }
  const spend=prior.vecX*speedPlus;
  const s={fighterId:"rukia",id:"rukia",actorSymbol:499,x:(constrainedX??prior.x)+spend,y:prior.y,facing:prior.facing,
    vecX:0,vecY:0,vec2X:0,qi,from,frame:251,phase:"down-j",pose:"down-j",actionLabel:"砍技1",actionState:11,actionGrants:none};
  const log=[events("down-j-request",{frame:251,from,spend,...(from==="j3"||from==="guard"?{grantFrame:prior.frame}:{})})];
  if(animation)animate(s,log);
  return finish(owners,s,log);
}
function animate(s,log,target){
  const frame=++s.frame;
  if(frame===252){
    const before=s.qi;s.qi=Math.min(300,s.qi+10);log.push(events("qi",{frame,gain:10,before,after:s.qi}));
  }
  if(frame===254||frame===262)log.push(events("swing",{frame,soundId:frame===254?152:82}));
  if(frame===257)log.push(events("down-j-dash",{frame,x:s.x,y:s.y,facing:s.facing}),
    events("down-j-slow",{frame,ratio:1.5,durationMs:500}));
  if(frame===261&&target&&(target.id??target.fighterId)==="naruto"&&Number.isFinite(target.x)&&
    Number.isFinite(target.y)&&target.hp>0&&target.alive!==false){
    const offset=target.x<30?30:target.x>stage.right-30?-30:30*s.facing;
    s.x=target.x+offset;s.y=target.y;s.facing=s.x<target.x?1:-1;
    log.push(events("down-j-warp",{frame,x:s.x,y:s.y,facing:s.facing,targetX:target.x,targetY:target.y}));
  }
  if(frame===262)log.push(events("down-j-shine",{frame,color:2679032,alpha:.2}));
  if(frame===270)s.actionGrants=actionGrants;
  if(frame===276){s.actionGrants=none;s.actionState=40;}
  if(frame===281){Object.assign(s,{frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立"});
    log.push(events("idle",{frame:1,callbackFrame:281}));}
}
export function stepStockRukiaDownJ(prior,{worldRan=true,animation=false,target,constrainedX,speedPlus=.5}={}){
  if(!owners.has(prior)||prior.phase!=="down-j")throw new TypeError("Expected signed live Rukia down J");
  if(!worldRan)return freeze({state:prior,receipt:null});
  const s={...prior,x:(constrainedX??prior.x)+prior.vec2X*speedPlus,
    vec2X:Math.sign(prior.vec2X)*Math.max(0,Math.abs(prior.vec2X)-.9*speedPlus/.5)},log=[];
  if(animation)animate(s,log,target);
  return finish(owners,s,log);
}

export const ownsStockRukiaDownJGrant=a=>owners.has(a)&&a.phase==="down-j"&&a.frame>=270&&a.frame<=275&&a.actionGrants.zhao3==="招3";
const damage=makeStockRukiaGroundLauncher({
  type:"stock-rukia-down-j-contact",mode40Pair:(a,v)=>isStockRukiaMode40DownJPair(a,v),attack,hitVO,effect:STOCK_RUKIA_AIR_U_HIT.effect,heavy:true,
  isActive:a=>owners.has(a)&&a.phase==="down-j"&&a.frame>=266&&a.frame<=267,
  sealOwner:s=>{freeze(s);owners.add(s);return s;},
});
export const {resolve:resolveStockRukiaDownJContact,wallRecoil:applyStockRukiaDownJWallRecoil,
  begin:beginStockNarutoDownJHurt,step:stepStockNarutoDownJHurt,withBodyPush:applyStockNarutoDownJBodyPush,ownsVictim:ownsStockNarutoDownJHurt,isContact:isStockRukiaDownJContact}=damage;
