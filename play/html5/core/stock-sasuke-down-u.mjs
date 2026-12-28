import {isMode22SasukeGuard} from "./stock-mode22-sasuke-guard.mjs";
import {hasSasukeOwnGuardGrant} from "./stock-sasuke-own-guard.mjs";
// Original ordinary Sasuke #548 招2 (S+U). No fabricated steel or knockdown.
import {isOriginalSasukeDownU} from "./original-stock-sasuke-down-u.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakSet(),own=s=>{owned.add(s);return F(s);},none=F([]);
const rect=([a,d,x,y])=>F({x:(-11+x)/20,y:(-454+65582*y/65536)/20,width:a*1319/65536/20,height:65582*d*810/65536**2/20});
const body=rect([21529,89026,-216,-638]),attack=rect([58278,135984,-141,-1217]);
const hitVO=F({id:"zh2",power:70,hitType:9,hitx:7,hity:-7,hurtTime:500,hurtType:0,isBreakDef:true});
const soundIds=F([115,118]);
export function enterSasukeDownU(pack,a,input,{enabled=true,alive,grounded,mode22Entry=null}={}){
 // Original moving action does not setZhao2; no grant on the published J2/J3 chain either.
 if(!isOriginalSasukeDownU(pack)||!enabled||alive!==true||grounded!==true||a?.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||
    ![1,-1].includes(a.facing)||![a.x,a.y,a.vecX,a.vecY].every(Number.isFinite)||a.vecY!==0||!(a.pose==="idle"&&a.frame===1&&a.vecX===0||hasSasukeOwnGuardGrant(a)||isMode22SasukeGuard(a,mode22Entry)&&a.pose==="guard"&&a.defenseActive&&!a.defenseHiting&&a.cachedBodyFrame===a.frame)||
    input?.skill!==true||input.down!==true||input.up||input.attack||input.jump||input.super)return null;
 return own({id:"sasuke",actorSymbol:548,x:a.x,y:a.y,facing:a.facing,frame:416,pose:"attack",actionState:11,actionLabel:"招2",
  vecX:0,vecY:0,dampingX:0,soundIds:none,qiDelta:0,shine:null});
}
export function stepSasukeDownU(pack,s,{animation=false,worldRan=true,constrainedX=s.x}={}){
 if(!isOriginalSasukeDownU(pack)||!owned.has(s)||!Number.isFinite(constrainedX))throw TypeError("Expected live signed Sasuke S+U");
 if(!worldRan)return s;
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,frame=s.frame+Number(animation);
 if(frame===442)return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,dampingX:0,soundIds:none,qiDelta:0,shine:null});
 const launch=animation&&frame===428;
 return own({...s,x,frame,vecX:launch?16*s.facing:Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX),
  dampingX:launch?1.6:s.dampingX,soundIds:launch?soundIds:none,qiDelta:animation&&frame===417?10:0,shine:animation&&frame===432?648163:null});
}
export function readSasukeDownUGeometry(pack,s){
 if(!isOriginalSasukeDownU(pack)||!owned.has(s))return null;
 return F({body:stockSecondJWorldRect(body,s),attack:s.frame===432||s.frame===433?stockSecondJWorldRect(attack,s):null});
}
export function readSasukeDownUHit(pack,s,targetBody){
 const r=stockSecondJIntersection(readSasukeDownUGeometry(pack,s)?.attack,targetBody);
 return r?F({rect:r,hitVO}):null;
}
