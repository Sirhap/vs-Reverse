// F2/#373: F119 movePercent(1) and dampingPercent(.1), F120 sound, Type2.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalUlquiorraFirstJ,isOriginalUlquiorraChain} from "./original-stock-ulquiorra.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:2,hitx:5,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const cases=Object.freeze({"砍1":{start:118,launch:119,move:12,damp:1.2,grant:122,end:127,idle:132,sound:120,next:"砍2",hit},"砍2":{start:133,launch:134,move:6,damp:.6,grant:141,end:146,idle:149,sound:137,next:"砍3",hit:Object.freeze({...hit,id:"k2",power:30,hitType:1})},"砍3":{start:151,launch:151,move:12,damp:1.2,grant:157,end:163,idle:171,sound:152,hit:Object.freeze({...hit,id:"k3",power:70,hitType:3,hitx:8,hurtTime:700})}});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterUlquiorraFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="ulquiorra"||
   a.actorSymbol!=null&&a.actorSymbol!==373||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<=16&&a.vecX===12*a.facing))return null;
 return own({id:"ulquiorra",actorSymbol:373,pose:"attack",actionLabel:"砍1",actionState:10,frame:118,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
export function stepUlquiorraFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Ulquiorra J state");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const p=cases[s.actionLabel],chain=isOriginalUlquiorraChain(chainPack);
 if(!p||s.actionLabel!=="砍1"&&!chain)throw TypeError("Missing authentic chain");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(p.next&&s.frame>=p.grant&&s.frame<p.end&&attack(input)){
  if(!chain)return Object.freeze({...s,x,frame:133,pose:"handoff",actionLabel:"砍2",soundFrame:null});
  const q=cases[p.next],f=q.start+Number(animation),launch=q.launch<=f;
  return own({...s,x,frame:f,actionLabel:p.next,actionState:10,vecX:launch?q.move*s.facing:0,dampingX:launch?q.damp:0,soundFrame:f===q.sound?q.sound:null});
 }
 const frame=s.frame+Number(animation);
 if(frame===p.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const propel=animation&&frame===p.launch;
 return own({...s,x,frame,vecX:propel?p.move*s.facing:vecX,dampingX:propel?p.damp:s.dampingX,actionState:frame>=p.end?40:10,soundFrame:animation&&frame===p.sound?p.sound:null});
}
export function readUlquiorraFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalUlquiorraFirstJ(pack)?hit:null;}
export function readUlquiorraChainHitVO(pack,s){return live.has(s)&&s.actionLabel!=="砍1"&&isOriginalUlquiorraChain(pack)?cases[s.actionLabel]?.hit??null:null;}
export const hasUlquiorraEarlyWanKaiGrant=s=>live.has(s)&&s.actionLabel==="砍1"&&s.frame>=118&&s.frame<120;
export function hasUlquiorraGroundChainGrant(s,next){
 if(!live.has(s))return false;
 if(s.actionLabel==="砍1"&&s.frame>=122&&s.frame<127)return next==="ground-u";
 if(s.actionLabel==="砍2"&&s.frame>=141&&s.frame<146)return next==="up-j";
 if(s.actionLabel==="砍3"&&s.frame>=157&&s.frame<163)return ["ground-u","down-j","neutral-bisha","super-bisha"].includes(next);
 return false;
}
export function sampleUlquiorraFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readUlquiorraFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
