import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalYinFirstJ,isOriginalYinChain} from "./original-stock-yin.mjs";
import {hasYinGroundGrant} from "./stock-yin-ground.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:2,hitx:5,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const attack=i=>i?.attack===true&&!["up","down","guard","catch","jump","dash","super","assist"].some(k=>i[k]);
export function enterYinFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="yin"||
   a.actorSymbol!=null&&a.actorSymbol!==435||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<23&&a.vecX===10*a.facing||fromLanding&&a.pose==="jump"&&a.frame>=70&&a.frame<75&&a.move?.jumpState?.phase==="landing"&&a.move.jumpState.landingAttackGranted===true&&a.vecX===0))return null;
 return own({id:"yin",actorSymbol:435,pose:"attack",actionLabel:"砍1",actionState:10,frame:151,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,pendingEntry:true,soundFrame:null});
}
// F421/F516 source permissions directly restart J1 from the current vector.
export function enterYinGrantedJ1(e,a,input,{enabled=true,x=a.x,speedPlus=.5}={}){
 if(!enabled||!attack(input)||a?.id!=="yin"||!a.alive||!a.grounded||a.active!=="yin-ground"||
   !hasYinGroundGrant(e,a.yinGround,"j1")||a.frame!==a.yinGround.frame||!isOriginalYinFirstJ(e.firstJ))return null;
 return own({id:"yin",actorSymbol:435,pose:"attack",actionLabel:"砍1",actionState:10,frame:151,
  x:x+(a.vecX??0)*speedPlus,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,pendingEntry:false,soundFrame:null});
}
// Original Timeline_1 #435 callbacks. Each continuation pays the previous
// vector once and starts from zero until its own authored move callback.
const p=(frame,grant,end,idle,moveAt,move,damp,cues,next,vo)=>Object.freeze({frame,grant,end,idle,moveAt,move,damp,cues:Object.freeze(cues),next,vo});
const vo=(id,power,hitType,hitx,hity,hurtTime,hurtType=0)=>Object.freeze({id,power,hitType,hitx,hity,hurtTime,hurtType,isBreakDef:false});
const actions=Object.freeze({
 "砍1":p(151,156,162,171,153,10,1,[153],"砍2",hit),
 "砍2":p(180,188,193,199,182,5,.5,[182],"砍3",vo("k2",20,2,3,0,400)),
 "砍3":p(206,214,220,227,208,10,1,[209],"砍4",vo("k3",50,1,5,0,500)),
 "砍4":p(232,245,252,258,235,10,1,[235],"砍5",vo("k4",50,1,5,-5,700)),
 "砍5":p(266,276,276,289,270,20,2,[270,272],null,vo("k5",80,6,10,0,0,1))
});
export function stepYinFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Yin J state");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const a=actions[s.actionLabel],chain=isOriginalYinChain(chainPack);
 if(!a||s.actionLabel!=="砍1"&&!chain)throw TypeError("Missing original Yin chain");
 const x=constrainedX+(s.pendingEntry?0:s.vecX*STOCK_WALK_SPEED_PLUS),v=s.pendingEntry?s.vecX:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(a.next&&s.frame>=a.grant&&s.frame<a.end&&attack(input)){
  const q=actions[a.next];
  if(!chain)return Object.freeze({...s,x,frame:q.frame,pose:"handoff",actionLabel:a.next,soundFrame:null});
  return own({...s,x,frame:q.frame+Number(animation),actionLabel:a.next,actionState:10,vecX:0,dampingX:0,pendingEntry:false,soundFrame:null});
 }
 const frame=s.frame+Number(animation);
 if(frame===a.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const launch=animation&&frame===a.moveAt;
 return own({...s,x,frame,vecX:launch?a.move*s.facing:v,dampingX:launch?a.damp:s.dampingX,pendingEntry:false,actionState:frame>=a.end?40:10,soundFrame:animation&&a.cues.includes(frame)?frame:null});
}
export function readYinFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalYinFirstJ(pack)?hit:null;}
export function readYinChainHitVO(pack,s){return live.has(s)&&s.actionLabel!=="砍1"&&isOriginalYinChain(pack)?actions[s.actionLabel]?.vo??null:null;}
export function hasYinChainGrant(s,next){if(!live.has(s))return false;const a=actions[s.actionLabel];if(!a||s.frame<a.grant||s.frame>=a.end)return false;
 return (s.actionLabel==="砍3"?["down-j","up-j"]:s.actionLabel==="砍4"?["down-j","up-j","neutral-bisha","upper-bisha","super-bisha","jump","dash"]:[]).includes(next);
}
export function sampleYinFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readYinFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
