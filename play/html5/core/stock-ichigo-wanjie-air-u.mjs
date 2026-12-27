// #1168 original airborne U: actual stage contact, not elapsed time, selects the landing attack.
import {isOriginalIchigoWanjieAirU,isOriginalIchigoWanjieMotion} from "./original-stock-ichigo-wanjie.mjs";
import {isIchigoWanjieAirJ} from "./stock-ichigo-wanjie-air-j.mjs";
import {isIchigoWanjieUpJ} from "./stock-ichigo-wanjie-up-j.mjs";
const F=Object.freeze,ownMap=new WeakMap(),own=(p,v)=>{const s=F(v);ownMap.set(s,p);return s;},none=F([]),vo=F({id:"tz",power:110,hitType:6,hitx:10,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
export const isIchigoWanjieAirU=(s,p)=>ownMap.has(s)&&ownMap.get(s)===p&&isOriginalIchigoWanjieAirU(p);
export function enterIchigoWanjieAirU(m,p,a,input,{airJ,upper,worldRan=true,enabled=true}={}){
 if(!worldRan||!enabled||!isOriginalIchigoWanjieMotion(m)||!isOriginalIchigoWanjieAirU(p)||a?.id!=="ichigo_wanjie"||a.actorSymbol!==1168||!input?.skill||![a.x,a.y].every(Number.isFinite)||![1,-1].includes(a.facing))return null;
 const chain=(isIchigoWanjieAirJ(a,airJ)||isIchigoWanjieUpJ(a,upper))&&a.airSkill==="跳招";
 if(!chain&&!(a.alive&&a.active==="move"&&a.inAir&&!a.grounded&&!a.airJSpent&&(a.airHitTimes??1)>0&&["rise","midair","descent","fall"].includes(a.move?.jumpState?.phase)))return null;
 return own(p,{id:a.id,actorSymbol:1168,x:a.x,y:a.y,facing:a.facing,frame:110,pose:"dive",actionLabel:"跳招",actionState:11,jumpTimes:0,airHitTimes:0,shadow:false,touchFloor:null,cues:none,qiDelta:0,velocityY:null});
}
export function stepIchigoWanjieAirU(p,s,{worldRan=true,animation=false,x=s?.x,y=s?.y,touchedFloor=false}={}){
 if(!isIchigoWanjieAirU(s,p)||s.pose==="handoff"||![x,y].every(Number.isFinite))return null;if(!worldRan)return s;
 // touchFloor() is a controller callback; its goFrame("跳招2") plays the first landing cue even on a non-animation wall.
 const land=touchedFloor&&s.pose==="dive"&&s.touchFloor==="跳招2";
 let f=land?123:s.frame+Number(animation);if(s.pose==="dive"&&!land&&f===121)f=115;
 const advanced=land||animation;return own(p,{...s,x,y,frame:f,pose:f===139?"handoff":f>=123?"impact":"dive",actionLabel:f>=123?"跳招2":"跳招",actionState:f===139?null:f>=130?40:11,
  touchFloor:f>=111&&f<=120?"跳招2":null,shadow:f>=111&&f<123,landEffect:land,jumpTimes:land?2:s.jumpTimes,airHitTimes:land?1:s.airHitTimes,velocityY:advanced&&f===111?16:null,qiDelta:advanced&&f===111?5:0,
  cues:advanced&&f===111?F([716]):advanced&&f===123?F([721]):advanced&&f===127?F([728,319]):none});
}
export const readIchigoWanjieAirUHitVO=(p,s)=>isIchigoWanjieAirU(s,p)&&s.pose==="impact"&&s.frame>=127&&s.frame<=129?vo:null;

const receipts=new WeakMap();
export const isBankaiAirUHit=(h,v)=>receipts.get(h)===v&&receipts.has(h);
export function makeBankaiAirUHit(pack,a,b,h){
 if(!isIchigoWanjieAirU(a.bankaiAirU,pack)||readIchigoWanjieAirUHitVO(pack,a.bankaiAirU)!==h.hitVO||h.id!=="tz")return null;
 receipts.set(h,b);return h;
}
