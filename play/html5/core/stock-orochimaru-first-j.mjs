// Ordinary Orochimaru F2/#559: F164 砍1, F165 movePercent(1)/damping(.1),
// F166–167 source k1atm, F169 grants 砍11, F174 end, F179 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalOrochimaruFirstJ} from "./original-stock-orochimaru.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hitVO=Object.freeze({id:"k1",power:20,hitType:1,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
export function enterOrochimaruFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||a?.id!=="orochimaru"||a.actorSymbol!=null&&a.actorSymbol!==559||
  !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===10*a.facing)||
  a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||input?.attack!==true||
  ["left","right","up","down","jump","dash","super","skill","assist"].some(k=>input[k]))return null;
 return own({id:a.id,actorSymbol:559,x:a.x,y:a.y,facing:a.facing,frame:164,pose:"attack",actionState:10,actionLabel:"砍1",vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
export function stepOrochimaruFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x}={}){
 if(!live.has(a))throw new TypeError("Live source Orochimaru first J required");
 if(!worldRan)return a;
 if(!Number.isFinite(constrainedX))throw new TypeError("Invalid source stage position");
 const x=constrainedX+a.vecX*STOCK_WALK_SPEED_PLUS,frame=a.frame+Number(animation),v=Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX);
 if(frame===179)return Object.freeze({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,soundFrame:null});
 const launch=animation&&frame===165;
 return own({...a,x,frame,vecX:launch?10*a.facing:v,dampingX:launch?1:a.dampingX,
  soundFrame:animation&&frame===166?166:null,actionState:frame>=174?40:10});
}
export const readOrochimaruFirstJHitVO=(pack,a)=>isOriginalOrochimaruFirstJ(pack)&&live.has(a)?hitVO:null;
export function sampleOrochimaruFirstJContact(pack,a,target,{animationTick,opposingPair}={}){
 if(!readOrochimaruFirstJHitVO(pack,a)||animationTick!==true||opposingPair!==true||target?.fighterId!=="ichigo"||target.actorSymbol!==642||
  target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立"||!target.alive||!target.grounded)return null;
 const h=pack.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=h&&stockSecondJIntersection({left:h.x,top:h.y,right:h.x+h.width,bottom:h.y+h.height},stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:a.frame,hitVO,rect}):null;
}
