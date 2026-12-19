// Private ordinary counterexample: Naruto's real first-form 砍1 against a
// planted Gigai Rukia. No counterattack, live player Rukia, guard, fly or KO.
import {createStockWalk} from "./stock-walk.mjs";
import {readNarutoJ1Action,enterNarutoJ1Action,advanceNarutoJ1Position,advanceNarutoJ1Action,STOCK_NARUTO_J1_CUES}
  from "./stock-naruto-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {STOCK_RUKIA_WALK} from "./stock-rukia-walk.mjs";
import {XIANSHI_STAGE,constrainStagePosition} from "./xianshi-stage.mjs";

const stage=XIANSHI_STAGE;
const standing=Object.freeze({x:STOCK_RUKIA_WALK.bounds.x,y:STOCK_RUKIA_WALK.bounds.y,
  width:STOCK_RUKIA_WALK.bounds.w,height:STOCK_RUKIA_WALK.bounds.h});
export const STOCK_NARUTO_J_RUKIA_HURT=Object.freeze({
  victimSymbol:499,attackerSymbol:737,sourceContactFrame:132,nearGap:46,
  hitVO:Object.freeze({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false}),
  hurt:Object.freeze({entry:854,firstWarm:855,last:861,hold:12,resumeCallback:13,gap:4,dampingX:.1,dampingY:.5,
    body:Object.freeze({...standing,x:-77/20})}),
  effect:STOCK_NARUTO_J1_CUES.hit,
});
const J=STOCK_NARUTO_J_RUKIA_HURT,H=J.hurt;
const labs=new WeakSet(),attacks=new WeakSet(),receipts=new WeakSet();
function own(set,data){const value=Object.freeze(data);set.add(value);return value;}

export function createStockNarutoJRukiaHurt({range, idleChildFrame=1}={}){
  if(range!=="near"&&range!=="far")throw new RangeError("Expected fixed near or far practice position");
  if(!Number.isInteger(idleChildFrame)||idleChildFrame<1||idleChildFrame>16)throw new RangeError("Invalid idle child frame");
  const y=stage.playerBottom;
  const target=Object.freeze({id:"rukia",x:stage.p1pos.x,y,facing:1,frame:1,idleChildFrame,cachedBodyFrame:null,
    pose:"idle",actionState:0,actionLabel:"站立",hp:1000,vecX:0,vecY:0,hitGap:0,canBeHit:true,
    alive:true,grounded:true,justHurtResume:false});
  const source=createStockWalk("naruto",{x:range==="near"?target.x+J.nearGap:stage.p2pos.x,y,facing:-1});
  const attacker=Object.freeze({...source,alive:true,inAir:false,actionState:0,actionLabel:"站立"});
  return own(labs,{range,attacker,target,tick:0,freeze:0,used:false});
}

export function isStockNarutoJRukiaHurtReceipt(receipt){return receipts.has(receipt);}

export function readStockNarutoJRukiaBody(state){
  if(!labs.has(state))throw new TypeError("Expected owned reciprocal practice");
  const t=state.target;
  if(t.cachedBodyFrame!==t.frame)return null;
  return stockSecondJWorldRect(t.pose==="hurt"?H.body:standing,t);
}

function contact(attacker,target,animation){
  if(!attacks.has(attacker)||attacker.frame!==J.sourceContactFrame||animation!==true||
     target.pose!=="idle"||target.frame!==1||target.cachedBodyFrame!==1||!target.canBeHit||
     target.hitGap!==0||target.hp<=J.hitVO.power)return null;
  const box=readStockFirstJFrame("naruto",attacker.frame).attack;
  const hitRect=stockSecondJIntersection(stockSecondJWorldRect(box,attacker),stockSecondJWorldRect(standing,target));
  if(!hitRect)return null;
  return Object.freeze({hitVO:J.hitVO,hitType:J.hitVO.hitType,sourceFrame:attacker.frame,
    hitRect,hitCenter:Object.freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hpBefore:target.hp,hpAfter:target.hp-J.hitVO.power,hpLost:J.hitVO.power,
    hurtVelocity:Object.freeze({x:J.hitVO.hitx*attacker.facing,y:0}),effect:J.effect});
}

function advanceTarget(prior,animation,camera){
  if(prior.pose!=="hurt"){
    if(!animation)return prior;
    return Object.freeze({...prior,cachedBodyFrame:1,canBeHit:true,justHurtResume:false,
      idleChildFrame:prior.idleChildFrame%16+1});
  }
  const constrained=constrainStagePosition(stage,{...prior,isFighter:true},camera);
  const x=constrained.x+prior.vecX*.5;
  const vecX=Math.sign(prior.vecX)*Math.max(0,Math.abs(prior.vecX)-H.dampingX);
  if(!animation)return Object.freeze({...prior,x,vecX});
  const hurtAge=prior.hurtAge+1;
  if(hurtAge===H.resumeCallback)return Object.freeze({...prior,x,vecX:0,pose:"idle",actionState:0,actionLabel:"站立",
    frame:1,cachedBodyFrame:1,idleChildFrame:1,hitGap:0,canBeHit:false,justHurtResume:true,hurtAge});
  const frame=H.entry+Math.min(7,hurtAge),hitGap=Math.max(0,H.gap-hurtAge);
  return Object.freeze({...prior,x,vecX,frame,cachedBodyFrame:frame,hitGap,canBeHit:hitGap===0,hurtAge});
}

/** Real original Naruto action admission/callbacks drive the sole strike. */
export function stepStockNarutoJRukiaHurt(prior,held={}, {animation=false,worldRan=true,enabled=true,camera}={}){
  if(!labs.has(prior))throw new TypeError("Expected owned reciprocal practice");
  let {attacker,target,freeze,used}=prior;
  if(worldRan&&freeze>0)freeze--;
  const stopped=!worldRan||freeze>0;
  let hit=null,swingSoundId=null,admitted=false;
  if(!stopped){
    const oldTarget=target;
    target=advanceTarget(target,animation,camera);
    if(!used&&held.attack===true&&!["left","right","up","down","jump","dash","skill","super","assist"].some(key=>held[key])&&
      readNarutoJ1Action(attacker,held,{enabled,grounded:true,alive:true})==="砍1"){
      attacker=own(attacks,enterNarutoJ1Action(attacker));
      admitted=used=true;
    }
    if(attacks.has(attacker)&&attacker.pose==="attack"){
      const clamped=constrainStagePosition(stage,{...attacker,isFighter:true},camera).x;
      attacker=own(attacks,advanceNarutoJ1Action(advanceNarutoJ1Position({...attacker,x:clamped}),{animation}));
      swingSoundId=attacker.swingSoundId??null;
      if(oldTarget.pose==="idle")hit=contact(attacker,target,animation);
      if(hit){
        freeze=hit.effect.defaultFreezeCounter;
        target=Object.freeze({...target,pose:"hurt",actionLabel:"被打",actionState:21,frame:H.entry,
          cachedBodyFrame:null,idleChildFrame:null,hp:hit.hpAfter,hurtAge:0,hitGap:H.gap,canBeHit:false,
          vecX:hit.hurtVelocity.x,vecY:hit.hurtVelocity.y});
      }
    }
  }
  const state=own(labs,{range:prior.range,attacker,target,freeze,used,tick:prior.tick+1});
  const receipt=own(receipts,{type:"stock-naruto-j-rukia-hurt",tick:state.tick,admitted,worldRan:!stopped,freeze,
    attackerFrame:attacker.frame,attackerX:attacker.x,targetFrame:target.frame,targetX:target.x,
    targetHp:target.hp,hurtAge:target.hurtAge??null,hitGap:target.hitGap,canBeHit:target.canBeHit,
    cachedBodyFrame:target.cachedBodyFrame,swingSoundId,contact:hit});
  return Object.freeze({state,receipt});
}
