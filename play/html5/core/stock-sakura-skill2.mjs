// Sakura #629 COM1 W+J source timeline. Each placement is a distinct contact window.
import {pollStockJump,stepStockJumpPhysics,STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const f=Object.freeze,states=new WeakSet(),landingReceipts=new WeakMap(),J=STOCK_JUMP_PROFILES.sakura.frames,sy=65582/65536;
const seal=(s,prior=null)=>{states.add(s);const receipt=prior?landingReceipts.get(prior):{head:null,spent:false};
 if(receipt&&!receipt.spent&&(!prior||receipt.head===prior)){receipt.head=s;landingReceipts.set(s,receipt);}return f(s);};
export function consumeStockSakuraSkill2LandingJ(s,command,enabled){
 const receipt=landingReceipts.get(s);
 if(!receipt||receipt.head!==s||receipt.spent||enabled!==true||command?.action!=="landing-j"||s.phase!=="land"||s.frame<=J.land||s.frame>=J.landIdleCallback||
  s.active!=="sakura-skill2"||s.pose!=="jump"||s.actionState!==0||s.inAir||!s.grounded||s.vecX!==0||s.vecY!==0)return false;
 receipt.spent=true;return true;
}
const vo=(id,power,hitType,hitx,hity,hurtTime)=>f({id,power,hitType,hitx,hity,hurtTime,hurtType:0,isBreakDef:false});
const k=vo("kj21",30,2,6,-1,400),z=vo("kj2",60,3,4,-5,500);
const airJ=vo("tk",40,2,4,8,500),airWindow=f({on:85,vo:airJ,m:[47102,72868,-425,-436]});
const windows=f([f({on:315,vo:k,m:[59651,44072,-218,-416]}),f({on:323,vo:k,m:[59651,51418,-108,-516]}),f({on:329,vo:z,m:[41574,94899,-96,-690]})]);
const rect=([a,d,x,y])=>f({x:(-11+x)/20,y:(-464+sy*y)/20,width:a*1319/65536/20,height:sy*d*810/65536/20});
export const isStockSakuraSkill2State=a=>states.has(a)&&["sakura-skill2","sakura-air-j"].includes(a.active)&&(a.phase==="attack"&&a.frame>=309&&a.frame<347||a.phase==="air-j"&&a.frame>=80&&a.frame<92||a.phase==="fall"&&a.frame===63||a.phase==="land"&&a.frame>=68&&a.frame<74);
// The source F313 has only movement and shadow; its first HIT marker is F315.
export function canInterruptStockSakuraSkill2Startup(s){
 const r=landingReceipts.get(s);
 return isStockSakuraSkill2State(s)&&r?.head===s&&!r.spent&&s.phase==="attack"&&s.frame===313&&
  s.actionState===11&&s.alive===true&&s.grounded===true&&s.inAir===false&&s.isTouchBottom===true&&s.isTouchSide===false&&
  s.steel===false&&s.shadow===true&&s.vecX===6*s.facing&&s.vecY===0;
}
export function retireStockSakuraSkill2Startup(s){
 if(!canInterruptStockSakuraSkill2Startup(s))return false;
 landingReceipts.get(s).spent=true;states.delete(s);return true;
}
export function canEnterStockSakuraSkill2AirJ(s){
 const r=landingReceipts.get(s);return isStockSakuraSkill2State(s)&&r?.head===s&&!r.spent&&s.phase==="fall"&&s.frame===63&&s.actionState===0&&s.inAir===true&&!s.grounded&&s.alive===true&&!s.airJStarted;
}
export function beginStockSakuraSkill2(a,command,{enabled=false}={}){
 if(!enabled||a?.id!=="sakura"||a.actorSymbol!==629||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||a.active!=="move"||a.actionState!==0||!(a.pose==="idle"&&a.frame===1||a.pose==="walk"&&a.frame>=10&&a.frame<=23)||command?.action!=="skill2"||![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing))return null;
 return seal({...a,frame:309,pose:"attack",phase:"attack",active:"sakura-skill2",actionLabel:"砍技2",actionState:11,vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0,gravity:a.gravity??4,isApplyG:true,isFighter:true,qiDelta:0,sounds:f([]),shadow:false,childFrame:0});
}
// Ordinary jump has already received the source launch grant. Its next
// world owes its old velocity before doAirAttack -> doAction clears it.
export function beginStockSakuraAirJFromJump(a,command,{stage,camera,enabled=false,speedPlus=.5}={}){
 const j=a?.jumpTrack?.jumpState;
 if(!enabled||command?.action!=="attackAIR"||a.id!=="sakura"||a.frame!==53||a.actionState!==14||a.active!=="jump"||
   j?.fighter!=="sakura"||j.frame!==53||j.phase!=="rise"||j.jumpDelay!==0||j.jumpTimes!==1||!(j.vecY<0)||j.airHitTimes===0||!a.inAir||a.grounded)return null;
 const n=stepStockJumpPhysics({...j,x:a.x,y:a.y},{stage,camera,speedPlus,actorSpeedPlus:speedPlus});
 if(!n.inAir)return null;
 return seal({...a,...n,jumpTrack:null,active:"sakura-air-j",phase:"air-j",pose:"attack",frame:80,actionState:10,actionLabel:"跳砍",
   vecX:0,vecY:0,dampingX:0,dampingY:0,grounded:false,jumpTimes:0,airHitTimes:0,airJStarted:true,childFrame:0,qiDelta:0,sounds:f([]),shadow:false});
}
export function stepStockSakuraSkill2(s,{stage,camera,animation=false,worldRan=true,speedPlus=.5,position=null,airMove=null,enabled=true}={}){
 if(!isStockSakuraSkill2State(s)||!stage)return null;if(!worldRan)return s;
 let a={...stepStockJumpPhysics(position?{...s,x:position.x,y:position.y,vec2X:position.vec2X??s.vec2X,damping2X:position.damping2X??s.damping2X}:s,{stage,camera,speedPlus,actorSpeedPlus:speedPlus}),qiDelta:0,sounds:f([])};a.grounded=!a.inAir;
 const idle=()=>seal({...a,phase:"idle",active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,dampingY:0,shadow:false,childFrame:3},s);
 if(a.phase==="fall"&&a.inAir&&enabled&&airMove?.action==="attackAIR"&&canEnterStockSakuraSkill2AirJ(s))return seal({...a,phase:"air-j",pose:"attack",frame:80,actionState:10,actionLabel:"跳砍",vecX:0,vecY:0,dampingX:0,dampingY:0,childFrame:0,jumpTimes:0,airHitTimes:0,airJStarted:true},s);
 if(a.phase==="fall"&&!a.inAir)return seal({...a,phase:"land",frame:J.land,actionLabel:"落地",vecX:0,vecY:0,dampingX:0,dampingY:0,childFrame:0},s);
 // The authored idle→fall grants horizontal movement; physics has already
 // paid the existing velocity, and air steering must not turn the actor or
 // introduce a new velocity channel. The source erases this grant on land.
 if(a.phase==="fall"&&a.inAir&&enabled&&airMove?.action==="air-move"&&!!airMove.left!==!!airMove.right){
  a.x=pollStockJump({...a,fighter:"sakura",isAlive:a.alive,falling:true,jumping:false,horizontalAirGrant:true},
   {left:airMove.left,right:airMove.right},{speedPlus,actorSpeedPlus:speedPlus}).x;
 }
 if(!animation)return seal(a,s);
 if(a.phase==="land")return ++a.frame>=J.landIdleCallback?idle():seal(a,s);
 if(a.phase==="fall")return seal({...a,childFrame:(a.childFrame%4)+1},s);
 if(a.phase==="air-j"){
  if(++a.frame===82)a.sounds=f([45]);
  if(a.frame===92)return seal({...a,phase:"fall",pose:"jump",frame:J.fall,actionState:0,actionLabel:"落",vecX:0,childFrame:1},s);
  return seal(a,s);
 }
 const frame=++a.frame;
 if(frame===310)a.qiDelta=10;
 if(frame===313)Object.assign(a,{vecX:6*a.facing,vecY:0,dampingX:0,dampingY:0,shadow:true});
 if(frame===315||frame===323)a.sounds=f([45]);
 if(frame===329)Object.assign(a,{vecX:9*a.facing,vecY:-12,dampingX:.6,dampingY:.6,sounds:f([58,137])});
 if(frame===342)a.shadow=false;
 if(frame===347){if(!a.inAir)return idle();return seal({...a,phase:"fall",pose:"jump",frame:J.fall,actionState:0,actionLabel:"落",vecX:0,childFrame:1,shadow:false},s);}
 return seal(a,s);
}
export function readStockSakuraSkill2Hit(s,target,{animation=false,opposingPair=false,spent=[]}={}){
 if(!isStockSakuraSkill2State(s)||!["attack","air-j"].includes(s.phase)||animation!==true||opposingPair!==true||!target)return null;
 const w=(s.phase==="air-j"?[airWindow]:windows).find(w=>s.frame===w.on||s.frame===w.on+1);if(!w||spent.includes(w.on))return null;
 const r=stockSecondJIntersection(stockSecondJWorldRect(rect(w.m),s),target);return r?f({window:w.on,frame:s.frame,hitVO:w.vo,rect:f(r)}):null;
}
export const stockSakuraSkill2BodyPresent=s=>isStockSakuraSkill2State(s)&&(s.phase!=="attack"||s.frame<329||s.frame>=336);
