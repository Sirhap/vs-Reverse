import {readStockRukiaFreeAirSource} from "./stock-rukia-free-air-source.mjs";
// Canonical Gigai #499 Air J motion from an owned central-floor K.
// This one-action lane exports clean tk contact geometry, not shadow or FX paint.
import {stepStockRukiaJump,STOCK_RUKIA_JUMP as K} from "./stock-rukia-jump.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";

export const STOCK_RUKIA_AIR_J=Object.freeze({
  actorSymbol:499,entry:86,dive:87,loopStart:92,loopCallback:100,last:99,
  childSymbol:70,childCount:8,vx:6,vy:12,airCapacity:1,
  swing1:Object.freeze({frame:87,soundId:71}),
  swing2:Object.freeze({frame:88,soundId:72,outPoint44100:5286}),
  // Shape #4 [0,1319]×[0,810] twips, matrix [23230,0,1,108720,-105,-632],
  // outer mc (-11,-474); positive x-from-y shear extends the right edge.
  attack:Object.freeze({x:-116/20,y:-1106/20,width:(1319*23230+810)/65536/20,height:810*108720/65536/20}),
  hitVO:Object.freeze({id:"tk",power:40,hitType:4,hitx:3,hity:6,hurtTime:400,hurtType:0,isBreakDef:false}),
  hurt:Object.freeze({entry:1033,firstWarm:1034,last:1040,initialHold:15,resumeCallback:16,gap:4,dampingX:.1,dampingY:.5}),
  effect:Object.freeze({effectClass:"XG_mfdj",symbolId:690,soundClass:"snd_hit2",soundId:3,
    blendMode:"add",randRotate:true,followFacing:false,freezeMs:50,defaultFreezeCounter:3}),
});
const J=STOCK_RUKIA_AIR_J;
const states=new WeakSet(),receipts=new WeakSet();
const tag=(type,details={})=>Object.freeze({type,...details});
const offLimits=["left","right","up","down","jump","dash","skill","super","assist"];
export const isStockRukiaAirJState=state=>states.has(state);
export const isStockRukiaAirJReceipt=receipt=>receipts.has(receipt);

/** Root callback plus FighterMC.renderChildren. F100's loop calls goFrame,
 * which renders the same attached nested instance once before the outer pass. */
export function advanceStockRukiaAirJTimeline(previousFrame,childFrame){
  if(!Number.isInteger(previousFrame)||previousFrame<J.entry||previousFrame>J.last||
    (previousFrame===J.entry?childFrame!==null:
      !Number.isInteger(childFrame)||childFrame<1||childFrame>J.childCount))
    throw new TypeError("Invalid original Rukia Air J timeline");
  const looped=previousFrame+1===J.loopCallback;
  const frame=looped?J.loopStart:previousFrame+1;
  const child=((childFrame??1)-1+(looped?2:1))%J.childCount+1;
  return Object.freeze({frame,childFrame:child,looped});
}

function seal(s){const state=Object.freeze(s);states.add(state);return state;}
export function sealStockRukiaPracticeAirJ(prior,next){return states.has(prior)&&prior.practice===true?seal(next):null;}
function finish(s,events){
  const state=seal(s);
  const receipt=Object.freeze({type:"stock-rukia-air-j-motion",tick:s.tick,sourceFrame:s.frame,
    phase:s.phase,inAir:s.inAir,x:s.x,y:s.y,vecX:s.vecX,vecY:s.vecY,facing:s.facing,
    childFrame:s.childFrame,airHitTimes:s.airHitTimes,jumpTimes:s.jumpTimes,
    events:Object.freeze(events)});
  receipts.add(receipt);
  return Object.freeze({state,receipt});
}

function animate(s,events){
  if(s.practice)s.bodyWarm=true;
  if(s.phase==="air-j"){
    const next=advanceStockRukiaAirJTimeline(s.frame,s.childFrame);
    s={...s,frame:next.frame,childFrame:next.childFrame};
    if(s.frame===J.dive){
      // The root callback runs after this wall already spent old velocity.
      s={...s,vecX:J.vx*s.facing,vecY:J.vy,dampingX:0,dampingY:0};
      events.push(tag("swing",J.swing1));
    }else if(s.frame===J.swing2.frame)events.push(tag("swing",J.swing2));
    if(next.looped)events.push(tag("air-j-loop",{frame:J.loopStart,callbackFrame:J.loopCallback}));
  }else if(s.phase==="landing"){
    if(!s.landingAttackGranted)s.landingAttackGranted=s.landingAttackDelay--<=0;
    if(++s.frame===K.landIdleCallback){
      s={...s,phase:"idle",frame:K.idle,pose:"idle",actionLabel:"站立",actionState:0,
        jumpGranted:true,landingAttackGranted:false,landingAttackDelay:0};
      events.push(tag("idle",{frame:K.idle,callbackFrame:K.landIdleCallback}));
    }
  }
  return s;
}

/** Consume the same eligible world that polls Air J, not an extra world.
 * The live practice source decides post-velocity airborne admission; an
 * unowned windup or actual correction onto the floor returns null. */
export function enterStockRukiaAirJ(jump,held={},{
  animation=false,worldRan=true,enabled=true,preempted=false,camera,practice=false,speedPlus=.5,
}={}){
  if(!worldRan||!enabled||preempted||held.attack!==true||(!practice&&(offLimits.some(k=>held[k])||jump?.inAir!==true))||!jump)return null;
  let from;
  if(practice){from=readStockRukiaFreeAirSource(jump);if(!from||jump.airHitTimes===0)return null;}
  else{if(!["rise","midair","descent"].includes(jump.phase))return null;
    try{if(stepStockRukiaJump(jump,{}, {worldRan:false}).state!==jump)return null;}catch{return null;}}
  const physics=stepStockJumpPhysics(jump,{camera,speedPlus});
  if(!physics.inAir)return null;
  // Source addDamping(0,3) is superseded by doAction's setVelocity(0,0).
  let s={...physics,...(practice?{fighterId:"rukia",actorSymbol:499,practice:true,bodyWarm:false,from}:{}),phase:"air-j",pose:"air-j",frame:J.entry,actionLabel:"跳砍",actionState:10,
    childFrame:null,airHitTimes:J.airCapacity-1,jumpTimes:0,jumpGranted:false,
    quickJumpGranted:false,jumpRegrantDelay:0,vecX:0,vecY:0,dampingX:0,dampingY:0,
    tick:(jump.tick??0)+1,apex:Math.min(jump.apex??jump.y,physics.y)};
  const events=[tag("air-j-request",{frame:J.entry,...(practice?{from,grantFrame:jump.frame}:{})})];
  if(animation)s=animate(s,events);
  return finish(s,events);
}

export function stepStockRukiaAirJ(prior,{animation=false,worldRan=true,camera,speedPlus=.5}={}){
  if(!states.has(prior)||prior.phase==="idle")throw new TypeError("Expected owned Air J or its authored landing");
  if(!worldRan)return Object.freeze({state:prior,receipt:null});
  let s=stepStockJumpPhysics(prior,{camera,speedPlus});
  const events=[];
  if(prior.phase==="air-j"&&!s.inAir){
    // Flash corrects the floor first, then spends the old dive vector before
    // touchFloor() starts. Y can be 576 for this authored touchdown wall.
    s={...s,phase:"landing",pose:"landing",frame:K.land,actionLabel:"落地",
      childFrame:null,vecX:0,vecY:0,dampingX:0,dampingY:0,airHitTimes:J.airCapacity,
      jumpTimes:K.capacity,landingAttackDelay:1,landingAttackGranted:false};
    events.push(tag("land",{frame:K.land,soundId:K.landSoundId,effectId:K.landEffectId}));
  }
  s={...s,tick:prior.tick+1,apex:Math.min(prior.apex,s.y)};
  if(animation)s=animate(s,events);
  return finish(s,events);
}

const contacts=new WeakSet();
const narutoStanding=readStockFirstJFrame("naruto",1).body;
const narutoHurt=readStockGuardBody(1018);
export const isStockRukiaAirJContact=receipt=>contacts.has(receipt);

/** Strict world overlap after the genuine stage/actor animation callback.
 * No guard, lethal callback, reverse contact, or cold target is admitted.
 * The host owns post-hit gap/physics and may observe more than one eligible
 * contact if this marker remains in range after a later hit-gap release. */
export function resolveStockRukiaAirJContact({attacker,victim,animationTick,opposingPair,counterContact}={}){
  if(!states.has(attacker)||attacker.phase!=="air-j"||attacker.inAir!==true||attacker.actionState!==10||
     attacker.frame<J.dive||attacker.frame>J.last||animationTick!==true||opposingPair!==true||counterContact!==false||
     victim?.fighterId!=="naruto"||victim.actorSymbol!==737||victim.alive!==true||victim.grounded!==true||
     victim.cachedBodyFrame!==victim.frame||victim.hitGap!==0||victim.canBeHit!==true||victim.allowLoseHP!==true||
     victim.defending!==false||victim.steel!==false||victim.hurtOverride!==false||
     victim.defenseRate!==1||victim.flatDefense!==0||victim.hpMax!==1000||
     !Number.isFinite(victim.hp)||victim.hp<=J.hitVO.power||victim.hp>victim.hpMax)return null;
  const body=victim.frame===1&&victim.actionState===0&&victim.actionLabel==="站立"?narutoStanding:
    Number.isInteger(victim.frame)&&victim.frame>=J.hurt.firstWarm&&victim.frame<=J.hurt.last&&
      victim.actionState===21&&victim.actionLabel==="被打"?narutoHurt:null;
  const hitRect=stockSecondJIntersection(stockSecondJWorldRect(J.attack,attacker),stockSecondJWorldRect(body,victim));
  if(!hitRect)return null;
  const value=Object.freeze({hitVO:J.hitVO,hitType:J.hitVO.hitType,rawDamage:J.hitVO.power,
    hpBefore:victim.hp,hpAfter:victim.hp-J.hitVO.power,hpLost:J.hitVO.power,hitRect,
    hitCenter:Object.freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hurtVelocity:Object.freeze({x:J.hitVO.hitx*attacker.facing,y:J.hitVO.hity}),
    hurt:J.hurt,effect:J.effect,gapBefore:0,victimFrame:victim.frame,attackerFrame:attacker.frame});
  contacts.add(value);
  return value;
}
