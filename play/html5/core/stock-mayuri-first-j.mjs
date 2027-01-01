// Mayuri F145 砍1, F146 movePercent(1.5), dampingPercent(.15); Type 2 impact.
import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalMayuriFirstJ,isOriginalMayuriSecondJ,isOriginalMayuriThirdJ,isOriginalMayuriDownJ} from "./original-stock-mayuri.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:2,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const hit2=Object.freeze({id:"k2",power:60,hitType:3,hitx:6,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
const thirdHits=Object.freeze({
 k31:Object.freeze({id:"k31",power:30,hitType:2,hitx:4,hity:0,hurtTime:400,hurtType:0,isBreakDef:false}),
 k3:Object.freeze({id:"k3",power:70,hitType:3,hitx:5,hity:0,hurtTime:600,hurtType:0,isBreakDef:false})
});
const downHits=Object.freeze({
 kj1:Object.freeze({id:"kj1",power:30,hitType:2,hitx:3,hity:0,hurtTime:400,hurtType:0,isBreakDef:false}),
 kj12:Object.freeze({id:"kj12",power:30,hitType:2,hitx:-10,hity:0,hurtTime:400,hurtType:0,isBreakDef:false})
});
const actions=Object.freeze({
 "砍1":{start:145,grant:151,end:157,idle:162,move:146,speed:9,damp:.9,cues:[147],next:"砍2"},
 "砍2":{start:166,grant:172,end:177,idle:182,move:169,speed:12,damp:2.4,cues:[169],next:"砍3"},
 "砍3":{start:186,end:216,idle:224,cues:[195,202]},
 "砍技1":{start:233,grant:253,grantEnd:259,end:250,idle:263,state:11,qi:234,cues:[236,238],next:"砍2"}
});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
const downAttack=i=>i?.attack===true&&i.down===true&&!["up","jump","dash","skill","super","assist","guard","catch","left","right"].some(k=>i[k]);
export function enterMayuriFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false,actorSnapshot,downPack=null}={}){
 // Ordinary touchFloor clears other grants. Only the delayed setAttack
 // uses FighterKeyCtrl.attack directly (horizontal movement is allowed).
 const move=actorSnapshot?.move;
 const landing=fromLanding&&hasJumpLandingAttack(move)&&move.actor.id==="mayuri"&&a?.pose==="jump"&&
   !a.inAir&&a.vecX===0&&a.frame===move.actor.frame&&a.facing===move.actor.facing&&a.x===move.actor.x&&a.y===move.actor.y;
 const down=!fromLanding&&isOriginalMayuriDownJ(downPack)&&downAttack(input);
 const pressed=landing?input?.attack===true&&!input.up&&!input.down&&!input.jump:attack(input)||down;
 if(!enabled||preempted||alive!==true||grounded!==true||!pressed||a?.id!=="mayuri"||
   a.actorSymbol!=null&&a.actorSymbol!==474||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(landing||a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<27&&a.vecX===6*a.facing))return null;
 return own({id:"mayuri",actorSymbol:474,pose:"attack",actionLabel:down?"砍技1":"砍1",actionState:down?11:10,frame:down?233:145,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null,qiDelta:0});
}
export function stepMayuriFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null,thirdPack=null,downPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Mayuri J state");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const p=actions[s.actionLabel],chain=isOriginalMayuriSecondJ(chainPack),third=isOriginalMayuriThirdJ(thirdPack),down=isOriginalMayuriDownJ(downPack);
 if(!p||s.actionLabel==="砍2"&&!chain||s.actionLabel==="砍3"&&(!chain||!third)||s.actionLabel==="砍技1"&&!down)throw TypeError("Missing original Mayuri chain");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(s.actionLabel==="砍1"&&down&&s.frame>=p.grant&&s.frame<p.end&&downAttack(input)){
  const q=actions["砍技1"],frame=q.start+Number(animation);
  return own({...s,x,frame,actionLabel:"砍技1",actionState:11,vecX:0,dampingX:0,soundFrame:null,qiDelta:frame===q.qi?10:0});
 }
 if(p.next&&s.frame>=p.grant&&s.frame<(p.grantEnd??p.end)&&attack(input)){
  if(s.actionLabel==="砍1"&&!chain)return Object.freeze({...s,x,frame:166,pose:"handoff",actionLabel:"砍2",soundFrame:null,qiDelta:0});
  if(p.next==="砍2"?chain:third){
   const q=actions[p.next];
   return own({...s,x,frame:q.start+Number(animation),actionLabel:p.next,actionState:10,vecX:0,dampingX:0,soundFrame:null,qiDelta:0});
  }
 }
 const frame=s.frame+Number(animation);
 if(frame===p.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null,qiDelta:0});
 const propel=animation&&frame===p.move;
 return own({...s,x,frame,vecX:propel?p.speed*s.facing:vecX,dampingX:propel?p.damp:s.dampingX,
  actionState:frame>=p.end?40:p.state??10,soundFrame:animation&&p.cues.includes(frame)?frame:null,qiDelta:animation&&frame===p.qi?10:0});
}
export function readMayuriFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalMayuriFirstJ(pack)?hit:null;}
export function readMayuriSecondJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍2"&&isOriginalMayuriSecondJ(pack)?hit2:null;}
export function readMayuriThirdJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍3"&&isOriginalMayuriThirdJ(pack)?thirdHits[pack.attackId(s.frame)]??null:null;}
export function readMayuriDownJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍技1"&&isOriginalMayuriDownJ(pack)?downHits[pack.attackId(s.frame)]??null:null;}
export function sampleMayuriFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readMayuriFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
