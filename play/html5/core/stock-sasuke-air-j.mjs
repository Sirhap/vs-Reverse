// Original ordinary #548 airborne J F85–96, not #602 Susanoo's anti-gravity action.
import {isOriginalSasukeAirJ} from "./original-stock-sasuke-air-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const F=Object.freeze,owned=new WeakSet(),own=s=>{owned.add(s);return F(s);};
const rect=([a,d,x,y])=>F({x:(-11+x)/20,y:(-454+65582*y/65536)/20,width:a*1319/65536/20,height:65582*d*810/65536**2/20});
const body=rect([21529,89026,-216,-638]),first=rect([63578,47533,-703,-1046]),last=rect([42876,88754,4,-827]);
const vo=F({id:"tk",power:40,hitType:2,hitx:3,hity:3,hurtTime:500,hurtType:0,isBreakDef:false});
export function enterSasukeAirJ(pack,a,input,{enabled=true,alive,airborne,airHitTimes}={}){
 if(!isOriginalSasukeAirJ(pack)||!enabled||alive!==true||airborne!==true||airHitTimes!==1||a?.id!=="sasuke"||
    a.actorSymbol!=null&&a.actorSymbol!==548||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite)||
    a.active!=="move"||!["rise","midair","descent","fall"].includes(a.move?.jumpState?.phase)||
    input?.attack!==true)return null;
 // FighterMcCtrler.doAirAttack spends one air hit and clears jumps, then
 // doAction resets primary velocity and enables gravity; F85 setAirMove(true).
 return own({id:"sasuke",actorSymbol:548,x:a.x,y:a.y,facing:a.facing,frame:85,pose:"air-j",actionLabel:"跳砍",actionState:10,
   vecX:0,vecY:0,dampingX:0,dampingY:0,inAir:true,controllerOnFloor:false,isApplyG:true,airHitTimes:0,jumpTimes:0,airMove:true,airSkill:false,soundId:null});
}
export function stepSasukeAirJ(pack,s,input,{animation=false,worldRan=true,enabled=true,speedPlus=.5,physical=s}={}){
 if(!isOriginalSasukeAirJ(pack)||!owned.has(s)||![physical.x,physical.y,physical.vecX,physical.vecY,speedPlus].every(Number.isFinite))throw TypeError("Expected live signed Sasuke air J");
 if(!worldRan)return s;
 const frame=s.frame+Number(animation),inAir=physical.inAir===true,controllerOnFloor=physical.controllerOnFloor===true;
 // Air move advances actual coordinates without changing the sprite's direct.
 const dx=enabled&&inAir?(Number(input?.right===true)-Number(input?.left===true))*8*speedPlus:0;
 const actor={...s,x:physical.x+dx,y:physical.y,vecX:physical.vecX,vecY:physical.vecY,frame,inAir,controllerOnFloor};
 if(frame===97)return F({...actor,frame:controllerOnFloor?1:67,pose:controllerOnFloor?"idle":"handoff",actionState:0,actionLabel:controllerOnFloor?"站立":"落",
   vecX:0,isApplyG:true,airMove:true,airSkill:false,soundId:null});
 return own({...actor,frame,airSkill:frame>=93,soundId:animation?{86:50,87:53}[frame]??null:null});
}
export const hasSasukeAirJAirUGrant=s=>owned.has(s)&&s.airSkill===true&&s.frame>=93&&s.frame<=96;
export function readSasukeAirJGeometry(pack,s){
 if(!isOriginalSasukeAirJ(pack)||!owned.has(s))return null;
 const hit=s.frame===89||s.frame===90?first:s.frame===91||s.frame===92?last:null;
 return F({body:stockSecondJWorldRect(body,s),attack:hit?stockSecondJWorldRect(hit,s):null});
}
export function readSasukeAirJHit(pack,s,targetBody){
 const r=stockSecondJIntersection(readSasukeAirJGeometry(pack,s)?.attack,targetBody);
 return r?F({rect:r,hitVO:vo}):null;
}
