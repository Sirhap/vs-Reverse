import {hasBankaiOwnGuardGrant} from "./stock-ichigo-bankai-own-guard.mjs";
import {isStockIchigoWanjieDash} from "./stock-ichigo-wanjie-dash.mjs";
// #1168 超必杀; dedicated actor and registered bsface4.
import {isOriginalIchigoWanjieSuperBisha} from "./original-stock-ichigo-wanjie.mjs";
import {isIchigoWanjieSecondJ} from "./stock-ichigo-wanjie-second-j.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,v)=>{const s=F(v);owned.set(s,p);return s;};
const vo=F({id:"cbs",power:600,hitType:5,hitx:30,hity:0,hurtTime:0,hurtType:1,isBreakDef:false});
export const isIchigoWanjieSuperBisha=(s,p)=>owned.has(s)&&owned.get(s)===p&&isOriginalIchigoWanjieSuperBisha(p);
export function enterIchigoWanjieSuperBisha(p,a,input,{secondPack,guardPack,enabled=true,worldRan=true}={}){
 const fromGuard=hasBankaiOwnGuardGrant(a,guardPack);
 const fromDash=a?.active==="bankai-dash"&&isStockIchigoWanjieDash(a.bankaiDash)&&a.frame>=36&&a.frame<45&&a.bankaiDash.bishaSuperGranted;
 const chain=a?.active==="bankai-j2"&&isIchigoWanjieSecondJ(a.bankaiJ2,secondPack)&&a.frame>=170&&a.frame<177&&a.bankaiJ2.grants?.bishaSUPER==="超必杀";
 if(!isOriginalIchigoWanjieSuperBisha(p)||!enabled||!worldRan||a?.id!=="ichigo_wanjie"||a.actorSymbol!==1168||!a.alive||!a.grounded||a.inAir||!(fromGuard||fromDash||chain||a.active==="move"&&a.actionState===0&&!a.move?.jumpState&&a.pose==="idle"&&a.frame===1)||![1,-1].includes(a.facing)||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<300||!input?.super||!input.down||input.up||input.jump||input.attack||input.skill||input.dash&&!fromDash||input.catch)return null;
 return own(p,{frame:696,pose:"attack",actionLabel:"超必杀",actionState:13,x:a.x,y:a.y,facing:a.facing,qi:a.qi-300,casterOnly:false,focusOne:false,cutIn:null,cue:null,shadow:false,shake:false,shine:false,dark:null});
}
export function stepIchigoWanjieSuperBisha(p,s,{animation=false,worldRan=true,x=s?.x,y=s?.y}={}){
 if(!isIchigoWanjieSuperBisha(s,p)||s.pose==="idle"||![x,y].every(Number.isFinite))return null;
 if(!animation||!worldRan&&!s.casterOnly)return s;const f=s.frame+1,end=f===778;
 return own(p,{...s,x:s.casterOnly?s.x:x,y:s.casterOnly?s.y:y,frame:end?1:f,pose:end?"idle":"attack",actionState:end?0:f>=755?40:13,actionLabel:end?"站立":"超必杀",
  casterOnly:f>=699&&f<720,focusOne:f>=699&&f<720,cutIn:f===699?"start":f===720?"end":null,cue:f===699?4:f===722?1028:f===725?1031:null,
  shadow:f>=722&&f<753,shake:f>=708&&f<725,shine:f===724,dark:f===724?1183014:null});
}
export const readIchigoWanjieSuperBishaHitVO=(p,s)=>isIchigoWanjieSuperBisha(s,p)&&s.frame>=722&&s.frame<=752?vo:null;

const hits=new WeakMap();
export function bindBankaiSuperBishaHit(p,s,h,v){if(!isIchigoWanjieSuperBisha(s,p)||readIchigoWanjieSuperBishaHitVO(p,s)!==h.hitVO||h.id!=="cbs")return null;hits.set(h,v);return h;}
export const isBankaiSuperBishaHit=(h,v)=>hits.has(h)&&hits.get(h)===v;
