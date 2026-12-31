// Ground-authorized #505 招3. The rise uses both physical axes, not an air
// attack grant. The four opening frames really have no bdmn.
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {isOriginalJuggoUpU} from "./original-stock-juggo.mjs";
import {hasJuggoChainGrant} from "./stock-juggo-first-j.mjs";
const F=Object.freeze,live=new WeakMap(),own=(p,s)=>(live.set(s,p),F(s));
const hit=(id,power,hitType,hitx,hity,hurtTime,hurtType)=>F({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef:false});
const attacks=F({zh3:hit("zh3",100,3,10,-10,500,0),zh32:hit("zh32",80,0,-15,10,0,1)});
export const isJuggoUpU=(p,s)=>isOriginalJuggoUpU(p)&&live.get(s)===p;
export const readJuggoUpUHitVO=(p,s)=>isJuggoUpU(p,s)?attacks[p.attackId(s.frame)]??null:null;
const decay=(v,d,sp)=>Math.sign(v)*Math.max(0,Math.abs(v)-Math.max(0,d*sp/.5));
export function tickJuggoUpU(p,a,i,{enabled=true,worldRan=true,animation=false,x=a?.x,speedPlus=.5,stage,camera}={}){
 if(!isOriginalJuggoUpU(p)||a?.id!=="juggo"||a.actorSymbol!==505||a.slot!=="p2"||!a.alive||![1,-1].includes(a.facing)||![x,a.y,a.vecX,speedPlus].every(Number.isFinite))return null;
 const source=a.active==="juggo-up-u"&&a.juggoUpU?.frame===a.frame&&isJuggoUpU(p,a.juggoUpU)?a.juggoUpU:null;if(!worldRan)return source;
 let s;
 if(!source){
  const free=a.active==="move"&&a.actionState===0&&!a.move?.jumpState&&(a.pose==="idle"&&a.frame===1&&a.vecX===0||a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===7*a.facing);
  const chain=a.active==="candidate-j"&&a.candidateJ?.frame===a.frame&&hasJuggoChainGrant(a.candidateJ,"up-u");
  if(!enabled||!a.grounded||a.inAir||!i?.skill||!i.up||i.down||i.attack||i.super||i.jump||i.assist||i.dash||i.catch||(!free&&!chain))return null;
  const v=a.vec2X??0,d=a.damping2X??0;
  s=createStockJump("juggo",{actorSymbol:505,from:free?a.pose:a.actionLabel,x:x+(a.vecX+v)*speedPlus,y:a.y,vec2X:decay(v,d,speedPlus),damping2X:d,facing:a.facing,
   platformContact:a.platformContact??null,frame:465,phase:"acting",pose:"attack",actionLabel:"招3",actionState:11,shadow:false});
 }else{
  const c=camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera;
  s=stepStockJumpPhysics({...source,x:a.x,y:a.y,vec2X:a.vec2X??source.vec2X,vec2Y:a.vec2Y??source.vec2Y,damping2X:a.damping2X??source.damping2X,damping2Y:a.damping2Y??source.damping2Y},{stage,camera:c,speedPlus});
  s.controllerOnFloor=source.controllerOnFloor&&!s.inAir;
 }
 s.frame+=Number(animation);s.grounded=!s.inAir;s.soundFrame=animation&&[467,471].includes(s.frame)?s.frame:null;s.qiDelta=Number(animation&&s.frame===466)*5;
 if(animation&&s.frame===467)Object.assign(s,{vecX:10*s.facing,vecY:-13,dampingX:.5,dampingY:.5,shadow:true});
 if(s.frame===480){s.actionState=40;s.shadow=false;}
 if(s.frame===487){const fall=!s.controllerOnFloor;Object.assign(s,{fromFrame:487,frame:fall?59:1,phase:fall?"fall":"idle",pose:fall?"jump":"idle",actionState:0,actionLabel:fall?"落":"站立",vecX:0,shadow:false});}
 return own(p,s);
}
