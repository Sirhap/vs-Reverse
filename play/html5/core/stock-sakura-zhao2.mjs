// Original #629 樱_1 F411–436, MainTimeline.zh2. One marker spans two frames.
import {takeArcadeSakuraHurtResumeZhao2,takeArcadeSakuraGuardZhao2} from "./stock-arcade-candidate-ai.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const states=new WeakSet();
const seal=s=>{states.add(s);return Object.freeze(s);};
const empty=Object.freeze([]);
const cues={416:Object.freeze([270]),421:Object.freeze([137]),423:Object.freeze([72])};
const hitVO=Object.freeze({id:"zh2",power:60,hitType:3,hitx:7,hity:-8,hurtTime:700,hurtType:0,isBreakDef:false});
const sy=65582/65536;
const marker={x:(-11-4407)/20,y:(-464+321*sy)/20,width:472188*1319/65536/20,height:sy*17745*810/65536/20};
export const isSakuraZhao2=s=>states.has(s)&&s.active==="sakura-zhao2";

function enter(a,command,{enabled=false,recovery=null,guard=null}={}){
 if(enabled!==true||command?.action!=="zhao2"||a?.id!=="sakura"||a.actorSymbol!==629||a.slot!=="p2"||
    !a.alive||!a.grounded||a.inAir||!a.isTouchBottom||a.hitGap!==0||
    (!guard&&(a.active!=="move"||a.actionState!==0||a.pose!=="idle"||a.frame!==1||(!recovery&&(a.cachedBodyFrame!==1||a.isAllowBeHit!==true))))||
    ![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing))return null;
 if(recovery&&!takeArcadeSakuraHurtResumeZhao2(a,command,recovery.mission,recovery.entry))return null;
 if(guard&&!takeArcadeSakuraGuardZhao2(a,command,guard.mission,guard.entry))return null;
 return seal({...a,...(guard?{fromGuard:true,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseDelay:0,guardAdvance:0,recoveryDelay:0,canBeHit:true,isAllowBeHit:true,isCross:false,cachedBodyFrame:null}:{}),...(recovery?{hurt:null,canBeHit:true,isAllowBeHit:true,justHurtResume:true,recoveredFromHurt:true}:{}),active:"sakura-zhao2",phase:"attack",pose:"attack",frame:411,actionLabel:"招2",actionState:11,
   vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0,
   vecX:0,vecY:0,dampingX:0,dampingY:0,steel:false,qiDelta:0,sounds:empty,shake:0,isApplyG:true,isFighter:true,gravity:4});
}

export function beginSakuraZhao2(a,command,{enabled=false}={}){return enter(a,command,{enabled});}
export function beginSakuraZhao2FromHurt(a,command,{enabled=false,mission,entry}={}){
 return enter(a,command,{enabled,recovery:{mission,entry}});
}
export function beginSakuraZhao2FromGuard(a,command,{enabled=false,mission,entry}={}){
 return enter(a,command,{enabled,guard:{mission,entry}});
}
export function stepSakuraZhao2(s,{stage,camera,animation=false,worldRan=true,speedPlus=.5,position=s}={}){
 if(!isSakuraZhao2(s)||!stage)return null;
 if(!worldRan)return s;
 const moved=stepStockJumpPhysics({...s,x:position.x,y:position.y,vec2X:position.vec2X??0,damping2X:position.damping2X??s.damping2X},
   {stage,camera,speedPlus,actorSpeedPlus:speedPlus});
 const frame=s.frame+Number(animation);
 if(frame===436)return seal({...moved,active:"move",phase:"idle",pose:"idle",frame:1,actionLabel:"站立",actionState:0,
   vecX:0,vecY:0,dampingX:0,dampingY:0,steel:false,qiDelta:0,sounds:empty,shake:0});
 return seal({...moved,...(s.recoveredFromHurt&&animation?{justHurtResume:false}:{}),frame,steel:frame>=416&&frame<428,qiDelta:animation&&frame===412?10:0,
   ...(animation&&frame===421?{vecX:12*s.facing,dampingX:1.8}:{}),
   sounds:animation?cues[frame]??empty:empty,shake:animation&&frame===423?10:0});
}

// The newly witnessed warm guard cancellation has a vulnerable F415,
 // before F416 sets steel and emits its first source cue. Revocation is
 // specific to this live state; no old snapshot can resume the actor lane.
export function canInterruptSakuraZhao2GuardStartup(s){
 return isSakuraZhao2(s)&&s.fromGuard===true&&s.phase==="attack"&&s.frame===415&&s.steel===false;
}
export function retireSakuraZhao2GuardStartup(s){
 return canInterruptSakuraZhao2GuardStartup(s)&&states.delete(s);
}
export function readSakuraZhao2Hit(s,target,{animation=false,opposingPair=false,spent=[]}={}){
 if(!isSakuraZhao2(s)||!animation||!opposingPair||!target||spent.includes(425)||![425,426].includes(s.frame))return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(marker,s),target);
 return rect?Object.freeze({window:425,frame:s.frame,hitVO,rect:Object.freeze(rect)}):null;
}
