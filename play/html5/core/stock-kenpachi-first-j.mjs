// Ordinary Kenpachi F2 #503. F137 move5/damp.5 and F137–138 k1atm; F138 #55; F142 grant J2, F147 endAct, F149 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalKenpachiFirstJ} from "./original-stock-kenpachi.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:40,hitType:1,hitx:3,hity:0,hurtTime:200,hurtType:0,isBreakDef:false});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterKenpachiFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="kenpachi"||
   a.actorSymbol!=null&&a.actorSymbol!==503||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<19&&a.vecX===10*a.facing))return null;
 return own({id:"kenpachi",actorSymbol:503,pose:"attack",actionLabel:"砍1",actionState:10,frame:136,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
export function stepKenpachiFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input}={}){
 if(!live.has(s))throw TypeError("Expected original Kenpachi J1");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(s.frame>=142&&s.frame<147&&attack(input))return Object.freeze({...s,x,frame:153,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 const frame=s.frame+Number(animation);
 if(frame===149)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const propel=animation&&frame===137;
 return own({...s,x,frame,vecX:propel?5*s.facing:vecX,dampingX:propel?.5:s.dampingX,actionState:frame>=147?40:10,soundFrame:animation&&frame===138?138:null});
}
export function readKenpachiFirstJHitVO(pack,s){return live.has(s)&&isOriginalKenpachiFirstJ(pack)?hit:null;}
export function sampleKenpachiFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readKenpachiFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
