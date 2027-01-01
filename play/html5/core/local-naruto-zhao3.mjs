import {isOriginalIchigoBreakfall} from "./original-ichigo-breakfall.mjs";
// Mode22 host adapter. The actor controller is replaced only during the admitted
// CPU move; the normal host continues to own input polls, contacts and hitstop.
import {stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";
import {findOriginalIchigoZhao3HurtCell} from "./original-ichigo-zhao3-hurt.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {stepInterruptedZhao3,stepSteelStamina} from "./stock-naruto-zhao3-counter.mjs";
import {startCpuNarutoZhao3,stepCpuNarutoZhao3,ownsCpuNarutoZhao3,isCpuNarutoZhao3Context,ownsCpuNarutoZhao3ForContext} from "./stock-cpu-naruto-zhao3.mjs";
import {isOriginalNarutoZhao3} from "./original-naruto-zhao3.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";

export function wrapNarutoZhao3Actor(base,pack,playSound,breakfall=null,arcadeZhao3Map=null){
  if(!isOriginalNarutoZhao3(pack))return base;
  const step=(actor,opponent,input,ctx)=>{
    if(arcadeZhao3Map)ctx={...ctx,arcadeZhao3Map};
    const admitted=isCpuNarutoZhao3Context(ctx);
    if(admitted&&actor.active==="move")actor=releaseNarutoZhao3HurtResume(actor,ctx.animation);
    if(actor.id==="ichigo"&&actor.slot==="p1"&&admitted){
      const recover=ctx.mode===22&&isOriginalIchigoBreakfall(breakfall)&&ctx.actionEnabled===true;
      const hurt=stepNarutoZhao3Victim(actor,{...ctx,dashJump:recover&&input?.dash===true});
      if(hurt){for(const cue of hurt.zhao3Events??[])if(cue.type==="breakfall-sound")playSound?.(cue.soundId);return hurt;}
    }
    if(actor.id!=="naruto"||actor.slot!=="p2"||!admitted)return base(actor,opponent,input,ctx);
    const interrupted=stepInterruptedZhao3(actor,ctx);
    if(interrupted)return interrupted;
    const camera={zoom:ctx.camera.zoom,autoZoomMin:1,screenRect:ctx.camera.targetRect};
    let s;
    if(actor.active==="zhao3"&&ownsCpuNarutoZhao3ForContext(actor.zhao3State,ctx)){
      s=stepCpuNarutoZhao3(actor.zhao3State,{worldRan:true,animation:ctx.animation,camera,actor,speedPlus:ctx.speedPlus,stage:ctx.stage});
    }else{
      const entered=startCpuNarutoZhao3(actor,input,ctx);
      if(!entered)return base(actor,opponent,input,ctx);
      // Pay the previous walk velocity before doAction() stops both vectors.
      const moved=stepStockJumpPhysics(createStockJump("naruto",{x:actor.x,y:actor.y,
        facing:actor.facing,vecX:actor.vecX,vecY:actor.vecY}),{camera,stage:ctx.stage});
      s=stepCpuNarutoZhao3(entered,{worldRan:true,animation:ctx.animation,camera,stage:ctx.stage,
        actor:{x:moved.x,y:moved.y,qi:actor.qi??0}});
    }
    if(s.soundId)playSound?.(s.soundId);
    if(s.phase==="idle"){
      // The source floor sample precedes idle() in this same world callback.
      // Preserve that sample in both the actor and the next walk controller,
      // including the exact cached FloorVO when 招3 descends onto a platform.
      const {inAir,gravity,platformContact,isTouchBottom,isTouchSide,dampingX,dampingY}=s;
      const walk={...createStockWalk("naruto",{x:s.x,y:s.y,facing:actor.facing}),
        inAir,gravity,platformContact,isTouchBottom,isTouchSide,dampingX,dampingY};
      return {...actor,...walk,move:createJumpPreviewState(walk),active:"move",actionLabel:"站立",actionState:0,
        cachedBodyFrame:1,grounded:!inAir,idleFrame:ctx.animation?3:2,attackEvent:null,qi:s.qi,
        zhao3State:null,zhao3Cell:null,steel:false,swingFrame:null,justDefenseFrames:6};
    }
    const attack=s.phase==="zhao3";
    const gap=Math.max(0,(actor.hitGap??0)-Number(ctx.animation));
    return {...actor,x:s.x,y:s.y,inAir:s.inAir,grounded:!s.inAir,isTouchSide:s.isTouchSide,
      vec2X:s.vec2X,vec2Y:s.vec2Y,damping2X:s.damping2X,damping2Y:s.damping2Y,
      hitGap:gap,isAllowBeHit:gap===0,canBeHit:gap===0,steelContactFlash:false,
      platformContact:s.platformContact,gravity:s.gravity,vecX:s.vecX,vecY:s.vecY,dampingX:s.dampingX,dampingY:s.dampingY,
      active:"zhao3",pose:attack?"zhao3":"jump",actionLabel:attack?"招3":s.phase==="fall"?"落":"落地",
      actionState:s.actionState,frame:s.frame,childFrame:s.childFrame??0,qi:s.qi,steel:s.steel,
      cachedBodyFrame:ctx.animation?s.frame:actor.cachedBodyFrame,attackEvent:null,swingFrame:null,
      zhao3State:s,zhao3Cell:attack?pack.frame(s.frame):null};
  };
  return (a,b,k,c)=>stepSteelStamina(a,step(a,b,k,c),c.animation);
}

const tinted=new WeakMap();
function steelFlashAtlas(pack){
  if(tinted.has(pack))return tinted.get(pack);
  const canvas=new OffscreenCanvas(pack.image.width,pack.image.height),ctx=canvas.getContext("2d");
  ctx.drawImage(pack.image,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
  for(let i=0;i<pixels.data.length;i+=4)if(pixels.data[i+3]){
    for(let n=0;n<3;n++)pixels.data[i+n]+=150; // Uint8ClampedArray: Flash RGB offsets.
  }
  ctx.putImageData(pixels,0,0);tinted.set(pack,canvas);return canvas;
}

export function paintNarutoZhao3(ctx,actor,pack,hurt){
  if(actor.active==="zhao3-fly"&&actor.id==="ichigo"){
    if(actor.zhao3Victim?.phase==="breakfall"&&isOriginalIchigoBreakfall(hurt?.breakfall))
      return hurt.breakfall.draw(ctx,actor.frame,actor.renderX??actor.x,actor.renderY??actor.y,actor.facing);
    const cell=findOriginalIchigoZhao3HurtCell(hurt,actor.frame,actor.childFrame);
    if(cell){
      ctx.save();try{
        ctx.translate(actor.renderX??actor.x,actor.renderY??actor.y);ctx.scale(actor.facing,1);
        ctx.drawImage(hurt.image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);
      }finally{ctx.restore();}
      return true;
    }
  }
  if(!isOriginalNarutoZhao3(pack)||actor.active!=="zhao3"||!ownsCpuNarutoZhao3(actor.zhao3State)||
     actor.zhao3State.phase!=="zhao3")return false;
  return paintOriginalNarutoZhao3Frame(ctx,actor,pack);
}
// Same signed original #737 cel and steel glow for either admitted seat.
export function paintOriginalNarutoZhao3Frame(ctx,actor,pack){
  if(!isOriginalNarutoZhao3(pack))return false;const row=pack.frame(actor.frame);if(!row)return false;
  ctx.save();
  try{
    ctx.translate(actor.renderX??actor.x,actor.renderY??actor.y);ctx.scale(actor.facing,1);
    // Original steel uses a white 20x20 GlowFilter below the regular fighter.
    if(actor.steel){ctx.shadowColor="white";ctx.shadowBlur=10;}
    ctx.drawImage(actor.steelContactFlash?steelFlashAtlas(pack):pack.image,row.sx,row.sy,row.sw,row.sh,row.x,row.y,row.width,row.height);
  }finally{ctx.restore();}
  return true;
}
