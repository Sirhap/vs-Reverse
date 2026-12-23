// Lee base F2/#472. Authored callbacks in lee_fla/樱_1 (the source class name, NOT Sakura's file).
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {isOriginalLeeFirstJ} from "./original-stock-lee.mjs";
const active=new WeakSet(),own=s=>{active.add(s);return Object.freeze(s);};
const hitVO=Object.freeze({id:"k1",power:20,hitType:2,hitx:3,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
const neutralAttack=i=>i?.attack===true&&!i.up&&!i.down&&!i.jump;
export function enterLeeFirstJ(w,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||w?.id!=="lee"||w.actorSymbol!=null&&w.actorSymbol!==472||
    !(w.pose==="idle"&&w.frame===1&&w.vecX===0||fromWalk===true&&w.pose==="walk"&&Number.isInteger(w.frame)&&w.frame>=10&&w.frame<=22&&w.vecX===10*w.facing)||w.vecY!==0||![1,-1].includes(w.facing)||![w.x,w.y].every(Number.isFinite)||
    !neutralAttack(input)||["left","right","dash","super","skill","assist"].some(k=>input[k]))return null;
 return own({id:"lee",actorSymbol:472,frame:148,pose:"attack",actionLabel:"砍1",actionState:10,
   x:w.x,y:w.y,facing:w.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
export function stepLeeFirstJ(s,{animation=false,worldRan=true,constrainedX,input}={}){
 if(!active.has(s))throw TypeError("Expected live base Lee J1");
 if(!worldRan)return s;
 if(constrainedX!==undefined&&!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const x=(constrainedX??s.x)+s.vecX*STOCK_WALK_SPEED_PLUS;
 const vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(s.frame>=154&&s.frame<160&&neutralAttack(input))return Object.freeze({...s,x,vecX:0,dampingX:0,frame:172,actionLabel:"砍2",pose:"handoff",soundFrame:null});
 const frame=s.frame+Number(animation);if(frame===163)return Object.freeze({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,soundFrame:null});
 // F150 explicitly writes move(5,0)/damping(.5,0), NOT percentages of his speed=10.
 const start=animation&&frame===150;
 return own({...s,x,frame,vecX:start?5*s.facing:vecX,dampingX:start ? .5 : s.dampingX,
   soundFrame:animation&&(frame===149||frame===150)?frame:null,actionState:frame>=160?40:10});
}
// Only the intersection witness. Guard/chip, repeated hit record, hitstop, KO and HP writing are the duel's responsibility.
export function sampleLeeFirstJContact(pack,s,target,{animationTick,opposingPair}={}){
 if(!isOriginalLeeFirstJ(pack)||!active.has(s)||animationTick!==true||opposingPair!==true||
    target?.fighterId!=="ichigo"||target.actorSymbol!==642||target.frame!==1||target.cachedBodyFrame!==1||
    target.actionState!==0||target.actionLabel!=="站立"||target.grounded!==true||target.alive!==true)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);if(!a)return null;
 const rect=stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},
   stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:s.frame,hitVO,rect}):null;
}

export function readLeeFirstJHitVO(pack,s){return isOriginalLeeFirstJ(pack)&&active.has(s)?hitVO:null;}
