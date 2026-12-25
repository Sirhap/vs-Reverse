// Bankai F3 #1054, static k1: two authored hit rectangles and no invented movement.
import {isOriginalByakuyaWanjieFirstJ} from "./original-stock-byakuya-wanjie.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:1,hitx:3,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterByakuyaWanjieFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="byakuya_wanjie"||
   a.actorSymbol!=null&&a.actorSymbol!==1054||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<17&&a.vecX===13*a.facing))return null;
 return own({id:"byakuya_wanjie",actorSymbol:1054,pose:"attack",actionLabel:"砍1",actionState:10,frame:154,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
export function stepByakuyaWanjieFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input}={}){
 if(!live.has(s))throw TypeError("Expected original ByakuyaWanjie J1");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const x=constrainedX;
 if(s.frame>=167&&s.frame<173&&attack(input))return Object.freeze({...s,x,frame:194,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 const frame=s.frame+Number(animation);
 if(frame===179)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 return own({...s,x,frame,actionState:frame>=173?40:10,soundFrame:animation&&frame===156?156:null});
}
export function readByakuyaWanjieFirstJHitVO(pack,s){return live.has(s)&&isOriginalByakuyaWanjieFirstJ(pack)?hit:null;}
export function sampleByakuyaWanjieFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readByakuyaWanjieFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
