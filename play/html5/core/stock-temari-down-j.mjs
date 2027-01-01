// #505 ordinary S+J, called "砍技1" by the original floor controller.
import {isOriginalTemariDownJ} from "./original-stock-temari.mjs";
import {hasTemariDownJGrant} from "./stock-rooftop-rival-first-j.mjs";
const owned=new WeakMap(),sign=(pack,state)=>(owned.set(state,pack),Object.freeze(state));
export const isTemariDownJClock=(p,s)=>isOriginalTemariDownJ(p)&&owned.get(s)===p;
const hit=Object.freeze({id:"kj1",power:120,hitType:3,hitx:15,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
export const readTemariDownJHitVO=(p,s)=>isTemariDownJClock(p,s)&&s.frame>=334&&s.frame<=352?hit:null;
export function enterTemariDownJ(pack,chain,a,input,{enabled=true,x=a?.x,speedPlus=.5}={}){
 if(!isOriginalTemariDownJ(pack)||!enabled||a?.slot!=="p2"||a.id!=="temari"||a.actorSymbol!==505||!a.alive||!a.grounded||a.inAir||
  ![1,-1].includes(a.facing)||![x,a.y].every(Number.isFinite)||!input?.attack||!input.down||input.up||input.jump||input.skill||input.super||input.dash||input.assist)return null;
 const idle=a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.actionState===0&&!a.move?.jumpState,
  fromJ2=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasTemariDownJGrant(chain,a.candidateJ);
 // Idle also owns catch1, which the original controller checks first.
 // Until that throw route is signed, don't consume a mixed horizontal command.
 if(!idle&&!fromJ2||idle&&(input.left||input.right))return null;
 return sign(pack,{id:a.id,actorSymbol:505,from:fromJ2?"砍2":"站立",x:x+(fromJ2?a.vecX*speedPlus:0),y:a.y,facing:a.facing,
  frame:328,pose:"attack",actionLabel:"砍技1",actionState:11,vecX:0,vecY:0,dampingX:0,qiDelta:0,soundFrame:null});
}
export function stepTemariDownJ(pack,s,{worldRan=true,animation=false,constrainedX=s.x}={}){
 if(!isTemariDownJClock(pack,s))throw TypeError("Expected original Temari down J");
 if(!worldRan)return s;
 const frame=s.frame+Number(animation);
 if(frame===363)return Object.freeze({...s,x:constrainedX,frame:1,pose:"idle",actionLabel:"站立",actionState:0,qiDelta:0,soundFrame:null});
 return sign(pack,{...s,x:constrainedX,frame,actionState:frame>=357?40:11,qiDelta:animation&&frame===329?10:0,
  soundFrame:animation&&[330,334].includes(frame)?frame:null});
}
