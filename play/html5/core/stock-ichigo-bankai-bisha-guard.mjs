// FighterMcCtrler.doDefenseHit/doBreakDefense for signed Bankai bisha bodies.
import {stockGuardRearHit,applyStockGuardContact,STOCK_NARUTO_LIGHT_GUARD_FX} from "./stock-guard.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
const F=Object.freeze;
export function resolveBankaiBishaGuard(a,b,raw){
 const v=raw?.hitVO;
 if(!v||!["bs","cbs","sbs","sbs2"].includes(v.id)||v.isBreakDef!==false||![1,5].includes(v.hitType)||![0,1].includes(v.hurtType)||
    b.active!=="guard"||b.defenseActive!==true||b.canBeHit!==true||stockGuardRearHit(b,a)||!Number.isFinite(b.energy)||b.energy<0)return null;
 const cost=Math.min(50,Math.trunc(v.power/5)),chip=v.power*.05,broken=b.energy<cost,extra=broken?v.power*.1:0,hpAfter=Math.max(0,b.hp-chip-extra);
 const x=(broken?Math.max(5,Math.min(10,v.hitx)):v.hitx)*a.facing;
 const hitGap=broken?(v.hurtType===1?10:4):v.hurtType===1?8:4,hold=broken?42:v.hurtType===1?10:Math.max(5,Math.min(10,Math.trunc(v.hurtTime/1000*30/5)));
 const h=F({...raw,kind:broken?"break":"block",hpAfter,hpLost:b.hp-hpAfter,chip,extraChip:extra,energyBefore:b.energy,energyAfter:Math.max(0,b.energy-cost),energyCost:cost,
  vectorX:x,dampingX:broken?.1:1,victimQiGain:Math.min(20,v.power*.08),effectFacing:a.facing,hitGap,holdAnimation:hold,hurtVelocity:F({x,y:0}),guardFx:v.hitType===1?STOCK_NARUTO_LIGHT_GUARD_FX:null,
  breakFx:broken?F({symbolId:679,soundId:6,freezeMs:500,shakeX:6,shakeMs:400,facing:b.facing}):null});
 const target=broken?{...applyLocalStockHurt(b,h),energy:h.energyAfter,energyCooldown:24,energyOverLoad:false,vecX:x,vecY:0,hurtHold:42,hitGap,dampingX:.1,dampingY:0,
  bankaiBishaGuardBreak:v.hurtType===1,qi:Math.min(300,b.qi+h.victimQiGain)}:applyStockGuardContact(b,h);
 return target?{hit:h,target,freeze:broken?30:v.hitType===5?24:3}:null;
}
