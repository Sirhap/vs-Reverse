// #1168 砍技2 emits movement instructions. Ground collision and the landing/fall handoff belong to the host.
import {isOriginalIchigoWanjieUpJ} from "./original-stock-ichigo-wanjie.mjs";
import {isIchigoWanjieSecondJ} from "./stock-ichigo-wanjie-second-j.mjs";
const F=Object.freeze,actors=new WeakMap(),own=(p,o)=>{const s=F(o);actors.set(s,p);return s;};
const near=F({id:"kj21",power:20,hitType:4,hitx:1,hity:-14,hurtTime:350,hurtType:0,isBreakDef:false}),back=F({id:"kj2",power:70,hitType:6,hitx:1,hity:15,hurtTime:500,hurtType:0,isBreakDef:false});
export const isIchigoWanjieUpJ=(s,p)=>actors.has(s)&&actors.get(s)===p&&isOriginalIchigoWanjieUpJ(p);
export function enterIchigoWanjieUpJ(p,a,keys,{secondPack,enabled=true,worldRan=true}={}){
 const after=isIchigoWanjieSecondJ(a,secondPack)&&a.grants?.skill2==="砍技2"&&a.frame>=170&&a.frame<=176;
 if(!isOriginalIchigoWanjieUpJ(p)||!enabled||!worldRan||a?.id!=="ichigo_wanjie"||a.actorSymbol!==1168||![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing)||
  (!after&&!(a.active==="move"&&a.alive&&a.grounded&&!a.inAir&&a.actionState===0&&(a.pose==="idle"&&a.frame===1||a.pose==="walk"&&a.frame>=10&&a.frame<=17)))||
  !keys?.attack||!keys.up||keys.down||keys.jump||keys.super||keys.assist||keys.skill||keys.dash||keys.catch)return null;
 return own(p,{id:a.id,actorSymbol:1168,pose:"attack",actionLabel:"砍技2",actionState:11,frame:238,x:a.x,y:a.y,facing:a.facing,airMove:false,airSkill:null,
  cue:null,qiDelta:0,velocity:null,damping:null,shine:null});
}
export function stepIchigoWanjieUpJ(p,s,{worldRan=true,animation=false,x=s?.x,y=s?.y}={}){
 if(!isIchigoWanjieUpJ(s,p)||s.pose==="handoff"||![x,y].every(Number.isFinite))return null;if(!worldRan)return s;
 const frame=s.frame+Number(animation);
 return own(p,{...s,x,y,frame,pose:frame===260?"handoff":"attack",actionState:frame===260?null:11,
  qiDelta:animation&&frame===239?10:0,cue:animation&&[239,253].includes(frame)?frame:null,velocity:animation&&frame===240?F([0,-20]):null,
  damping:animation&&frame===248?F([0,3]):null,shine:animation&&frame===241?658063:null,airMove:frame>=255&&frame<260,airSkill:frame>=257&&frame<260?"跳招":null});
}
export const readIchigoWanjieUpJHitVO=(p,s)=>!isIchigoWanjieUpJ(s,p)?null:s.frame>=241&&s.frame<=247?near:s.frame===253||s.frame===254?back:null;
