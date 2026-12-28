// #270 original lone air action, Jump J F80→89. No fabricated aerial U.
import {isOriginalIchigoZeroAirJ} from "./original-stock-ichigo-zero.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {isZeroAirDashReceipt,interruptZeroAirDash} from "./stock-ground-dash.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>(states.set(s,p),F(s));
const vo=F({id:"tk",power:40,hitType:1,hitx:2,hity:5,hurtTime:400,hurtType:0,isBreakDef:false});
const phases=["rise","midair","descent","fall"];
function advance(p,s,input,{animation=false,enabled=true,speedPlus=.5}={}){
 const frame=s.frame+Number(animation);
 if(frame===90)return own(p,{...s,phase:"fall",pose:"jump",frame:63,actionLabel:"落",actionState:0,vecX:0,airMove:true,bodyWarm:false,cue:null});
 const move=frame<84,dx=move&&enabled?(Number(Boolean(input.right))-Number(Boolean(input.left)))*7*speedPlus:0;
 return own(p,{...s,x:s.x+dx,frame,airMove:move,actionState:frame>=84?40:10,bodyWarm:s.bodyWarm||animation,cue:animation&&frame===83?83:null});
}
export function enterZeroAirJ(p,a,input,{animation=false,enabled=true,stage,camera,speedPlus=.5}={}){
 const k=a?.move?.jumpState;
 if(!isOriginalIchigoZeroAirJ(p)||!enabled||a?.id!=="ichigo_zero"||a.actorSymbol!==270||!a.alive||a.active!=="move"||a.zeroAirSpent||!k||
  (k.airHitTimes??1)!==1||!phases.includes(k.phase)||!input?.attack||![1,-1].includes(a.facing))return null;
 const q=stepStockJumpPhysics({...k,x:a.x,y:a.y,facing:a.facing},{stage,camera,speedPlus});if(!q.inAir)return null;
 return advance(p,{...q,id:a.id,actorSymbol:270,phase:"air-j",pose:"attack",frame:80,actionLabel:"跳砍",actionState:10,vecX:0,vecY:0,dampingX:0,dampingY:0,
  isApplyG:true,jumping:false,falling:false,jumpTimes:0,airHitTimes:0,airMove:true,bodyWarm:false,cue:null},input,{animation,enabled,speedPlus});
}
export function stepZeroAirJ(p,s,input,{animation=false,enabled=true,worldRan=true,stage,camera,speedPlus=.5,x=s.x,y=s.y}={}){
 if(!isOriginalIchigoZeroAirJ(p)||states.get(s)!==p||s.phase!=="air-j")return null;if(!worldRan)return s;
 const q=stepStockJumpPhysics({...s,x,y},{stage,camera,speedPlus});
 return advance(p,q,input,{animation,enabled,speedPlus});
}
export const readZeroAirJHitVO=(p,s)=>isOriginalIchigoZeroAirJ(p)&&states.get(s)===p&&s.bodyWarm&&[83,84].includes(s.frame)?vo:null;
function projectFall(a,s,tick,jumpTimes,airHitTimes,event){
 const prior=createJumpPreviewState(createStockWalk("ichigo_zero",s));
 const body=createStockJump("ichigo_zero",{x:s.x,y:s.y,facing:s.facing,inAir:s.inAir,controllerOnFloor:false,platformContact:s.platformContact,
   gravity:s.gravity,vecY:s.vecY,dampingY:s.dampingY,airHitTimes});
 const move=resumeJumpFromAction(prior,body,tick,{fromFrame:80,jumpTimes,event});
 return {...a,...s,...move.actor,move,active:"move",actionState:0,actionLabel:move.jumpState.inAir?"落":"落地",grounded:!s.inAir,zeroAirJ:null,zeroAirSpent:airHitTimes===0,cachedBodyFrame:null};
}
export function resumeZeroAirJ(a,s,tick){if(!states.has(s)||s.phase!=="fall")throw TypeError("Expected original Zero air J");return projectFall(a,s,tick,0,0,"zero-air-return");}
export function isZeroAirCounterTarget(p,a){
 return isOriginalIchigoZeroAirJ(p)&&a?.id==="ichigo_zero"&&a.slot==="p2"&&a.alive&&a.inAir&&!a.grounded&&a.cachedBodyFrame===a.frame&&a.canBeHit!==false&&a.isAllowBeHit!==false&&!a.hitGap&&
  (a.active==="move"&&a.pose==="jump"&&[53,58,63].includes(a.frame)&&a.move?.jumpState?.fighter==="ichigo_zero"||a.active==="zero-air-j"&&states.get(a.zeroAirJ)===p&&a.zeroAirJ.bodyWarm||a.active==="dash"&&a.airDash&&isZeroAirDashReceipt(a.zeroAirDash)&&a.zeroAirDash.phase==="brake");
}
export function beginZeroAirCounter(p,a,h){
 if(!isZeroAirCounterTarget(p,a)||h.attacker!=="p1"||![131,132].includes(h.sourceFrame)||h.id!=="k1")throw TypeError("Expected native ordinary J interception");
 const k=a.zeroAirJ??a.move.jumpState;
 return {...applyLocalStockHurt(a,h),...(a.active==="dash"?{zeroAirDash:interruptZeroAirDash(a),airDash:false,isCross:false,gravityEnabled:true}:{}),active:"candidate-hurt",frame:604,zeroAirJ:null,zeroAirCounter:{jumpTimes:k.jumpTimes,airHitTimes:k.airHitTimes??Number(!a.zeroAirSpent)},
  candidateJ:null,canBeHit:false,isAllowBeHit:false,isFighter:true,isAlive:true,gravity:k.gravity??4,isApplyG:true,platformContact:k.platformContact,
  dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0};
}
export function stepZeroAirCounter(a,{stage,camera,animation,tick}){
 const n=stepStockJumpPhysics(a,{stage,camera}),age=a.hurtAge+Number(animation),gap=Math.max(0,4-age);
 if(age<=a.hurtHold){const f=604+Math.min(7,age);return {...n,hurtAge:age,grounded:!n.inAir,frame:f,cachedBodyFrame:animation?f:a.cachedBodyFrame,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};}
 const {jumpTimes,airHitTimes}=a.zeroAirCounter,out={...n,zeroAirCounter:null,zeroAirCounterResume:true,justDefenseFrames:6,canBeHit:false,isAllowBeHit:false,hitGap:0};
 if(n.inAir)return projectFall(out,out,tick,jumpTimes,airHitTimes,"zero-air-hurt-resume");
 const standing=createStockWalk(a.id,n);return {...out,...standing,active:"move",grounded:true,actionState:0,actionLabel:"站立",move:createJumpPreviewState(standing),idleFrame:2,childFrame:0,zeroAirSpent:false,cachedBodyFrame:null};
}
