import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
// Source #642 k3 is an ordinary Type6 launch, never the authored Type5 down/fly.
// The source clock can be tested separately; only the signed Arcade receipt
// may create a live battle owner, and an unsigned source result is not one.
import {stepStockJumpPhysics,STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isOriginalIchigoThirdJ} from "./original-stock-ichigo-third-j.mjs";
import {readIchigoThirdJHitVO} from "./stock-ichigo-third-j.mjs";
import {claimArcadeCandidateHit} from "./stock-arcade-candidate-strike.mjs";
const J=STOCK_JUMP_PROFILES.sakura.frames,authority=new WeakMap();
export const ICHIGO_ARCADE_J3_HIT=readIchigoThirdJHitVO();
const sameHit=vo=>vo&&Object.entries(ICHIGO_ARCADE_J3_HIT).every(([k,v])=>vo[k]===v);
export function beginStockSakuraJ3Hurt(v,hit){
 if(v?.id!=="sakura"||v.actorSymbol!==629||v.slot!=="p2"||v.alive!==true||v.grounded!==true||v.inAir!==false||v.isTouchBottom!==true||v.isTouchSide!==false||
   v.active==="guard"||v.defending||v.steel!==false||v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hitGap!==0||v.isAllowBeHit!==true||
   !Number.isFinite(v.hp)||v.hp<=70||hit?.sourceAction!=="ichigo-j3"||hit.attacker!=="ichigo"||hit.target!==v.id||hit.wall!==false||hit.recoil!==null||
   hit.hpBefore!==v.hp||hit.hpAfter!==v.hp-70||hit.power!==70||![167,168,169].includes(hit.frame)||![7,-7].includes(hit.pushX)||!sameHit(hit.hitVO))return null;
 return {...v,active:"ichigo-j3-lift",pose:"hurt",actionState:21,actionLabel:"被打",frame:932,child:0,cachedBodyFrame:null,hp:hit.hpAfter,
   hurt:null,strike:null,jumpTrack:null,hurtAge:0,hurtHold:21,hitGap:4,canBeHit:false,isAllowBeHit:false,
   defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,justDefenseFrames:0,
   vecX:hit.pushX,vecY:-13,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,
   isFighter:true,isAlive:true,isApplyG:true,gravity:v.gravity??4};
}
export function stepStockSakuraJ3Hurt(v,t,stage){
 if(v?.active!=="ichigo-j3-lift"||v.id!=="sakura"||v.actorSymbol!==629||!stage)return null;
 let a={...stepStockJumpPhysics(v,{stage,camera:{zoom:t.camera.zoom,autoZoomMin:1,screenRect:t.camera.targetRect},speedPlus:t.speedPlus??.5,actorSpeedPlus:t.speedPlus??.5})};
 a.grounded=!a.inAir;
 // FighterMain.renderEnergy ticks on every actor animation, including ordinary hurt.
 if(t.animation)a=stepStockGuardEnergyAnimation(a);
 const idle=(resumed=false)=>({...a,...createStockWalk("sakura",a),active:"move",pose:"idle",actionState:0,actionLabel:"站立",frame:1,child:3,cachedBodyFrame:resumed?null:1,
   hitGap:0,canBeHit:!resumed,isAllowBeHit:!resumed,justHurtResume:resumed,j3Resume:resumed,j3Lift:null,hurtAge:0,hurtHold:null,justDefenseFrames:6,idleFacingTicks:1});
 if(v.pose==="hurt"){
   if(!t.animation)return a;
   const age=v.hurtAge+1,gap=Math.max(0,4-age);
   if(age<=v.hurtHold)return {...a,hurtAge:age,hitGap:gap,frame:932+Math.min(age,7),cachedBodyFrame:932+Math.min(age,7),canBeHit:gap===0,isAllowBeHit:gap===0};
   if(!a.inAir)return idle(true);
   return {...a,pose:"jump",actionState:0,actionLabel:"落",frame:J.fall,child:1,vecX:0,cachedBodyFrame:null,canBeHit:false,isAllowBeHit:false,justHurtResume:true};
 }
 if(v.frame===J.fall&&!a.inAir)return {...a,frame:J.land,actionLabel:"落地",vecX:0,vecY:0,child:0,cachedBodyFrame:t.animation?J.land:null,canBeHit:true,isAllowBeHit:true,justHurtResume:false};
 if(!t.animation)return a;
 if(v.frame===J.fall)return {...a,child:a.child%4+1,cachedBodyFrame:J.fall,canBeHit:true,isAllowBeHit:true,justHurtResume:false};
 if(v.frame>=J.land&&v.frame<J.landIdleCallback)return v.frame+1===J.landIdleCallback?idle():{...a,frame:v.frame+1,cachedBodyFrame:v.frame+1};
 return null;
}
export function ownsArcadeIchigoJ3Lift(a,mission){
 const o=authority.get(a?.j3Lift);return !!o&&o.mission===mission&&a.id==="sakura"&&a.actorSymbol===629&&a.active==="ichigo-j3-lift"&&o.valid()&&
  (a.pose==="hurt"&&a.frame>=932&&a.frame<=939||a.pose==="jump"&&(a.frame===J.fall||a.frame>=J.land&&a.frame<J.landIdleCallback));
}
export function beginArcadeIchigoJ3Lift({hit,victim,mission,entry,resources,receipts}){
 const valid=()=>resources?.mode===20&&resources.mission===mission&&resources.p2?.candidate===entry&&isStockArcadeCandidateFirstStage(mission)&&mission.p2.fighter==="sakura"&&
   isOriginalArcadeCandidateEntry(entry,"sakura")&&isOriginalIchigoThirdJ(resources.p1?.ichigoJ3)&&ownsStockBattleLoadingReceipts(resources,receipts);
 if(!valid())return null;
 const a=beginStockSakuraJ3Hurt(victim,hit);if(!a||!claimArcadeCandidateHit(hit,mission,entry,victim))return null;
 const token=Object.freeze({});authority.set(token,{mission,valid});return {...a,j3Lift:token};
}
