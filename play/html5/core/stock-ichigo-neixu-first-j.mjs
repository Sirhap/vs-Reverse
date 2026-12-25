// Original inner-hollow #729 F174, F176 speed9*0.5 with damping0.45, F182 grants J2/S+I.
// Existing walk pays before entry; new F176 movement pays on the next world.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalIchigoNeixuFirstJ} from "./original-stock-ichigo-neixu.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakSet(),own=s=>{live.add(s);return F(s);};
const hit=F({id:"k1",power:30,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const neutral=i=>![ "left","right","up","down","guard","catch","jump","dash","super","assist"].some(k=>i?.[k]);
const attack=i=>i?.attack===true&&neutral(i)&&!i.skill;
export function enterIchigoNeixuFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="ichigo_neixu"||
   a.actorSymbol!=null&&a.actorSymbol!==729||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<=25&&a.vecX===9*a.facing))return null;
 return own({id:"ichigo_neixu",actorSymbol:729,pose:"attack",actionLabel:"砍1",actionState:10,frame:174,x:a.x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
export function stepIchigoNeixuFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input={}}={}){
 if(!live.has(s))throw Error("Expected original inner-hollow #729 first strike");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw Error("Invalid stage clamp");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 // F182 grants J2 and S+I; the signed J1 does not invent those follow-ups.
 if(s.frame>=182&&s.frame<191&&neutral(input)&&input.attack===true&&!input.skill)
  return F({...s,x,frame:199,pose:"handoff",actionLabel:"砍2",actionState:10,soundFrame:null});
 const frame=s.frame+Number(animation);
 if(frame===191)return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const launch=animation&&frame===176;
 return own({...s,x,frame,vecX:launch?4.5*s.facing:vecX,dampingX:launch?.45:s.dampingX,soundFrame:animation&&frame===178?178:null});
}
export function readIchigoNeixuFirstJHitVO(pack,s){return isOriginalIchigoNeixuFirstJ(pack)&&live.has(s)?hit:null;}
export function sampleIchigoNeixuFirstJContact(pack,s,target,{animationTick,opposingPair}={}){
 const symbol={ichigo:642,naruto:737}[target?.id];
 if(!readIchigoNeixuFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!symbol||target.actorSymbol!==symbol||!target.alive||
  !target.grounded||target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.canBeHit===false||(target.hitGap??0)!==0)return null;
 const m=pack.attackArea(s.frame,s.x,s.y,s.facing),t=stockSecondJWorldRect(readStockFirstJFrame(target.id,1).body,target);
 const rect=m&&stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},t);
 return rect?F({frame:s.frame,rect,hitVO:hit}):null;
}
