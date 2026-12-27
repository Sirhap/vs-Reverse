// External F3 #1168, 跳砍. Input is polled before the actor timeline and before the next movement callback.
import {isIchigoWanjieUpU} from "./stock-ichigo-wanjie-up-u.mjs";
import {isOriginalIchigoWanjieMotion,isOriginalIchigoWanjieAirJ} from "./original-stock-ichigo-wanjie.mjs";
const F=Object.freeze,seen=new WeakMap(),own=(p,v)=>{const s=F(v);seen.set(s,p);return s;},vo=F({id:"tk",power:40,hitType:1,hitx:2,hity:6,hurtTime:350,hurtType:0,isBreakDef:false});
export const isIchigoWanjieAirJ=(s,p)=>seen.has(s)&&seen.get(s)===p&&isOriginalIchigoWanjieAirJ(p);
export function enterIchigoWanjieAirJ(motion,p,a,key,{worldRan=true,enabled=true,upU=null}={}){
 const chain=isIchigoWanjieUpU(a,upU)&&a.airAttack==="跳砍";
 if(!worldRan||!enabled||!isOriginalIchigoWanjieMotion(motion)||!isOriginalIchigoWanjieAirJ(p)||!key?.attack||a?.id!=="ichigo_wanjie"||a.actorSymbol!==1168||(!chain&&(!a.alive||a.active!=="move"||!a.inAir||a.grounded||
   !["rise","midair","descent","fall"].includes(a.move?.jumpState?.phase)||a.airJSpent||a.airHitTimes!==undefined&&a.airHitTimes<=0))||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite))return null;
 return own(p,{id:a.id,actorSymbol:1168,pose:"attack",actionLabel:"跳砍",actionState:10,frame:94,x:a.x,y:a.y,facing:a.facing,jumpTimes:0,airHitTimes:(a.airHitTimes??1)-1,
  airMove:true,airSkill:null,cue:null});
}
export function stepIchigoWanjieAirJ(p,s,{worldRan=true,animation=false,x=s?.x,y=s?.y}={}){
 if(!isIchigoWanjieAirJ(s,p)||s.pose==="handoff"||![x,y].every(Number.isFinite))return null;
 if(!worldRan)return s;
 const f=s.frame+Number(animation);return own(p,{...s,x,y,frame:f,pose:f===105?"handoff":"attack",actionState:f===105?null:f>=101?40:10,
  airMove:f<101,airSkill:f>=101&&f<105?"跳招":null,cue:animation&&f===96?703:null});
}
export const readIchigoWanjieAirJHitVO=(p,s)=>isIchigoWanjieAirJ(s,p)&&[97,98].includes(s.frame)?vo:null;
