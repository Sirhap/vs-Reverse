import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
// Itachi ordinary F2 #566. F136 entry, F139 movePercent(.7)/dampingPercent(.4)
// and k1atm, F140 #88 sound, F144 grants links, F148 endAct, F152 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalItachiFirstJ,isOriginalItachiChain} from "./original-stock-itachi.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:30,hitType:1,hitx:1,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
// Original #566 native continuation labels, movement and grants.
const vo=(id,power,hitType,hitx,hity,hurtTime)=>Object.freeze({id,power,hitType,hitx,hity,hurtTime,hurtType:0,isBreakDef:false});
const actions=Object.freeze({
 "砍1":{start:136,moveAt:139,move:7,damp:4,grant:144,end:148,idle:152,next:"砍2",cues:[140],vo:hit},
 "砍2":{start:155,moveAt:157,move:15,damp:1,grant:161,end:168,idle:171,next:"砍3",cues:[157],vo:vo("k2",40,2,3,0,400)},
 "砍3":{start:175,moveAt:178,move:10,damp:1,grant:185,end:192,idle:197,next:"砍4",cues:[180,181],vo:vo("k3",80,3,3,0,400)},
 "砍4":{start:203,end:225,idle:234,cues:[206,209],vo:vo("k4",100,6,-1,-7,500)}
});
// #566 走 loops to F10 at F23. FighterMcCtrler.setMoveAction also
// grants both upper commands, but neither downward skill.
export const isItachiWalk=a=>a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<23&&a.vecX===10*a.facing;
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterItachiFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false,actorSnapshot}={}){
 const move=actorSnapshot?.move,landing=fromLanding&&hasJumpLandingAttack(move)&&move.actor.id==="itachi"&&a?.pose==="jump"&&a.frame===move.actor.frame&&a.x===move.actor.x&&a.y===move.actor.y;
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="itachi"||
   a.actorSymbol!=null&&a.actorSymbol!==566||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&isItachiWalk(a)||landing))return null;
 return own({id:"itachi",actorSymbol:566,pose:"attack",actionLabel:"砍1",actionState:10,frame:136,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
export function stepItachiFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Itachi J state");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const p=actions[s.actionLabel],chain=isOriginalItachiChain(chainPack);
 if(!p||s.actionLabel!=="砍1"&&!chain)throw TypeError("Missing original Itachi chain");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(p.next&&s.frame>=p.grant&&s.frame<p.end&&attack(input)){
  const q=actions[p.next];if(!chain)return Object.freeze({...s,x,frame:q.start,pose:"handoff",actionLabel:p.next,soundFrame:null});
  return own({...s,x,frame:q.start+Number(animation),actionLabel:p.next,actionState:10,vecX:0,dampingX:0,soundFrame:null});
 }
 const frame=s.frame+Number(animation);
 if(frame===p.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const propel=animation&&frame===p.moveAt;
 return own({...s,x,frame,vecX:propel?p.move*s.facing:vecX,dampingX:propel?p.damp:s.dampingX,actionState:frame>=p.end?40:10,soundFrame:animation&&p.cues.includes(frame)?frame:null});
}
export function readItachiFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalItachiFirstJ(pack)?hit:null;}
export function readItachiChainHitVO(pack,s){return live.has(s)&&s.actionLabel!=="砍1"&&isOriginalItachiChain(pack)?actions[s.actionLabel]?.vo??null:null;}
// F217 setJump and setZhao3 are revoked together by F225 endAct.
export function hasItachiFourthGrant(pack,a){
 const j=a.candidateJ;
 return a.active==="candidate-j"&&j?.frame===a.frame&&j.frame>=217&&j.frame<225&&readItachiChainHitVO(pack,j)?.id==="k4";
}
export function sampleItachiFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readItachiFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||t?.id!=="ichigo"||t.actorSymbol!==642||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
