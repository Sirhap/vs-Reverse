// Original separate zero form #270 F98 first strike. The old walk displacement
// is already paid by the caller; F100 movement pays on the following world.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalIchigoZeroFirstJ} from "./original-stock-ichigo-zero.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakSet(),own=s=>{live.add(s);return F(s);};
const hit=F({id:"k1",power:40,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const neutral=i=>![ "left","right","up","down","guard","catch","jump","dash","super","assist"].some(k=>i?.[k]);
const attack=i=>i?.attack===true&&neutral(i)&&!i.skill;
export function enterIchigoZeroFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="ichigo_zero"||
   a.actorSymbol!=null&&a.actorSymbol!==270||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<=25&&a.vecX===7*a.facing))return null;
 return own({id:"ichigo_zero",actorSymbol:270,pose:"attack",actionLabel:"砍1",actionState:10,frame:98,x:a.x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
export function stepIchigoZeroFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,speedPlus=STOCK_WALK_SPEED_PLUS,input={}}={}){
 if(!live.has(s))throw Error("Expected Zero form #270 first strike");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw Error("Invalid stage clamp");
 const x=constrainedX+s.vecX*speedPlus,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/STOCK_WALK_SPEED_PLUS);
 // F106 allows J2 or neutral U; later resources must be signed, not simulated here.
 if(s.frame>=106&&s.frame<110&&neutral(input)&&(input.attack||input.skill)){
  const j=input.attack===true;
  return F({...s,x,frame:j?115:230,pose:"handoff",actionLabel:j?"砍2":"招1",actionState:j?10:11,soundFrame:null});
 }
 const frame=s.frame+Number(animation);
 if(frame===110)return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const launch=animation&&frame===100;
 return own({...s,x,frame,vecX:launch?3.5*s.facing:vecX,dampingX:launch?.35:s.dampingX,soundFrame:animation&&frame===102?102:null});
}
export function readIchigoZeroFirstJHitVO(pack,s){return isOriginalIchigoZeroFirstJ(pack)&&live.has(s)?hit:null;}
export function sampleIchigoZeroFirstJContact(pack,s,target,{animationTick,opposingPair}={}){
 const symbol={ichigo:642,naruto:737}[target?.id];
 if(!readIchigoZeroFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!symbol||target.actorSymbol!==symbol||!target.alive||
  !target.grounded||target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.canBeHit===false||(target.hitGap??0)!==0)return null;
 const m=pack.attackArea(s.frame,s.x,s.y,s.facing),t=stockSecondJWorldRect(readStockFirstJFrame(target.id,1).body,target);
 const rect=m&&stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},t);
 return rect?F({frame:s.frame,rect,hitVO:hit}):null;
}
