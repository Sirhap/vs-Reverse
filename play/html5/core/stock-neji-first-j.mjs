// Source neji.swf F2/#539. F128 grants 招2 ahead of 砍2 ahead of 招1 in renderFloorAction().
import {STOCK_WALK_SPEED_PLUS,STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {isOriginalNejiFirstJ} from "./original-stock-neji.mjs";
const active=new WeakSet(),own=s=>{active.add(s);return Object.freeze(s);};
const speed=STOCK_WALK_PROFILES.neji.speed;
const hitVO=Object.freeze({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const neutralAttack=i=>i?.attack===true&&!i.up&&!i.down&&!i.jump;
export function enterNejiFirstJ(w,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,jumpMove}={}){
 // touchFloor authorizes just setAttack after its animation delay. A frame
 // number alone, including a copy of the landing state, is not that grant.
 const landing=hasJumpLandingAttack(jumpMove)&&w?.move===jumpMove&&jumpMove.actor.id==="neji"&&
   w.pose==="jump"&&!w.inAir&&w.vecX===0&&w.frame===jumpMove.actor.frame&&w.facing===jumpMove.actor.facing&&
   w.x===jumpMove.actor.x&&w.y===jumpMove.actor.y;
 if(!enabled||preempted||alive!==true||grounded!==true||w?.id!=="neji"||w.actorSymbol!=null&&w.actorSymbol!==539||
    !(landing||w.pose==="idle"&&w.frame===1&&w.vecX===0||fromWalk===true&&w.pose==="walk"&&Number.isInteger(w.frame)&&w.frame>=10&&w.frame<=22&&w.vecX===8*w.facing)||w.vecY!==0||![1,-1].includes(w.facing)||![w.x,w.y].every(Number.isFinite)||
    !neutralAttack(input)||!landing&&["left","right","dash","super","skill","assist","guard","catch"].some(k=>input[k]))return null;
 return own({id:"neji",actorSymbol:539,frame:122,pose:"attack",actionLabel:"砍1",actionState:10,
   x:w.x,y:w.y,facing:w.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
export function stepNejiFirstJ(s,{animation=false,worldRan=true,constrainedX,input}={}){
 if(!active.has(s))throw TypeError("Expected live base Neji J1");
 if(!worldRan)return s;
 if(constrainedX!==undefined&&!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const x=(constrainedX??s.x)+s.vecX*STOCK_WALK_SPEED_PLUS;
 const vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(s.frame>=128&&s.frame<133&&input){
   const next=input.down&&input.skill?["招2",381,11]:neutralAttack(input)?["砍2",140,10]:input.skill&&!input.up&&!input.down?["招1",342,11]:null;
   // Next action's actor/media stays outside this ticket. No fabricated follow-up strike.
   if(next)return Object.freeze({...s,x,vecX:0,dampingX:0,actionState:next[2],frame:next[1],actionLabel:next[0],pose:"handoff",soundFrame:null});
 }
 const frame=s.frame+Number(animation);if(frame===137)return Object.freeze({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,soundFrame:null});
 // F123 movePercent(1,0), dampingPercent(.2,0), from the original base speed 8.
 const start=animation&&frame===123;
 return own({...s,x,frame,vecX:start?speed*s.facing:vecX,dampingX:start ? speed*.2 : s.dampingX,
   soundFrame:animation&&frame===124?frame:null,actionState:frame>=133?40:10});
}
// Only the intersection witness. Guard/chip, repeated hit record, hitstop, KO and HP writing are the duel's responsibility.
export function sampleNejiFirstJContact(pack,s,target,{animationTick,opposingPair}={}){
 if(!isOriginalNejiFirstJ(pack)||!active.has(s)||animationTick!==true||opposingPair!==true||
    target?.fighterId!=="ichigo"||target.actorSymbol!==642||target.frame!==1||target.cachedBodyFrame!==1||
    target.actionState!==0||target.actionLabel!=="站立"||target.grounded!==true||target.alive!==true)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);if(!a)return null;
 const rect=stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},
   stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:s.frame,hitVO,rect}):null;
}

export function readNejiFirstJHitVO(pack,s){return isOriginalNejiFirstJ(pack)&&active.has(s)?hitVO:null;}
