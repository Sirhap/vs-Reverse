// Renji ordinary F2 #696. F131 entry immediately writes movePercent(2)/dampingPercent(.2);
// F135/136 actual k1atm and F135 #57, F137 grants J2/Skill2, F143 endAct, F147 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalRenjiFirstJ,isOriginalRenjiJ23} from "./original-stock-renji.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:1,hitx:2,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
const cases=Object.freeze({
 "砍1":Object.freeze({entry:131,grant:137,end:143,idle:147,sounds:[135],hit,next:"砍2"}),
 "砍2":Object.freeze({entry:150,grant:156,end:162,idle:169,sounds:[154],hit:Object.freeze({...hit,id:"k2",power:30,hitx:5}),next:"砍3"}),
 "砍3":Object.freeze({entry:173,end:193,idle:199,sounds:[175,176,182],hit:Object.freeze({...hit,id:"k3",power:30,hitx:4})}),
});
const neutralJ=i=>i?.attack===true&&!i.up&&!i.down&&!i.jump;
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
function landed(a){
 const j=a?.move?.jumpState;
 return a?.active==="move"&&a.pose==="jump"&&a.vecX===0&&j?.fighter==="renji"&&j.phase==="landing"&&j.landingAttackGranted===true&&
  j.controllerOnFloor===true&&j.inAir===false&&j.frame===a.frame&&j.frame>=72&&j.frame<75&&j.x===a.x&&j.y===a.y&&j.facing===a.facing;
}
export function enterRenjiFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="renji"||
   a.actorSymbol!=null&&a.actorSymbol!==696||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(fromLanding&&landed(a)||a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<27&&a.vecX===8*a.facing))return null;
 return own({id:"renji",actorSymbol:696,pose:"attack",actionLabel:"砍1",actionState:10,frame:131,
  x:a.x,y:a.y,facing:a.facing,vecX:16*a.facing,dampingX:1.6,vecY:0,pendingEntry:true,soundFrame:null});
}
export function stepRenjiFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Renji live strike");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const p=cases[s.actionLabel],chain=isOriginalRenjiJ23(chainPack);
 if(!p||s.actionLabel!=="砍1"&&!chain)throw TypeError("Missing signed Renji combo source");
 const x=constrainedX+(s.pendingEntry?0:s.vecX*STOCK_WALK_SPEED_PLUS),v=s.pendingEntry?s.vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(p.next&&s.frame>=p.grant&&s.frame<p.end){
  if(chain&&neutralJ(input)){
   const next=cases[p.next],frame=next.entry+Number(animation);
   return own({...s,x,frame,actionLabel:p.next,actionState:10,vecX:0,dampingX:0,pendingEntry:false,soundFrame:null,chainEntry:next.entry});
  }
  if(!chain&&s.actionLabel==="砍1"&&attack(input))return Object.freeze({...s,x,frame:150,pose:"handoff",actionLabel:"砍2",soundFrame:null});
 }
 const frame=s.frame+Number(animation);
 if(frame===p.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null,chainEntry:null});
 const launch=s.actionLabel==="砍3"&&animation&&frame===175,brake=s.actionLabel==="砍3"&&animation&&frame===186;
 return own({...s,x,frame,vecX:launch?8*s.facing:v,dampingX:launch?0:brake?.8:s.dampingX,pendingEntry:false,actionState:frame>=p.end?40:10,soundFrame:animation&&p.sounds.includes(frame)?frame:null,chainEntry:null});
}
export function readRenjiFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalRenjiFirstJ(pack)?hit:null;}
export function readRenjiJ23HitVO(pack,s){return live.has(s)&&["砍2","砍3"].includes(s.actionLabel)&&isOriginalRenjiJ23(pack)?cases[s.actionLabel].hit:null;}
export function sampleRenjiFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!(readRenjiFirstJHitVO(pack,s)||readRenjiJ23HitVO(pack,s))||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:cases[s.actionLabel].hit}):null;
}
// F137 grants Skill2; F156 grants Skill1; F185 grants both. endAct clears all.
export function hasRenjiDirectionJGrant(s,direction){
 if(!live.has(s)||s.actionState!==10)return false;
 return s.actionLabel==="砍1"&&direction==="up"&&s.frame>=137&&s.frame<143||
   s.actionLabel==="砍2"&&direction==="down"&&s.frame>=156&&s.frame<162||
   s.actionLabel==="砍3"&&["up","down"].includes(direction)&&s.frame>=185&&s.frame<193;
}
// F156 授招1/招3; F162 clears them. F185's separate 招2 is not this pack.
export function hasRenjiGroundUGrant(s,direction){
 return live.has(s)&&s.actionState===10&&s.actionLabel==="砍2"&&s.frame>=156&&s.frame<162&&["neutral","up"].includes(direction);
}
// F185 grants detached 招2 only; F193 endAct cancels the grant.
export function hasRenjiDownUGrant(s){
 return live.has(s)&&s.actionState===10&&s.actionLabel==="砍3"&&s.frame>=185&&s.frame<193;
}
// F185 gives ordinary I; F193 removes the grant. J2 grants super I only.
export const hasRenjiGroundBishaGrant=s=>live.has(s)&&s.actionLabel==="砍3"&&s.actionState===10&&s.frame>=185&&s.frame<193;
// F156 grants super bisha only; F162 ends that attack's authorization.
export const hasRenjiSuperBishaGrant=s=>live.has(s)&&s.actionLabel==="砍2"&&s.actionState===10&&s.frame>=156&&s.frame<162;
