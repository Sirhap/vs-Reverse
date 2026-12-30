import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
// Didala #524: no movement in J1, F127–128 active, F128 sound, F130 grants J2/Zhao1, F136 idle.
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalDidalaFirstJ,isOriginalDidalaChain,isOriginalDidalaDirectionJ,isOriginalDidalaGroundU} from "./original-stock-didala.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const live=new WeakSet(),own=s=>{live.add(s);return Object.freeze(s);};
const hit=Object.freeze({id:"k1",power:20,hitType:2,hitx:4,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const opener=Object.freeze({...hit,id:"zh21",hitx:10,hurtTime:500});
const finisher=Object.freeze({id:"zh2",power:150,hitType:5,hitx:10,hity:-5,hurtTime:0,hurtType:1,isBreakDef:true});
const actions=Object.freeze({
 "招1":{skill:true,start:301,end:321,idle:326,cues:[302,304]},
 "招3":{skill:true,start:380,qiAt:381,qi:5,end:396,idle:404,cues:[381,382]},
 "招2":{skill:true,start:334,qiAt:340,end:360,idle:379,cues:[339,343,355]},
 "砍1":{start:125,grant:130,end:136,idle:136,next:"砍2",cues:[128],hit},
 "砍2":{start:141,moveAt:143,move:5,damp:.5,grant:148,end:154,idle:159,next:"砍3",cues:[145],hit:Object.freeze({...hit,id:"k2"})},
 "砍3":{start:160,moveAt:161,move:13,damp:.7,grant:168,end:174,idle:180,next:"砍4",cues:[162,163],hit:Object.freeze({...hit,id:"k3",power:50,hitType:3,hitx:5,hurtTime:400})},
 "砍4":{start:182,moveAt:186,move:10,damp:1,grant:195,end:201,idle:210,cues:[184,186],hit:Object.freeze({...hit,id:"k4",power:50,hitType:3,hitx:3,hity:-7,hurtTime:500})},
 "砍技1":{direction:true,start:215,qiAt:216,grant:229,end:235,idle:246,cues:[216,219],hit:Object.freeze({...hit,id:"kj1",power:80,hitType:3,hitx:2,hity:-8,hurtTime:600})},
 "砍技2":{direction:true,start:250,qiAt:251,moveAt:252,move:25,damp:2.5,shadowAt:252,shadowEnd:258,grant:260,end:266,idle:270,next:"砍技21",cues:[252,253],hit:Object.freeze({...hit,id:"kj2",power:80,hitType:6,hitx:6,hurtTime:500})},
 "砍技21":{direction:true,start:271,shadowAt:271,shadowEnd:276,grant:278,end:284,idle:290,next:"砍4",cues:[272],hit:Object.freeze({...hit,id:"kj21",power:30,hitType:1,hitx:-3,hurtTime:500})}
});
const attack=i=>i?.attack===true&&!["left","right","up","down","guard","catch","jump","dash","skill","super","assist"].some(k=>i[k]);
export function enterDidalaFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false}={}){
 if(!enabled||preempted||alive!==true||grounded!==true||!attack(input)||a?.id!=="didala"||
   a.actorSymbol!=null&&a.actorSymbol!==524||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !(a.pose==="jump"&&a.frame>=67&&a.frame<70&&hasJumpLandingAttack(a.move)||a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<27&&a.vecX===10*a.facing))return null;
 return own({id:"didala",actorSymbol:524,pose:"attack",actionLabel:"砍1",actionState:10,frame:125,
  x:a.x,y:a.y,facing:a.facing,vecX:0,dampingX:0,vecY:0,soundFrame:null});
}
export function didalaBombSymbol(s){
 if(!live.has(s))return null;
 if(s.actionLabel==="招3"&&s.frame===382)return 268;
 return s.actionLabel==="招1"&&s.frame===304?198:null;
}
export function enterDidalaGroundU(pack,a,input,{alive,grounded,enabled=true,x=a.x}={}){
 if(!isOriginalDidalaGroundU(pack)||!enabled||!alive||!grounded||a.id!=="didala"||a.actorSymbol!==524||
    !input?.skill||input.up&&input.down||input.attack||input.super||input.jump||input.assist||input.dash||
    ![1,-1].includes(a.facing)||![x,a.y].every(Number.isFinite))return null;
 const label=input.down?"招2":input.up?"招3":"招1";
 const fromMove=a.active==="move"&&a.actionState===0&&!a.move?.jumpState&&
  (a.pose==="idle"&&a.frame===1||!input.down&&a.pose==="walk");
 const fromChain=a.active==="candidate-j"&&!input.down&&hasDidalaGroundChainGrant(a.candidateJ,input.up?"up-u":"u")&&a.frame===a.candidateJ.frame;
 if(!fromMove&&!fromChain)return null;
 return own({id:"didala",actorSymbol:524,pose:"attack",actionLabel:label,actionState:11,frame:actions[label].start,entryQi:label==="招1"?5:0,
  x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null,qiDelta:0,shadow:false});
}
export function readDidalaDownUHitVO(pack,s){
 if(!live.has(s)||s.actionLabel!=="招2"||!isOriginalDidalaGroundU(pack))return null;
 if(s.frame>=343&&s.frame<=354)return opener;
 return s.frame>=355&&s.frame<=359?finisher:null;
}
export function enterDidalaDirectionJ(pack,a,input,{alive,grounded,enabled=true,x=a.x}={}){
 if(!isOriginalDidalaDirectionJ(pack)||!enabled||!alive||!grounded||a.id!=="didala"||a.actorSymbol!==524||input?.attack!==true||input.up===input.down||(!input.up&&!input.down)||input.jump||input.super||input.skill||input.assist||![1,-1].includes(a.facing))return null;
 const up=!!input.up,route=up?"up-j":"down-j",label=up?"砍技2":"砍技1";
 const from=a.active==="candidate-j"?hasDidalaGroundChainGrant(a.candidateJ,route)&&a.frame===a.candidateJ.frame:a.active==="move"&&a.actionState===0&&(a.pose==="idle"&&a.frame===1||up&&a.pose==="walk");
 if(!from)return null;
 return own({id:"didala",actorSymbol:524,pose:"attack",actionLabel:label,actionState:11,frame:actions[label].start,x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null,qiDelta:0,shadow:false});
}
export function stepDidalaFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input,chainPack=null,directionPack=null,skillPack=null}={}){
 if(!live.has(s))throw TypeError("Expected original Didala J state");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw TypeError("Invalid stage clamp");
 const p=actions[s.actionLabel],chain=isOriginalDidalaChain(chainPack);
 if(!p||p.skill&&!isOriginalDidalaGroundU(skillPack)||p.direction&&!isOriginalDidalaDirectionJ(directionPack)||!p.direction&&!p.skill&&s.actionLabel!=="砍1"&&!chain)throw TypeError("Missing original Didala chain");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(p.next&&s.frame>=p.grant&&s.frame<p.end&&attack(input)){
  if(!chain)return Object.freeze({...s,x,frame:141,pose:"handoff",actionLabel:"砍2",soundFrame:null});
  if(actions[p.next].direction&&!isOriginalDidalaDirectionJ(directionPack))return s;
  const q=actions[p.next],frame=q.start+Number(animation),launch=frame===q.moveAt;
  return own({...s,x,frame,actionLabel:p.next,actionState:10,vecX:launch?q.move*s.facing:0,dampingX:launch?q.damp:0,soundFrame:q.cues.includes(frame)?frame:null,qiDelta:0,shadow:q.shadowAt===q.start});
 }
 const frame=s.frame+Number(animation);
 if(frame===p.idle)return Object.freeze({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null,qiDelta:0,shadow:false});
 const propel=animation&&frame===p.moveAt;
 return own({...s,x,frame,vecX:propel?p.move*s.facing:vecX,dampingX:propel?p.damp:s.dampingX,actionState:frame>=p.end?40:(p.skill||p.direction&&s.actionLabel!=="砍技21"?11:10),soundFrame:animation&&p.cues.includes(frame)?frame:null,qiDelta:s.entryQi||(animation&&frame===p.qiAt?p.qi??10:0),entryQi:0,shadow:frame>=p.shadowAt&&frame<p.shadowEnd});
}
export function readDidalaFirstJHitVO(pack,s){return live.has(s)&&s.actionLabel==="砍1"&&isOriginalDidalaFirstJ(pack)?hit:null;}
export function readDidalaChainHitVO(pack,s){return live.has(s)&&s.actionLabel!=="砍1"&&!actions[s.actionLabel]?.skill&&!actions[s.actionLabel]?.direction&&isOriginalDidalaChain(pack)?actions[s.actionLabel]?.hit??null:null;}
export const isOriginalDidalaDirectionClock=(pack,s)=>live.has(s)&&isOriginalDidalaDirectionJ(pack)&&actions[s.actionLabel]?.direction===true;
export const readDidalaDirectionJHitVO=(pack,s)=>isOriginalDidalaDirectionClock(pack,s)?actions[s.actionLabel].hit:null;
export function hasDidalaGroundChainGrant(s,route){
 if(!live.has(s))return false;const p=actions[s.actionLabel];if(s.frame<p.grant||s.frame>=p.end)return false;
 const allowed={"砍1":["u"],"砍2":["up-j","u","dash"],"砍3":["down-j","u","dash","ground-bisha","super-bisha"],"砍4":["up-bisha","up-u"],"砍技1":["up-bisha","up-u","jump"],"砍技2":["ground-bisha","super-bisha","down-j","dash"],"砍技21":[]};
 return allowed[s.actionLabel]?.includes(route)===true;
}
export function sampleDidalaFirstJContact(pack,s,t,{animationTick,opposingPair}={}){
 if(!readDidalaFirstJHitVO(pack,s)||animationTick!==true||opposingPair!==true||!["ichigo","naruto"].includes(t?.id)||t.actorSymbol!==(t.id==="ichigo"?642:737)||
   t.frame!==1||t.cachedBodyFrame!==1||t.actionState!==0||!t.grounded||!t.alive)return null;
 const a=pack.attackArea(s.frame,s.x,s.y,s.facing);
 const rect=a&&stockSecondJIntersection({left:a.x,right:a.x+a.width,top:a.y,bottom:a.y+a.height},stockSecondJWorldRect(readStockFirstJFrame(t.id,1).body,t));
 return rect?Object.freeze({frame:s.frame,rect,hitVO:hit}):null;
}
