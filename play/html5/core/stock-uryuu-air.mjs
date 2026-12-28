// Original Uryuu #387 F81 jump J and F109 jump U. Both attack roots
// own movement; their transparent named arrow cels spawn real detached bullets.
import {isOriginalUryuuAirJ,isOriginalUryuuAirU} from "./original-stock-uryuu.mjs";
import {hasUryuuUpJAirGrant} from "./stock-uryuu-ground.mjs";
import {hasUryuuThirdAirSkillGrant} from "./stock-uryuu-first-j.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpAfterDash} from "./jump-preview-state.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
const states=new WeakMap(),F=Object.freeze,own=(p,s)=>(states.set(s,p),F(s));
const valid=(p,s)=>states.get(s)===p&&(isOriginalUryuuAirJ(p)||isOriginalUryuuAirU(p));
function enter(p,s,skill,from){
 return own(p,{...s,phase:skill?"air-u":"air-j",pose:"attack",frame:skill?109:81,actionLabel:skill?"跳招":"跳砍",actionState:skill?11:10,
  vecX:0,vecY:-2,dampingX:0,dampingY:.1,isApplyG:true,isFighter:true,isAlive:true,grounded:!s.inAir,jumping:false,falling:false,
  jumpTimes:0,airHitTimes:0,bodyWarm:false,skillGrant:false,childTick:0,qiDelta:0,soundFrame:null,fire:false,from,event:null});
}
function advance(p,s,animation){
 if(!animation)return own(p,s);
 const frame=s.frame+1,q={...s,frame,bodyWarm:true,childTick:frame>=113&&frame<=118?(frame-113)%4:0};
 if(frame===110)q.qiDelta=5;
 if([86,91,96,111,119].includes(frame))q.soundFrame=frame;
 if([86,91,96,119].includes(frame))q.fire=true;
 if(frame===98)q.skillGrant=true;
 if(frame===119)Object.assign(q,{vecX:-2*q.facing,vecY:-2,dampingX:.1,dampingY:.1});
 if(frame===104||frame===133)return own(p,{...q,frame:63,phase:"fall",pose:"jump",actionLabel:"落",actionState:0,
   vecX:0,skillGrant:false,childTick:0,falling:true,event:"air-return"});
 return own(p,q);
}
export function enterUryuuAir(entry,a,input,{animation=false,enabled=true,stage,camera,speedPlus=.5}={}){
 if(!enabled||a?.id!=="uryuu"||a.actorSymbol!==387||!a.alive||(!input?.attack&&!input?.skill))return null;
 let k=null,from=null,skill=!input.attack;
 if(a.active==="move"&&!a.uryuuAirSpent&&a.move?.jumpState&&(a.move.jumpState.airHitTimes??1)>0&&["rise","midair","descent","fall"].includes(a.move.jumpState.phase)){
  k=a.move.jumpState;from="jump";
 }else if(a.active==="uryuu-up-j"&&a.frame===a.uryuuUpJ?.frame&&hasUryuuUpJAirGrant(entry.uryuuUpJ,a.uryuuUpJ)){k=a.uryuuUpJ;from="砍技2";}
 else if(a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&input.skill&&hasUryuuThirdAirSkillGrant(a.candidateJ)){k=a.candidateJ;skill=true;from="砍3";}
 if(!k)return null;
 const p=skill?entry.uryuuAirU:entry.uryuuAirJ;
 if(!(skill?isOriginalUryuuAirU(p):isOriginalUryuuAirJ(p)))return null;
 const phys=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus,actorSpeedPlus:speedPlus});
 if(!phys.inAir)return null;
 return advance(p,enter(p,phys,skill,from),animation);
}
export function stepUryuuAir(entry,s,input,{animation=false,enabled=true,worldRan=true,stage,camera,speedPlus=.5,x=s.x,y=s.y}={}){
 const p=states.get(s);if(!valid(p,s)||s.phase==="fall")throw TypeError("original Uryuu airborne action required");
 if(!worldRan)return s;
 let q={...stepStockJumpPhysics({...s,x,y},{stage,camera,speedPlus,actorSpeedPlus:speedPlus}),grounded:false,qiDelta:0,soundFrame:null,fire:false,event:null};
 q.grounded=!q.inAir;
 if(enabled&&s.skillGrant&&input?.skill&&q.inAir&&isOriginalUryuuAirU(entry.uryuuAirU))return advance(entry.uryuuAirU,enter(entry.uryuuAirU,q,true,"跳砍"),animation);
 return advance(p,q,animation);
}
export function uryuuAirArrowSeed(root,s){
 if(!valid(root,s)||!s.fire||!([86,91,96].includes(s.frame)&&isOriginalUryuuAirJ(root)||s.frame===119&&isOriginalUryuuAirU(root)))return null;
 return root.airArrowSeed(s.frame,s.x,s.y,s.facing);
}
function projectFall(a,s,tick,jumpTimes,airHitTimes,event){
 const prior=createJumpPreviewState(createStockWalk("uryuu",s)),phys=createStockJump("uryuu",{x:s.x,y:s.y,facing:s.facing,inAir:true,controllerOnFloor:false,platformContact:s.platformContact});
 let move=resumeJumpAfterDash(prior,phys,tick);
 const v={gravity:s.gravity,vecY:s.vecY,dampingY:s.dampingY,inAir:s.inAir};
 move={...move,actor:{...move.actor,...v},jumpState:{...move.jumpState,...v,jumpTimes,airHitTimes},evidence:{...move.evidence,jumpTimes,event}};
 return {...a,...s,...move.actor,move,active:"move",frame:63,actionState:0,actionLabel:"落",grounded:!s.inAir,uryuuAir:null,uryuuAirSpent:airHitTimes===0,cachedBodyFrame:null};
}
export function resumeUryuuAir(a,s,tick){
 if(!valid(states.get(s),s)||s.phase!=="fall")throw TypeError("original Uryuu fall required");
 return projectFall(a,s,tick,0,0,"uryuu-air-return");
}
export function isUryuuAirCounterTarget(entry,a){
 if(!isOriginalUryuuAirJ(entry.uryuuAirJ)||!isOriginalUryuuAirU(entry.uryuuAirU)||a?.id!=="uryuu"||a.slot!=="p2"||!a.alive||a.hp<=40||!a.inAir||a.grounded||a.cachedBodyFrame!==a.frame||a.canBeHit===false||a.isAllowBeHit===false||(a.hitGap??0)>0)return false;
 return a.active==="move"&&a.pose==="jump"&&[53,58,63].includes(a.frame)&&a.move?.jumpState?.fighter==="uryuu"||
   a.active==="uryuu-air"&&valid(states.get(a.uryuuAir),a.uryuuAir)&&a.uryuuAir.bodyWarm;
}
export function beginUryuuAirCounter(entry,a,h){
 if(!isUryuuAirCounterTarget(entry,a)||h.attacker!=="p1"||![131,132].includes(h.sourceFrame)||h.hitVO.hurtType!==0||h.hitVO.id!=="k1")throw TypeError("expected genuine air counter");
 const s=a.uryuuAir??a.move.jumpState;
 return {...applyLocalStockHurt(a,h),active:"candidate-hurt",frame:985,uryuuAir:null,candidateJ:null,canBeHit:false,isAllowBeHit:false,
  uryuuAirCounter:{jumpTimes:s.jumpTimes,airHitTimes:s.airHitTimes??Number(!a.uryuuAirSpent)},gravity:s.gravity??4,isApplyG:true,isFighter:true,isAlive:true,platformContact:s.platformContact,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0};
}
export function stepUryuuAirCounter(a,{stage,camera,animation,tick}){
 const q=stepStockJumpPhysics(a,{stage,camera}),age=a.hurtAge+Number(animation),gap=Math.max(0,4-age);
 if(age<=a.hurtHold){const frame=985+Math.min(7,age);return {...q,hurtAge:age,grounded:!q.inAir,frame,cachedBodyFrame:animation?frame:a.cachedBodyFrame,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};}
 const {jumpTimes,airHitTimes}=a.uryuuAirCounter,out={...q,uryuuAirCounter:null,uryuuCounterResume:true,justDefenseFrames:6,canBeHit:false,isAllowBeHit:false,hitGap:0};
 if(q.inAir)return projectFall(out,out,tick,jumpTimes,airHitTimes,"uryuu-hurt-resume");
 const standing=createStockWalk(a.id,q);
 return {...out,...standing,active:"move",grounded:true,actionState:0,actionLabel:"站立",move:createJumpPreviewState(standing),idleFrame:2,childFrame:0,uryuuAirSpent:false,cachedBodyFrame:null};
}

export const hasUryuuAirBishaGrant=(entry,a)=>a?.active==="uryuu-air"&&a.frame===a.uryuuAir?.frame&&valid(entry.uryuuAirJ,a.uryuuAir)&&a.uryuuAir.phase==="air-j"&&a.uryuuAir.skillGrant===true;
