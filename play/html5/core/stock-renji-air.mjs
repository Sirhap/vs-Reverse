// Renji F2 #696, original 跳砍 / 跳招. The label callback, not contact,
// grants U from J. Landing physics alone does not interrupt either clip.
import {isOriginalRenjiAir} from "./original-stock-renji.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpAfterDash} from "./jump-preview-state.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
const F=Object.freeze,owned=new WeakSet(),own=s=>{owned.add(s);return F(s);};
const j=F({id:"tk",power:40,hitType:1,hitx:2,hity:6,hurtTime:350,hurtType:0,isBreakDef:false});
const u=F({id:"tz",power:100,hitType:6,hitx:6,hity:6,hurtTime:0,hurtType:1,isBreakDef:false});
function enter(s,skill){
 return {...s,phase:skill?"air-u":"air-j",pose:skill?"air-u":"air-j",frame:skill?101:85,actionLabel:skill?"跳招":"跳砍",actionState:skill?11:10,
  vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,jumping:false,falling:false,jumpTimes:0,airHitTimes:0,bodyWarm:false,skillGrant:false,
  soundFrame:skill?101:null,qiDelta:0};
}
function advance(s,input,{animation,enabled,speedPlus}){
 const skill=s.phase==="air-u";
 if(!skill&&enabled)s.x+=(Number(input.right===true)-Number(input.left===true))*8*speedPlus;
 if(animation){
  ++s.frame;s.bodyWarm=true;
  if(!skill&&s.frame===96||skill&&s.frame===119)return own({...s,frame:65,phase:"fall",pose:"jump",actionLabel:"落",actionState:0,vecX:0,jumping:false,falling:true,isApplyG:true,skillGrant:false});
  if(!skill&&s.frame===87)s.soundFrame=87;
  if(!skill&&s.frame===92)s.skillGrant=true;
  if(skill&&s.frame===102)Object.assign(s,{qiDelta:5,vecX:-2*s.facing,vecY:-4,dampingX:0,dampingY:0});
  if(skill&&s.frame===107)Object.assign(s,{soundFrame:107,dampingX:.2,dampingY:.4});
 }
 return own(s);
}
export function enterRenjiAir(pack,a,input,{animation=false,enabled=true,speedPlus=.5,stage,camera}={}){
 const jump=a?.move?.jumpState;
 if(!enabled||!isOriginalRenjiAir(pack)||a.id!=="renji"||!a.alive||a.active!=="move"||a.renjiAirSpent===true||!jump||
    (jump.airHitTimes??1)<=0||!["rise","midair","descent","fall"].includes(jump.phase)||(!input.attack&&!input.skill)||input.super)return null;
 const phys=stepStockJumpPhysics({...jump,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus});
 if(!phys.inAir)return null;
 // Engine tests attackAIR first; its doAction clears the old skillAIR.
 return advance(enter(phys,!input.attack),input,{animation,enabled,speedPlus});
}
export function stepRenjiAir(pack,s,input,{animation=false,enabled=true,worldRan=true,speedPlus=.5,stage,camera,x=s.x,y=s.y}={}){
 if(!isOriginalRenjiAir(pack)||!owned.has(s)||s.phase==="fall")throw TypeError("Expected live signed Renji airborne move");
 if(!worldRan)return s;
 let n={...stepStockJumpPhysics({...s,x,y},{stage,camera,speedPlus}),soundFrame:null,qiDelta:0};
 if(enabled&&s.skillGrant&&input.skill)n=enter(n,true);
 return advance(n,input,{animation,enabled,speedPlus});
}
export function readRenjiAirHitVO(pack,s){
 if(!isOriginalRenjiAir(pack)||!owned.has(s)||!s.bodyWarm||!pack.attackArea(s.frame,s.x,s.y,s.facing))return null;
 return s.phase==="air-j"?j:s.phase==="air-u"?u:null;
}

export function resumeRenjiAir(a,s,tick){
 if(!owned.has(s)||s.phase!=="fall")throw TypeError("Expected signed original air return");
 return projectFall(a,s,tick,0,0,"renji-air-return");
}
function projectFall(a,s,tick,jumpTimes,airHitTimes,event){
 // idle() -> fall(): the airborne controller is still active on this
 // callback, even if the last physical step put its feet on the floor.
 const prior=createJumpPreviewState(createStockWalk("renji",s));
 const body=createStockJump("renji",{x:s.x,y:s.y,facing:s.facing,inAir:true,controllerOnFloor:false,platformContact:s.platformContact});
 let move=resumeJumpAfterDash(prior,body,tick);
 const v={gravity:s.gravity,vecY:s.vecY,dampingY:s.dampingY,inAir:s.inAir};
 move={...move,actor:{...move.actor,...v},jumpState:{...move.jumpState,...v,jumpTimes,airHitTimes},evidence:{...move.evidence,jumpTimes,event}};
 return {...a,...s,...move.actor,move,active:"move",actionState:0,actionLabel:"落",grounded:!s.inAir,renjiAir:null,renjiAirSpent:airHitTimes===0,cachedBodyFrame:null};
}

// FighterMcCtrler.doHurt -> hurtResume. The ordinary P1 F131 strike clips
// the original airborne #696 body; air Down has no doDefense() callback.
export function isRenjiAirCounterTarget(pack,a){
 if(!isOriginalRenjiAir(pack)||a?.id!=="renji"||a.slot!=="p2"||!a.alive||a.hp<=40||!a.inAir||a.grounded||
   a.cachedBodyFrame!==a.frame||a.canBeHit===false||a.isAllowBeHit===false||(a.hitGap??0)>0)return false;
 return a.active==="move"&&a.pose==="jump"&&[55,60,65].includes(a.frame)&&!!a.move?.jumpState||
  a.active==="renji-air"&&owned.has(a.renjiAir)&&a.renjiAir.bodyWarm;
}
export function beginRenjiAirCounter(pack,a,h){
 if(!isRenjiAirCounterTarget(pack,a)||h.attacker!=="p1"||![131,132].includes(h.sourceFrame)||h.hitVO.hurtType!==0||h.hitVO.id!=="k1")throw TypeError("Expected original P1 J against signed airborne Renji");
 const jump=a.renjiAir??a.move.jumpState;
 return {...applyLocalStockHurt(a,h),active:"candidate-hurt",frame:1035,renjiAir:null,renjiCounter:{jumpTimes:jump.jumpTimes,airHitTimes:jump.airHitTimes??Number(!a.renjiAirSpent)},
  candidateJ:null,canBeHit:false,isAllowBeHit:false,isFighter:true,isAlive:true,gravity:jump.gravity??4,isApplyG:true,platformContact:jump.platformContact,
  dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0};
}
export function stepRenjiAirCounter(a,{stage,camera,animation,tick}){
 const n=stepStockJumpPhysics(a,{stage,camera}),age=a.hurtAge+Number(animation),gap=Math.max(0,4-age);
 if(age<=a.hurtHold){
  const f=1035+Math.min(7,age);return {...n,hurtAge:age,grounded:!n.inAir,frame:f,cachedBodyFrame:animation?f:a.cachedBodyFrame,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 }
 const {jumpTimes,airHitTimes}=a.renjiCounter;
 const out={...n,renjiCounter:null,renjiCounterResume:true,justDefenseFrames:6,canBeHit:false,isAllowBeHit:false,hitGap:0};
 if(n.inAir)return projectFall(out,out,tick,jumpTimes,airHitTimes,"renji-hurt-resume");
 const standing=createStockWalk(a.id,n);
 return {...out,...standing,active:"move",grounded:true,actionState:0,actionLabel:"站立",move:createJumpPreviewState(standing),idleFrame:2,childFrame:0,renjiAirSpent:false,cachedBodyFrame:null};
}
