// Kakashi base F2/#642. Authored callbacks in kakashi_fla/Timeline_1; not the 神威 fighter.
import {consumeKakashiLandingAttack} from "./jump-preview-state.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {isOriginalKakashiFirstJ} from "./original-stock-kakashi.mjs";
const active=new WeakSet(),own=s=>{active.add(s);return Object.freeze(s);};
const hitVO=Object.freeze({id:"k1",power:30,hitType:2,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const neutralAttack=i=>i?.attack===true&&!i.up&&!i.down&&!i.jump;
export function enterKakashiFirstJ(w,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false,actorSnapshot,mode}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||w?.id!=="kakashi"||w.actorSymbol!=null&&w.actorSymbol!==642||
    w.vecY!==0||![1,-1].includes(w.facing)||![w.x,w.y].every(Number.isFinite)||!neutralAttack(input))return null;
 if(fromLanding===true){
  // touchFloor grants only attack() after delay:1. Unlike regular neutral
  // entry, horizontal input and ungranted skills cannot preempt that J.
  const move=actorSnapshot?.move,source=move?.actor;
  if(mode!==40||actorSnapshot?.id!=="kakashi"||actorSnapshot.slot!=="p2"||actorSnapshot.active!=="move"||actorSnapshot.cachedBodyFrame!==w.frame||
     !source||w.pose!=="jump"||w.inAir||w.vecX!==0||w.frame!==source.frame||w.facing!==source.facing||
     w.x!==source.x||w.y!==source.y||!consumeKakashiLandingAttack(move))return null;
 }else if(!(w.pose==="idle"&&w.frame===1&&w.vecX===0||fromWalk===true&&w.pose==="walk"&&Number.isInteger(w.frame)&&w.frame>=10&&w.frame<=23&&w.vecX===10*w.facing)||
    ["left","right","dash","super","skill","assist"].some(k=>input[k]))return null;
 return own({id:"kakashi",actorSymbol:642,frame:140,pose:"attack",actionLabel:"砍1",actionState:10,
   x:w.x,y:w.y,facing:w.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null});
}
export function stepKakashiFirstJ(s,{animation=false,worldRan=true,constrainedX,input,qi=0}={}){
 if(!active.has(s))throw TypeError("Expected live base Kakashi J1");
 if(!worldRan)return s;
 if(constrainedX!==undefined&&!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const x=(constrainedX??s.x)+s.vecX*STOCK_WALK_SPEED_PLUS;
 const vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 // I precedes J, then U. Successful doAction clears the other granted actions.
 if(s.frame>=148&&s.frame<153&&!input?.up&&!input?.down){
  const next=input?.super===true&&Number.isFinite(qi)&&qi>=100?["必杀",782,12,100]:
    neutralAttack(input)?["砍2",166,10,0]:input?.skill===true?["招1",393,11,0]:null;
  if(next){const [actionLabel,frame,actionState,qiCost]=next;
   return Object.freeze({...s,x,vecX:0,dampingX:0,frame,actionLabel,actionState,qiCost,pose:"handoff",soundFrame:null});}
 }
 const frame=s.frame+Number(animation);if(frame===157)return Object.freeze({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,soundFrame:null});
 // F143 movePercent(1.7,0) / dampingPercent(.7,0) against the base speed (10).
 const start=animation&&frame===143;
 return own({...s,x,frame,vecX:start?17*s.facing:vecX,dampingX:start ? 7 : s.dampingX,
   soundFrame:animation&&frame===144?frame:null,actionState:frame>=153?40:10});
}
// Only the intersection witness. Guard/chip, repeated hit record, hitstop, KO and HP writing are the duel's responsibility.
export function sampleKakashiFirstJContact(pack,s,target,{animationTick,opposingPair}={}){
 if(!isOriginalKakashiFirstJ(pack)||!active.has(s)||animationTick!==true||opposingPair!==true||
    target?.fighterId!=="ichigo"||target.actorSymbol!==642||target.frame!==1||target.cachedBodyFrame!==1||
    target.actionState!==0||target.actionLabel!=="站立"||target.grounded!==true||target.alive!==true)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);if(!a)return null;
 const rect=stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},
   stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,target));
 return rect?Object.freeze({sourceFrame:s.frame,hitVO,rect}):null;
}

export function readKakashiFirstJHitVO(pack,s){return isOriginalKakashiFirstJ(pack)&&active.has(s)?hitVO:null;}
