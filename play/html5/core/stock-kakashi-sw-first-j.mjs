// Kamui F2/#551: F145 immediate #97, F147 raw3, F149 #53, F153 stop/chain, F158 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalKakashiSwFirstJ} from "./original-stock-kakashi-sw.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:40,hitType:2,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterKakashiSwFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="kakashi_sw"||
   a.actorSymbol!=null&&a.actorSymbol!==551||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<26&&a.vecX===12*a.facing))return null;
 return own({id:"kakashi_sw",actorSymbol:551,pose:"attack",actionLabel:"砍1",actionState:10,frame:145,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null,entryPending:true});
}
export function stepKakashiSwFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input}={}){
 if(!live.has(s))throw TypeError("Expected original KakashiSw J1");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(s.frame>=153&&s.frame<158&&attack(input))return Object.freeze({...s,x,frame:163,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 const frame=s.frame+Number(animation);
 if(frame===158)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const propel=animation&&frame===147;
 return own({...s,x,frame,vecX:frame===153?0:propel?3*s.facing:vecX,dampingX:0,actionState:10,entryPending:false,soundFrame:s.entryPending?145:animation&&frame===149?149:null});
}
export function readKakashiSwFirstJHitVO(pack,s){return live.has(s)&&isOriginalKakashiSwFirstJ(pack)?hit:null;}
export function sampleKakashiSwFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readKakashiSwFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
