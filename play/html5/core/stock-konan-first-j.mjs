// Original Konan #561. J1 F161 zeros motion via FighterMcCtrler.doAction,
// F163–165 authored hit area, F169 grants J2/dash, F175 end, F178 idle.
import {isOriginalKonanFirstJ} from "./original-stock-konan.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hitVO=Object.freeze({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
export function enterKonanFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||a?.id!=="konan"||a.actorSymbol!=null&&a.actorSymbol!==561||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&a.frame>=10&&a.frame<23&&a.vecX===10*a.facing)||
    a.vecY!==0||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||input?.attack!==true||
    ["left","right","up","down","guard","catch","jump","dash","super","skill","assist"].some(k=>input[k]))return null;
 return own({id:a.id,actorSymbol:561,x:a.x,y:a.y,facing:a.facing,frame:161,pose:"attack",actionState:10,actionLabel:"砍1",
   vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
export function stepKonanFirstJ(a,{animation=false,worldRan=true,constrainedX=a.x}={}){
 if(!live.has(a))throw new TypeError("Live original Konan first J required");
 if(!worldRan)return a;
 if(!Number.isFinite(constrainedX))throw new TypeError("Invalid source stage position");
 const frame=a.frame+Number(animation),x=constrainedX;
 if(frame===178)return Object.freeze({...a,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",soundFrame:null});
 return own({...a,x,frame,soundFrame:animation&&frame===163?163:null,actionState:frame>=175?40:10});
}
export const readKonanFirstJHitVO=(pack,a)=>isOriginalKonanFirstJ(pack)&&live.has(a)?hitVO:null;
export function sampleKonanFirstJContact(pack,a,target,{animationTick,opposingPair}={}){
 if(!readKonanFirstJHitVO(pack,a)||animationTick!==true||opposingPair!==true||target?.fighterId!=="ichigo"||target.actorSymbol!==642||
    target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.actionLabel!=="站立"||!target.alive||!target.grounded)return null;
 const h=pack.attackArea(a.frame,a.x,a.y,a.facing);
 const rect=h&&stockSecondJIntersection({left:h.x,top:h.y,right:h.x+h.width,bottom:h.y+h.height},
   stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:a.frame,hitVO,rect}):null;
}
