// Original F2 #437: F155 launches and sounds; F161 grants J2; F165 endAct; F168 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalIkkakuFirstJ,isOriginalIkkakuChain} from "./original-stock-ikkaku.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:50,hitType:1,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterIkkakuFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="ikkaku"||
   a.actorSymbol!=null&&a.actorSymbol!==437||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<22&&a.vecX===11*a.facing||fromLanding&&a.pose==="jump"&&a.frame>=72&&a.frame<75&&a.move?.jumpState?.phase==="landing"&&a.move.jumpState.landingAttackGranted===true&&a.vecX===0))return null;
 return own({id:"ikkaku",actorSymbol:437,pose:"attack",actionLabel:"砍1",actionState:10,frame:153,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
const actions=Object.freeze({
 "砍1":{grant:161,end:165,idle:168,moveAt:155,move:5.5,damp:.55,cues:[155],next:"砍2",vo:hit},
 "砍2":{start:171,grant:182,end:187,idle:190,move:11,damp:1.1,cues:[175],next:"砍3",vo:Object.freeze({...hit,id:"k2",hitType:2,hitx:6,hurtTime:500})},
 "砍3":{start:192,grant:205,end:210,idle:220,move:22,damp:2.2,cues:[194,198],vo:Object.freeze({...hit,id:"k3",power:80,hitType:6,hitx:6,hurtTime:500})}
});
export function stepIkkakuFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Ikkaku J state");if(!worldRan)return s;
 if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const p=actions[s.actionLabel],chain=isOriginalIkkakuChain(chainPack);
 if(!p||s.actionLabel!=="砍1"&&!chain)throw TypeError("Missing original Ikkaku chain");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,v=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(p.next&&s.frame>=p.grant&&s.frame<p.end&&attack(input)){
  if(!chain)return Object.freeze({...s,x,frame:171,pose:"handoff",actionLabel:"砍2",soundFrame:null});
  const q=actions[p.next];return own({...s,x,frame:q.start+Number(animation),actionLabel:p.next,actionState:10,vecX:q.move*s.facing,dampingX:q.damp,soundFrame:null});
 }
 const frame=s.frame+Number(animation);if(frame===p.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const propel=animation&&frame===p.moveAt;return own({...s,x,frame,vecX:propel?p.move*s.facing:v,dampingX:propel?p.damp:s.dampingX,actionState:frame>=p.end?40:10,soundFrame:animation&&p.cues.includes(frame)?frame:null});
}
export function readIkkakuFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalIkkakuFirstJ(pack)?hit:null;}
export function readIkkakuChainHitVO(pack,s){return live.has(s)&&s.actionLabel!=="砍1"&&isOriginalIkkakuChain(pack)?actions[s.actionLabel]?.vo??null:null;}
export function hasIkkakuChainGrant(s,next){if(!live.has(s))return false;const p=actions[s.actionLabel];if(s.frame<p.grant||s.frame>=p.end)return false;
 return (s.actionLabel==="砍1"?["down-j"]:s.actionLabel==="砍2"?["up-j","super-bisha"]:["u","up-u","up-j-22","neutral-bisha","dash"]).includes(next);
}
export function sampleIkkakuFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readIkkakuFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
