// Original Juggo/重吾 F2 #505: F120 moves at whole raw speed; F121–122 k1atm,
// F126 grants J2/Skill2, F131 ends action, F134 immediately returns to idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalJuggoFirstJ} from "./original-stock-juggo.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const active=new WeakSet(),own=s=>{active.add(s);return Object.freeze(s);};
const hitVO=Object.freeze({id:"k1",power:40,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
export function enterJuggoFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||a?.id!=="juggo"||a.actorSymbol!=null&&a.actorSymbol!==505||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===7*a.facing)||
    a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||input?.attack!==true||
    ["left","right","up","down","jump","dash","super","skill","assist"].some(k=>input[k]))return null;
 return own({id:a.id,actorSymbol:505,x:a.x,y:a.y,facing:a.facing,frame:120,pose:"attack",actionState:10,actionLabel:"砍1",
    vecX:7*a.facing,vecY:0,dampingX:.7,soundFrame:null,pendingEntry:true});
}
export function stepJuggoFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x}={}){
 if(!active.has(a))throw new TypeError("Live source Juggo first J required");
 if(!worldRan)return a;
 if(!Number.isFinite(constrainedX))throw new TypeError("Invalid source stage position");
 const x=constrainedX+(a.pendingEntry?0:a.vecX*STOCK_WALK_SPEED_PLUS),frame=a.frame+Number(animation),
  v=a.pendingEntry?a.vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX);
 if(frame===134)return Object.freeze({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,soundFrame:null,pendingEntry:false});
 return own({...a,x,frame,vecX:v,soundFrame:animation&&frame===121?121:null,actionState:frame>=131?40:10,pendingEntry:false});
}
export const readJuggoFirstJHitVO=(pack,a)=>isOriginalJuggoFirstJ(pack)&&active.has(a)?hitVO:null;
export function sampleJuggoFirstJContact(pack,a,target,{animationTick,opposingPair}={}){
 if(!readJuggoFirstJHitVO(pack,a)||animationTick!==true||opposingPair!==true||target?.fighterId!=="ichigo"||target.actorSymbol!==642||
  target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立"||!target.alive||!target.grounded)return null;
 const h=pack.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=h&&stockSecondJIntersection({left:h.x,top:h.y,right:h.x+h.width,bottom:h.y+h.height},
  stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:a.frame,hitVO,rect}):null;
}
