import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalYinFirstJ} from "./original-stock-yin.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:2,hitx:5,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterYinFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="yin"||
   a.actorSymbol!=null&&a.actorSymbol!==435||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<23&&a.vecX===10*a.facing))return null;
 return own({id:"yin",actorSymbol:435,pose:"attack",actionLabel:"砍1",actionState:10,frame:151,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,pendingEntry:true,soundFrame:null});
}
export function stepYinFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input}={}){
 if(!live.has(s))throw TypeError("Expected original Yin J1");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const x=constrainedX+(s.pendingEntry?0:s.vecX*STOCK_WALK_SPEED_PLUS),vecX=s.pendingEntry?s.vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(s.frame>=156&&s.frame<162&&attack(input))return Object.freeze({...s,x,frame:180,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 const frame=s.frame+Number(animation);
 if(frame===171)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 return own({...s,x,frame,vecX:animation&&frame===153?10*s.facing:vecX,dampingX:animation&&frame===153?1:s.dampingX,pendingEntry:false,actionState:frame>=162?40:10,soundFrame:animation&&frame===153?153:null});
}
export function readYinFirstJHitVO(pack,s){return live.has(s)&&isOriginalYinFirstJ(pack)?hit:null;}
export function sampleYinFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readYinFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
