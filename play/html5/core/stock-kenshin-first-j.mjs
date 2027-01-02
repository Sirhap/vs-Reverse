// Original Kenshin #618 F156, F158 speed12*0.5 and damping0.6, F164 grants J2/W+I.
// Existing walk pays before entry; new F158 movement pays on the next world.
import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalKenshinFirstJ,isOriginalKenshinChain} from "./original-stock-kenshin.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakSet(),own=s=>{live.add(s);return F(s);};
const hit=F({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const k2=F({id:"k2",power:30,hitType:1,hitx:3,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
const k3=F({id:"k3",power:60,hitType:6,hitx:8,hity:-8,hurtTime:600,hurtType:0,isBreakDef:false});
const chainClocks=new WeakMap(),chain=(s,pack)=>{chainClocks.set(s,pack);return own(s);};
const neutral=i=>![ "left","right","up","down","guard","catch","jump","dash","super","assist"].some(k=>i?.[k]);
const attack=i=>i?.attack===true&&neutral(i)&&!i.skill;
export function enterKenshinFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false,actorSnapshot}={}){
 const move=actorSnapshot?.move;
 const landing=fromLanding&&hasJumpLandingAttack(move)&&move.actor.id==="kenshin"&&a?.pose==="jump"&&
  !a.inAir&&a.vecX===0&&a.frame===move.actor.frame&&a.facing===move.actor.facing&&a.x===move.actor.x&&a.y===move.actor.y;
 const pressed=landing?input?.attack===true&&!input.up&&!input.down&&!input.jump:attack(input);
 if(!enabled||preempted||alive!==true||grounded!==true||!pressed||a?.id!=="kenshin"||
   a.actorSymbol!=null&&a.actorSymbol!==618||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(landing||a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<=20&&a.vecX===12*a.facing))return null;
 return own({id:"kenshin",actorSymbol:618,pose:"attack",actionLabel:"砍1",actionState:10,frame:156,x:a.x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
export function stepKenshinFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input={},chainPack=null}={}){
 if(!live.has(s))throw Error("Expected original Kenshin #618 first strike");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw Error("Invalid stage clamp");
 const j2=s.actionLabel==="砍2",j3=s.actionLabel==="砍3",later=j2||j3;
 if(later&&(!isOriginalKenshinChain(chainPack)||chainClocks.get(s)!==chainPack))throw Error("Expected original Kenshin chain clock");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 const canFollow=!j3&&(j2?s.frame>=180&&s.frame<186:s.frame>=164&&s.frame<168);
 if(canFollow&&isOriginalKenshinChain(chainPack)&&attack(input))
  return chain({...s,x,frame:j2?194:174,pose:"attack",actionLabel:j2?"砍3":"砍2",actionState:10,
    vecX:j2?9.6*s.facing:0,dampingX:j2?.96:0,soundFrame:null,shine:false},chainPack);
 const frame=s.frame+Number(animation);
 if(frame===(j3?219:j2?192:171))return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,soundFrame:null,shine:false});
 const launch=animation&&frame===(j2?175:158)&&!j3,close=j3?211:j2?186:168;
 const n={...s,x,frame,actionState:frame>=close?40:10,vecX:launch?(j2?9.6:6)*s.facing:vecX,dampingX:launch?(j2?.96:.6):s.dampingX,
  soundFrame:animation&&[160,175,195,198].includes(frame)?frame:null,shine:animation&&frame===197};
 return later?chain(n,chainPack):own(n);
}
export function readKenshinFirstJHitVO(pack,s){
 if(!live.has(s))return null;
 if(isOriginalKenshinFirstJ(pack)&&s.actionLabel==="砍1")return hit;
 if(isOriginalKenshinChain(pack)&&chainClocks.get(s)===pack)return s.actionLabel==="砍2"?k2:s.actionLabel==="砍3"?k3:null;
 return null;
}
export function sampleKenshinFirstJContact(pack,s,target,{animationTick,opposingPair}={}){
 const symbol={ichigo:642,naruto:737}[target?.id];
 const hitVO=readKenshinFirstJHitVO(pack,s);
 if(!hitVO||animationTick!==true||opposingPair!==true||!symbol||target.actorSymbol!==symbol||!target.alive||
  !target.grounded||target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.canBeHit===false||(target.hitGap??0)!==0)return null;
 const m=pack.attackArea(s.frame,s.x,s.y,s.facing),t=stockSecondJWorldRect(readStockFirstJFrame(target.id,1).body,target);
 const rect=m&&stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},t);
 return rect?F({frame:s.frame,rect,hitVO}):null;
}
