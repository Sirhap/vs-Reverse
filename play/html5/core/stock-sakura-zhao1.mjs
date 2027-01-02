// Original #629 neutral 招1 and independently owned Bullet #249/#259.
import {isOriginalSakuraZhao1} from "./original-stock-sakura-zhao1.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze,actors=new WeakMap(),shots=new WeakMap(),spawned=new WeakSet();
const own=(map,pack,v)=>{v=f(v);map.set(v,pack);return v;};
const vo=f({id:"zh1",power:30,hitType:1,hitx:3,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
const desc=f({249:f({left:1,hp:30,loopStart:1,loop:6,hit:7,remove:12}),259:f({left:3,hp:70,loopStart:8,loop:15,hit:16,remove:21})});
export const isSakuraZhao1=(p,a)=>isOriginalSakuraZhao1(p)&&actors.get(a)===p&&a.active==="sakura-zhao1";
// F360 starts the retreat/shadow; F367 is the first fire() callback.
export const canInterruptSakuraZhao1BeforeThrow=(p,a)=>isSakuraZhao1(p,a)&&a.frame>=360&&a.frame<367&&a.actionState===11&&a.phase==="attack"&&a.grounded===true&&!a.inAir&&a.isTouchBottom===true&&!a.spawn;
export function retireSakuraZhao1BeforeThrow(p,a){return canInterruptSakuraZhao1BeforeThrow(p,a)&&actors.delete(a);}
export const isSakuraZhao1Shot=(p,s)=>isOriginalSakuraZhao1(p)&&shots.get(s)===p;
export function beginSakuraZhao1(pack,a,command,{enabled=false}={}){
 if(!isOriginalSakuraZhao1(pack)||!enabled||command?.action!=="zhao1"||a?.id!=="sakura"||a.actorSymbol!==629||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||!a.isTouchBottom||
  a.active!=="move"||a.actionState!==0||a.cachedBodyFrame!==a.frame||a.hitGap!==0||a.isAllowBeHit!==true||
  !(a.pose==="idle"&&a.frame===1&&a.vecX===0||a.pose==="walk"&&a.frame>=10&&a.frame<=23&&a.vecX===6*a.facing)||a.vecY!==0||
  ![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing))return null;
 return own(actors,pack,{...a,active:"sakura-zhao1",pose:"attack",phase:"attack",actionLabel:"招1",actionState:11,frame:358,
  vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0,gravity:4,isApplyG:true,isFighter:true,shadow:false,qiDelta:0,cue:null,spawn:false});
}
export function stepSakuraZhao1(pack,a,{stage,camera,animation=false,worldRan=true,speedPlus=.5,position=a}={}){
 if(!isSakuraZhao1(pack,a)||!stage)return null;
 if(!worldRan)return a;
 const moved=stepStockJumpPhysics({...a,x:position.x,y:position.y,vec2X:position.vec2X??a.vec2X??0},{stage,camera,speedPlus,actorSpeedPlus:speedPlus});
 const frame=a.frame+Number(animation);
 if(frame===396)return own(actors,pack,{...moved,frame:1,active:"move",pose:"idle",phase:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,dampingY:0,shadow:false,qiDelta:0,cue:null,spawn:false});
 const spawn=animation&&[367,377].includes(frame);
 return own(actors,pack,{...moved,frame,grounded:!moved.inAir,actionState:frame>=391?40:11,
  ...(animation&&frame===360?{vecX:-12*a.facing,dampingX:.6,shadow:true}:{}),
  ...(animation&&frame===380?{shadow:false}:{}),qiDelta:animation&&frame===359?5:0,cue:spawn?250:null,spawn});
}
export function spawnSakuraZhao1Shot(pack,a){
 if(!isSakuraZhao1(pack,a)||!a.spawn||spawned.has(a))return null;
 const pos=pack.spawn(a),d=pos&&desc[pos.symbol];if(!d)return null;
 spawned.add(a);
 return own(shots,pack,{...pos,left:d.left,hp:d.hp,hpMax:d.hp,hold:120,vecX:15*a.facing,hitSpeedX:3*a.facing,phase:"flight"});
}
export function advanceSakuraZhao1Shot(pack,s,animation,stage,{speedPlus=.5}={}){
 if(!isSakuraZhao1Shot(pack,s)||!stage)return null;
 const d=desc[s.symbol];let {x,hold,frame}=s;
 if(s.phase==="flight"){
  x+=s.vecX*speedPlus;
  if(--hold<=0||x>stage.right+20||x<stage.left-20||s.y>stage.bottom+20)return null;
 }
 if(animation){frame++;if(frame===d.loop)frame=d.loopStart;if(frame===d.remove)return null;}
 return own(shots,pack,{...s,x,hold,frame});
}
export function sampleSakuraZhao1Shot(pack,s,body,{wall=false}={}){
 if(!isSakuraZhao1Shot(pack,s)||s.phase!=="flight")return null;
 const contact=stockSecondJIntersection(pack.bulletBody(s),body);if(!contact)return null;
 const left=s.left-1,hitSpeedX=wall?(Math.abs(s.hitSpeedX)<1?0:s.hitSpeedX*.5):s.hitSpeedX;
 return f({hitVO:vo,contact,updated:own(shots,pack,{...s,left,hitSpeedX,vecX:hitSpeedX,frame:left?s.frame:desc[s.symbol].hit,phase:left?"flight":"hit"})});
}
