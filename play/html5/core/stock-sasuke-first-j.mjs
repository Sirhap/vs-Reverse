// Source Sasuke F2/#548, 佐助_1 F165/F169/F175/F178.
// J1 and signed J2/J3 continuation; later actions are handoffs only; no fight authority.
import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {hasSasukeAirUGroundJGrant} from "./stock-sasuke-air-u.mjs";
import {STOCK_WALK_SPEED_PLUS,STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {isOriginalSasukeSecondJ} from "./original-stock-sasuke-second-j.mjs";
import {isOriginalSasukeThirdJ} from "./original-stock-sasuke-third-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";

const speed=STOCK_WALK_PROFILES.sasuke.speed;
const bodyMatrix=[21529,89026,-216,-638], hitMatrix=[47161,44850,-35,-243];
function marker([a,d,x,y]){
  // F2 parent (65536,0,0,65582,-11,-454), child #6 -> shape #5 [[0,1319],[0,810]].
  return Object.freeze({x:(-11+x)/20,y:(-454+65582*y/65536)/20,
    width:a*1319/65536/20,height:65582*d*810/65536**2/20});
}
const body=marker(bodyMatrix),attack=marker(hitMatrix);
const hitVO=Object.freeze({id:"k1",power:20,hitType:2,hitx:4,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const hit2=Object.freeze({...hitVO,id:"k2",power:30,hitx:6,hurtTime:500});
const attack2=marker([39935,62339,103,-271]),attack2b=marker([38954,55108,98,-221]);
const hit3=Object.freeze({...hitVO,id:"k3",power:80,hitType:6,hitx:8,hurtTime:500});
const attack3=marker([63843,63424,-87,-504]);
const active=new WeakSet();
function own(obj){active.add(obj);return Object.freeze(obj);}
export function enterSasukeFirstJ(walk,input,{grounded,alive,enabled=true,preempted=false,fromWalk=false,airU=null,jumpMove=null}={}){
  const landing=hasSasukeAirUGroundJGrant(airU)&&walk?.frame===airU.frame&&walk.actionLabel==="跳招3"&&walk.facing===airU.facing;
  const floorJ=hasJumpLandingAttack(jumpMove)&&walk.move===jumpMove&&jumpMove.actor.id==="sasuke"&&walk.frame===jumpMove.actor.frame&&walk.facing===jumpMove.actor.facing&&walk.pose==="jump";
 const moving=fromWalk&&walk?.pose==="walk"&&Number.isInteger(walk.frame)&&walk.frame>=10&&walk.frame<23&&walk.vecX===speed*walk.facing;
  if(!enabled||grounded!==true||alive!==true||preempted||walk?.id!=="sasuke"||
     (walk.actorSymbol!==undefined&&walk.actorSymbol!==548)||!moving&&!landing&&!floorJ&&(walk.frame!==1||walk.pose!=="idle"||walk.vecX!==0)||
     ![1,-1].includes(walk.facing)||![walk.x,walk.y].every(Number.isFinite)||walk.vecY!==0||
     input?.attack!==true||["up","down","left","right","jump","dash","skill","super","assist"].some(k=>input[k]))return null;
  return own({id:"sasuke",actorSymbol:548,frame:161,pose:"attack",actionLabel:"砍1",actionState:10,
    x:walk.x,y:walk.y,facing:walk.facing,vecX:0,vecY:0,dampingX:0,soundId:null});
}
export const ownsStockSasukeJ3=s=>active.has(s)&&s.actionLabel==="砍3"&&s.frame>=224&&s.frame<247;
export const ownsStockSasukeJ2=s=>active.has(s)&&s.actionLabel==="砍2"&&s.frame>=187&&s.frame<213;
export const readSasukeJ2HitWindow=s=>ownsStockSasukeJ2(s)?s.frame===192||s.frame===193?192:s.frame===198||s.frame===199?198:null:null;
const followJ=Object.freeze({label:"砍2",frame:187,state:10,qiCost:0});
const followI=Object.freeze({label:"必杀",frame:538,state:12,qiCost:100});
// Called on the pre-animation sampled frame. Insufficient I does not consume J.
export function readSasukeFirstJCancel(s,input={},qi=0){
  if(!active.has(s)||s.actionLabel!=="砍1"||s.frame<169||s.frame>=175||input.up||input.down)return null;
  if(input.super===true&&Number.isFinite(qi)&&qi>=100)return followI;
  return input.attack===true&&!input.jump?followJ:null;
}
// Original F203 setBishaSUPER is cleared by F210 endAct; never accept a copied clock.
export const hasSasukeJ2SuperGrant=s=>active.has(s)&&s.actionLabel==="砍2"&&s.frame>=203&&s.frame<210;
// Source F233 grants setSkill1 through F239; F240 endAct clears it.
export const hasSasukeJ3DownJGrant=s=>active.has(s)&&s.actionLabel==="砍3"&&s.frame>=233&&s.frame<240;
export function stepSasukeFirstJ(prior,{animation=false,worldRan=true,constrainedX,input={},qi=0,chainPack=null,j3Pack=null}={}){
  if(!active.has(prior))throw new TypeError("Expected live Sasuke J1");
  if(!worldRan)return prior;
  if(constrainedX!==undefined&&!Number.isFinite(constrainedX))throw new TypeError("invalid stage clamp");
  const x=(constrainedX??prior.x)+prior.vecX*STOCK_WALK_SPEED_PLUS;
  let vecX=Math.sign(prior.vecX)*Math.max(0,Math.abs(prior.vecX)-prior.dampingX);
  if(prior.actionLabel==="砍3"){
    if(!isOriginalSasukeThirdJ(j3Pack))throw TypeError("Expected signed Sasuke J3 pack");
    const frame=prior.frame+Number(animation);
    if(frame===247)return Object.freeze({...prior,frame:1,pose:"idle",actionLabel:"站立",actionState:0,
      x,vecX:0,dampingX:0,soundId:null,idleFacingTicks:1,footstepFrame:null});
    const lunge=animation&&frame===227;
    return own({...prior,x,frame,vecX:lunge?speed*2*prior.facing:vecX,dampingX:lunge?speed*.2:prior.dampingX,
      actionState:frame>=240?40:10,soundId:animation?({228:115,229:118}[frame]??null):null});
  }
  if(prior.actionLabel==="砍2"){
    if(!isOriginalSasukeSecondJ(chainPack))throw TypeError("Expected signed Sasuke J2 pack");
    if(isOriginalSasukeThirdJ(j3Pack)&&prior.frame>=203&&prior.frame<210&&input.attack===true&&
       !input.up&&!input.down&&!input.jump&&!input.super&&!input.skill)return own({...prior,x,
      frame:224+Number(animation),actionLabel:"砍3",actionState:10,vecX:0,dampingX:0,soundId:null});
    const frame=prior.frame+Number(animation);
    if(frame===213)return Object.freeze({...prior,frame:1,pose:"idle",actionLabel:"站立",actionState:0,
      x,vecX:0,dampingX:0,soundId:null,idleFacingTicks:1,footstepFrame:null});
    const lunge=animation&&frame===190,brake=animation&&frame===199;
    return own({...prior,x,frame,vecX:lunge?speed*prior.facing:vecX,dampingX:brake?speed*.1:prior.dampingX,
      actionState:frame>=210?40:10,soundId:animation?({188:50,189:53,194:50,195:53}[frame]??null):null});
  }
  const follow=readSasukeFirstJCancel(prior,input,qi);
  if(follow===followJ&&isOriginalSasukeSecondJ(chainPack))return own({...prior,x,frame:187+Number(animation),
    actionLabel:"砍2",actionState:10,vecX:0,dampingX:0,soundId:animation?50:null});
  if(follow)return Object.freeze({...prior,x,vecX:0,dampingX:0,pose:"handoff",actionLabel:follow.label,
    actionState:follow.state,frame:follow.frame,soundId:null,qiCost:follow.qiCost});
  const frame=prior.frame+(animation?1:0);
  if(frame===178)return Object.freeze({...prior,frame:1,pose:"idle",actionLabel:"站立",actionState:0,
    x,vecX:0,dampingX:0,soundId:null,idleFacingTicks:1,footstepFrame:null});
  const lunge=animation&&frame===165;
  if(lunge)vecX=speed*1.2*prior.facing;
  return own({...prior,x,frame,vecX,dampingX:lunge?speed*.12:prior.dampingX,
    actionState:frame>=175?40:10,soundId:animation?(frame===164?50:frame===165?53:null):null});
}
// Geometric intersection of active k1atm and a warm, standing base Ichigo body;
// not an HP transaction. Host controls hitGap, guard/steel/trades, hitstop and damage.
export function readSasukeFirstJGeometry(s){
  return active.has(s)?{body:stockSecondJWorldRect(body,s),
    attack:s.actionLabel==="砍3"?(s.frame>=230&&s.frame<=232?stockSecondJWorldRect(attack3,s):null):s.actionLabel==="砍2"?(readSasukeJ2HitWindow(s)===192?stockSecondJWorldRect(attack2,s):
      readSasukeJ2HitWindow(s)===198?stockSecondJWorldRect(attack2b,s):null):
      s.frame>=167&&s.frame<=169?stockSecondJWorldRect(attack,s):null}:null;
}
export function sampleSasukeFirstJContact(s,target,{animationTick,opposingPair}={}){
  if(s?.actionLabel!=="砍1"||animationTick!==true||opposingPair!==true||target?.fighterId!=="ichigo"||target.actorSymbol!==642||
     target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立"||
     target.grounded!==true||target.alive!==true)return null;
  const rect=stockSecondJIntersection(readSasukeFirstJGeometry(s)?.attack,
    stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
  return rect?Object.freeze({frame:s.frame,hitVO,rect}):null;
}

export function readSasukeFirstJHit(s,targetBody){const rect=stockSecondJIntersection(readSasukeFirstJGeometry(s)?.attack,targetBody);return rect?Object.freeze({rect,hitVO:s.actionLabel==="砍3"?hit3:s.actionLabel==="砍2"?hit2:hitVO}):null;}

// Original F203 setSkill2 through F209; F210 endAct clears it.
export const hasSasukeJ2UpJGrant=s=>active.has(s)&&s.actionLabel==="砍2"&&s.frame>=203&&s.frame<210;

// Original J2 F203 also grants zhao1 through F209.
export const hasSasukeJ2GroundUGrant=s=>active.has(s)&&s.actionLabel==="砍2"&&s.frame>=203&&s.frame<210;
