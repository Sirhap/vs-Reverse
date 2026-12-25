import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalOrihimeFirstJ} from "./original-stock-orihime.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterOrihimeFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="orihime"||
   a.actorSymbol!=null&&a.actorSymbol!==503||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<26&&a.vecX===6.5*a.facing))return null;
 return own({id:"orihime",actorSymbol:503,pose:"attack",actionLabel:"砍1",actionState:10,frame:367,
  x:a.x,y:a.y,facing:a.facing,vecX:7.8*a.facing,dampingX:.39,vecY:0,pendingEntry:true,soundFrame:null});
}
export function stepOrihimeFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input}={}){
 if(!live.has(s))throw TypeError("Expected original Orihime J1");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const x=constrainedX+(s.pendingEntry?0:s.vecX*STOCK_WALK_SPEED_PLUS),vecX=s.pendingEntry?s.vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(s.frame>=374&&s.frame<377&&attack(input))return Object.freeze({...s,x,frame:392,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 const frame=s.frame+Number(animation);
 if(frame===387)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 return own({...s,x,frame,vecX,pendingEntry:false,actionState:frame>=377?40:10,soundFrame:animation&&frame===371?371:null});
}
export function readOrihimeFirstJHitVO(pack,s){return live.has(s)&&isOriginalOrihimeFirstJ(pack)?hit:null;}
export function sampleOrihimeFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readOrihimeFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
