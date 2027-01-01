// Source FighterMcCtrler.doGhostStep/startGhostStep/renderGhostStep/endGhostStep.
// Original common ground S+L mechanic for the signed first-form Ichigo lane.
// Independent snd_ghost_jump is not present in the authorized archive. No
// substitution or synthetic sound. W+L and air ghost actions are separate.
import {neutralActor} from "./local-duel-actors.mjs";
import {resolveStagePosition,XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition,STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";

const owned=new WeakSet(),freeze=Object.freeze;
function receipt(phase,remaining,steps){
  const r=freeze({phase,remaining,steps,type:"ground",sound:"missing-source"});
  owned.add(r);return r;
}
export const isGroundGhostActive=a=>a?.ghostStep?.phase==="active"&&owned.has(a.ghostStep)&&a.active==="ghost-step";
const facing=(a,b)=>a.x<b.x?1:-1;

export function stepFirstGroundGhost(actor,target,input,{stage,camera,animation=false,canStart=false}={}){
  if(actor.id!=="ichigo"||actor.slot!=="p1"||actor.bankai||actor.fullTransform||!actor.alive||stage!==XIANSHI_STAGE)return null;
  if(isGroundGhostActive(actor)){
    // GameCtrl still calls the single registered sprite's real movement and
    // animation clocks during the stopped world; prior displacement is owed.
    const fixed=resolveStagePosition({...actor,isFighter:true},{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
    let a=advanceStockWalkPosition(fixed);
    const g=actor.ghostStep,base=STOCK_WALK_PROFILES.ichigo;
    if(animation){
      a=stepStockGuardEnergyAnimation(a);
      if(g.remaining===0){
        return {...neutralActor({...a,facing:facing(a,target),isCross:false,isAllowBeHit:true,canBeHit:true,isApplyG:true},true),
          ghostStep:receipt("ended",0,g.steps+1),ichigoDashRecovery:true};
      }
      a={...a,frame:a.frame+1===base.loopFrame?base.walkStart:a.frame+1,
        ghostStep:receipt("active",g.remaining-1,g.steps+1)};
    }
    return a;
  }
  if(!canStart||!input.dash||!input.down||input.up||input.attack||input.skill||input.super||input.jump||input.assist||
     !actor.grounded||actor.inAir||actor.y!==stage.playerBottom||actor.hitGap||
     !(actor.active==="move"&&["idle","walk"].includes(actor.pose)||actor.active==="guard"&&actor.actionState===20&&actor.defenseActive!==false)||
     actor.qi<60||!Number.isFinite(actor.energy)||actor.energy<80&&actor.energyOverLoad)return null;
  const dir=facing(actor,target),balance=actor.energy-80;
  const fixed=resolveStagePosition({...actor,isFighter:true},{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
  const a=advanceStockWalkPosition(fixed),elapsed=Number(animation);
  return {...a,pose:"walk",active:"ghost-step",actionState:20,actionLabel:"走",frame:10+elapsed,facing:dir,vecX:8*dir,vecY:0,
    qi:actor.qi-60,energy:Math.max(0,balance),energyOverLoad:actor.energyOverLoad||balance<0,energyCooldown:24-elapsed,
    isAllowBeHit:false,canBeHit:false,isCross:true,defenseActive:false,defenseHiting:false,cachedBodyFrame:null,
    ghostStep:receipt("active",12-elapsed,elapsed),ichigoDashRecovery:true,footstepFrame:null,attackEvent:null,swingFrame:null};
}
