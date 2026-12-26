// Original ordinary Sasuke #548 jump skill. F125 loops to F114 until the
// actual source floor callback jumps to F126. No guessed timer landing.
import {isOriginalSasukeAirU} from "./original-stock-sasuke-air-u.mjs";
import {hasSasukeAirJAirUGrant} from "./stock-sasuke-air-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,ownStates=new WeakSet(),own=s=>{ownStates.add(s);return F(s);};
const rect=([a,b,c,d,x,y])=>{
 const corners=[[0,0],[1319,0],[0,810],[1319,810]].map(([u,v])=>[(-11+x+(a*u+c*v)/65536)/20,(-454+(y+(b*u+d*v)/65536)*65582/65536)/20]);
 const xs=corners.map(p=>p[0]),ys=corners.map(p=>p[1]),left=Math.min(...xs),top=Math.min(...ys);
 return F({x:left,y:top,width:Math.max(...xs)-left,height:Math.max(...ys)-top});
};
const body=rect([21529,0,0,89026,-216,-638]),dive=rect([-23,44129,-51375,-27,284,-500]),land=rect([-17,33798,-89778,-45,542,-192]);
const vo=F({id:"tz",power:50,hitType:1,hitx:1,hity:10,hurtTime:600,hurtType:0,isBreakDef:false});
export function enterSasukeAirU(pack,a,input,{enabled=true,alive,airborne,airHitTimes,j=null}={}){
 if(!isOriginalSasukeAirU(pack)||!enabled||alive!==true||airborne!==true||a?.id!=="sasuke"||
    a.actorSymbol!=null&&a.actorSymbol!==548||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||input?.skill!==true)return null;
 const chain=hasSasukeAirJAirUGrant(j)&&a.frame===j.frame&&a.actionLabel==="跳砍"&&a.facing===j.facing;
 const neutral=airHitTimes===1&&a.active==="move"&&["rise","midair","descent","fall"].includes(a.move?.jumpState?.phase)&&!input.attack;
 if(!chain&&!neutral)return null;
 return own({id:"sasuke",actorSymbol:548,x:a.x,y:a.y,facing:a.facing,frame:112,phase:"dive",pose:"air-u",actionLabel:"跳招",actionState:11,
  vecX:0,vecY:0,dampingX:0,dampingY:0,inAir:true,controllerOnFloor:false,isApplyG:true,airHitTimes:0,jumpTimes:0,
  touchGranted:false,shadow:false,motion:null,soundId:null,looped:false,enteredFloor:false,shake:null});
}
export function stepSasukeAirU(pack,s,{animation=false,worldRan=true,physical=s}={}){
 if(!isOriginalSasukeAirU(pack)||!ownStates.has(s)||![physical.x,physical.y,physical.vecX,physical.vecY].every(Number.isFinite))throw TypeError("Expected live signed Sasuke air U");
 if(!worldRan)return s;
 const actor={...s,x:physical.x,y:physical.y,vecX:physical.vecX,vecY:physical.vecY,inAir:physical.inAir===true,motion:null,soundId:null,looped:false,enteredFloor:false,shake:null};
 if(s.phase==="dive"&&s.touchGranted&&!actor.inAir){
  return own({...actor,phase:"land",frame:126+Number(animation),actionLabel:"跳招3",controllerOnFloor:true,
   vecX:0,vecY:0,dampingX:0,dampingY:0,touchGranted:false,shadow:false,airHitTimes:1,jumpTimes:2,enteredFloor:true,
   shake:F({x:0,y:3}),soundId:animation?70:null});
 }
 let frame=s.frame+Number(animation);
 if(s.phase==="dive"){
  if(animation&&frame===113)return own({...actor,frame,vecX:0,vecY:12,dampingX:0,dampingY:0,touchGranted:true,shadow:true,motion:F({x:0,y:12}),soundId:62});
  if(animation&&frame===125){frame=114;return own({...actor,frame,actionLabel:"跳招2",looped:true});}
  return own({...actor,frame,actionLabel:frame>=114?"跳招2":"跳招",soundId:animation&&frame===115?65:null});
 }
 if(frame===147)return F({...actor,frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0});
 return own({...actor,frame,actionState:frame>=140?40:11,soundId:animation&&frame===127?70:null});
}
export const hasSasukeAirUGroundJGrant=s=>ownStates.has(s)&&s.phase==="land"&&s.frame>=133&&s.frame<140;
export function readSasukeAirUGeometry(pack,s){
 if(!isOriginalSasukeAirU(pack)||!ownStates.has(s))return null;
 const hit=s.phase==="dive"&&s.frame>=114&&s.frame<=124?dive:s.phase==="land"&&s.frame>=126&&s.frame<=127?land:null;
 return F({body:stockSecondJWorldRect(body,s),attack:hit?stockSecondJWorldRect(hit,s):null});
}
export function readSasukeAirUHit(pack,s,targetBody){
 const r=stockSecondJIntersection(readSasukeAirUGeometry(pack,s)?.attack,targetBody);
 return r?F({rect:r,hitVO:vo}):null;
}
