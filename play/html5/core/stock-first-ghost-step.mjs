// Source FighterMcCtrler.doGhostStep/doGhostJump/doGhostJumpDown,
// startGhostStep/renderGhostStep/endGhostStep. First-form signed Ichigo.
// Independent snd_ghost_jump is unavailable; never substitute another cue.
import {neutralActor} from "./local-duel-actors.mjs";
import {resolveStagePosition,XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition,STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {createStockJump,stepStockJumpPhysics,STOCK_JUMP_FRAMES} from "./stock-jump.mjs";
import {resumeJumpFromAction,resumeJumpFromGroundGhost} from "./jump-preview-state.mjs";

const owned=new WeakSet(),freeze=Object.freeze;
function receipt(fields){
  const r=freeze({...fields,sound:"missing-source"});owned.add(r);return r;
}
export const isFirstGhostActive=a=>a?.ghostStep?.phase==="active"&&owned.has(a.ghostStep)&&a.ghostStep.sourceSymbol===(a.actorSymbol??642)&&a.active==="ghost-step";
export const isGroundGhostActive=a=>isFirstGhostActive(a)&&a.ghostStep.type==="ground";
const facing=(a,b)=>a.x<b.x?1:-1;
const canSpend=(a,cost)=>a.energy>=cost||!a.energyOverLoad;
const pay=(a,cost)=>({...a,energy:Math.max(0,a.energy-cost),energyOverLoad:!!a.energyOverLoad||a.energy<cost,energyCooldown:24});
// FighterMain.render/renderAnimate continue for the exclusive caster, so
// its assist gauge is clamped/recharged even while Training world is frozen.
function casterAssistGauge(a,animation){
  if(!Number.isFinite(a.fzqi))return a;
  const fzqi=Math.min(100,a.fzqi);
  return {...a,fzqi:fzqi+(animation&&fzqi<100?.2:0)};
}

const viewCamera=c=>({zoom:c.zoom,autoZoomMin:1,screenRect:c.targetRect??c.screenRect});
const physicalKeys=["x","y","vecX","vecY","vec2X","vec2Y","dampingX","dampingY","damping2X","damping2Y","gravity","inAir","isTouchBottom","isTouchSide","platformContact","isApplyG"];
const project=p=>({...Object.fromEntries(physicalKeys.map(k=>[k,p[k]])),grounded:!p.inAir});
function jumpPhysics(a){
  const old=a.move?.jumpState??createStockJump("ichigo",{x:a.x,y:a.y,facing:a.facing});
  return {...old,x:a.x,y:a.y,facing:a.facing};
}
function endFirstVertical(actor,a,physics,g,world){
  const move=g.fromFloor?resumeJumpFromGroundGhost(actor.move,physics,world):
    resumeJumpFromAction(actor.move,physics,world,{fromFrame:a.frame,jumpTimes:g.jumpTimes,event:"ghost-"+g.type+"-end",deferLanding:true});
  const j=move.jumpState;
  return {...neutralActor({...a,facing:physics.facing},true),...project(j),move,frame:move.actor.frame,pose:move.actor.pose,childFrame:move.evidence.childFrame,
      actionState:0,actionLabel:move.actor.pose==="idle"?"站立":"落",jumpTimes:j.jumpTimes};
}
const nextChild=(n,count)=>count===0?0:n%count+1;
function stepVertical(actor,target,{stage,camera,animation,world,vertical}){
  const g=actor.ghostStep,physical=stepStockJumpPhysics(actor.ghostPhysics,{stage,camera:viewCamera(camera)});
  let a=casterAssistGauge({...actor,...project(physical),ghostPhysics:physical},animation);
  if(!animation)return a;
  a=stepStockGuardEnergyAnimation(a);
  // GameLogic.isTouchBottomFloor tests strict y>playerBottom, NOT isInAir.
  if(g.remaining===0||g.type==="down"&&physical.y>stage.playerBottom){
    const physics={...physical,facing:facing(a,target),isApplyG:true,vecX:0,
      ...(g.type==="up"?{dampingX:0,dampingY:-physical.vecY/10}:{})};
    const next=vertical?.finish?vertical.finish(a,{...project(physics),facing:physics.facing},g):endFirstVertical(actor,a,physics,g,world);
    return {...next,ghostPhysics:null,ghostChildFrame:0,
      ghostStep:receipt({...g,phase:"ended",remaining:Math.max(0,g.remaining-1),steps:g.steps+1,endJumps:next.jumpTimes,
        endReason:g.remaining===0?"clock":"bottom"}),ichigoDashRecovery:true,isCross:false,isAllowBeHit:true,canBeHit:true,cachedBodyFrame:null};
  }
  return {...a,ghostChildFrame:nextChild(a.ghostChildFrame,vertical?.children(g.type)??4),
    ghostStep:receipt({...g,remaining:g.remaining-1,steps:g.steps+1})};
}
export function stepFirstGhost(actor,target,input,opts={}){
  if(actor.id!=="ichigo"||actor.slot!=="p1"||actor.bankai||actor.fullTransform)return null;
  return stepStockGhost(actor,target,input,opts);
}
// The original common resource debit, exclusive clock and walk velocity are
// shared by every signed role. Hosts supply only their source-specific poses
// and the owned neutral/air handoff adapters.
export const isEndedStockGhost=(g,sourceSymbol)=>owned.has(g)&&g.phase==="ended"&&(sourceSymbol===undefined||g.sourceSymbol===sourceSymbol);
export function stepStockGhost(actor,target,input,{stage,camera,animation=false,canStart=false,world=0,
  walk=STOCK_WALK_PROFILES.ichigo,neutral=neutralActor,vertical=null,floorPolicy=null}={}){
  if(!actor.alive||stage!==XIANSHI_STAGE)return null;
  if(isFirstGhostActive(actor)){
    if(!isGroundGhostActive(actor))return stepVertical(actor,target,{stage,camera,animation,world,vertical});
    const fixed=resolveStagePosition({...actor,isFighter:true},{stage,camera:viewCamera(camera)});
    const physical=floorPolicy?.physics?stepStockJumpPhysics(floorPolicy.physics(actor),{stage,camera:viewCamera(camera)}):null;
    let a=casterAssistGauge(physical?{...actor,...project(physical)}:advanceStockWalkPosition(fixed),animation);
    const g=actor.ghostStep,base=walk;
    if(animation){
      a=stepStockGuardEnergyAnimation(a);
      if(g.remaining===0){
        const face=facing(a,target),idle=neutral({...a,facing:face,isCross:false,isAllowBeHit:true,canBeHit:true,isApplyG:true},true);
        // Original #618 can cross the edge of a signed platform while world
        // controls are frozen. idle clears raw vectors; the next air poll falls.
        const move=physical?.inAir?resumeJumpFromGroundGhost(actor.move,{...physical,facing:face,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true},world,"ghost-ground-end"):null;
        return {...idle,...(move?{...project(move.jumpState),move,frame:move.actor.frame,pose:move.actor.pose,cachedBodyFrame:null}:{}),
          ...(floorPolicy?{ghostChildFrame:0}:{}),ghostStep:receipt({...g,phase:"ended",remaining:0,steps:g.steps+1}),ichigoDashRecovery:true};
      }
      a={...a,frame:floorPolicy?.walkStop?Math.min(base.stopFrame,a.frame+1):a.frame+1===base.loopFrame?base.walkStart:a.frame+1,
        ...(floorPolicy?.walkChildren?{ghostChildFrame:nextChild(a.ghostChildFrame,floorPolicy.walkChildren)}:{}),
        ghostStep:receipt({...g,remaining:g.remaining-1,steps:g.steps+1})};
    }
    return a;
  }
  const air=actor.inAir&&!actor.grounded,move=actor.active==="move",
    ground=actor.grounded&&!actor.inAir&&(floorPolicy?floorPolicy.onFloor:actor.y===stage.playerBottom),
    neutralMove=move&&["idle","walk"].includes(actor.pose)&&!actor.move?.jumpState,
    guard=actor.active==="guard"&&actor.actionState===20&&actor.defenseActive!==false,
    airborne=air&&move&&actor.pose==="jump"&&!!actor.move?.jumpState;
  const both=ground&&floorPolicy?.doubleDirection&&input.up&&input.down;
  if(!canStart||!input.dash||!!input.down===!!input.up&&!both||input.attack||input.skill||input.super||input.jump||input.assist||
     actor.hitGap||actor.qi<60||!Number.isFinite(actor.energy))return null;
  if(!(ground&&(neutralMove||guard||floorPolicy?.allowed)||airborne))return null;
  let type=!both&&input.up?"up":air?"down":"ground";
  const j=actor.move?.jumpState;
  // W+L first polls ordinary L if the live source grant exists. No L when
  // S is held (including both vertical directions). Fall back to the original
  // dash lane if the more expensive ghost cannot be entered.
  const dashCost=type==="up"&&(ground&&(floorPolicy?floorPolicy.dashGrant:neutralMove&&!actor.dashUsed)?20:airborne&&j.horizontalAirGrant&&j.jumpTimes>0?30:0)||0,
    paidDash=dashCost>0&&canSpend(actor,dashCost)?dashCost:0,paid=paidDash?pay(actor,paidDash):actor;
  if(!canSpend(paid,80))return null;
  let cost=pay(paid,80),ghostCount=1;
  // Native floor polls ghostStep then ghostJump in the same call. When both
  // directions are held, the latter can spend another independent 60/80;
  // target lists deduplicate, and its upward motion wins before animation.
  if(both&&actor.qi>=120&&canSpend(cost,80)){cost=pay(cost,80);type="up";ghostCount=2;}
  const dir=facing(actor,target),elapsed=Number(animation),jumps=(paidDash===30?0:j?.jumpTimes??2)-Number(type==="up");
  const g=receipt({sourceSymbol:actor.actorSymbol??642,phase:"active",remaining:12-elapsed,steps:elapsed,type,fromFloor:ground,dashCost:paidDash,jumpTimes:jumps,
    ...(floorPolicy?{ghostCount,fromFrame:actor.frame,fromAction:actor.active,fromState:actor.actionState}: {})});
  const base={...casterAssistGauge(cost,animation),ghostStep:g,qi:actor.qi-60*ghostCount,energyCooldown:24-elapsed,facing:dir,active:"ghost-step",isAllowBeHit:false,canBeHit:false,isCross:true,
    defenseActive:false,defenseHiting:false,cachedBodyFrame:null,ichigoDashRecovery:true,footstepFrame:null,attackEvent:null,swingFrame:null};
  if(type==="ground"){
    const fixed=resolveStagePosition({...actor,isFighter:true},{stage,camera:viewCamera(camera)}),a=advanceStockWalkPosition(fixed);
    return {...base,x:a.x,y:a.y,pose:"walk",actionState:floorPolicy?.actionState??20,actionLabel:"走",frame:walk.walkStart+elapsed,vecX:8*dir,vecY:0,
      ...(floorPolicy?{dampingX:0,dampingY:0,isApplyG:actor.isApplyG!==false,ghostChildFrame:2+elapsed}:{})};
  }
  const physical=stepStockJumpPhysics(vertical?.physics?vertical.physics(actor):jumpPhysics(actor),{stage,camera:viewCamera(camera)});
  if(vertical?.requireAir&&!physical.inAir)return null; // native floor callback already preempted the air poll
  if(airborne&&!paidDash&&j.horizontalAirGrant)physical.x+=(Number(!!input.right)-Number(!!input.left))*(vertical?.speed??STOCK_WALK_PROFILES.ichigo.speed)*.5;
  const frames=vertical?.frames??STOCK_JUMP_FRAMES,root=type==="up"?frames.launch:frames.fall;
  const ghostPhysics={...physical,frame:root,facing:dir,vecX:0,vecY:type==="up"?-12:15,dampingX:0,dampingY:type==="up"?.1:0,
    isApplyG:paidDash?false:physical.isApplyG,jumpTimes:jumps};
  return {...base,...project(ghostPhysics),pose:"jump",frame:root,actionLabel:type==="up"?"跳":"落",actionState:paidDash?15:floorPolicy?.actionState??actor.actionState,
    ghostPhysics,ghostChildFrame:vertical?.children(type)===0?0:2+elapsed};
}
