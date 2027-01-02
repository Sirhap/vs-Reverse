// Madara ordinary F2 #906. F115 entry, F116 #113 source sound,
// F117 movePercent(1)/dampingPercent(.1), F117–118 k1atm, F121 grants, F127 idle (no endAct).
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalMadaraFirstJ,isOriginalMadaraJ2,isOriginalMadaraJ3} from "./original-stock-madara.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const j2Clocks=new WeakMap(),j2=(s,pack)=>{s=Object.freeze(s);j2Clocks.set(s,pack);return s;};
const j3Clocks=new WeakMap(),j3=(s,pack)=>{s=Object.freeze(s);j3Clocks.set(s,pack);return s;};
const k2=Object.freeze({id:"k2",power:30,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const k3=Object.freeze({id:"k3",power:40,hitType:2,hitx:2,hity:-2,hurtTime:400,hurtType:0,isBreakDef:false});
export const hasMadaraJ2Grant=s=>live.has(s)&&s.actionLabel==="砍1"&&s.frame>=121&&s.frame<127;
export const isMadaraJ2Clock=(pack,s)=>isOriginalMadaraJ2(pack)&&j2Clocks.get(s)===pack;
export const hasMadaraJ3Grant=(pack,s)=>isMadaraJ2Clock(pack,s)&&s.actionLabel==="砍2"&&s.frame>=141&&s.frame<150;
export const isMadaraJ3Clock=(pack,s)=>isOriginalMadaraJ3(pack)&&j3Clocks.get(s)===pack;
const hit=Object.freeze({id:"k1",power:30,hitType:2,hitx:5,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterMadaraFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="madara"||
   a.actorSymbol!=null&&a.actorSymbol!==906||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<17&&a.vecX===14*a.facing))return null;
 return own({id:"madara",actorSymbol:906,pose:"attack",actionLabel:"砍1",actionState:10,frame:115,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
export function stepMadaraFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null,thirdPack=null}={}){
 const second=s.actionLabel==="砍2",third=s.actionLabel==="砍3";
 if(third?!isMadaraJ3Clock(thirdPack,s):second?!isMadaraJ2Clock(chainPack,s):!live.has(s))throw TypeError("Expected original Madara strike");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(!second&&!third&&hasMadaraJ2Grant(s)&&attack(input)&&isOriginalMadaraJ2(chainPack))
  return j2({...s,x,frame:132,pose:"attack",actionLabel:"砍2",actionState:10,vecX:7*s.facing,vecY:0,dampingX:0,soundFrame:null},chainPack);
 if(second&&hasMadaraJ3Grant(chainPack,s)&&attack(input)&&isOriginalMadaraJ3(thirdPack))
  return j3({...s,x,frame:152,pose:"attack",actionLabel:"砍3",actionState:10,vecX:14*.3*s.facing,vecY:0,dampingX:14*.06,soundFrame:null},thirdPack);
 const frame=s.frame+Number(animation);
 if(third){
  if(frame===170)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
  return j3({...s,x,frame,vecX,actionState:frame>=165?40:10,soundFrame:animation&&frame===154?154:null},thirdPack);
 }
 if(second){
  if(frame===150)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
  return j2({...s,x,frame,vecX,dampingX:animation&&frame===135?.7:s.dampingX,actionState:frame>=147?40:10,soundFrame:animation&&frame===134?134:null},chainPack);
 }
 if(frame===127)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const propel=animation&&frame===117;
 return own({...s,x,frame,vecX:propel?14*s.facing:vecX,dampingX:propel?14*.1:s.dampingX,actionState:10,soundFrame:animation&&frame===116?116:null});
}
export function readMadaraFirstJHitVO(pack,s){return isMadaraJ3Clock(pack,s)?k3:isMadaraJ2Clock(pack,s)?k2:live.has(s)&&isOriginalMadaraFirstJ(pack)?hit:null;}
export function sampleMadaraFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!isOriginalMadaraFirstJ(pack)||!readMadaraFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||t?.id!=="ichigo"||t.actorSymbol!==642||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
