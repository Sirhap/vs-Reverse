// Original FighterMcCtrler defense outcome for the signed #499 ground skills.
// This returns only geometry/arithmetic. Each move still authenticates its own
// source action, intersection, low-HP host grant and later reaction receipt.
import {isStockNarutoPracticeGuard,isStockNarutoGuardResumed} from "./stock-rukia-j1-guard.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
const f=Object.freeze,fx=f({
  4:f({symbolId:678,effectClass:"XG_mffy",soundId:14,soundClass:"snd_def",blendMode:"add",followFacing:true,freezeMs:50}),
  5:f({symbolId:663,effectClass:"XG_mffyx",soundId:26,soundClass:"snd_defx",blendMode:"add",followFacing:true,freezeMs:400,shine:f({color:0xffffff,alpha:.15}),shake:f({x:0,y:6,durationMs:400})})
});
export function readStockRukiaGroundSkillGuard(a,v,{hitVO,mode40Pair,allowBreak=false}={}){
 const resumed=isStockNarutoGuardResumed(v),effect=fx[hitVO?.hitType];
 if(!effect||!isStockNarutoPracticeGuard(v)||(!resumed&&v.actionState!==20)||v.defenseType!==1||!v.grounded||v.inAir||
    !v.alive||!v.canBeHit||v.hitGap!==0&&!resumed||v.cachedBodyFrame!==v.frame||!v.allowLoseHP||v.steel!==false||
    v.hurtOverride!==false||v.flatDefense!==0||v.defenseRate!==1||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||
    v.hp>1000||!Number.isFinite(v.energy)||v.energy<0)return null;
 const power=hitVO.power,chip=power*.05,cost=Math.min(50,Math.trunc(power/5));
 const block=!resumed&&v.defenseActive&&!stockGuardRearHit(v,a),broken=block&&v.energy<cost;
 const extraChip=broken?power*.1:0,damage=block?chip+extraChip:power,kind=broken?"break":block?"block":"hit";
 const livingZero=v.hp<=damage&&mode40Pair(a,v);
 if(v.hp<=damage&&!livingZero||broken&&!allowBreak)return null;
 const reason=resumed?"released":!v.defenseActive?"startup":block?"front":"rear";
 return f({body:resumed?readStockFirstJFrame("naruto",1).body:readStockGuardBody(v.frame),livingZero,meta:f({
   kind,reason,damage,...(block?{guardFx:effect,chip,energyCost:cost,energyBefore:v.energy,energyAfter:Math.max(0,v.energy-cost),
     victimQiGain:Math.min(20,power*.08),holdAnimation:broken?42:hitVO.hurtType===0?Math.max(5,Math.min(10,Math.trunc(hitVO.hurtTime*30/5000))):10,
     hitGap:broken?(hitVO.hurtType===0?4:10):hitVO.hurtType===0?4:8,
     vectorX:(broken?Math.max(5,Math.min(10,hitVO.hitx)):hitVO.hitx)*a.facing,dampingX:broken?.1:1,
     ...(broken?{extraChip,breakFx:f({symbolId:679,soundId:6,freezeMs:500,shakeX:6,shakeMs:400,facing:v.facing})}:{})
   }:{} )
 })});
}
