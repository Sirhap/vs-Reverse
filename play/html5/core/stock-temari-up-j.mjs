// Ordinary #505 W+J (砍技2): F285–290 has no bdmn; it is not a steel-body flag.
import {isOriginalTemariUpJ} from "./original-stock-temari.mjs";
const owned=new WeakMap(),sign=(pack,state)=>(owned.set(state,pack),Object.freeze(state));
export const isTemariUpJClock=(p,s)=>isOriginalTemariUpJ(p)&&owned.get(s)===p;
const hit=Object.freeze({id:"kj2",power:100,hitType:5,hitx:10,hity:-10,hurtTime:500,hurtType:0,isBreakDef:true});
export const readTemariUpJHitVO=(p,s)=>isTemariUpJClock(p,s)&&s.frame>=287&&s.frame<=289?hit:null;
export function enterTemariUpJ(pack,a,input,{enabled=true,x=a?.x,speedPlus=.5}={}){
 if(!isOriginalTemariUpJ(pack)||!enabled||a?.slot!=="p2"||a.id!=="temari"||a.actorSymbol!==505||!a.alive||!a.grounded||a.inAir||
  ![1,-1].includes(a.facing)||![x,a.y].every(Number.isFinite)||!input?.attack||!input.up||input.down||input.jump||input.skill||input.super||input.dash||input.assist)return null;
 // The original controller grants skill2 in both standing and walking, not in
 // active ordinary J. A mixed horizontal command can belong to earlier catch1.
 const idle=a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.actionState===0&&!a.move?.jumpState,
  walk=a.active==="move"&&a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.actionState===0&&a.vecX===9*a.facing&&!a.move?.jumpState;
 if(!idle&&!walk||input.left||input.right)return null;
 return sign(pack,{id:a.id,actorSymbol:505,from:walk?"走":"站立",x:x+(walk?a.vecX*speedPlus:0),y:a.y,facing:a.facing,
  frame:279,pose:"attack",actionLabel:"砍技2",actionState:11,vecX:0,vecY:0,dampingX:0,qiDelta:0,soundFrame:null});
}
export function stepTemariUpJ(pack,s,{worldRan=true,animation=false,constrainedX=s.x,speedPlus=.5}={}){
 if(!isTemariUpJClock(pack,s))throw TypeError("Expected original Temari up J");
 if(!worldRan)return s;
 const frame=s.frame+Number(animation),x=constrainedX+s.vecX*speedPlus,launch=animation&&frame===285;
 if(frame===310)return Object.freeze({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,qiDelta:0,soundFrame:null});
 return sign(pack,{...s,x,frame,actionState:frame>=300?40:11,vecX:launch?9*s.facing:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/.5),
  dampingX:launch ? .9 : s.dampingX,qiDelta:animation&&frame===280?10:0,soundFrame:animation&&[280,285].includes(frame)?frame:null});
}
