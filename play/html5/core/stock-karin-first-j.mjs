// Karin ordinary F2 #425. F165 pays movePercent(1)/dampingPercent(.1);
// 167–168 true k1atm; F171 authorizes J2, F176 endAct, F179 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalKarinFirstJ} from "./original-stock-karin.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:2,hitx:4,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterKarinFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="karin"||
   a.actorSymbol!=null&&a.actorSymbol!==425||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<19&&a.vecX===10*a.facing))return null;
 return own({id:"karin",actorSymbol:425,pose:"attack",actionLabel:"砍1",actionState:10,frame:165,
  x:a.x,y:a.y,facing:a.facing,vecX:10*a.facing,dampingX:1,vecY:0,pendingEntry:true,soundFrame:null});
}
export function stepKarinFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input}={}){
 if(!live.has(s))throw TypeError("Expected original Karin J1");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const x=constrainedX+(s.pendingEntry?0:s.vecX*STOCK_WALK_SPEED_PLUS),vecX=s.pendingEntry?s.vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(s.frame>=171&&s.frame<176&&attack(input))return Object.freeze({...s,x,frame:188,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 const frame=s.frame+Number(animation);
 if(frame===179)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 return own({...s,x,frame,vecX,pendingEntry:false,actionState:frame>=176?40:10,soundFrame:animation&&frame===167?167:null});
}
export function readKarinFirstJHitVO(pack,s){return live.has(s)&&isOriginalKarinFirstJ(pack)?hit:null;}
export function sampleKarinFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readKarinFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||t?.id!=="ichigo"||t.actorSymbol!==642||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
