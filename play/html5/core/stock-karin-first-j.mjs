// Karin ordinary F2 #425. F165 pays movePercent(1)/dampingPercent(.1);
// 167–168 true k1atm; F171 authorizes J2, F176 endAct, F179 idle.
import {isKarinGroundClock} from "./stock-karin-ground.mjs";
import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalKarinFirstJ,isOriginalKarinChain} from "./original-stock-karin.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:2,hitx:4,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const chainCases=Object.freeze({
 "砍1":{grant:171,end:176,idle:179,next:"砍2"},
 "砍2":{start:188,grant:196,end:201,idle:207,next:"砍3",damping:1,cues:[191],hit:Object.freeze({...hit,id:"k2",power:30,hurtTime:400})},
 "砍3":{start:215,grant:226,end:234,idle:243,next:"砍4",damping:.5,cues:[217,219],hit:Object.freeze({...hit,id:"k3",power:70,hitType:3,hitx:5,hurtTime:600})},
 "砍4":{start:246,grant:257,end:263,idle:271,damping:1,cues:[248,250],hit:Object.freeze({...hit,id:"k4",power:90,hitType:3,hitx:10,hurtTime:600,hurtType:1})}
});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","super","assist"].some(k=>i[k]);
export function enterKarinFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false}={}){
 const landing=fromLanding&&a?.slot==="p2"&&a.pose==="jump"&&a.frame>=71&&a.frame<74&&hasJumpLandingAttack(a.move)&&a.move.actor.id==="karin"&&a.move.actor.frame===a.frame&&a.move.actor.facing===a.facing&&a.vecX===0;
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="karin"||
   a.actorSymbol!=null&&a.actorSymbol!==425||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<19&&a.vecX===10*a.facing||landing))return null;
 return own({id:"karin",actorSymbol:425,pose:"attack",actionLabel:"砍1",actionState:10,frame:165,
  x:a.x,y:a.y,facing:a.facing,vecX:10*a.facing,dampingX:1,vecY:0,pendingEntry:true,soundFrame:null});
}
export function stepKarinFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Karin J");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const p=chainCases[s.actionLabel],chain=isOriginalKarinChain(chainPack);
 if(!p||s.actionLabel!=="砍1"&&!chain)throw TypeError("Missing authentic Karin chain");
 const x=constrainedX+(s.pendingEntry?0:s.vecX*STOCK_WALK_SPEED_PLUS),vecX=s.pendingEntry?s.vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(p.next&&s.frame>=p.grant&&s.frame<p.end&&attack(input)){
  const n=chainCases[p.next];
  if(!chain)return Object.freeze({...s,x,frame:n.start,pose:"handoff",actionLabel:p.next,soundFrame:null});
  return own({...s,x,frame:n.start+Number(animation),actionLabel:p.next,actionState:10,vecX:10*s.facing,dampingX:n.damping,pendingEntry:false,soundFrame:null});
 }
 const frame=s.frame+Number(animation);
 if(frame===p.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 return own({...s,x,frame,vecX,pendingEntry:false,actionState:frame>=p.end?40:10,soundFrame:animation&&(s.actionLabel==="砍1"?frame===167:p.cues.includes(frame))?frame:null});
}
export function enterKarinForcedJ2(chain,direction,prior){
 if(!isOriginalKarinChain(chain)||!isKarinGroundClock(direction,prior)||prior.group!=="down-j"||prior.pose!=="handoff"||prior.frame!==318)return null;
 return own({...prior,frame:188,pose:"attack",actionLabel:"砍2",actionState:10,vecX:10*prior.facing,dampingX:1,pendingEntry:false,soundFrame:null});
}
export function readKarinFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalKarinFirstJ(pack)?hit:null;}
export function readKarinChainHitVO(pack,s){return live.has(s)&&isOriginalKarinChain(pack)?chainCases[s.actionLabel]?.hit??null:null;}
export function hasKarinChainAttackGrant(s){
 if(!live.has(s))return false;const p=chainCases[s.actionLabel];return !!p?.next&&s.frame>=p.grant&&s.frame<p.end;
}
export function hasKarinChainGrant(s,next){
 if(!live.has(s))return false;const p=chainCases[s.actionLabel];
 if(!p||s.frame<p.grant||s.frame>=p.end)return false;
 const routes={"砍1":["dash"],"砍2":["up-j","super-bisha"],"砍3":["u","down-u","up-j21","dash","neutral-bisha","upper-bisha","super-bisha"],"砍4":["u","neutral-bisha","super-bisha"]};
 return routes[s.actionLabel].includes(next);
}
export function sampleKarinFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readKarinFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||t?.id!=="ichigo"||t.actorSymbol!==642||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
