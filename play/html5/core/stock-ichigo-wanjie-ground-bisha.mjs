import {isStockIchigoWanjieDash} from "./stock-ichigo-wanjie-dash.mjs";
// Original external F3/#1168 ground Bisha. No first-form projectiles are created.
import {isOriginalIchigoWanjieGroundBisha} from "./original-stock-ichigo-wanjie.mjs";
import {readIchigoWanjieFirstJHitVO} from "./stock-ichigo-wanjie-first-j.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,v)=>{const s=F(v);owned.set(s,p);return s;},vo=F({id:"bs",power:300,hitType:5,hitx:25,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
export const isIchigoWanjieGroundBisha=(s,p)=>owned.has(s)&&owned.get(s)===p&&isOriginalIchigoWanjieGroundBisha(p);
export function enterIchigoWanjieGroundBisha(p,a,input,{firstJPack,enabled=true,worldRan=true}={}){
 const fromDash=a?.active==="bankai-dash"&&isStockIchigoWanjieDash(a.bankaiDash)&&a.frame>=36&&a.frame<45&&a.bankaiDash.bishaGranted;
 const fromJ=a?.active==="bankai-j"&&a.frame>=151&&a.frame<157&&readIchigoWanjieFirstJHitVO(firstJPack,a.bankaiJ);
 if(!isOriginalIchigoWanjieGroundBisha(p)||!enabled||!worldRan||a?.id!=="ichigo_wanjie"||a.actorSymbol!==1168||!a.alive||!a.grounded||a.inAir||
   !(fromDash||fromJ||a.active==="move"&&a.actionState===0&&!a.move?.jumpState&&["idle","walk"].includes(a.pose))||![1,-1].includes(a.facing)||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<100||
   !input?.super||input.up||input.down||input.jump||input.attack||input.skill||input.dash&&!fromDash||input.catch)return null;
 return own(p,{id:a.id,actorSymbol:1168,x:a.x,y:a.y,facing:a.facing,qi:a.qi-100,frame:532,pose:"attack",actionLabel:"必杀",actionState:12,casterOnly:false,
  shadow:false,cutIn:null,cue:null,dark:null,shine:false});
}
export function stepIchigoWanjieGroundBisha(p,s,{animation=false,worldRan=true,x=s?.x,y=s?.y}={}){
 if(!isIchigoWanjieGroundBisha(s,p)||s.pose==="idle"||![x,y].every(Number.isFinite))return null;
 // EffectCtrl owns private actor animation only; no actor/world advances at other paused walls.
 if(!animation||!worldRan&&!s.casterOnly)return s;
 const f=s.frame+1,end=f===581;
 return own(p,{...s,x:s.casterOnly?s.x:x,y:s.casterOnly?s.y:y,frame:end?1:f,pose:end?"idle":"attack",actionLabel:end?"站立":"必杀",actionState:end?0:f>=569?40:12,
  casterOnly:f>=535&&f<548,shadow:f>=551&&f<558,cutIn:f===535?"start":f===548?"end":null,cue:f===535?8:f===551?794:f===552?924:null,dark:f===552?1183014:null,shine:f===552});
}
export const readIchigoWanjieGroundBishaHitVO=(p,s)=>isIchigoWanjieGroundBisha(s,p)&&s.frame>=551&&s.frame<=557?vo:null;

const hits=new WeakMap();
export function makeBankaiGroundBishaHit(p,a,b,h){
 if(!isIchigoWanjieGroundBisha(a.bankaiGroundBisha,p)||readIchigoWanjieGroundBishaHitVO(p,a.bankaiGroundBisha)!==h.hitVO||h.id!=="bs")return null;
 hits.set(h,b);return h;
}
export const isBankaiGroundBishaHit=(h,v)=>hits.has(h)&&hits.get(h)===v;
