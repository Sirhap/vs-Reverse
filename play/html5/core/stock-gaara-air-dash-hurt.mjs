// Ordinary original #500/#539/#561: a signed ordinary air action can be interrupted by
// real first-form Ichigo J1. Dash F25–34 remains invulnerable; F35–39 is the
// separate source-approved brake range. No reciprocal marker/wall/KO scope.
import {isOriginalKonanEncounter,isOriginalKonanMotion,isOriginalKonanAirJ,isOriginalKonanAirU} from "./original-stock-konan.mjs";
import {isKonanAirJ,retireKonanAirJ} from "./stock-konan-air-j.mjs";
import {isKonanAirU,retireKonanAirU} from "./stock-konan-air-u.mjs";
import {ownsKonanDiveBisha,retireKonanDiveBisha,konanDiveBishaArt} from "./stock-konan-diving-bisha.mjs";
import {isOriginalNejiReactions,isOriginalNejiMotion,isOriginalNejiAir} from "./original-stock-neji.mjs";
import {isOriginalGaaraReactions,isOriginalGaaraMotion,isOriginalGaaraAir} from "./original-stock-gaara.mjs";
import {isGaaraAirDashBrake,interruptGaaraAirDash,isNejiAirDashBrake,interruptNejiAirDash} from "./stock-ground-dash.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction,hasGaaraAirMovementReceipt,retireGaaraAirMovementReceipt,hasNejiAirMovementReceipt,retireNejiAirMovementReceipt,hasKonanAirMovementReceipt,retireKonanAirMovementReceipt} from "./jump-preview-state.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";

import {isGaaraAirJ,retireGaaraAirJ} from "./stock-gaara-air-j.mjs";
import {isGaaraAirU,retireGaaraAirU} from "./stock-gaara-air-u.mjs";
import {isNejiAirJ,retireNejiAirJ} from "./stock-neji-air-j.mjs";
import {isNejiAirU,retireNejiAirU} from "./stock-neji-air-u.mjs";
const profiles=Object.freeze({
 gaara:Object.freeze({id:"gaara",symbol:500,first:1005,last:1012,reactions:isOriginalGaaraReactions,motion:isOriginalGaaraMotion,air:isOriginalGaaraAir,dash:isGaaraAirDashBrake,interruptDash:interruptGaaraAirDash,movement:hasGaaraAirMovementReceipt,retireMove:retireGaaraAirMovementReceipt,j:isGaaraAirJ,u:isGaaraAirU,retireJ:retireGaaraAirJ,retireU:retireGaaraAirU}),
 konan:Object.freeze({id:"konan",symbol:561,first:946,last:953,reactions:isOriginalKonanEncounter,motion:isOriginalKonanMotion,air:p=>isOriginalKonanAirJ(p)||isOriginalKonanAirU(p),dash:()=>false,interruptDash:()=>null,movement:hasKonanAirMovementReceipt,retireMove:retireKonanAirMovementReceipt,j:isKonanAirJ,u:isKonanAirU,retireJ:retireKonanAirJ,retireU:retireKonanAirU}),
 neji:Object.freeze({id:"neji",symbol:539,first:962,last:969,reactions:isOriginalNejiReactions,motion:isOriginalNejiMotion,air:isOriginalNejiAir,dash:isNejiAirDashBrake,interruptDash:interruptNejiAirDash,movement:hasNejiAirMovementReceipt,retireMove:retireNejiAirMovementReceipt,j:isNejiAirJ,u:isNejiAirU,retireJ:retireNejiAirJ,retireU:retireNejiAirU})
});
const hurtOwners=new WeakMap(),resumeOwners=new WeakMap();
// Fresh Mode40 ordinary Neji movement has no actorSymbol until the first authored action.
// Admit that blank only for the existing verified ordinary movement receipt; an explicit
// different shape or a copied movement token must never pass.
const eligible=(e,a,p)=>p.reactions(e.reactions)&&a.id===p.id&&(a.actorSymbol===p.symbol||(p.id==="neji"||p.id==="konan")&&a.actorSymbol==null&&a.active==="move"&&p.motion(e.movement)&&p.movement(a.move))&&a.slot==="p2"&&a.alive&&a.hp>40&&(a.inAir&&!a.grounded||p.id==="konan"&&a.grounded&&!a.inAir&&(["konan-air-j","konan-air-u"].includes(a.active)||ownsKonanDiveBisha(e,a)))&&
 a.cachedBodyFrame===a.frame&&!a.isTouchSide&&a.canBeHit!==false&&a.isAllowBeHit!==false&&!a.hitGap;
function source(e,a,p){
 if(!eligible(e,a,p))return null;
 if(p.id==="konan"&&ownsKonanDiveBisha(e,a)&&a.frame>=(a.konanBisha.kind==="super"?826:888)&&a.frame<914){const pack=konanDiveBishaArt(e,a.konanBisha.kind,a.frame);return {kind:a.konanBisha.kind==="super"?"super-bisha":"air-bisha",clock:a.konanBisha,pack,body:pack.bodyArea(a.frame,a.x,a.y,a.facing)};}
 if(p.dash(e.dash,a)&&a.move?.jumpState?.jumpTimes===0)return {kind:"dash",clock:a.move.jumpState,body:e.dash.body(a)};
 if(a.active==="move"&&p.motion(e.movement)&&p.movement(a.move)&&a.move.actor.frame===a.frame&&a.move.actor.facing===a.facing&&
    a.move.jumpState.fighter===p.id&&a.move.jumpState.frame===a.frame&&a.move.jumpState.inAir)
  return {kind:"jump",clock:a.move.jumpState,body:e.movement.bodyArea(a.frame,a.x,a.y,a.facing)};
 const pack=p.id==="konan"?(a.active==="konan-air-j"?e.konanAirJ:e.konanAirU):e[p.id+"Air"],j=a.active===p.id+"-air-j"&&p.j(pack,a[p.id+"AirJ"]),u=a.active===p.id+"-air-u"&&p.u(pack,a[p.id+"AirU"]),
  clock=j?a[p.id+"AirJ"]:u?a[p.id+"AirU"]:null;
 // Keep simultaneous source tk/tz contacts out of this independent slice.
 if(!p.air(pack)||!clock||clock.frame!==a.frame||clock.facing!==a.facing||(p.id==="konan"?(j?pack.row(a.frame)?.hitId:pack.row(a.frame)?.hits?.length):pack.attackId(a.frame)))return null;
 return {kind:j?"air-j":"air-u",clock,pack,body:pack.bodyArea(a.frame,a.x,a.y,a.facing)};
}
function sampleCounter(p,e,owner,victim,world,{dashOnly=false}={}){
 if(world.mode!==40||world.stage!==XIANSHI_STAGE||!world.animation||owner.id!=="ichigo"||owner.slot!=="p1"||owner.actorSymbol!=null&&owner.actorSymbol!==642||
  !owner.alive||!owner.grounded||owner.inAir||owner.active!=="attack"||owner.actionLabel!=="砍1"||![131,132].includes(owner.frame)||owner.cachedBodyFrame!==owner.frame)return null;
 const s=source(e,victim,p);if(!s||dashOnly&&s.kind!=="dash")return null;
 const body=s.body,mark=readStockFirstJFrame("ichigo",owner.frame)?.attack,
  rect=body&&mark&&stockSecondJIntersection(stockSecondJWorldRect(mark,owner),{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
 return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,[p.id+(s.kind==="dash"?"AirDashCounter":"AirActionCounter")]:true}:null;
}
export const sampleGaaraAirCounter=(...args)=>sampleCounter(profiles.gaara,...args);
export const sampleKonanAirCounter=(...args)=>sampleCounter(profiles.konan,...args);
export const sampleNejiAirCounter=(...args)=>sampleCounter(profiles.neji,...args);
export const sampleGaaraAirDashCounter=(e,owner,victim,world)=>sampleGaaraAirCounter(e,owner,victim,world,{dashOnly:true});
function beginCounter(p,e,a,h){
 const s=source(e,a,p),pack=s?.pack;if(!s||h.kind!=="hit"||h.attacker!=="p1"||h.target!=="p2"||![131,132].includes(h.sourceFrame)||
   h.hitVO!==readStockFirstJHitVO("ichigo")||h.hpBefore!==a.hp||h.hpAfter!==a.hp-40||Math.abs(h.hurtVelocity.x)!==3||h.hurtVelocity.y!==(a.inAir?-3:0))throw TypeError("Expected signed ordinary airborne counter "+p.symbol);
 const {jumpTimes,airHitTimes}=s.clock;
 // Native vertical ghost-up unconditionally decrements jumpTimes. A signed
 // #561 fall may therefore carry a negative (spent) balance until touchFloor.
 if(!Number.isSafeInteger(jumpTimes)||p.id!=="konan"&&jumpTimes<0||jumpTimes>2||!Number.isInteger(airHitTimes)||airHitTimes<0||airHitTimes>1)throw TypeError("Expected source airborne budgets");
 const retired=s.kind==="dash"?p.interruptDash(e.dash,a):null;
 if(s.kind==="jump"&&!p.retireMove(a.move))throw TypeError("Cannot retire unsigned ordinary jump");
 if(s.kind==="air-j"||s.kind==="air-u")p.retireMove(s.clock.baseMove);
 if(s.kind==="air-j"&&!p.retireJ(pack,s.clock)||s.kind==="air-u"&&!p.retireU(pack,s.clock))throw TypeError("Cannot retire unsigned air action");
 if(["air-bisha","super-bisha"].includes(s.kind)&&!retireKonanDiveBisha(e,a))throw TypeError("Cannot retire unsigned Konan dive");
 const token=Object.freeze({jumpTimes,airHitTimes,fromFrame:a.frame,from:s.kind});hurtOwners.set(token,e);
 return {...applyLocalStockHurt(a,h),...(["air-bisha","super-bisha"].includes(s.kind)?{konanBisha:null,konanDiveInterruptedCue:a.frame===898?476:a.frame===887?197:null}:{}),actorSymbol:p.symbol,[p.id+"Dash"]:retired,[p.id+"AirJ"]:null,[p.id+"AirU"]:null,[p.id+"AirInterruptedCue"]:s.kind==="air-j"||s.kind==="air-u"?s.clock.soundFrame:null,[p.id+"AirDashHurt"]:token,jumpTimes,airHitTimes,candidateJ:null,active:"candidate-hurt",frame:p.first,
  qi:Math.min(300,a.qi+h.hitVO.power*.08),airDash:false,isDashing:false,isCross:false,grounded:!a.inAir,canBeHit:false,isAllowBeHit:false,
  isFighter:true,isAlive:true,isApplyG:true,gravityEnabled:true,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0};
}
export const beginGaaraAirCounter=(...args)=>beginCounter(profiles.gaara,...args);
export const beginKonanAirCounter=(...args)=>beginCounter(profiles.konan,...args);
export const beginNejiAirCounter=(...args)=>beginCounter(profiles.neji,...args);
export function beginGaaraAirDashCounter(e,a,h){
 if(source(e,a,profiles.gaara)?.kind!=="dash")throw TypeError("Expected signed ordinary #500 dash brake counter");
 return beginGaaraAirCounter(e,a,h);
}
function stepHurt(p,e,a,{mode,stage,camera,animation,tick,speedPlus=.5}){
 const key=p.id+"AirDashHurt",state=a[key],resumeKey=key+"Resume";
 if(mode!==40||stage!==XIANSHI_STAGE||a.id!==p.id||a.actorSymbol!==p.symbol||a.slot!=="p2"||a.active!=="candidate-hurt"||hurtOwners.get(state)!==e)return null;
 const sc={zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect};
 const n=stepStockJumpPhysics(createStockJump(p.id,{...a,[p.id+"AirInterruptedCue"]:null,...(p.id==="konan"?{konanDiveInterruptedCue:null}:{}),jumpTimes:state.jumpTimes,airHitTimes:state.airHitTimes}),{stage,camera:sc,speedPlus,actorSpeedPlus:speedPlus});
 const age=a.hurtAge+Number(animation),gap=Math.max(0,4-age),frame=p.first+Math.min(p.last-p.first,age);
 if(age<=a.hurtHold)return {...n,hurtAge:age,grounded:!n.inAir,frame,cachedBodyFrame:animation?frame:a.cachedBodyFrame,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 const {jumpTimes,from}=state,resume=Object.freeze({});hurtOwners.delete(state);resumeOwners.set(resume,e);
 const out={...n,[key]:null,[resumeKey]:resume,active:"move",actionState:0,justDefenseFrames:6,hitGap:0,canBeHit:false,isAllowBeHit:false};
 const walk=createStockWalk(p.id,n);
 if(n.inAir){
  const move=resumeJumpFromAction(createJumpPreviewState(walk),n,tick,{fromFrame:p.last,jumpTimes,event:p.id+(from==="dash"?"-dash-hurt-resume":"-air-hurt-resume")});
  return {...out,...move.actor,move,actionLabel:"落",grounded:false,cachedBodyFrame:null};
 }
 return {...out,...walk,move:createJumpPreviewState(walk),grounded:true,jumpTimes:2,airHitTimes:1,actionLabel:"站立",idleFrame:2,childFrame:0,cachedBodyFrame:null};
}
export const stepGaaraAirDashHurt=(...args)=>stepHurt(profiles.gaara,...args);
export const stepKonanAirHurt=(...args)=>stepHurt(profiles.konan,...args);
export const stepNejiAirDashHurt=(...args)=>stepHurt(profiles.neji,...args);
function releaseResume(p,e,a,animation){
 const key=p.id+"AirDashHurtResume",r=a[key];
 if(!animation||resumeOwners.get(r)!==e)return a;
 resumeOwners.delete(r);return {...a,[key]:null,canBeHit:true,isAllowBeHit:true};
}
export const releaseGaaraAirDashHurtResume=(...args)=>releaseResume(profiles.gaara,...args);
export const releaseKonanAirHurtResume=(...args)=>releaseResume(profiles.konan,...args);
export const releaseNejiAirDashHurtResume=(...args)=>releaseResume(profiles.neji,...args);
