// Ordinary Byakuya F2 #640. F133 move3/damp.3, F133–134 k1atm, F135 #124, F137 grant J2, F145 direct idle.
import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalByakuyaFirstJ,isOriginalByakuyaChain} from "./original-stock-byakuya.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:30,hitType:1,hitx:3,hity:0,hurtTime:200,hurtType:0,isBreakDef:false});
// 一护万解全动作_1.as (normal F2): movement is paid before polling inputs.
const chain=Object.freeze({
 "砍1":{start:131,move:133,raw:3,damp:.3,grant:137,end:145,idle:145,cues:[135],grants:["up-j","j2","neutral-bisha"],next:"砍2",hit},
 "砍2":{start:148,move:150,raw:4,damp:.4,grant:156,end:162,idle:166,cues:[152],grants:["down-j","j3","super-bisha"],next:"砍3",
  hit:Object.freeze({id:"k2",power:30,hitType:1,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false})},
 "砍3":{start:168,move:171,raw:3,damp:.3,grant:178,end:184,idle:189,cues:[169,171],grants:["upper-bisha","up-u","dash"],
  hit:Object.freeze({id:"k3",power:50,hitType:6,hitx:7,hity:-7,hurtTime:600,hurtType:0,isBreakDef:false})}
});
export function hasByakuyaChainGrant(s,id){
 const m=live.has(s)&&chain[s.actionLabel];return !!m&&s.frame>=m.grant&&s.frame<m.end&&m.grants.includes(id);
}
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterByakuyaFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false}={}){
 // FighterKeyCtrl.attack checks W/S/K only. Require the controller-issued
 // move, not a copied landing flag or another actor's jump.
 if(fromLanding){
  const move=a?.move;
  if(!hasJumpLandingAttack(move)||move.actor.id!=="byakuya"||a.pose!=="jump"||a.inAir||a.vecX!==0||
    a.frame!==move.actor.frame||a.facing!==move.actor.facing||!input?.attack||input.up||input.down||input.jump)return null;
 }
 if(!enabled||preempted||alive!==true||grounded!==true||(!fromLanding&&!attack(input))||a?.id!=="byakuya"||
   a.actorSymbol!=null&&a.actorSymbol!==640||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(fromLanding||a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<27&&a.vecX===10*a.facing))return null;
 return own({id:"byakuya",actorSymbol:640,pose:"attack",actionLabel:"砍1",actionState:10,frame:131,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
export function stepByakuyaFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack,preempted=false}={}){
 if(!live.has(s))throw TypeError("Expected original Byakuya attack");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const signed=isOriginalByakuyaChain(chainPack);
 if(s.actionLabel!=="砍1"&&!signed)throw TypeError("Missing original Byakuya chain");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS;
 let label=s.actionLabel,m=chain[label],frame=s.frame,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX),dampingX=s.dampingX;
 if(signed&&!preempted&&m.next&&frame>=m.grant&&frame<m.end&&input?.attack&&!input.up&&!input.down&&!input.jump){
  label=m.next;m=chain[label];frame=m.start;vecX=dampingX=0;
 }
 frame+=Number(animation);
 if(frame===m.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 if(animation&&frame===m.move){vecX=m.raw*s.facing;dampingX=m.damp;}
 return own({...s,x,frame,vecX,dampingX,actionLabel:label,actionState:frame>=m.end?40:10,soundFrame:animation&&m.cues.includes(frame)?frame:null});
}
export function readByakuyaFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalByakuyaFirstJ(pack)?hit:null;}
export function readByakuyaChainHitVO(pack,s){return live.has(s)&&s.actionLabel!=="砍1"&&isOriginalByakuyaChain(pack)?chain[s.actionLabel].hit:null;}
export function sampleByakuyaFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readByakuyaFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
