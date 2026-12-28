// Chad ordinary F2 #541. F162 entry, F164 movePercent(1)/dampingPercent(.1),
// F165 #114 original sound and F165–166 k1atm, F169 grants J2, F174 endAct, F176 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalChadFirstJ,isOriginalChadJ234} from "./original-stock-chad.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const cases=Object.freeze({
 "砍1":{start:162,launch:164,move:6,damp:.6,grant:169,end:174,idle:176,sound:165,hit,next:"砍2"},
 "砍2":{start:179,launch:181,move:9,damp:.9,grant:187,end:191,idle:195,sound:181,hit:Object.freeze({...hit,id:"k2",power:40,hitx:3,hurtTime:400}),next:"砍3"},
 "砍3":{start:199,launch:201,move:6,damp:.6,grant:205,end:209,idle:214,sound:201,hit:Object.freeze({...hit,id:"k3",hitx:5,hurtTime:400}),next:"砍4"},
 "砍4":{start:219,launch:225,move:15,damp:1.2,end:236,idle:242,sound:225,hit:Object.freeze({...hit,id:"k4",power:60,hitx:10,hitType:3,hurtTime:500})},
});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterChadFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="chad"||
   a.actorSymbol!=null&&a.actorSymbol!==541||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(fromLanding&&a.active==="move"&&a.pose==="jump"&&a.move?.jumpState?.fighter==="chad"&&a.move.jumpState.phase==="landing"&&a.move.jumpState.landingAttackGranted===true&&a.move.jumpState.controllerOnFloor&&a.frame===a.move.jumpState.frame&&a.vecX===0||a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<27&&a.vecX===6*a.facing))return null;
 return own({id:"chad",actorSymbol:541,pose:"attack",actionLabel:"砍1",actionState:10,frame:162,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
export function stepChadFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,speedPlus=STOCK_WALK_SPEED_PLUS,input,chainPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Chad J1");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const p=cases[s.actionLabel],chain=isOriginalChadJ234(chainPack);
 if(!p||s.actionLabel!=="砍1"&&!chain)throw TypeError("Missing authenticated Chad J234");
 const x=constrainedX+s.vecX*speedPlus,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX*speedPlus/STOCK_WALK_SPEED_PLUS);
 if(p.next&&s.frame>=p.grant&&s.frame<p.end&&attack(input)){
  if(!chain)return Object.freeze({...s,x,frame:179,pose:"handoff",actionLabel:"砍2",soundFrame:null});
  return own({...s,x,frame:cases[p.next].start+Number(animation),actionLabel:p.next,actionState:10,vecX:0,dampingX:0,soundFrame:null});
 }
 const frame=s.frame+Number(animation);
 if(frame===p.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null});
 const propel=animation&&frame===p.launch;
 return own({...s,x,frame,vecX:propel?p.move*s.facing:vecX,dampingX:propel?p.damp:s.dampingX,actionState:frame>=p.end?40:10,soundFrame:animation&&frame===p.sound?frame:null});
}
export function readChadFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalChadFirstJ(pack)?hit:null;}
export function readChadJ234HitVO(pack,s){return live.has(s)&&s.actionLabel!=="砍1"&&isOriginalChadJ234(pack)?cases[s.actionLabel]?.hit??null:null;}
export function sampleChadFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 const hitVO=readChadFirstJHitVO(pack,s)??readChadJ234HitVO(pack,s);
 if(!hitVO||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO}):null;
}

// FighterMC grants originate on only these callbacks; endAct clears them.
export function hasChadGroundChainGrant(s,next){
 if(!live.has(s))return false;
 const between=(lo,hi)=>s.frame>=lo&&s.frame<hi;
 if(next==="neutral-bisha")return s.actionLabel==="砍2"&&between(187,191)||s.actionLabel==="砍4"&&between(231,236);
 if(next==="super-bisha")return s.actionLabel==="砍4"&&between(231,236);
 if(next==="ground-u")return s.actionLabel==="砍1"&&between(169,174)||s.actionLabel==="砍3"&&between(205,209)||s.actionLabel==="砍4"&&between(231,236);
 if(next==="down-u"||next==="dash")return s.actionLabel==="砍4"&&between(231,236);
 return next==="up-j"&&s.actionLabel==="砍3"&&between(205,209);
}
