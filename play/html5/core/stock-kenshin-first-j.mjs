// Original Kenshin #618 F156, F158 speed12*0.5 and damping0.6, F164 grants J2/W+I.
// Existing walk pays before entry; new F158 movement pays on the next world.
import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalKenshinFirstJ} from "./original-stock-kenshin.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakSet(),own=s=>{live.add(s);return F(s);};
const hit=F({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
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
export function stepKenshinFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input={}}={}){
 if(!live.has(s))throw Error("Expected original Kenshin #618 first strike");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw Error("Invalid stage clamp");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 // F164 grants J2 and W+I; F168 clears; the signed J1 does not invent those follow-ups.
 if(s.frame>=164&&s.frame<168&&neutral(input)&&input.attack===true&&!input.skill)
  return F({...s,x,frame:174,pose:"handoff",actionLabel:"砍2",actionState:10,soundFrame:null});
 const frame=s.frame+Number(animation);
 if(frame===171)return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const launch=animation&&frame===158;
 return own({...s,x,frame,vecX:launch?6*s.facing:vecX,dampingX:launch?.6:s.dampingX,soundFrame:animation&&frame===160?160:null});
}
export function readKenshinFirstJHitVO(pack,s){return isOriginalKenshinFirstJ(pack)&&live.has(s)?hit:null;}
export function sampleKenshinFirstJContact(pack,s,target,{animationTick,opposingPair}={}){
 const symbol={ichigo:642,naruto:737}[target?.id];
 if(!readKenshinFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!symbol||target.actorSymbol!==symbol||!target.alive||
  !target.grounded||target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.canBeHit===false||(target.hitGap??0)!==0)return null;
 const m=pack.attackArea(s.frame,s.x,s.y,s.facing),t=stockSecondJWorldRect(readStockFirstJFrame(target.id,1).body,target);
 const rect=m&&stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},t);
 return rect?F({frame:s.frame,rect,hitVO:hit}):null;
}
