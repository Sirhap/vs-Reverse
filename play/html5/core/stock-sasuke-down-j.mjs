import {isMode22SasukeGuard} from "./stock-mode22-sasuke-guard.mjs";
import {hasSasukeOwnGuardGrant} from "./stock-sasuke-own-guard.mjs";
// Standing original Sasuke F2/#548 skill1 (S+J), also granted by F233 J3.
// Clock and markers only. Contact/steel/knockdown/effects authority belongs to a signed host.
import {isOriginalSasukeDownJ} from "./original-stock-sasuke-down-j.mjs";
import {hasSasukeJ3DownJGrant} from "./stock-sasuke-first-j.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakSet(),own=s=>{owned.add(s);return F(s);};
function marker([a,d,x,y]){
 return F({x:(-11+x)/20,y:(-454+65582*y/65536)/20,width:a*1319/65536/20,height:65582*d*810/65536**2/20});
}
const body=marker([21529,89026,-216,-638]),a1=marker([90202,44321,-697,-215]),a2=marker([70767,52449,123,-436]);
const hitVO=F({id:"kj1",power:110,hitType:9,hitx:6,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
export function enterSasukeDownJ(pack,a,input,{enabled=true,alive,grounded,j3=null,mode22Entry=null}={}){
 if(!isOriginalSasukeDownJ(pack)||!enabled||alive!==true||grounded!==true||a?.id!=="sasuke"||
    a.actorSymbol!=null&&a.actorSymbol!==548||![1,-1].includes(a.facing)||![a.x,a.y,a.vecX,a.vecY].every(Number.isFinite)||
    a.vecY!==0||input?.attack!==true||input.down!==true||input.up||input.jump||input.super||
    !(a.pose==="idle"&&a.frame===1&&a.vecX===0||hasSasukeJ3DownJGrant(j3)&&a.frame===j3.frame&&a.actionLabel==="砍3"&&a.facing===j3.facing||hasSasukeOwnGuardGrant(a)||isMode22SasukeGuard(a,mode22Entry)&&a.pose==="guard"&&a.defenseActive&&!a.defenseHiting&&a.cachedBodyFrame===a.frame))return null;
 return own({id:"sasuke",actorSymbol:548,x:a.x,y:a.y,facing:a.facing,frame:269,pose:"attack",actionState:11,actionLabel:"砍技1",
  vecX:0,vecY:0,dampingX:0,steelBody:false,superSteelBody:false,glow:false,shadow:false,soundId:null,qiDelta:0,shine:null});
}
export function stepSasukeDownJ(pack,s,{animation=false,worldRan=true,constrainedX=s.x}={}){
 if(!isOriginalSasukeDownJ(pack)||!owned.has(s)||!Number.isFinite(constrainedX))throw TypeError("Expected live signed Sasuke S+J");
 if(!worldRan)return s;
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,frame=s.frame+Number(animation);
 if(frame===300)return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,steelBody:false,
  glow:false,shadow:false,soundId:null,qiDelta:0,shine:null});
 const launch=animation&&frame===277,steelBody=frame>=277&&frame<287,shadow=frame>=277&&frame<289;
 return own({...s,x,frame,actionState:frame>=287?40:11,vecX:launch?20*s.facing:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX),
  dampingX:launch?.8:s.dampingX,steelBody,glow:steelBody,shadow,
  shadowRGB:shadow?F([28,99,207]):null,glowColor:steelBody?16777215:null,
  soundId:animation?({274:115,278:118}[frame]??null):null,qiDelta:animation&&frame===270?10:0,
  shine:animation&&frame===279?648163:null});
}
export function readSasukeDownJGeometry(pack,s){
 if(!isOriginalSasukeDownJ(pack)||!owned.has(s))return null;
 const attack=s.frame>=279&&s.frame<=280?a1:s.frame>=281&&s.frame<=282?a2:null;
 return F({body:stockSecondJWorldRect(body,s),attack:attack?stockSecondJWorldRect(attack,s):null});
}
export function readSasukeDownJHit(pack,s,targetBody){
 const rect=stockSecondJIntersection(readSasukeDownJGeometry(pack,s)?.attack,targetBody);
 return rect?F({rect,hitVO}):null;
}
