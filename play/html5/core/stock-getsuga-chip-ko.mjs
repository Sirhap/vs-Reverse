// Mode22 fatal first defense chip from neutral Ichigo U. The round host
// owns KO cards, audio and 15 Hz slowdown; this owns the loser only.
import {consumeIchigoGroundUFatalChip} from "./stock-ichigo-ground-u-guard.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {STOCK_NARUTO_GROUND_U_FLY as F} from "./stock-naruto-ground-u-fly.mjs";

const owned=new WeakSet();
const noEvents=Object.freeze([]);
const ko=Object.freeze({cause:"ko",winner:1,loser:2,draw:false,isTimerOver:false});
const frameEvent=(type,actor)=>Object.freeze({type,frame:actor.frame});
const floorEvent=(actor,fx,shakeY)=>Object.freeze({
  type:"floor-impact",frame:actor.frame,symbolId:fx.symbol,soundId:fx.soundId,
  x:actor.x,y:actor.y,shakeY,
});
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
const save=(fields,actor)=>{
  const death=Object.freeze({...fields,phase:actor.phase,actionState:actor.actionState,
    frame:actor.frame,actor:Object.freeze(actor)});
  owned.add(death);
  return death;
};

export const ownsStockGetsugaChipKo=(death,mode=22)=>owned.has(death)&&death.mode===mode;

export function beginStockGetsugaChipKo({mode,victim,hit,roundLocked=false}={}){
  if(mode!==22||roundLocked!==false||!consumeIchigoGroundUFatalChip(victim,hit))return null;
  const {x,y}=victim;
  return save({
    mode,result:ko,age:0,actionEnabled:false,allowLoseHP:false,loserAlive:false,loserHp:0,
    loserFighterId:"naruto",winnerFighterId:"ichigo",loserQiBefore:victim.qi,
    flyLeft:F.flyHold,frameCallbacks:0,yMin:y,
  },{
    ...victim,x,y,renderX:x,renderY:y,active:"getsuga-chip-ko",pose:"hurt",
    phase:"beaten",frame:F.beaten,childFrame:null,actionState:22,actionLabel:"被打",
    hp:0,alive:false,isAlive:false,isFighter:true,allowLoseHP:false,
    qi:Math.min(300,victim.qi+hit.targetQiDelta),facing:-Math.sign(hit.hurtVelocity.x),
    vecX:hit.hurtVelocity.x,vecY:0,dampingX:0,dampingY:.5,
    vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,
    isApplyG:true,gravity:4,grounded:true,inAir:false,isTouchBottom:true,platformContact:null,
    defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,
    hitGap:F.hitGap,canBeHit:false,cachedBodyFrame:null,hurtHit:hit.hitVO,
  });
}

export function advanceStockGetsugaChipKo(prior,{animationTick=false,world=true,speedPlus=.5,camera}={}){
  if(!ownsStockGetsugaChipKo(prior))throw new TypeError("Expected owned Type5 Getsuga chip KO");
  if(!world||prior.phase==="dead")return Object.freeze({state:prior,events:noEvents});
  let {age,flyLeft,frameCallbacks,yMin}=prior;
  const a=stepStockJumpPhysics(prior.actor,{camera,speedPlus});
  Object.assign(a,{renderX:a.x,renderY:a.y,grounded:!a.inAir});
  const events=[];
  if(animationTick){
    age++;
    if(a.hitGap>0&&--a.hitGap===0)a.canBeHit=true;
    if(a.phase==="beaten"||a.phase==="fly"){
      // FighterMC.renderAnimate: findBodyArea, renderHurtFly, then
      // increment the local counter and fire the post-decrement delay.
      yMin=Math.min(yMin,a.y);
      if(--flyLeft<=0&&!a.inAir){
        Object.assign(a,{phase:"land",frame:F.land,childFrame:null,actionLabel:"击飞_落"});
        frameCallbacks=1;
      }else if(a.phase==="beaten"&&++frameCallbacks>=2){
        Object.assign(a,{phase:"fly",frame:F.fly,childFrame:2,actionLabel:"击飞"});
        frameCallbacks=0;
      }else if(a.phase==="fly")a.childFrame=a.childFrame%F.flyChildCount+1;
    }else if(a.phase==="land"){
      if(frameCallbacks++<2)a.frame++;
      else{
        const bounce=clamp((a.y-yMin)/25,3,8);
        Object.assign(a,{phase:"bounce",frame:F.bounce,actionState:24,actionLabel:"击飞_弹",vecY:-bounce});
        frameCallbacks=1;
        events.push(floorEvent(a,F.normalFloor,2*clamp(bounce,.5,3)));
      }
    }else if(a.phase==="bounce"){
      if(frameCallbacks>=2&&!a.inAir){
        Object.assign(a,{phase:"down",frame:F.down,actionState:23,actionLabel:"击飞_倒",dampingX:2,dampingY:0});
        events.push(floorEvent(a,F.lowFloor,2),frameEvent("hurt-down",a));
      }else frameCallbacks++;
    }else{
      // Unlike the living hurt-fly route there is no wait/get-up at this
      // transition. The dead branch of renderHurtFly leaves the down art.
      Object.assign(a,{phase:"dead",actionState:30});
      events.push(frameEvent("dead",a));
    }
  }
  const state=save({...prior,age,flyLeft,frameCallbacks,yMin},a);
  return Object.freeze({state,events:Object.freeze(events)});
}
