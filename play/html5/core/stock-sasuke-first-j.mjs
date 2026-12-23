// Source Sasuke F2/#548, 佐助_1 F165/F169/F175/F178.
// Isolated neutral J1 from idle. Later actions are handoffs only; no fight authority.
import {STOCK_WALK_SPEED_PLUS,STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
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
const active=new WeakSet();
function own(obj){active.add(obj);return Object.freeze(obj);}
export function enterSasukeFirstJ(walk,input,{grounded,alive,enabled=true,preempted=false,fromWalk=false}={}){
  const moving=fromWalk&&walk?.pose==="walk"&&Number.isInteger(walk.frame)&&walk.frame>=10&&walk.frame<23&&walk.vecX===speed*walk.facing;
  if(!enabled||grounded!==true||alive!==true||preempted||walk?.id!=="sasuke"||
     (walk.actorSymbol!==undefined&&walk.actorSymbol!==548)||!moving&&(walk.frame!==1||walk.pose!=="idle"||walk.vecX!==0)||
     ![1,-1].includes(walk.facing)||![walk.x,walk.y].every(Number.isFinite)||walk.vecY!==0||
     input?.attack!==true||["up","down","left","right","jump","dash","skill","super","assist"].some(k=>input[k]))return null;
  return own({id:"sasuke",actorSymbol:548,frame:161,pose:"attack",actionLabel:"砍1",actionState:10,
    x:walk.x,y:walk.y,facing:walk.facing,vecX:0,vecY:0,dampingX:0,soundId:null});
}
const followJ=Object.freeze({label:"砍2",frame:187,state:10,qiCost:0});
const followI=Object.freeze({label:"必杀",frame:538,state:12,qiCost:100});
// Called on the pre-animation sampled frame. Insufficient I does not consume J.
export function readSasukeFirstJCancel(s,input={},qi=0){
  if(!active.has(s)||s.frame<169||s.frame>=175||input.up||input.down)return null;
  if(input.super===true&&Number.isFinite(qi)&&qi>=100)return followI;
  return input.attack===true&&!input.jump?followJ:null;
}
export function stepSasukeFirstJ(prior,{animation=false,worldRan=true,constrainedX,input={},qi=0}={}){
  if(!active.has(prior))throw new TypeError("Expected live Sasuke J1");
  if(!worldRan)return prior;
  if(constrainedX!==undefined&&!Number.isFinite(constrainedX))throw new TypeError("invalid stage clamp");
  const x=(constrainedX??prior.x)+prior.vecX*STOCK_WALK_SPEED_PLUS;
  let vecX=Math.sign(prior.vecX)*Math.max(0,Math.abs(prior.vecX)-prior.dampingX);
  const follow=readSasukeFirstJCancel(prior,input,qi);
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
    attack:s.frame>=167&&s.frame<=169?stockSecondJWorldRect(attack,s):null}:null;
}
export function sampleSasukeFirstJContact(s,target,{animationTick,opposingPair}={}){
  if(animationTick!==true||opposingPair!==true||target?.fighterId!=="ichigo"||target.actorSymbol!==642||
     target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立"||
     target.grounded!==true||target.alive!==true)return null;
  const rect=stockSecondJIntersection(readSasukeFirstJGeometry(s)?.attack,
    stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
  return rect?Object.freeze({frame:s.frame,hitVO,rect}):null;
}

export function readSasukeFirstJHit(s,targetBody){const rect=stockSecondJIntersection(readSasukeFirstJGeometry(s)?.attack,targetBody);return rect?Object.freeze({rect,hitVO}):null;}
