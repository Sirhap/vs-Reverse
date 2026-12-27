import {isStockRukiaShikaiDownUContact} from "./stock-rukia-shikai-down-u.mjs";
import {isStockRukiaMode40DownUPair} from "./stock-rukia-naruto-practice.mjs";
import {isStockNarutoPracticeGuard,applyStockNarutoGuardPush} from "./stock-rukia-j1-guard.mjs";
// #499 招2 targets a living grounded #737. Type 11 + breakDef calls doHurt
// directly, even through an active guard; it is NOT doBreakDefense.
import {XIANSHI_STAGE as stage,stageFloorHitTest} from "./xianshi-stage.mjs";
import {readStockRukiaWalkBody,STOCK_RUKIA_WALK as W} from "./stock-rukia-walk.mjs";
import {isStockRukiaGuardPose} from "./stock-rukia-guard.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {NARUTO_STOPPED_HURT_BODY,readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {isStockRukiaPushForTarget,readStockRukiaPush} from "./stock-rukia-body-pair.mjs";

const freeze=Object.freeze,actions=new WeakSet(),contacts=new WeakMap(),spent=new WeakSet(),victims=new WeakSet();
const ev=(type,props)=>freeze({type,...props});
function own(set,s){freeze(s);set.add(s);return s;}
const finish=(set,s,events)=>freeze({state:own(set,s),receipt:freeze({sourceFrame:s.frame,phase:s.phase??s.pose,events:freeze(events)})});
const floor=(x,y)=>y===stage.playerBottom||stage.floors.some(f=>y===f.y&&stageFloorHitTest(f,x,y,5));
// #4 [0,1319] × [0,810] twips via #5 MATRIX + #499 outer (-11,-474).
const marker=freeze({x:-235/20,y:-1092/20,width:1319*53092/65536/20,height:810*85536/65536/20});
const hitVO=freeze({id:"zh2",power:30,hitType:11,hitx:0,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true,checkDirect:true});
const effect=freeze({effectClass:"xg_catch_hit",symbolId:397,soundClass:"snd_hit_cache",soundId:25,blendMode:"normal",
  randomRotation:false,followFacing:false,freezeMs:400,defaultFreezeCounter:24});
const ownBody=freeze({x:W.bounds.x,y:W.bounds.y,width:W.bounds.w,height:W.bounds.h});
export function downUClearOfCatch(a,held,b,x=a.x,speedPlus=.5){
  if(!held.left&&!held.right)return true;
  if(!b||b.id!=="naruto")return false;
  if(b.actionState===21)return true;  // original allowCatch rejects this action state.
  const local=isStockNarutoPracticeGuard(b)?readStockGuardBody(b.frame):b.pose==="idle"&&b.frame===1?readNarutoSecondJTargetBody(1):null;
  if(!local)return false;
  const ar=stockSecondJWorldRect(ownBody,{...a,x:x+a.vecX*speedPlus}),br=stockSecondJWorldRect(local,b);
  return !!ar&&!!br&&!stockJAllowsCatch(a,{attackerBody:{x:ar.left,width:ar.right-ar.left},
    targetBody:{x:br.left,width:br.right-br.left},targetY:b.y,targetActionState:b.actionState??0});
}

export function enterStockRukiaDownU(a,held={},{
  enabled=true,preempted=false,animation=false,qi=0,constrainedX,speedPlus=.5,target,
}={}){
  if(!a||!enabled||preempted||held.down!==true||held.skill!==true||held.attack||held.assist||held.super&&(!isStockRukiaGuardPose(a)||qi===300)||
     !floor(constrainedX??a.x,a.y)||!Number.isFinite(qi)||qi<0||qi>300)return null;
  let from;
  if(isStockRukiaGuardPose(a)){
    if(!["guard","guard-recovery"].includes(a.pose)||a.defenseHiting)return null;
    from="guard";
  }else{
    try{readStockRukiaWalkBody(a);}catch{return null;}
    if(held.up||a.pose!=="idle"||!downUClearOfCatch(a,held,target,constrainedX,speedPlus))return null;
    from="stand";
  }
  const spend=a.vecX*speedPlus,s={id:"rukia",fighterId:"rukia",actorSymbol:499,
    x:(constrainedX??a.x)+spend,y:a.y,facing:a.facing,vecX:0,vecY:0,actionState:11,actionLabel:"招2",
    phase:"down-u",pose:"down-u",frame:385,from,bodyWarm:false,qi};
  const log=[ev("down-u-request",{frame:385,from,spend,...(from==="guard"?{grantFrame:a.frame}:{})})];if(animation)animate(s,log);return finish(actions,s,log);
}
function animate(s,log){
  const frame=++s.frame;s.bodyWarm=true;
  if(frame===386){const before=s.qi;s.qi=Math.min(300,before+10);log.push(ev("qi",{frame,before,gain:10,after:s.qi}));}
  if(frame===387||frame===402)log.push(ev("swing",{frame,soundId:frame===387?222:229}));
  if(frame===403||frame===404)log.push(ev("down-u-shine",{frame,color:frame===403?0xffffff:14731512,alpha:frame===403?.3:.2}));
  if(frame===408)s.actionState=40;
  if(frame===417){
    Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0});
    log.push(ev("idle",{frame:1,callbackFrame:417}));
  }
}
export function stepStockRukiaDownU(a,{worldRan=true,animation=false,constrainedX}={}){
  if(!actions.has(a)||a.phase!=="down-u")throw new TypeError("Expected owned Down U");
  if(!worldRan)return freeze({state:a,receipt:null});
  const s={...a,x:constrainedX??a.x},log=[];
  if(animation)animate(s,log);return finish(actions,s,log);
}

export const isStockNarutoDownUHurt=s=>victims.has(s)&&s.phase==="down-u-hurt";
export const isStockRukiaDownUContact=(c,v)=>contacts.has(c)&&(v===undefined||contacts.get(c)===v);
export function resolveStockRukiaDownUContact({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
  if(!actions.has(a)||a.phase!=="down-u"||(a.frame!==404&&a.frame!==405)||animationTick!==true||opposingPair!==true||
    counterContact!==false||v?.fighterId!=="naruto"||v.actorSymbol!==737||v.grounded!==true||v.inAir===true||!floor(v.x,v.y)||
    v.alive!==true||v.canBeHit!==true||v.hitGap!==0||v.allowLoseHP!==true||v.cachedBodyFrame!==v.frame||
    v.steel!==false||v.hurtOverride!==false||v.flatDefense!==0||v.defenseRate!==1||v.hpMax!==1000||
    !Number.isFinite(v.hp)||v.hp<0||v.hp>1000||v.hp<=hitVO.power&&!isStockRukiaMode40DownUPair(a,v))return null;
  let local;
  if(isStockNarutoPracticeGuard(v)&&v.actionState===20)local=readStockGuardBody(v.frame);
  else if(victims.has(v)&&v.actionState===21&&v.frame===1033)local=NARUTO_STOPPED_HURT_BODY;
  else if(v.actionState===0&&v.actionLabel==="站立"&&v.frame===1||v.actionState===21&&v.actionLabel==="被打"&&v.frame>=1034&&v.frame<=1040)
    local=readNarutoSecondJTargetBody(v.frame);
  const ar=stockSecondJWorldRect(marker,a),br=stockSecondJWorldRect(local,v),hitRect=stockSecondJIntersection(ar,br);if(!hitRect)return null;
  const snap=s=>freeze({x:s.x,y:s.y,facing:s.facing,frame:s.frame});
  const c=freeze({type:"stock-rukia-down-u-contact",kind:"hit",sourceFrame:a.frame,victimFrame:v.frame,
    attacker:snap(a),target:snap(v),attackRect:freeze(ar),bodyRect:freeze(br),hitRect,
    hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),hitVO,hitType:11,rawDamage:hitVO.power,hpLost:Math.min(v.hp,hitVO.power),
    hpBefore:v.hp,hpAfter:Math.max(0,v.hp-hitVO.power),ownerQiDelta:30*.17,targetQiDelta:30*.08,effect,hurtVelocity:freeze({x:0,y:0}),
    bypassedGuard:isStockNarutoPracticeGuard(v)&&v.defenseActive===true});
  contacts.set(c,v);return c;
}
export function beginStockNarutoDownUHurt(v,c){
  if(!v||!isStockRukiaDownUContact(c,v))return null;return beginStoppedHurt(v,c);
}
export function beginStockNarutoShikaiDownUHurt(v,c){
  if(!v||!isStockRukiaShikaiDownUContact(c,v))return null;return beginStoppedHurt(v,c);
}
function beginStoppedHurt(v,c){
  if(spent.has(c))return null;spent.add(c);
  return own(victims,{...v,id:"naruto",actionLabel:"被打",actionState:21,phase:"down-u-hurt",pose:"hurt",frame:1033,
    hp:c.hpAfter,vecX:0,vecY:0,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,
    hurtAge:0,hitGap:4,cachedBodyFrame:null,canBeHit:false});
}
export function stepStockNarutoDownUHurt(b,{animation=false}={}){
  if(!victims.has(b)||b.phase!=="down-u-hurt")throw new TypeError("Expected owned type11 ordinary hurt");
  if(!animation)return b;
  const age=b.hurtAge+1;
  if(age===34)return own(victims,{...b,phase:"idle",pose:"idle",frame:1,actionState:0,actionLabel:"站立",hitGap:0,canBeHit:false,
    cachedBodyFrame:null,justDefenseFrames:6,idleFacingTicks:1});
  return own(victims,{...b,hurtAge:age,hitGap:Math.max(0,4-age),canBeHit:age>=4,cachedBodyFrame:1033});
}
export function applyStockNarutoDownUHurtPush(v,push){
  if(!victims.has(v)||!isStockRukiaPushForTarget(push,v))return null;return own(victims,{...v,x:push.xB});
}
export function pushStockRukiaDownUPair(a,b,opts){
  if(!actions.has(a))return null;
  const push=readStockRukiaPush(a,b,opts);if(!push)return null;
  const target={...b,x:push.xB};
  return freeze({p1:own(actions,{...a,x:push.xA}),p2:isStockNarutoPracticeGuard(b)?applyStockNarutoGuardPush(b,push):victims.has(b)?own(victims,target):freeze(target),push});
}
