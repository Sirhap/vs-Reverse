// Didala #524: no movement in J1, F127–128 active, F128 sound, F130 grants J2/Zhao1, F136 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalDidalaFirstJ,isOriginalDidalaChain} from "./original-stock-didala.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:2,hitx:4,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const actions=Object.freeze({
 "砍1":{start:125,grant:130,end:136,idle:136,next:"砍2",cues:[128],hit},
 "砍2":{start:141,moveAt:143,move:5,damp:.5,grant:148,end:154,idle:159,next:"砍3",cues:[145],hit:Object.freeze({...hit,id:"k2"})},
 "砍3":{start:160,moveAt:161,move:13,damp:.7,grant:168,end:174,idle:180,next:"砍4",cues:[162,163],hit:Object.freeze({...hit,id:"k3",power:50,hitType:3,hitx:5,hurtTime:400})},
 "砍4":{start:182,moveAt:186,move:10,damp:1,grant:195,end:201,idle:210,cues:[184,186],hit:Object.freeze({...hit,id:"k4",power:50,hitType:3,hitx:3,hity:-7,hurtTime:500})}
});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterDidalaFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="didala"||
   a.actorSymbol!=null&&a.actorSymbol!==524||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<27&&a.vecX===10*a.facing))return null;
 return own({id:"didala",actorSymbol:524,pose:"attack",actionLabel:"砍1",actionState:10,frame:125,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
export function stepDidalaFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Didala J state");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const p=actions[s.actionLabel],chain=isOriginalDidalaChain(chainPack);
 if(!p||s.actionLabel!=="砍1"&&!chain)throw TypeError("Missing original Didala chain");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(p.next&&s.frame>=p.grant&&s.frame<p.end&&attack(input)){
  if(!chain)return Object.freeze({...s,x,frame:141,pose:"handoff",actionLabel:"砍2",soundFrame:null});
  const q=actions[p.next],frame=q.start+Number(animation),launch=frame===q.moveAt;
  return own({...s,x,frame,actionLabel:p.next,actionState:10,vecX:launch?q.move*s.facing:0,dampingX:launch?q.damp:0,soundFrame:q.cues.includes(frame)?frame:null});
 }
 const frame=s.frame+Number(animation);
 if(frame===p.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const propel=animation&&frame===p.moveAt;
 return own({...s,x,frame,vecX:propel?p.move*s.facing:vecX,dampingX:propel?p.damp:s.dampingX,actionState:frame>=p.end?40:10,soundFrame:animation&&p.cues.includes(frame)?frame:null});
}
export function readDidalaFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalDidalaFirstJ(pack)?hit:null;}
export function readDidalaChainHitVO(pack,s){return live.has(s)&&s.actionLabel!=="砍1"&&isOriginalDidalaChain(pack)?actions[s.actionLabel]?.hit??null:null;}
export function hasDidalaGroundChainGrant(s,route){
 if(!live.has(s))return false;const p=actions[s.actionLabel];if(s.frame<p.grant||s.frame>=p.end)return false;
 const allowed={"砍1":["u"],"砍2":["up-j","u","dash"],"砍3":["down-j","u","dash","ground-bisha","super-bisha"],"砍4":["up-bisha","up-u"]};
 return allowed[s.actionLabel]?.includes(route)===true;
}
export function sampleDidalaFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readDidalaFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
