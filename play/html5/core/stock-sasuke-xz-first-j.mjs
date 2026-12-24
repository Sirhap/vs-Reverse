// First-form Susano'o Sasuke #602 only: F179 砍1, F180 move(4)/damping(.4), F185 grant, F188 endAct, F192 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalSasukeXzFirstJ} from "./original-stock-sasuke-xz.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hitVO=Object.freeze({id:"k1",power:20,hitType:1,hitx:4,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
export function enterSasukeXzFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||!alive||!grounded||a?.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<14&&a.vecX===12*a.facing)||
    a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||input?.attack!==true||
    ["left","right","up","down","jump","dash","super","skill","assist"].some(k=>input[k]))return null;
 return own({id:a.id,actorSymbol:602,x:a.x,y:a.y,facing:a.facing,frame:179,pose:"attack",actionState:10,actionLabel:"砍1",vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
export function stepSasukeXzFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x}={}){
 if(!live.has(a))throw TypeError("Live source Susanoo first J required");
 if(!worldRan)return a;
 if(!Number.isFinite(constrainedX))throw TypeError("Invalid source stage position");
 const x=constrainedX+a.vecX*STOCK_WALK_SPEED_PLUS,frame=a.frame+Number(animation),v=Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-a.dampingX);
 if(frame===192)return Object.freeze({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,soundFrame:null});
 const launch=animation&&frame===180;
 return own({...a,x,frame,vecX:launch?4*a.facing:v,dampingX:launch?.4:a.dampingX,soundFrame:launch?180:null,actionState:frame>=188?40:10});
}
export const readSasukeXzFirstJHitVO=(pack,a)=>isOriginalSasukeXzFirstJ(pack)&&live.has(a)?hitVO:null;
export function sampleSasukeXzFirstJContact(pack,a,target,{animationTick,opposingPair}={}){
 if(!readSasukeXzFirstJHitVO(pack,a)||animationTick!==true||opposingPair!==true||target?.fighterId!=="ichigo"||target.actorSymbol!==642||
    target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立"||!target.alive||!target.grounded)return null;
 const hit=pack.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=hit&&stockSecondJIntersection({left:hit.x,top:hit.y,right:hit.x+hit.width,bottom:hit.y+hit.height},stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:a.frame,hitVO,rect}):null;
}
