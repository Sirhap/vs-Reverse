// Original FighterMcCtrler.renderHurtBreak -> FighterMain.replaceSkill for
// Naruto comic_type=1. No explosion hitbox, yellow steel or borrowed assets.
import {allowsStockHurtBreak} from "./stock-energy-burst.mjs";
import {isOriginalStockNarutoReplacement} from "./original-stock-naruto-replacement.mjs";
const F=Object.freeze,owners=new WeakMap(),own=(p,s)=>(owners.set(s,p),F(s));
// FighterMcCtrler returns through renderHurtFlying before renderHurtBreak;
// only the ordinary hurt state owns this replacement admission.
export const allowsStockNarutoReplacement=(a,input,hits)=>a?.actionState===21&&allowsStockHurtBreak(a,input,hits,1);
export function startStockNarutoReplacement(pack,a,input,hits,{speedPlus=.5}={}){
 if(!isOriginalStockNarutoReplacement(pack)||!allowsStockNarutoReplacement(a,input,hits)||![1,-1].includes(a.facing)||![a.x,a.y,speedPlus].every(Number.isFinite)||speedPlus<=0)return null;
 // Native BaseGameSprite.move scales the raw 250 by speedPlus. The host
 // constrains the new fighter position once; the effects stay at the old anchor.
 return own(pack,{x:a.x,y:a.y,rawX:250*a.facing,deltaX:250*a.facing*speedPlus,hold:61,resumeFrames:30,firstAge:0,secondAge:null,playSound:10,
  paidQi:a.qi-100,paidEnergy:Math.max(0,a.energy-100),overload:a.energy<100||a.energyOverLoad===true,energyCooldown:24});
}
export const ownsStockNarutoReplacement=(pack,s)=>isOriginalStockNarutoReplacement(pack)&&owners.get(s)===pack;
export function stepStockNarutoReplacement(pack,s,{effectAnimation=false,fighterAnimation=false,manualPause=false}={}){
 if(!ownsStockNarutoReplacement(pack,s))return null;if(manualPause)return s;
 let {hold,resumeFrames,firstAge,secondAge}=s,reenable=false;
 if(effectAnimation){if(firstAge!=null&&++firstAge>=34)firstAge=null;if(secondAge!=null&&++secondAge>=17)secondAge=null;}
 if(hold>0){if(hold===61)secondAge=0;hold--;}
 else if(fighterAnimation&&resumeFrames>0){resumeFrames--;reenable=resumeFrames===0;}
 return own(pack,{...s,hold,resumeFrames,firstAge,secondAge,reenable,playSound:null});
}
export const stockNarutoReplacementDone=s=>s?.hold===0&&s.resumeFrames===0&&s.firstAge===null&&s.secondAge===null;
