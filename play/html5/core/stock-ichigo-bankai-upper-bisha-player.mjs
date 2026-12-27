import {resolveBankaiBishaGuard} from "./stock-ichigo-bankai-bisha-guard.mjs";
import {stockGuardRearHit} from "./stock-guard.mjs";
import {enterIchigoWanjieUpperBisha,stepIchigoWanjieUpperBisha,isIchigoWanjieUpperBisha,readIchigoWanjieUpperBishaHitVO,bindBankaiUpperBishaHit} from "./stock-ichigo-wanjie-upper-bisha.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {neutralActor,applyLocalStockHurt} from "./local-duel-actors.mjs";
import {readIchigoProjectileTargetBody} from "./stock-ichigo-up-u.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
import {beginStockNarutoBankaiAirUFly} from "./stock-naruto-ground-u-fly.mjs";
const F=Object.freeze;
const sync=(a,s,n,animation,entry=false)=>({...a,...n,bankaiUpperBisha:s,bankaiJ:null,bankaiJ2:null,bankaiJ3:null,active:"bankai-upper-bisha",pose:s.pose,actionLabel:s.actionLabel,actionState:s.actionState,frame:s.frame,
 qi:entry?s.qi:a.qi,grounded:!n.inAir,cachedBodyFrame:animation?s.frame:a.cachedBodyFrame,attackEvent:entry?601:null});
export const bankaiUpperBishaFrozen=(p,a)=>isIchigoWanjieUpperBisha(a?.bankaiUpperBisha,p?.upperBisha)&&a.bankaiUpperBisha.casterOnly;
export function stepFrozenBankaiUpperBisha(p,a,animation){
 const s=stepIchigoWanjieUpperBisha(p.upperBisha,a.bankaiUpperBisha,{animation,worldRan:false});
 return s===a.bankaiUpperBisha?a:sync(a,s,{inAir:a.inAir,...(s.gravity===null?{}:{isApplyG:s.gravity})},animation);
}
export function advanceBankaiUpperBisha(p,a,input,c){
 const prior=a.bankaiUpperBisha,entry=prior??enterIchigoWanjieUpperBisha(p.upperBisha,a,input,{thirdPack:p.j3,enabled:c.actionEnabled!==false});
 if(!entry)return null;
 const n=stepStockJumpPhysics({vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,...a,isAlive:true,isFighter:true},{stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus:c.speedPlus??.5});
 if(!prior)Object.assign(n,{vecX:0,vecY:0,dampingX:0,dampingY:0});
 const s=prior?stepIchigoWanjieUpperBisha(p.upperBisha,prior,{animation:c.animation,x:n.x,y:n.y}):entry;
 if(c.animation&&s.velocity)Object.assign(n,{vecX:s.velocity[0],vecY:s.velocity[1],dampingX:0,dampingY:0});
 if(c.animation&&s.gravity!==null)n.isApplyG=s.gravity;
 if(s.pose==="handoff"){
  const changed={...a,...n,isApplyG:true,bankaiUpperBisha:null};
  if(!n.inAir)return neutralActor(changed,c.animation);
  const walk=createJumpPreviewState(createStockWalk(a.id,n)),j=createStockJump(a.id,{...n,fighter:a.id,isApplyG:true,controllerOnFloor:false});
  const move=resumeJumpFromAction(walk,j,c.tick,{fromFrame:686,jumpTimes:a.move?.jumpState?.jumpTimes??2});
  return {...changed,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,grounded:false,cachedBodyFrame:c.animation?move.actor.frame:null,actionLabel:"落",actionState:0,attackEvent:null};
 }
 return sync(a,s,n,c.animation,!prior);
}
export function resolveBankaiUpperBishaContact(p,a,b,c){
 const s=a.bankaiUpperBisha,h=readIchigoWanjieUpperBishaHitVO(p.upperBisha,s);
 if(!c.animation||!h||!a.alive||!b.alive||a.cachedBodyFrame!==a.frame )return {p1:a,p2:b};
 const local=readIchigoProjectileTargetBody(b,{stableWall:true}),target=local&&{x:b.x+(b.facing===1?local.x:-local.x-local.width),y:b.y+local.y,width:local.width,height:local.height};
 const rect=intersectStockBodies(p.upperBisha.attackArea(a.frame,a.x,a.y,a.facing),target);if(!rect)return {p1:a,p2:b};
 const hit=F({id:h.id,kind:"hit",hitType:h.hitType,hitVO:h,attacker:"p1",target:"p2",sourceFrame:a.frame,rawDamage:h.power,hpBefore:b.hp,hpAfter:Math.max(0,b.hp-h.power),hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:F({x:0,y:h.hity-(b.inAir?3:6)})});
 let v;
 if(b.active==="guard"&&b.defenseActive&&!stockGuardRearHit(b,a)){const result=resolveBankaiBishaGuard(a,b,hit);if(result)return {p1:a,p2:result.target,contacts:F([result.hit]),freeze:result.freeze};}
 if(h.hurtType===1){
  if(!bindBankaiUpperBishaHit(p.upperBisha,s,hit,b))return {p1:a,p2:b};
  const fly=beginStockNarutoBankaiAirUFly(b,hit);if(!fly)return {p1:a,p2:b};
  v={...b,...fly.state,active:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,defenseActive:false,isDefensing:false,defenseHiting:false};
 }else v={...applyLocalStockHurt(b,hit),active:"ichigo-j3-hurt",canBeHit:false,isAllowBeHit:false,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,gravity:b.gravity??4,isApplyG:true,isFighter:true,isAlive:true,platformContact:b.platformContact??null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,justDefenseFrames:0};
 return {p1:a,p2:{...v,qi:Math.min(300,b.qi+h.power*.08)},contacts:F([hit]),freeze:3};
}
