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
  return make({id:"sakura",actorSymbol:629,pose:"j1",frame:158,x:walk.x,y:walk.y,facing:walk.facing,
    actionState:10,vecX:0,dampingX:0,cancelOpen:false,active:false,cue:null});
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
  if(!owned.has(s)||!s.active||animationTick!==true||opposed!==true||hitGap!==0||previousContact!==false||!targetBody)return null;
  const {x,y,width,height}=targetBody;
  if(![x,y,width,height].every(Number.isFinite)||width<=0||height<=0)return null;
  const rect=stockSecondJIntersection(stockSecondJWorldRect(attack,s),{left:x,top:y,right:x+width,bottom:y+height});
  return rect?Object.freeze({frame:s.frame,hit,rect}):null;
}
