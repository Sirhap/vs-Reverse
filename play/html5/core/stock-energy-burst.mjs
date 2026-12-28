// FighterMcCtrler.renderHurtBreak / FighterMain.energyExplode. A caller supplies
// the current, uninterrupted native hurt history, not an accumulated HP delta.
import {isOriginalStockEnergyBurst} from "./original-stock-energy-burst.mjs";
const F=Object.freeze,owners=new WeakMap(),own=(p,s)=>(owners.set(s,p),F(s));
export function allowsStockHurtBreak(a,input,hits,comicType){
 if(!a||a.alive!==true||![0,1].includes(comicType)||a.comicType!==comicType||![21,22,23,24].includes(a.actionState)||input?.assist!==true||
  !Number.isFinite(a.energy)||a.energy<50||!Number.isFinite(a.qi)||a.qi<100||!Array.isArray(hits)||!hits.length)return false;
 const last=hits.at(-1);if(typeof last?.id==="string"&&last.id.includes("bs"))return false;
 let damage=0;
 for(const h of hits){
  const rate=h?.powerRate??1;if(!h||h.isBreakDef===true||!Number.isFinite(h.power)||h.power<0||!Number.isFinite(rate)||rate<0)return false;
  damage+=Math.trunc(h.power*rate);
 }
 return damage<=210;
}
export const allowsStockEnergyBurst=(a,input,hits)=>allowsStockHurtBreak(a,input,hits,0);
export function startStockEnergyBurst(p,a,input,hits){
 if(!isOriginalStockEnergyBurst(p)||!allowsStockEnergyBurst(a,input,hits)||![1,-1].includes(a.facing)||![a.x,a.y].every(Number.isFinite))return null;
 // Element has a fixed world-space rectangle and natural default HitVO values.
 const area=F({x:a.x-100,y:a.y-200,width:200,height:210}),vo=F({id:null,power:50,hitx:15*a.facing,hity:0,hitType:5,hurtType:1,hurtTime:300,isBreakDef:false});
 return own(p,{x:a.x,y:a.y,facing:a.facing,area,vo,hold:42,hitFrames:10,steelFrames:60,fx:875,fxAge:0,playSound:12,idleNow:false,
  paidQi:a.qi-100,paidEnergy:Math.max(0,a.energy-100),overload:a.energy<100||a.energyOverLoad===true,energyCooldown:24,hurtResume:true});
}
export const ownsStockEnergyBurst=(p,s)=>isOriginalStockEnergyBurst(p)&&owners.get(s)===p;
export function stepStockEnergyBurst(p,s,{effectAnimation=false,fighterAnimation=false,manualPause=false}={}){
 if(!ownsStockEnergyBurst(p,s))return null;if(manualPause)return s;
 let {hold,hitFrames,steelFrames,fx,fxAge}=s,playSound=null,idleNow=false;
 if(fx&&effectAnimation){fxAge++;if(!p.sample(fx,fxAge))fx=null;}
 if(hold>0){
  if(--hold===0){fx=911;fxAge=0;playSound=24;}
 }else if(fighterAnimation){
  if(hitFrames>0){hitFrames--;idleNow=hitFrames===8;}
  if(steelFrames>0)steelFrames--;
 }
 return own(p,{...s,hold,hitFrames,steelFrames,fx,fxAge,playSound,idleNow,hurtResume:false});
}
export function readStockEnergyBurstHit(p,s){
 return ownsStockEnergyBurst(p,s)&&s.hold===0&&s.hitFrames>0&&s.hitFrames<8?s.vo:null;
}
