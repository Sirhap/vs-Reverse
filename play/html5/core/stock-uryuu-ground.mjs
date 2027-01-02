import {uryuuGuard} from "./stock-uryuu-defense.mjs";
import {createStockJump,stepStockJumpPhysics,STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
// Original Uryuu #387 F292–327 upper ground U. The F303–304 zh3
// rectangle belongs to the fighter, not a detached projectile.
import {isOriginalUryuuUpU,isOriginalUryuuGroundU,isOriginalUryuuUpJ,isOriginalUryuuDownJ} from "./original-stock-uryuu.mjs";
import {hasUryuuUpUGrant,hasUryuuGroundUGrant,hasUryuuDownJGrant} from "./stock-uryuu-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>(states.set(s,p),F(s));
const hitVO=F({id:"zh3",power:150,hitType:5,hitx:10,hity:-10,hurtTime:0,hurtType:1,isBreakDef:false});
export function enterUryuuUpU(pack,a,input,{enabled=false}={}){
 if(!enabled||!isOriginalUryuuUpU(pack)||a?.id!=="uryuu"||a.slot!=="p2"||a.actorSymbol!==387||!a.alive||!a.grounded||a.inAir||
   ![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing)||!input?.up||!input.skill||input.attack||input.super||input.left||input.right)return null;
 const free=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),grant=a.active==="candidate-j"&&hasUryuuUpUGrant(a.candidateJ)&&a.frame===a.candidateJ.frame;
 if(!free&&!grant)return null;
 return own(pack,{frame:292,x:a.x,y:a.y,facing:a.facing,pose:"attack",actionState:11,actionLabel:"招3",vecX:0,vecY:0,dampingX:0,dampingY:0,qiDelta:0,soundFrame:null,shine:null,from:free?a.pose:a.candidateJ.actionLabel});
}
export function stepUryuuUpU(pack,a,{animation=false,worldRan=true,constrainedX=a.x}={}){
 if(!isOriginalUryuuUpU(pack)||states.get(a)!==pack)throw TypeError("authentic original upper U required");
 if(!worldRan)return a;
 const frame=a.frame+Number(animation),s={...a,x:constrainedX,frame,qiDelta:animation&&frame===293?10:0,soundFrame:animation&&[294,299].includes(frame)?frame:null,shine:animation&&frame===303?11382189:null};
 if(frame===327)return F({...s,frame:1,pose:"idle",actionState:0,actionLabel:"站立"});
 if(frame>=311)s.actionState=40;
 return own(pack,s);
}
export function sampleUryuuUpU(pack,a,actor,target){
 if(!isOriginalUryuuUpU(pack)||states.get(a)!==pack||![303,304].includes(a.frame)||!target)return null;
 const marker=pack.attackArea(a.frame,actor.x,actor.y,actor.facing);
 const r=marker&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
 return r?{hitVO,rect:r}:null;
}

// Original neutral U fires the independently owned #88 at F336.
export function enterUryuuGroundU(pack,a,input,{enabled=false}={}){
 if(!enabled||!isOriginalUryuuGroundU(pack)||a?.id!=="uryuu"||a.slot!=="p2"||a.actorSymbol!==387||!a.alive||!a.grounded||a.inAir||
   ![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing)||!input?.skill||input.up||input.down||input.attack||input.super||input.left||input.right)return null;
 const free=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),grant=a.active==="candidate-j"&&hasUryuuGroundUGrant(a.candidateJ)&&a.frame===a.candidateJ.frame;
 if(!free&&!grant)return null;
 return own(pack,{frame:328,x:a.x,y:a.y,facing:a.facing,pose:"attack",actionState:11,actionLabel:"招1",vecX:0,vecY:0,dampingX:0,dampingY:0,qiDelta:0,soundFrame:null,fire:false,childTick:0,from:free?a.pose:a.candidateJ.actionLabel});
}
export function stepUryuuGroundU(pack,a,{animation=false,worldRan=true,constrainedX=a.x}={}){
 if(!isOriginalUryuuGroundU(pack)||states.get(a)!==pack)throw TypeError("authentic original neutral U required");
 if(!worldRan)return a;
 const frame=a.frame+Number(animation),s={...a,x:constrainedX,frame,qiDelta:animation&&frame===329?5:0,soundFrame:animation&&[330,339].includes(frame)?frame:null,fire:animation&&frame===336,childTick:frame>=330&&frame<=335?(frame-330)%4:0};
 if(frame===349)return F({...s,frame:1,pose:"idle",actionState:0,actionLabel:"站立"});
 if(frame>=341)s.actionState=40;
 return own(pack,s);
}
export const ownsUryuuGroundUState=(pack,a)=>isOriginalUryuuGroundU(pack)&&states.get(a)===pack&&a.actionLabel==="招1"&&a.frame>=328&&a.frame<349;
export function groundUryuuArrowSeed(pack,a){
 return isOriginalUryuuGroundU(pack)&&states.get(a)===pack&&a.frame===336&&a.fire?pack.groundArrowSeed(a.x,a.y,a.facing):null;
}

// Original W+J F361–384 launches the fighter himself, not a detached arrow.
// F364–366 omit the body marker; F371 grants original air actions independently.
const upJHit=F({id:"kj2",power:80,hitType:3,hitx:10,hity:-8,hurtTime:600,hurtType:0,isBreakDef:false});
export function enterUryuuUpJ(pack,a,input,{enabled=false}={}){
 if(!enabled||!isOriginalUryuuUpJ(pack)||a?.id!=="uryuu"||a.slot!=="p2"||a.actorSymbol!==387||!a.alive||!a.grounded||a.inAir||
   ![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing)||!input?.up||!input.attack||input.down||input.super||input.left||input.right)return null;
 const free=a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose),grant=a.active==="candidate-j"&&hasUryuuUpUGrant(a.candidateJ)&&a.frame===a.candidateJ.frame;
 if(!free&&!grant)return null;
 return own(pack,{id:"uryuu",actorSymbol:387,frame:361,x:a.x,y:a.y,facing:a.facing,pose:"attack",phase:"attack",actionState:11,actionLabel:"砍技2",vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,grounded:true,inAir:false,isApplyG:true,gravity:a.gravity??4,isFighter:true,isAlive:true,platformContact:a.platformContact??null,qiDelta:0,soundFrame:null,childFrame:0,airGrant:false,from:free?a.pose:a.candidateJ.actionLabel});
}
export function stepUryuuUpJ(pack,a,{animation=false,worldRan=true,stage,camera,speedPlus=.5,constrainedX=a.x,constrainedY=a.y}={}){
 if(!isOriginalUryuuUpJ(pack)||states.get(a)!==pack)throw TypeError("authentic original upper J required");
 if(!worldRan)return a;
 let q=stepStockJumpPhysics({...a,x:constrainedX,y:constrainedY},{stage,camera,speedPlus,actorSpeedPlus:speedPlus});
 q={...q,grounded:!q.inAir,qiDelta:0,soundFrame:null,event:null};
 const idle=()=>F({...q,frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,dampingY:0,childFrame:0,airGrant:false});
 if(q.phase==="fall"&&!q.inAir)return own(pack,{...q,phase:"land",frame:68,actionLabel:"落地",vecX:0,vecY:0,childFrame:0,event:"land"});
 if(!animation)return own(pack,q);
 if(q.phase==="land"){q.frame++;return q.frame>=71?idle():own(pack,q);}
 if(q.phase==="fall"){q.childFrame=(q.childFrame+1)%4;return own(pack,q);}
 q.frame++;
 switch(q.frame){
 case 362:q.qiDelta=10;break;
 case 364:Object.assign(q,{vecX:10*q.facing,vecY:-15,dampingX:.5,dampingY:0,soundFrame:364});break;
 case 367:q.soundFrame=367;break;
 case 371:Object.assign(q,{dampingX:1,dampingY:1,airGrant:true});break;
 case 379:Object.assign(q,{actionState:40,airGrant:false});break;
 case 385:if(!q.inAir)return idle();return own(pack,{...q,phase:"fall",frame:63,pose:"jump",actionState:0,actionLabel:"落",vecX:0,childFrame:0});
 }
 return own(pack,q);
}
export const ownsUryuuUpJState=(pack,a)=>isOriginalUryuuUpJ(pack)&&states.get(a)===pack&&a.id==="uryuu"&&a.actorSymbol===387&&((a.phase==="attack"&&a.actionLabel==="砍技2"&&a.frame>=361&&a.frame<385)||(a.phase==="fall"&&a.frame===63)||(a.phase==="land"&&a.frame>=68&&a.frame<71));
// F385 idle() -> fall() clears actions/states but does not clear the
// remaining counts (FighterAction.clearState/clearAction). This grounded
// cast has spent neither of FighterMain's two jumps nor its one air attack.
export function seedUryuuUpJFallJump(pack,a,{x=a?.x,y=a?.y}={}){
 if(!ownsUryuuUpJState(pack,a)||a.phase!=="fall"||a.frame!==63||a.inAir!==true||a.grounded!==false||![x,y].every(Number.isFinite))return null;
 return createStockJump("uryuu",{x,y,facing:a.facing,vecX:a.vecX,vecY:a.vecY,dampingX:a.dampingX,dampingY:a.dampingY,
   vec2X:a.vec2X,vec2Y:a.vec2Y,damping2X:a.damping2X,damping2Y:a.damping2Y,gravity:a.gravity,isApplyG:a.isApplyG,
   inAir:true,isTouchBottom:false,isTouchSide:a.isTouchSide,platformContact:a.platformContact,phase:"fall",frame:63,actionState:0,
   controllerOnFloor:false,falling:true,jumping:false,jumpGranted:true,dropGranted:false,horizontalAirGrant:true,landingGrant:true,
   jumpTimes:STOCK_JUMP_PROFILES.uryuu.jumpCapacity,airHitTimes:1});
}
// FighterMcCtrler.renderAirAction runs attack, skill, bisha, jump, dash;
// an AIR action can consume the grant before a lower-priority request.
export function selectUryuuSkill2NativeJumpAction({state,airGrant,landingGrant,attack,airAttack,skillAIR,bishaAIR,jump,dash,energy,energyOverLoad}={}){
 if(state?.fighter!=="uryuu")return null;
 if(landingGrant&&attack)return "landing-j";
 if(airGrant&&state.inAir){
  if(state.airHitTimes>0){if(airAttack)return "attackAIR";if(skillAIR)return "skillAIR";if(bishaAIR)return "bishaAIR";}
  if(jump&&state.jumpGranted&&state.jumpTimes>0)return "jump";
  if(dash&&state.jumpTimes>0&&(energy>=30||!energyOverLoad))return "air-dash";
 }
 return "jump-motion";
}
export function sampleUryuuUpJ(pack,a,actor,target){
 if(!isOriginalUryuuUpJ(pack)||states.get(a)!==pack||a.phase!=="attack"||![366,367].includes(a.frame)||!target)return null;
 const marker=pack.attackArea(a.frame,actor.x,actor.y,actor.facing);
 const r=marker&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
 return r?{hitVO:upJHit,rect:r}:null;
}

// F254 moves to the actual target 100 px beyond it and turns back.
// The move is not a teleport to the nearest floor or a generic dash.
const downJHit=F({id:"kj1",power:130,hitType:5,hitx:8,hity:-2,hurtTime:0,hurtType:1,isBreakDef:false});
export function enterUryuuDownJ(pack,a,input,{enabled=false,arcadeDefense=false}={}){
 if(!enabled||!isOriginalUryuuDownJ(pack)||a?.id!=="uryuu"||a.slot!=="p2"||a.actorSymbol!==387||!a.alive||!a.grounded||a.inAir||
   ![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing)||!input?.down||!input.attack||input.up||input.super||input.left||input.right)return null;
 const free=a.active==="move"&&a.actionState===0&&a.pose==="idle",grant=a.active==="candidate-j"&&hasUryuuDownJGrant(a.candidateJ)&&a.frame===a.candidateJ.frame;
 const defense=uryuuGuard.hasGrant(a)||arcadeDefense===true&&a.active==="uryuu-arcade-guard"&&!a.defenseHiting&&a.actionState===20&&(a.isDefensing||a.pose==="guard-recovery"&&a.frame===967);if(!free&&!grant&&!defense)return null;
 return own(pack,{id:"uryuu",actorSymbol:387,frame:251,x:a.x,y:a.y,facing:a.facing,pose:"attack",phase:"attack",actionState:11,actionLabel:"砍技1",vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,grounded:true,inAir:false,isApplyG:true,gravity:a.gravity??4,isFighter:true,isAlive:true,platformContact:a.platformContact??null,qiDelta:0,soundFrame:null,childFrame:0,shadow:false,slowCue:false,from:free?a.pose:defense?a.actionLabel:a.candidateJ.actionLabel});
}
export function stepUryuuDownJ(pack,a,{animation=false,worldRan=true,stage,camera,speedPlus=.5,target,constrainedX=a.x,constrainedY=a.y}={}){
 if(!isOriginalUryuuDownJ(pack)||states.get(a)!==pack)throw TypeError("authentic original down J required");
 if(!worldRan)return a;
 let q=stepStockJumpPhysics({...a,x:constrainedX,y:constrainedY},{stage,camera,speedPlus,actorSpeedPlus:speedPlus});
 q={...q,grounded:!q.inAir,qiDelta:0,soundFrame:null,event:null,slowCue:false};
 const idle=()=>F({...q,frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,dampingY:0,childFrame:0,shadow:false});
 if(q.phase==="fall"&&!q.inAir)return own(pack,{...q,phase:"land",frame:68,actionLabel:"落地",vecX:0,vecY:0,childFrame:0,event:"land"});
 if(!animation)return own(pack,q);
 if(q.phase==="land"){q.frame++;return q.frame>=71?idle():own(pack,q);}
 if(q.phase==="fall"){q.childFrame=(q.childFrame+1)%4;return own(pack,q);}
 q.frame++;
 switch(q.frame){
 case 252:Object.assign(q,{shadow:true,slowCue:true,event:"dash-shadow"});break;
 case 254:if(target&&[target.x,target.y,stage?.right].every(Number.isFinite)){
  const x=target.x<100?target.x+100:target.x>stage.right-100?target.x-100:target.x+100*q.facing;
  Object.assign(q,{x,y:target.y-40,facing:x<target.x?1:-1,event:"target-step"});
 }break;
 case 256:Object.assign(q,{vecX:-5*q.facing,vecY:-1,soundFrame:256});break;
 case 264:Object.assign(q,{vecX:-10*q.facing,vecY:-5,dampingX:.2,dampingY:.2,shadow:false,soundFrame:264});break;
 case 286:if(!q.inAir)return idle();return own(pack,{...q,phase:"fall",frame:63,pose:"jump",actionState:0,actionLabel:"落",vecX:0,childFrame:0,shadow:false});
 }
 return own(pack,q);
}
export const ownsUryuuDownJState=(pack,a)=>isOriginalUryuuDownJ(pack)&&states.get(a)===pack&&a.id==="uryuu"&&a.actorSymbol===387&&((a.phase==="attack"&&a.actionLabel==="砍技1"&&a.frame>=251&&a.frame<286)||(a.phase==="fall"&&a.frame===63)||(a.phase==="land"&&a.frame>=68&&a.frame<71));
export function sampleUryuuDownJ(pack,a,actor,target){
 if(!isOriginalUryuuDownJ(pack)||states.get(a)!==pack||a.phase!=="attack"||![265,266,267].includes(a.frame)||!target)return null;
 const marker=pack.attackArea(a.frame,actor.x,actor.y,actor.facing);
 const r=marker&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
 return r?{hitVO:downJHit,rect:r}:null;
}

export const hasUryuuUpJAirGrant=(pack,s)=>isOriginalUryuuUpJ(pack)&&states.get(s)===pack&&s.phase==="attack"&&s.airGrant===true&&s.inAir;
