// BVN 3.3 first-form ground 瞬步: a one-seat, main-floor action.
// FighterMcCtrler.doDash/dash/dashStop/idle, FighterMC.goFrame/renderAnimate,
// FighterMain.renderEnergy, BaseGameSprite.renderVelocity and signed F34–49.
import {createStockWalk,advanceStockWalkPosition,STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {readRenjiGroundDashEntry} from "./stock-renji-ground-dash-entry.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {createJumpPreviewState,resumeJumpAfterDash,hasSasukeAirDashGrant} from "./jump-preview-state.mjs";
import {resolveXianshiStage,XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";

import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
const freeze=Object.freeze,empty=freeze([]);
export const STOCK_GROUND_DASH=freeze({
  ichigo:freeze({seat:1,entry:34,launch:35,stop:46,idle:49,speed:STOCK_WALK_PROFILES.ichigo.speed}),
  naruto:freeze({seat:2,entry:34,launch:35,stop:44,idle:49,speed:STOCK_WALK_PROFILES.naruto.speed}),
});
const renjiAirProfile=freeze({seat:2,entry:31,launch:32,stop:43,idle:46,speed:STOCK_WALK_PROFILES.renji.speed,multiplier:2.3});
const birth=seat=>seat===1?XIANSHI_STAGE.p1pos:XIANSHI_STAGE.p2pos;
const near=(a,b)=>Math.abs(a-b)<1e-8;
const mainFloor=a=>a.alive===true&&a.grounded===true&&a.y===XIANSHI_STAGE.playerBottom&&
  a.vecY===0&&!a.isTouchSide&&!a.platformContact;
const warmAnchor=(a,seat,x=birth(seat).x)=>a.slot===`p${seat}`&&(x===null||near(a.x,x))&&mainFloor(a)&&
  a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.cachedBodyFrame===1&&a.actionState===0&&a.vecX===0&&
  !a.move?.jumpState&&!a.hitGap;
const direction=(actor,sample)=>Number(sample.right===true)-Number(sample.left===true)||actor.facing;
const event=(type,frame,a,seat)=>freeze({type,frame,x:a.x,y:a.y,facing:a.facing,seat,...(a.airDash?{airborne:true}:{})});
const phase=(frame,p)=>frame===p.entry?"startup":frame<p.stop?"motion":frame<p.idle?"brake":"idle";
const stageCamera=c=>({zoom:c.zoom,autoZoomMin:1,screenRect:c.targetRect});

// FighterMain.hasEnergy(cost,true) permits one overdraft, not a cooldown lock.
// A balance of exactly zero after paying is not an overdraft.
function canSpend(actor,cost){return actor.energy>=cost||!actor.energyOverLoad;}
function spend(actor,cost){
  const balance=actor.energy-cost;
  return {energy:Math.max(0,balance),energyOverLoad:actor.energyOverLoad||balance<0,energyCooldown:24};
}

function result(actor,d,events=empty){
  return freeze({actor,dash:freeze({seat:d.seat,fighter:actor.id,frame:d.frame,phase:d.phase,
    events:events===empty?empty:freeze(events)})});
}

function advanceTimeline(a,context,events,p){
  if(!context.animation)return result(a,{seat:p.seat,frame:a.frame,phase:phase(a.frame,p)},events);
  // renderEnergy precedes the fighter timeline (including F49 idle).
  a=stepStockGuardEnergyAnimation(a);
  const frame=a.frame+1;
  const cachedBodyFrame=a.dashCrossProof?frame:null;
  if(frame===p.launch){
    a={...a,frame,cachedBodyFrame,vecX:a.facing*p.speed*(p.multiplier??2.5),dampingX:0,
      isDashing:true,isCross:true,canBeHit:false,isAllowBeHit:false,gravityEnabled:false,isApplyG:false};
    events.push(event("dash-launch",frame,a,p.seat));
  }else if(frame===p.stop){
    a={...a,frame,cachedBodyFrame,dampingX:Math.abs(a.vecX)*.5,actionState:0,
      isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true};
    events.push(event("dash-stop",frame,a,p.seat));
  }else if(frame===p.idle&&a.airDash){
    const physics={...a.move.jumpState,x:a.x,y:a.y,inAir:a.inAir,isTouchBottom:a.isTouchBottom,
      platformContact:a.platformContact, isTouchSide:a.isTouchSide,facing:a.facing};
    const move=resumeJumpAfterDash(a.move,physics,context.tick);
    events.push(event("dash-idle",frame,a,p.seat));
    a={...a,...move.actor,move,airDash:false,active:"move",actionState:0,actionLabel:"落",
      cachedBodyFrame:move.actor.frame,grounded:!move.actor.inAir,isDashing:false,isCross:false,
      canBeHit:true,isAllowBeHit:true,isApplyG:true,gravityEnabled:true,attackEvent:null};
  }else if(frame===p.idle){
    // F49 executes idle and returns actual rendered F1 in this same wall.
    // Build the walk/K projection at the current physical anchor, never birth.
    const idle={...createStockWalk(a.id,{x:a.x,y:a.y,facing:a.facing}),idleFacingTicks:1};
    a={...a,...idle,active:"move",move:createJumpPreviewState(idle),cachedBodyFrame:1,idleFrame:3,
      actionState:0,actionLabel:"站立",grounded:true,isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,
      gravityEnabled:true,isApplyG:true,dampingX:0,dampingY:0,justDefenseFrames:6,attackEvent:null};
    events.push(event("dash-idle",frame,a,p.seat));
  }else a={...a,frame,cachedBodyFrame};
  return result(a,{seat:p.seat,frame,phase:phase(frame,p)},events);
}

/** Use only through an authenticated training owner (or explicit unsigned
 * kernel fixture). Null returns control to the original local actor. */
export function stepStockGroundDash(actor,opponent,sample,context,{seat,cross=false,airOnly=false}={}){
  return stepDash(actor,opponent,sample,context,{seat,cross,airOnly},actor.id==="renji"&&airOnly?renjiAirProfile:STOCK_GROUND_DASH[actor.id]);
}
// #696 warm main-floor opener only. Keep candidate authorization outside the
// generic kernel: an unsigned caller cannot select a Renji ground profile.
export function stepStockRenjiGroundDash(pack,actor,opponent,input,c){
  if(!isOriginalArcadeCandidateDash(pack,"renji")||actor.id!=="renji"||actor.actorSymbol!=null&&actor.actorSymbol!==696||c.mode!==40||c.stage!==XIANSHI_STAGE||actor.move?.jumpState)return null;
  const from=readRenjiGroundDashEntry(actor);
  return stepDash(actor,opponent,input,c,{seat:2,cross:true,airOnly:false,from},renjiAirProfile);
}
function stepDash(actor,opponent,sample,context,{seat,cross,airOnly,from=null},p){
  const nearProof=cross===true;
  if(!p||p.seat!==seat||actor.slot!==`p${seat}`)return null;
  if(actor.active==="dash"){
    // Stage resolution and spending the OLD vector precede damping and the
    // new frame script. Until the stop frame damping is exactly zero.
    const fixed=resolveXianshiStage({...actor,isFighter:true},{camera:stageCamera(context.camera)});
    const moved=advanceStockWalkPosition(fixed);
    const vecX=Math.sign(moved.vecX)*Math.max(0,Math.abs(moved.vecX)-moved.dampingX);
    const step=advanceTimeline({...moved,vecX,grounded:!moved.inAir,swingFrame:null},context,[],p);
    if(!nearProof)return step;
    const camera=context.camera;
    const wallStep=freeze({clampedX:fixed.x,touched:fixed.isTouchSide===true,zoom:camera.zoom,
      viewLeft:camera.targetRect.x,viewWidth:camera.targetRect.width});
    return freeze({actor:step.actor,dash:freeze({...step.dash,wallStep})});
  }
  // Source renderJumpAnimate enables the same 瞬步 timeline as the ground action.
  // The world spends the previous jump velocity before doDashAir zeroes it.
  const jump=actor.move?.jumpState;
  if(actor.active==="move"&&jump?.horizontalAirGrant&&jump.jumpTimes>0&&
      context.actionEnabled!==false&&sample.dash&&!sample.down&&!sample.jump&&!sample.attack&&!sample.assist&&
      canSpend(actor,30)){
    const physics=stepStockJumpPhysics({...jump,x:actor.x,y:actor.y},{camera:stageCamera(context.camera)});
    if(physics.inAir){
      const a={...actor,x:physics.x,y:physics.y,inAir:true,grounded:false,isTouchBottom:false,
        platformContact:physics.platformContact,isTouchSide:physics.isTouchSide,airDash:true,
        move:{...actor.move,jumpState:{...physics,jumpTimes:0}},active:"dash",pose:"dash",
        frame:p.entry,cachedBodyFrame:null,actionState:15,actionLabel:"瞬步",attackEvent:null,swingFrame:null,
        vecX:0,vecY:0,dampingX:0,dampingY:0,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,
        gravityEnabled:false,isApplyG:false,...spend(actor,30),dashCrossProof:airOnly};
      return advanceTimeline(a,context,[event("dash-enter",p.entry,a,seat)],p);
    }
  }
  if(airOnly||actor.dashUsed||context.actionEnabled===false||sample.dash!==true||sample.down||sample.up||
     sample.attack||sample.jump||sample.assist||!canSpend(actor,20)||
     !(from?mainFloor(actor)&&!actor.hitGap:warmAnchor(actor,seat,null))||!warmAnchor(opponent,3-seat,nearProof?null:undefined)||
     (nearProof&&(seat!==2||opponent.id!=="ichigo")))return null;
  // Signed walk/attack cancels pay the previous velocity once before
  // doAction zeroes both axes. Ordinary warmed stand has no old vector.
  const prior=from?advanceStockWalkPosition(resolveXianshiStage({...actor,isFighter:true},{camera:stageCamera(context.camera)})):actor;
  const a={...prior,...(from?{candidateJ:null,renjiDirectionJ:null,renjiGroundU:null,renjiDashFrom:from}:actor.id==="renji"?{renjiDashFrom:"stand"}:{}),active:"dash",pose:"dash",frame:p.entry,cachedBodyFrame:null,
    facing:direction(actor,sample),actionState:15,actionLabel:"瞬步",attackEvent:null,swingFrame:null,
    vecX:0,vecY:0,dampingX:0,dampingY:0,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,
    gravityEnabled:false,isApplyG:false,...spend(actor,20),dashUsed:true,dashCrossProof:nearProof};
  return advanceTimeline(a,context,[event("dash-enter",p.entry,a,seat)],p);
}

const signedSasukeDash=new WeakSet();
export const isSasukeAirDashReceipt=r=>signedSasukeDash.has(r);
// Same movement controller, using #548's own F32/33/44/47 and 8*2.3,
// never #966/#602 or the standing dust clip. No new textures or audio.
export function stepSasukeAirDash(entry,a,b,input,c){
  const pack=entry?.dash;
  if(!isOriginalArcadeCandidateDash(pack,"sasuke")||!isOriginalAirDashClip(entry.airDashFx)||
    c.mode!==40||c.stage!==XIANSHI_STAGE||a.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||a.slot!=="p2"||!a.alive||
    !Number.isFinite(a.energy)||a.active==="dash"&&!isSasukeAirDashReceipt(a.sasukeDash)||
    a.active!=="dash"&&(!hasSasukeAirDashGrant(a.move)||input.skill||input.super))return null;
  const s=stepDash(a,b,input,c,{seat:2,airOnly:true},{seat:2,entry:pack.first,launch:pack.launch,stop:pack.brake,idle:pack.idle,speed:8,multiplier:2.3});
  if(!s)return null;
  signedSasukeDash.add(s.dash);
  return {...s.actor,sasukeDash:s.dash};
}
