// Ordinary Chad F2 #541: 跳砍 F80, 跳招 F108, real floor-triggered 跳招2 F121.
// The animation timeline doesn't own stage displacement. F119 stops root only.
import {isChadDashReceipt,interruptChadDash} from "./stock-ground-dash.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {isOriginalChadAir} from "./original-stock-chad.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpAfterDash} from "./jump-preview-state.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
const states=new WeakMap(),own=(pack,s)=>{states.set(s,pack);return Object.freeze(s);};
const j=Object.freeze({id:"tk",power:70,hitType:3,hitx:3,hity:3,hurtTime:800,hurtType:0,isBreakDef:false});
const dive=Object.freeze({id:"tz1",power:20,hitType:4,hitx:10,hity:10,hurtTime:400,hurtType:0,isBreakDef:false});
const floor=Object.freeze({id:"tz",power:80,hitType:5,hitx:10,hity:-5,hurtTime:0,hurtType:1,isBreakDef:false});
function enter(s,skill){
 return {...s,phase:skill?"air-u":"air-j",pose:"attack",frame:skill?108:80,actionLabel:skill?"跳招":"跳砍",actionState:skill?11:10,
  vecX:0,vecY:skill?-2:0,dampingX:0,dampingY:0,isApplyG:true,jumping:false,falling:false,jumpTimes:0,airHitTimes:0,bodyWarm:false,skillGrant:false,floorGrant:false,
  shadow:false,childTick:0,qiDelta:0,soundFrame:null,event:null};
}
function advance(pack,n,animation){
 if(!animation)return own(pack,n);
 const previous=n.frame;
 if(n.frame===119){n.childTick++;return own(pack,n);}
 n.frame++;n.bodyWarm=true;
 if(n.frame>=113&&n.frame<=119)n.childTick=previous<113?0:n.childTick+1;
 switch(n.frame){
  case 81:case 109:n.qiDelta=5;break;
  case 82:case 83:case 112:case 122:n.soundFrame=n.frame;break;
  case 84:Object.assign(n,{vecX:-6*n.facing,vecY:-6,dampingX:.3,dampingY:.3});break;
  case 90:n.skillGrant=true;break;
  case 98:return own(pack,{...n,frame:67,phase:"fall",pose:"jump",actionLabel:"落",actionState:0,vecX:0,skillGrant:false,shadow:false,isApplyG:true,falling:true,event:"air-return"});
  case 113:n.soundFrame=113;n.shadow=true;break;
  case 114:Object.assign(n,{vecX:12*n.facing,vecY:12,dampingX:0,dampingY:0,floorGrant:true});break;
  case 129:n.actionState=40;break;
  case 147:return own(pack,{...n,frame:1,phase:"idle",pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,shadow:false,event:"floor-return"});
 }
 return own(pack,n);
}
export function enterChadAir(pack,a,input,{animation=false,enabled=true,stage,camera,speedPlus=.5}={}){
 const k=a?.move?.jumpState;
 if(!enabled||!isOriginalChadAir(pack)||a.id!=="chad"||a.actorSymbol!==541||!a.alive||a.active!=="move"||a.chadAirSpent||!k||
   (k.airHitTimes??1)<=0||!["rise","midair","descent","fall"].includes(k.phase)||(!input.attack&&!input.skill))return null;
 const phys=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus});
 if(!phys.inAir)return null;
 return advance(pack,enter(phys,!input.attack),animation);
}
export function stepChadAir(pack,s,input,{animation=false,enabled=true,worldRan=true,stage,camera,speedPlus=.5,x=s.x,y=s.y}={}){
 if(!isOriginalChadAir(pack)||states.get(s)!==pack||["fall","idle"].includes(s.phase))throw TypeError("Expected live Chad airborne action");
 if(!worldRan)return s;
 let n={...stepStockJumpPhysics({...s,x,y},{stage,camera,speedPlus}),soundFrame:null,qiDelta:0,event:null};
 if(s.floorGrant&&!n.inAir)return own(pack,{...n,phase:"floor",frame:121,actionLabel:"跳招2",actionState:11,vecX:0,vecY:0,dampingX:0,dampingY:0,shadow:false,floorGrant:false,event:"floor-impact"});
 if(enabled&&s.skillGrant&&input.skill)n=enter(n,true);
 return advance(pack,n,animation);
}
export function readChadAirHitVO(pack,s){
 if(!isOriginalChadAir(pack)||states.get(s)!==pack||!s.bodyWarm||!pack.attackArea(s.frame,s.x,s.y,s.facing))return null;
 return s.phase==="air-j"?j:s.phase==="air-u"?dive:s.phase==="floor"?floor:null;
}

export const isChadAirFloorReceipt=s=>states.has(s)&&s.phase==="floor"&&s.event==="floor-impact";
export function resumeChadAir(a,s,tick){
 if(!states.has(s)||s.phase!=="fall")throw TypeError("Expected signed original Chad fall");
 return projectFall(a,s,tick,0,0,"chad-air-return");
}
function projectFall(a,s,tick,jumpTimes,airHitTimes,event){
 const prior=createJumpPreviewState(createStockWalk("chad",s));
 const body=createStockJump("chad",{x:s.x,y:s.y,facing:s.facing,inAir:true,controllerOnFloor:false,platformContact:s.platformContact});
 let move=resumeJumpAfterDash(prior,body,tick);
 const v={gravity:s.gravity,vecY:s.vecY,dampingY:s.dampingY,inAir:s.inAir};
 move={...move,actor:{...move.actor,...v},jumpState:{...move.jumpState,...v,jumpTimes,airHitTimes},evidence:{...move.evidence,jumpTimes,event}};
 return {...a,...s,...move.actor,move,active:"move",actionState:0,actionLabel:"落",grounded:!s.inAir,chadAir:null,chadAirSpent:airHitTimes===0,cachedBodyFrame:null};
}

export function isChadAirCounterTarget(pack,a){
 if(!isOriginalChadAir(pack)||a?.id!=="chad"||a.slot!=="p2"||!a.alive||a.hp<=40||!a.inAir||a.grounded||a.cachedBodyFrame!==a.frame||a.canBeHit===false||a.isAllowBeHit===false||(a.hitGap??0)>0)return false;
 return a.active==="move"&&a.pose==="jump"&&[57,62,67].includes(a.frame)&&a.move?.jumpState?.fighter==="chad"||
   a.active==="chad-air"&&states.get(a.chadAir)===pack&&a.chadAir.bodyWarm||
   a.active==="dash"&&a.airDash&&isChadDashReceipt(a.chadDash)&&a.chadDash.phase==="brake";
}
export function beginChadAirCounter(pack,a,h){
 if(!isChadAirCounterTarget(pack,a)||h.attacker!=="p1"||![131,132].includes(h.sourceFrame)||h.hitVO.hurtType!==0||h.hitVO.id!=="k1")throw TypeError("Expected source P1 J against airborne Chad");
 const k=a.chadAir??a.move.jumpState;
 return {...applyLocalStockHurt(a,h),...(a.active==="dash"?{chadDash:interruptChadDash(a.chadDash,a),airDash:false,isCross:false,gravityEnabled:true}:{}),active:"candidate-hurt",frame:859,chadAir:null,chadCounter:{jumpTimes:k.jumpTimes,airHitTimes:k.airHitTimes??Number(!a.chadAirSpent)},
  candidateJ:null,canBeHit:false,isAllowBeHit:false,isFighter:true,isAlive:true,gravity:k.gravity??4,isApplyG:true,platformContact:k.platformContact,
  dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0};
}
export function stepChadAirCounter(a,{stage,camera,animation,tick}){
 const n=stepStockJumpPhysics(a,{stage,camera}),age=a.hurtAge+Number(animation),gap=Math.max(0,4-age);
 if(age<=a.hurtHold){
  const f=859+Math.min(7,age);return {...n,hurtAge:age,grounded:!n.inAir,frame:f,cachedBodyFrame:animation?f:a.cachedBodyFrame,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 }
 const {jumpTimes,airHitTimes}=a.chadCounter;
 const out={...n,chadCounter:null,chadCounterResume:true,justDefenseFrames:6,canBeHit:false,isAllowBeHit:false,hitGap:0};
 if(n.inAir)return projectFall(out,out,tick,jumpTimes,airHitTimes,"chad-hurt-resume");
 const standing=createStockWalk(a.id,n);
 return {...out,...standing,active:"move",grounded:true,actionState:0,actionLabel:"站立",move:createJumpPreviewState(standing),idleFrame:2,childFrame:0,chadAirSpent:false,cachedBodyFrame:null};
}
