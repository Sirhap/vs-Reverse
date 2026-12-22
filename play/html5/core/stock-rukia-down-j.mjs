// Canonical #499 ground 砍技1. Host owns the global slow/freeze clock, FX,
// training restores and arbitration. This target slice is a live grounded #737.
import {readStockRukiaWalkBody,STOCK_RUKIA_WALK as W} from "./stock-rukia-walk.mjs";
import {isStockRukiaGuardPose} from "./stock-rukia-guard.mjs";
import {isStockRukiaJ3Action,STOCK_RUKIA_J3} from "./stock-rukia-j3.mjs";
import {XIANSHI_STAGE as stage} from "./xianshi-stage.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {STOCK_RUKIA_AIR_U_HIT} from "./stock-rukia-air-u-contact.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {stepStockJumpPhysics,STOCK_JUMP_FRAMES as F} from "./stock-jump.mjs";

const freeze=Object.freeze,none=freeze({}),events=(type,data)=>freeze({type,...data});
const owners=new WeakSet(),victims=new WeakSet(),contacts=new WeakMap(),received=new WeakSet(),recoils=new WeakMap();
export const isStockRukiaDownJContact=v=>contacts.has(v);
const attack=freeze({x:-135/20,y:-1129/20,width:1319*57503/65536/20,height:810*89295/65536/20});
const stand=readStockFirstJFrame("naruto",1).body,hurt=readStockGuardBody(1018);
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
  if(!enabled||preempted||!held.down||!held.attack||["up","jump","skill","dash","super","assist"].some(k=>held[k])||
     prior?.y!==stage.playerBottom||!Number.isFinite(qi)||qi<0||qi>300)return null;
  let from="stand";
  if(isStockRukiaJ3Action(prior)){
    if(prior.frame<STOCK_RUKIA_J3.grant1||prior.frame>=STOCK_RUKIA_J3.end||prior.actionGrants.skill1!=="砍技1")return null;
    from="j3";
  }else if(isStockRukiaGuardPose(prior)){
    if(prior.pose!=="guard"||prior.defenseHiting)return null;
    from="guard";
  }else{
    if(prior.pose!=="idle"||prior.vecX!==0||!downJClearOfCatch(prior,held,target,constrainedX,speedPlus))return null;
    try{readStockRukiaWalkBody(prior);}catch{return null;}
  }
  const spend=prior.vecX*speedPlus;
  const s={fighterId:"rukia",id:"rukia",actorSymbol:499,x:(constrainedX??prior.x)+spend,y:prior.y,facing:prior.facing,
    vecX:0,vecY:0,vec2X:0,qi,from,frame:251,phase:"down-j",pose:"down-j",actionLabel:"砍技1",actionState:11,actionGrants:none};
  const log=[events("down-j-request",{frame:251,from,spend,...(from==="j3"?{grantFrame:prior.frame}:{})})];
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

export function resolveStockRukiaDownJContact({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
  if(!owners.has(a)||a.phase!=="down-j"||a.frame<266||a.frame>267||animationTick!==true||opposingPair!==true||
    counterContact!==false||v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true||v.grounded!==true||
    v.y!==stage.playerBottom||v.inAir===true||v.cachedBodyFrame!==v.frame||v.hitGap!==0||v.canBeHit!==true||
    v.allowLoseHP!==true||v.steel!==false||v.defending!==false||v.hurtOverride!==false||
    v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<=60||v.hp>v.hpMax)return null;
  const body=v.frame===1&&v.actionState===0&&v.actionLabel==="站立"?stand:
    Number.isInteger(v.frame)&&v.frame>=1034&&v.frame<=1040&&v.actionState===21&&v.actionLabel==="被打"?hurt:null;
  const attackRect=stockSecondJWorldRect(attack,a),bodyRect=stockSecondJWorldRect(body,v),hitRect=stockSecondJIntersection(attackRect,bodyRect);
  if(!hitRect)return null;
  const c=freeze({type:"stock-rukia-down-j-contact",kind:"hit",sourceFrame:a.frame,victimFrame:v.frame,
    target:freeze({x:v.x,y:v.y,facing:v.facing,frame:v.frame}),attacker:freeze({x:a.x,y:a.y,facing:a.facing,frame:a.frame}),
    attackRect:freeze(attackRect),bodyRect:freeze(bodyRect),hitRect,hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hitVO,hitType:5,rawDamage:60,hpBefore:v.hp,hpAfter:v.hp-60,hpLost:60,ownerQiDelta:60*.17,targetQiDelta:60*.08,
    hurtVelocity:freeze({x:4*a.facing,y:-11}),effect:STOCK_RUKIA_AIR_U_HIT.effect});
  contacts.set(c,v);
  // FighterMcCtrler.beHit kicks the owner back on the secondary channel only
  // when the victim's actual stage/camera wall flag was set this world.
  if(v.isTouchSide===true&&Math.abs(v.x-a.x)<100)recoils.set(c,a);
  return c;
}
export function applyStockRukiaDownJWallRecoil(a,c){
  if(recoils.get(c)!==a)return a;
  recoils.delete(c);
  const s=freeze({...a,vec2X:-hitVO.hitx*a.facing*1.4});owners.add(s);return s;
}
export function beginStockNarutoDownJHurt(v,c){
  if(!v||!contacts.has(c)||contacts.get(c)!==v||received.has(c))return null;
  received.add(c);
  return finish(victims,{...v,id:"naruto",hp:c.hpAfter,phase:"hurt",pose:"hurt",frame:1033,childFrame:null,
    actionState:21,actionLabel:"被打",hurtAge:0,hitGap:4,canBeHit:false,cachedBodyFrame:null,
    vecX:c.hurtVelocity.x,vecY:-11,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,
    grounded:true,inAir:false,isFighter:true,isAlive:true,isApplyG:true,gravity:4,isTouchBottom:true,platformContact:null},
  [events("hurt-voice",{frame:1033,voiceType:0,probability:.5,soundId:1})]);
}
function resume(s,log){
  const fromHurt=s.phase==="hurt";
  Object.assign(s,{phase:"idle",pose:"idle",frame:1,childFrame:null,actionState:0,actionLabel:"站立",
    vecX:0,vecY:0,canBeHit:!fromHurt,cachedBodyFrame:null,idleFacingTicks:1});
  log.push(events("idle",{frame:1}));
}
export function stepStockNarutoDownJHurt(prior,{worldRan=true,animation=false,camera,speedPlus=.5}={}){
  if(!victims.has(prior)||prior.phase==="idle")throw new TypeError("Expected signed Naruto ordinary launched hurt");
  if(!worldRan)return freeze({state:prior,receipt:null});
  const s=stepStockJumpPhysics(prior,{camera,speedPlus}),log=[];s.grounded=!s.inAir;
  if(s.phase==="fall"&&!s.inAir){
    Object.assign(s,{phase:"landing",pose:"landing",frame:F.land,actionLabel:"落地",vecX:0,vecY:0,childFrame:null});
    log.push(events("land",{frame:F.land,effectId:196,soundId:17,x:s.x,y:s.y}));
  }
  if(animation){
    if(s.phase==="hurt"){
      s.hurtAge++;s.frame=1033+Math.min(7,s.hurtAge);s.cachedBodyFrame=s.frame;
      s.hitGap=Math.max(0,4-s.hurtAge);s.canBeHit=s.hitGap===0;
      if(s.hurtAge===19){
        if(s.inAir){
          Object.assign(s,{phase:"fall",pose:"fall",frame:F.fall,actionLabel:"落",actionState:0,childFrame:2,
            cachedBodyFrame:null,canBeHit:false,vecX:0});
          log.push(events("hurt-fall",{frame:F.fall}));
        }else resume(s,log);
      }
    }else if(s.phase==="fall"){s.childFrame=s.childFrame%4+1;s.canBeHit=true;}
    else if(s.phase==="landing"){s.canBeHit=true;if(++s.frame===F.landIdleCallback)resume(s,log);}
  }
  return finish(victims,s,log);
}
