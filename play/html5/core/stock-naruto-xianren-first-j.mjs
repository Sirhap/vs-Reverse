// Sage Naruto #539 F147 砍1, F159 idle("收")→F45/46→F47 standing.
// The alternate outer F3 and ordinary Naruto are not admitted.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalNarutoXianrenFirstJ} from "./original-stock-naruto-xianren.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hitVO=Object.freeze({id:"k1",power:30,hitType:2,hitx:1,hity:0,hurtTime:250,hurtType:0,isBreakDef:false});
export function enterNarutoXianrenFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||a?.id!=="naruto_xianren"||a.actorSymbol!=null&&a.actorSymbol!==539||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<25&&a.vecX===9*a.facing)||
    a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||input?.attack!==true||
    ["left","right","up","down","jump","dash","super","skill","assist"].some(k=>input[k]))return null;
 return own({id:a.id,actorSymbol:539,x:a.x,y:a.y,facing:a.facing,frame:147,pose:"attack",actionState:10,actionLabel:"砍1",
   vecX:4.5*a.facing,vecY:0,dampingX:.45,soundFrame:null,pendingEntry:true});
}
export function stepNarutoXianrenFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x}={}){
 if(!live.has(a))throw new TypeError("Live source Sage Naruto first J required");
 if(!worldRan)return a;
 if(!Number.isFinite(constrainedX))throw new TypeError("Invalid source stage position");
 const x=constrainedX+(a.pendingEntry?0:a.vecX*STOCK_WALK_SPEED_PLUS),frame=a.frame+Number(animation),
  v=a.pendingEntry?a.vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX);
 if(frame===159)return own({...a,x,frame:45,pose:"recover",actionState:0,actionLabel:"收",vecX:0,vecY:0,dampingX:0,soundFrame:null,pendingEntry:false});
 if(frame===47&&a.actionLabel==="收")return Object.freeze({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,soundFrame:null,pendingEntry:false});
 return own({...a,x,frame,vecX:v,soundFrame:animation&&frame===150?150:null,
  actionState:a.actionLabel==="收"?0:frame>=156?40:10,pendingEntry:false});
}
export const readNarutoXianrenFirstJHitVO=(pack,a)=>isOriginalNarutoXianrenFirstJ(pack)&&live.has(a)&&a.actionLabel==="砍1"?hitVO:null;
export function sampleNarutoXianrenFirstJContact(pack,a,target,{animationTick,opposingPair}={}){
 if(!readNarutoXianrenFirstJHitVO(pack,a)||animationTick!==true||opposingPair!==true||target?.fighterId!=="ichigo"||target.actorSymbol!==642||
    target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立"||!target.alive||!target.grounded)return null;
 const h=pack.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=h&&stockSecondJIntersection({left:h.x,top:h.y,right:h.x+h.width,bottom:h.y+h.height},
    stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:a.frame,hitVO,rect}):null;
}
