import {consumeStockSakuraSkill2LandingJ} from "./stock-sakura-skill2.mjs";
// Base Sakura, grounded neutral classic J only. No pushed/stunned, guarded,
// wall, transformed or actual HP scenario is admitted by this component.
import {STOCK_WALK_PROFILES,STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const speed=STOCK_WALK_PROFILES.sakura.speed;
const hit=Object.freeze({id:"k1",power:30,hitType:2,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const owned=new WeakSet();
function make(value){const s=Object.freeze(value);owned.add(s);return s;}
const extra=["up","down","jump","left","right","dash","super","assist","guard","catch"];
const neutral=i=>!extra.some(key=>i[key]);
export function enterStockSakuraJ1(walk,input={},eligible={}){
  const moving=eligible.fromWalk===true&&walk?.pose==="walk"&&Number.isInteger(walk.frame)&&walk.frame>=10&&walk.frame<24&&walk.vecX===speed*walk.facing;
  if(eligible.alive!==true||eligible.grounded!==true||eligible.enabled!==true||eligible.preempted!==false||
     walk?.id!=="sakura"||!moving&&(walk.pose!=="idle"||walk.frame!==1||walk.vecX!==0)||walk.vecY!==0||
     ![walk.x,walk.y].every(Number.isFinite)||![1,-1].includes(walk.facing)||
     !neutral(input)||input.attack!==true||input.skill)return null;
  return firstJ(walk);
}
function firstJ(a){return make({id:"sakura",actorSymbol:629,pose:"j1",frame:158,x:a.x,y:a.y,facing:a.facing,
    actionState:10,vecX:0,dampingX:0,cancelOpen:false,active:false,cue:null});}
// touchFloor grants setAttack after the first landing callback. The original
// source receipt, not a manufactured neutral F1, opens the existing J1 kernel.
export function enterStockSakuraLandingJ1(s,command,{enabled=false,position=s}={}){
 if(!position||![position.x,position.y].every(Number.isFinite)||position.y!==s?.y||position.facing!==s.facing||position.inAir||!position.grounded||
    !consumeStockSakuraSkill2LandingJ(s,command,enabled))return null;
 return firstJ(position);
}
// The signed #629 post-marker interval has no current attack area but still
// holds its old J1 continuation. A native hurt-fly clears, rather than resumes, it.
export function ownsStockSakuraJ1InterruptionState(s,v){
 return owned.has(s)&&s.pose==="j1"&&s.frame>=164&&s.frame<170&&s.active===false&&s.cancelOpen===true&&s.actionState===10&&
   v?.id==="sakura"&&v.actorSymbol===629&&v.slot==="p2"&&v.pose==="j1"&&v.active==="attack"&&v.actionLabel==="砍1"&&
   v.frame===s.frame&&v.cachedBodyFrame===s.frame&&v.facing===s.facing&&v.actionState===10&&v.strike!=null;
}
// World pays old velocity before input and the 30Hz timeline callback.
// A cancel is a handoff only. No picture/continued simulation is authorized for that action.
export function stepStockSakuraJ1(s,input={}, {animation=false,worldRan=true,constrainedX=s?.x}={}){
  if(!owned.has(s)||s.pose!=="j1")return null;
  if(!worldRan)return s;
  if(!Number.isFinite(constrainedX))return null;
  const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS;
  let vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
  if(s.cancelOpen&&neutral(input)&&(input.attack===true||input.skill===true)){
    const attack=input.attack===true; // FighterMcCtrler tests attack before zhao1; doAction clears grants.
    return make({...s,x,pose:"handoff",actionState:attack?10:11,frame:attack?182:358,
      next:attack?"砍2":"招1",vecX:0,dampingX:0,cancelOpen:false,active:false,cue:null});
  }
  const frame=s.frame+Number(animation);
  if(frame===173)return make({...s,x,frame:1,pose:"idle",actionState:0,vecX:0,dampingX:0,cancelOpen:false,active:false,cue:null});
  const starts=animation&&frame===160;
  if(starts)vecX=speed*.8*s.facing;
  return make({...s,x,frame,vecX,dampingX:starts?speed*.08:s.dampingX,
    cancelOpen:frame>=164&&frame<170,active:frame===162||frame===163,
    actionState:frame<170?10:40,cue:starts?45:null});
}
// SWF #629 depth 24 k1atm (31563,16467,9,-201) → #14→#13.
// FighterMC.getBounds(_fighterDisplay) includes the F2 outer registration.
const sy=65582/65536;
const attack=Object.freeze({x:(-11+9)/20,y:(-464+sy*-201)/20,
  width:31563/65536*1319/20,height:sy*16467/65536*810/20});
export function readStockSakuraJ1Hit(s,targetBody,{animationTick=false,opposed=false,hitGap,previousContact}={}){
  if(!owned.has(s)||s.pose!=="j1"||!s.active||animationTick!==true||opposed!==true||hitGap!==0||previousContact!==false||!targetBody)return null;
  const {x,y,width,height}=targetBody;
  if(![x,y,width,height].every(Number.isFinite)||width<=0||height<=0)return null;
  const rect=stockSecondJIntersection(stockSecondJWorldRect(attack,s),{left:x,top:y,right:x+width,bottom:y+height});
  return rect?Object.freeze({frame:s.frame,hit,rect}):null;
}

const spentJ2Handoffs=new WeakSet();
const j2Hit=Object.freeze({id:"k2",power:40,hitType:2,hitx:5,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
const j2Attack=Object.freeze({x:(-11+177)/20,y:(-464+sy*-311)/20,width:17150/65536*1319/20,height:sy*61489/65536*810/20});
export const ownsStockSakuraJ2State=s=>owned.has(s)&&s.pose==="j2"&&s.actionLabel==="砍2"&&s.frame>=182&&s.frame<198;
export function enterStockSakuraJ2(s){
 if(!owned.has(s)||spentJ2Handoffs.has(s)||s.pose!=="handoff"||s.next!=="砍2"||s.frame!==182)return null;
 spentJ2Handoffs.add(s);return make({...s,pose:"j2",actionLabel:"砍2",next:null,vecX:speed*1.2*s.facing,dampingX:speed*.1,active:false,cancelOpen:false,cue:null});
}
export function stepStockSakuraJ2(s,{animation=false,worldRan=true,constrainedX=s?.x,input={}}={}){
 if(!ownsStockSakuraJ2State(s))return null;if(!worldRan)return s;if(!Number.isFinite(constrainedX))return null;
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX),frame=s.frame+Number(animation);
 if(s.cancelOpen&&neutral(input)&&input.attack===true&&!input.skill)return make({...s,x,pose:"handoff",frame:210,next:"砍3",vecX:0,dampingX:0,active:false,cancelOpen:false,cue:null});
 if(frame===198)return make({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,active:false,cancelOpen:false,cue:null});
 return make({...s,x,frame,vecX,active:frame===186||frame===187,cancelOpen:frame>=188&&frame<194,actionState:frame<194?10:40,cue:animation&&frame===186?45:null});
}
export function readStockSakuraJ2Hit(s,targetBody,{animationTick=false,opposed=false,hitGap,previousContact}={}){
 if(!ownsStockSakuraJ2State(s)||!s.active||animationTick!==true||opposed!==true||hitGap!==0||previousContact!==false||!targetBody)return null;
 const {x,y,width,height}=targetBody;if(![x,y,width,height].every(Number.isFinite)||width<=0||height<=0)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(j2Attack,s),{left:x,top:y,right:x+width,bottom:y+height});
 return rect?Object.freeze({frame:s.frame,hit:j2Hit,rect}):null;
}

// #629 native J2 grants 砍3 only F188–193. The third attack starts cold
// at F210, moves at F216, exposes one signed Type3 window F220–221,
// then grants other skills (not J4) at F225 and ends F236/F243.
const spentJ3Handoffs=new WeakSet();
const j3Hit=Object.freeze({id:"k3",power:60,hitType:3,hitx:5,hity:0,hurtTime:600,hurtType:0,isBreakDef:false});
const j3Attack=Object.freeze({x:(-11+3)/20,y:(-464+sy*-314)/20,width:34776/65536*1319/20,height:sy*41489/65536*810/20});
export const ownsStockSakuraJ3State=s=>owned.has(s)&&s.pose==="j3"&&s.actionLabel==="砍3"&&s.frame>=210&&s.frame<243;
export function enterStockSakuraJ3(s){
 if(!owned.has(s)||spentJ3Handoffs.has(s)||s.pose!=="handoff"||s.next!=="砍3"||s.frame!==210)return null;
 spentJ3Handoffs.add(s);return make({...s,pose:"j3",actionLabel:"砍3",next:null,vecX:0,dampingX:0,active:false,cancelOpen:false,cue:null});
}
export function stepStockSakuraJ3(s,{animation=false,worldRan=true,constrainedX=s?.x}={}){
 if(!ownsStockSakuraJ3State(s))return null;if(!worldRan)return s;if(!Number.isFinite(constrainedX))return null;
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,frame=s.frame+Number(animation);
 if(frame===243)return make({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,active:false,cancelOpen:false,cue:null});
 const launch=animation&&frame===216;
 const vecX=launch?speed*2*s.facing:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 return make({...s,x,frame,vecX,dampingX:launch?speed*.1:s.dampingX,active:frame===220||frame===221,cancelOpen:false,actionState:frame<236?10:40,cue:animation&&frame===212?58:animation&&frame===218?137:null});
}
export function readStockSakuraJ3Hit(s,targetBody,{animationTick=false,opposed=false,hitGap,previousContact}={}){
 if(!ownsStockSakuraJ3State(s)||!s.active||animationTick!==true||opposed!==true||hitGap!==0||previousContact!==false||!targetBody)return null;
 const {x,y,width,height}=targetBody;if(![x,y,width,height].every(Number.isFinite)||width<=0||height<=0)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(j3Attack,s),{left:x,top:y,right:x+width,bottom:y+height});
 return rect?Object.freeze({frame:s.frame,hit:j3Hit,rect}):null;
}
