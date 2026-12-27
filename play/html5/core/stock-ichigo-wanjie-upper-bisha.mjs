import {isStockIchigoWanjieDash} from "./stock-ichigo-wanjie-dash.mjs";
// Original #1168 上必杀: aerial root, not F2's detached target-tracking SBS.
import {isOriginalIchigoWanjieUpperBisha} from "./original-stock-ichigo-wanjie.mjs";
import {isIchigoWanjieThirdJ} from "./stock-ichigo-wanjie-third-j.mjs";
const F=Object.freeze,owned=new WeakMap(),own=(p,v)=>{const s=F(v);owned.set(s,p);return s;};
const vo=F({id:"sbs",power:20,hitType:1,hitx:0,hity:-.5,hurtTime:500,hurtType:0,isBreakDef:false}),last=F({...vo,id:"sbs2",hity:-5,hurtTime:0,hurtType:1});
const cue937=new Set([616,623,627,631,635,639,644,649,655,660,665]),shine=new Set([616,627,641,652,661]);
export const isIchigoWanjieUpperBisha=(s,p)=>owned.has(s)&&owned.get(s)===p&&isOriginalIchigoWanjieUpperBisha(p);
export function enterIchigoWanjieUpperBisha(p,a,input,{thirdPack,enabled=true,worldRan=true}={}){
 const fromDash=a?.active==="bankai-dash"&&isStockIchigoWanjieDash(a.bankaiDash)&&a.frame>=36&&a.frame<45&&a.bankaiDash.bishaUpGranted;
 const chain=a?.active==="bankai-j3"&&isIchigoWanjieThirdJ(a.bankaiJ3,thirdPack)&&a.frame>=191&&a.frame<201&&a.bankaiJ3.grants?.bishaUP==="上必杀";
 if(!isOriginalIchigoWanjieUpperBisha(p)||!enabled||!worldRan||a?.id!=="ichigo_wanjie"||a.actorSymbol!==1168||!a.alive||!a.grounded||a.inAir||!(fromDash||chain||a.active==="move"&&a.actionState===0&&!a.move?.jumpState&&["idle","walk"].includes(a.pose))||![1,-1].includes(a.facing)||![a.x,a.y,a.qi].every(Number.isFinite)||a.qi<100||!input?.super||!input.up||input.down||input.jump||input.attack||input.skill||input.dash&&!fromDash||input.catch)return null;
 return own(p,{frame:601,pose:"attack",actionLabel:"上必杀",actionState:12,x:a.x,y:a.y,facing:a.facing,qi:a.qi-100,casterOnly:false,cutIn:null,velocity:null,gravity:null,cue:null,shine:false,shadow:false});
}
export function stepIchigoWanjieUpperBisha(p,s,{animation=false,worldRan=true,x=s?.x,y=s?.y}={}){
 if(!isIchigoWanjieUpperBisha(s,p)||s.pose==="handoff"||![x,y].every(Number.isFinite))return null;
 if(!animation||!worldRan&&!s.casterOnly)return s;
 const f=s.frame+1,end=f===686;
 return own(p,{...s,x:s.casterOnly?s.x:x,y:s.casterOnly?s.y:y,frame:f,pose:end?"handoff":"attack",actionState:end?null:f>=672?40:12,
  casterOnly:f>=603&&f<612,cutIn:f===603?"start":f===612?"end":null,gravity:f===612?false:end?true:null,
  velocity:f===613?F([12*s.facing,-12]):f===621?F([0,0]):null,cue:f===603?8:f===615?320:cue937.has(f)?937:null,
  shine:shine.has(f),shadow:f>=622&&f<672});
}
export const readIchigoWanjieUpperBishaHitVO=(p,s)=>isIchigoWanjieUpperBisha(s,p)&&s.frame>=622&&s.frame<=671?s.frame>=669?last:vo:null;

const flyHits=new WeakMap();
export function bindBankaiUpperBishaHit(p,s,h,v){if(!isIchigoWanjieUpperBisha(s,p)||readIchigoWanjieUpperBishaHitVO(p,s)!==h.hitVO||h.id!=="sbs2")return null;flyHits.set(h,v);return h;}
export const isBankaiUpperBishaHit=(h,v)=>flyHits.has(h)&&flyHits.get(h)===v;
