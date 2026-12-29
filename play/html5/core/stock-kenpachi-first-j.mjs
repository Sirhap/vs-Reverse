// Ordinary Kenpachi F2 #503. F137 move5/damp.5 and F137–138 k1atm; F138 #55; F142 grant J2, F147 endAct, F149 idle.
import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {hasKenpachiVariantLandingAttackGrant} from "./stock-kenpachi-u-variants.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalKenpachiFirstJ,isOriginalKenpachiChain} from "./original-stock-kenpachi.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:40,hitType:1,hitx:3,hity:0,hurtTime:200,hurtType:0,isBreakDef:false});
const actions=Object.freeze({
 "砍1":{start:136,moveAt:137,move:5,damp:.5,grant:142,end:147,idle:149,cues:[138],next:"砍2",hit},
 "砍2":{start:153,moveAt:154,move:10,damp:1,grant:160,end:165,idle:170,cues:[155],next:"砍3",hit:Object.freeze({...hit,id:"k2",hitx:4,hurtTime:300})},
 "砍3":{start:174,moveAt:177,move:10,damp:1,grant:186,end:193,idle:201,cues:[176,178],hit:Object.freeze({...hit,id:"k3",power:70,hitType:6,hitx:4,hity:-6,hurtTime:500})}
});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterKenpachiFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false,jumpMove=null}={}){
 const floor=hasJumpLandingAttack(jumpMove)&&a?.move===jumpMove&&jumpMove.actor.id==="kenpachi"&&a.slot==="p2"&&a.pose==="jump"&&a.frame===jumpMove.actor.frame&&a.facing===jumpMove.actor.facing;
 const variant=fromLanding&&hasKenpachiVariantLandingAttackGrant(a?.kenpachiVariant)&&a.frame===a.kenpachiVariant.frame&&a.actionLabel==="落地";
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="kenpachi"||
   a.actorSymbol!=null&&a.actorSymbol!==503||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<19&&a.vecX===10*a.facing||(floor||variant)&&a.vecX===0))return null;
 return own({id:"kenpachi",actorSymbol:503,pose:"attack",actionLabel:"砍1",actionState:10,frame:136,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
export function stepKenpachiFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Kenpachi J state");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const p=actions[s.actionLabel],chain=isOriginalKenpachiChain(chainPack);
 if(!p||s.actionLabel!=="砍1"&&!chain)throw TypeError("Missing original Kenpachi chain");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(p.next&&s.frame>=p.grant&&s.frame<p.end&&attack(input)){
  if(!chain)return Object.freeze({...s,x,frame:153,pose:"handoff",actionLabel:"砍2",soundFrame:null});
  const q=actions[p.next],frame=q.start+Number(animation),launch=frame===q.moveAt;
  return own({...s,x,frame,actionLabel:p.next,actionState:10,vecX:launch?q.move*s.facing:0,dampingX:launch?q.damp:0,soundFrame:q.cues.includes(frame)?frame:null});
 }
 const frame=s.frame+Number(animation);
 if(frame===p.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const propel=animation&&frame===p.moveAt;
 return own({...s,x,frame,vecX:propel?p.move*s.facing:vecX,dampingX:propel?p.damp:s.dampingX,actionState:frame>=p.end?40:10,soundFrame:animation&&p.cues.includes(frame)?frame:null});
}
export function readKenpachiFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalKenpachiFirstJ(pack)?hit:null;}
export function readKenpachiChainHitVO(pack,s){return live.has(s)&&s.actionLabel!=="砍1"&&isOriginalKenpachiChain(pack)?actions[s.actionLabel]?.hit??null:null;}
export function hasKenpachiGroundChainGrant(s,next){
 if(!live.has(s))return false;
 const p=actions[s.actionLabel];
 if(s.frame<p.grant||s.frame>=p.end)return false;
 if(s.actionLabel==="砍1")return next==="ground-u";
 if(s.actionLabel==="砍2")return ["up-j-21","down-j","super-bisha"].includes(next);
 return ["ground-u","up-u","neutral-bisha","dash"].includes(next);
}
export function sampleKenpachiFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readKenpachiFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
