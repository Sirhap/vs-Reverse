// Native first-form Naruto's grounded 招3 and its automatic fall/landing.
// The caller owns admission of the CPU decision, hit resolution and visual/audio playback.
import {createStockJump,pollStockJump,stepStockJumpAnimation,stepStockJumpPhysics} from "./stock-jump.mjs";

import {isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";

const sounds=Object.freeze({494:84,495:58,503:84,505:115});
const live=new WeakSet(),arcadeOwner=new WeakMap();
const own=(s,owner=null)=>{Object.freeze(s);live.add(s);if(owner)arcadeOwner.set(s,owner);return s;};
export function isCpuNarutoZhao3Context(c){
  const m=c?.arcadeMission,map=c?.arcadeZhao3Map;
  return c?.mode===22||c?.mode===20&&isStockArcadeNarutoFirstStage(m)&&m.attackRate===1&&m.hpRate===1&&
    isVerifiedOriginalMode40MuyecunPack(map)&&map.stage===c.stage;
}
export function ownsCpuNarutoZhao3ForContext(s,c){
  if(!live.has(s)||!isCpuNarutoZhao3Context(c))return false;
  const owner=arcadeOwner.get(s);
  return c.mode===22?!owner:owner?.mission===c.arcadeMission&&owner.map===c.arcadeZhao3Map;
}
export const ownsCpuNarutoZhao3=s=>live.has(s);
export function startCpuNarutoZhao3(actor,input,c={}){
  if(!isCpuNarutoZhao3Context(c)||!c.actionEnabled||input?.zhao3!==true||actor?.id!=="naruto"||actor.slot!=="p2"||
     !actor.alive||!actor.grounded||actor.inAir||actor.active!=="move"||actor.actionState!==0||
     !["walk","idle"].includes(actor.pose)||![-1,1].includes(actor.facing)||
     ![actor.x,actor.y,actor.qi??0].every(Number.isFinite))return null;
  return own(createNarutoZhao3Motion(actor),c.mode===20?{mission:c.arcadeMission,map:c.arcadeZhao3Map}:null);
}
export function createNarutoZhao3Motion(actor){
  return {...createStockJump("naruto",{x:actor.x,y:actor.y,facing:actor.facing,
    gravity:actor.gravity??4,platformContact:actor.platformContact??null}),
    frame:490,phase:"zhao3",actionState:11,qi:actor.qi??0,steel:false,soundId:null};
}

export function stepCpuNarutoZhao3(prior,context={}){
  if(!ownsCpuNarutoZhao3(prior))throw new TypeError("Expected first-form CPU 招3");
  const owner=arcadeOwner.get(prior);
  if(owner&&context.stage!==owner.map.stage)throw new TypeError("Signed Arcade Zhao3 stage required");
  const next=stepNarutoZhao3Motion(prior,context);return next===prior?prior:own(next,owner);
}
export function stepNarutoZhao3Motion(prior,{worldRan=false,animation=false,camera,actor=null,speedPlus=.5,stage,controls={},enabled=true}={}){
  if(!worldRan||prior.phase==="idle")return prior.soundId===null?prior:{...prior,soundId:null};
  // The pair phase may have pushed the host or awarded it qi after our last callback.
  const anchored=actor?{...prior,x:actor.x,y:actor.y,qi:actor.qi??0,
    vec2X:actor.vec2X??prior.vec2X,vec2Y:actor.vec2Y??prior.vec2Y,
    damping2X:actor.damping2X??prior.damping2X,damping2Y:actor.damping2Y??prior.damping2Y}:prior;
  const s={...stepStockJumpPhysics(anchored,{camera,speedPlus,stage}),soundId:null};
  if(s.phase!=="zhao3"){
    const moved=pollStockJump(s,controls,{speedPlus,enabled});
    const next=animation?stepStockJumpAnimation(moved,{speedPlus}):moved;
    return {...next,childFrame:next.phase==="fall"?(animation?(prior.childFrame%4)+1:prior.childFrame):0};
  }
  if(!animation)return s;
  const frame=++s.frame;s.soundId=sounds[frame]??null;
  if(frame===491){s.qi=Math.min(300,s.qi+5);s.steel=true;}
  if(frame===496){s.steel=false;s.vecX=16*s.facing;s.vecY=-19.2;s.dampingX=.4;s.dampingY=.8;}
  if(frame===511){
    // idle() clears _doingAction. If the actor is still airborne, fall()
    // kills horizontal velocity but preserves the vertical channel and gravity.
    s.actionState=0;
    if(s.inAir)return {...pollStockJump({...s,controllerOnFloor:false,jumping:false,falling:false}),childFrame:2};
    Object.assign(s,{phase:"idle",frame:1,vecX:0,vecY:0,dampingX:0,dampingY:0});
  }
  return s;
}
