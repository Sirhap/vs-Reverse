// Source F3/#1168 defense and original skill1/zhao2/super grants.
import {isOriginalIchigoWanjieEncounter} from "./original-stock-ichigo-wanjie.mjs";
import {isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {ICHIGO_WANJIE_GUARD_PROFILE,createStockGuard,pollStockGuard,stepStockGuardAnimation,applyStockGuardContact,stockGuardRearHit,STOCK_NARUTO_LIGHT_GUARD_FX} from "./stock-guard.mjs";
import {readStockFirstJHitVO} from "./stock-first-j.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {neutralActor,applyLocalStockHurt} from "./local-duel-actors.mjs";
const F=Object.freeze,guards=new WeakMap(),contacts=new WeakSet();
export const isBankaiOwnGuardContact=h=>contacts.has(h);
export const isBankaiOwnGuard=(a,pack)=>guards.has(a?.bankaiGuard)&&guards.get(a.bankaiGuard)===pack&&isOriginalIchigoWanjieEncounter(pack)&&a.active==="bankai-guard"&&a.guardProfile===ICHIGO_WANJIE_GUARD_PROFILE&&a.frame===a.bankaiGuard.frame;
export const hasBankaiOwnGuardGrant=(a,p)=>isBankaiOwnGuard(a,p)&&(a.isDefensing||a.pose==="guard-recovery"&&a.frame===809)&&!a.defenseHiting&&a.actionState===20;
export function finishBankaiOwnGuard(a,target){
 if(!a.bankaiGuard)return target;
 return {...target,bankaiGuard:null,guardProfile:null,defenseActive:false,isDefensing:false,defending:false,defenseHiting:false,defenseHold:0,defenseHit:null,isAllowBeHit:true};
}
export function advanceBankaiOwnGuard(p,a,input,c,fixed){
 if(!isOriginalIchigoWanjieEncounter(p.hurt)||!isVerifiedOriginalNarutoGuardPack(c.bankaiGuardArt)||a.id!=="ichigo_wanjie"||a.actorSymbol!==1168||!a.alive||!a.grounded||a.inAir)return null;
 const active=isBankaiOwnGuard(a,p.hurt);
 if(!active&&!(c.actionEnabled!==false&&a.active==="move"&&!a.move?.jumpState&&["idle","walk"].includes(a.pose)&&input.down&&!input.up&&!input.skill&&!input.super&&!input.attack&&!input.jump&&!input.assist&&!input.dash))return null;
 const base=advanceStockWalkPosition(fixed,{speedPlus:c.speedPlus??.5}),seed=active?base:{...base,...createStockGuard(base,{profile:ICHIGO_WANJIE_GUARD_PROFILE}),justDefenseFrames:a.justDefenseFrames??0};
 const moved={...seed,vecX:Math.sign(seed.vecX)*Math.max(0,Math.abs(seed.vecX)-(seed.dampingX??0))};
 let n=pollStockGuard(moved,input,{enabled:c.actionEnabled!==false});if(c.animation)n=stepStockGuardAnimation(n,input,{enabled:c.actionEnabled!==false});
 if(n.pose==="idle")return neutralActor(finishBankaiOwnGuard(a,{...a,...n,bankaiGuard:null}),c.animation);
 const token=F({frame:n.frame});guards.set(token,p.hurt);
 return {...a,...n,active:"bankai-guard",bankaiGuard:token,defending:n.defenseActive,isAllowBeHit:n.canBeHit,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
}
export function resolveBankaiOwnGuard(p,a,b,raw){
 const v=readStockFirstJHitVO("naruto");
 if(!isBankaiOwnGuard(a,p.hurt)||raw.hitVO!==v||!a.defenseActive||stockGuardRearHit(a,b)||a.canBeHit!==true||!Number.isFinite(a.energy)||a.energy<0)return null;
 const cost=Math.trunc(v.power/5),chip=v.power*.05,broken=a.energy<cost,extra=broken?v.power*.1:0,x=(broken?5:v.hitx)*b.facing,hpAfter=Math.max(0,a.hp-chip-extra);
 const h=F({...raw,kind:broken?"break":"block",hpAfter,hpLost:a.hp-hpAfter,chip,extraChip:extra,energyBefore:a.energy,energyAfter:Math.max(0,a.energy-cost),energyCost:cost,
  hitGap:4,holdAnimation:broken?42:5,vectorX:x,dampingX:broken?.1:1,victimQiGain:1.6,effectFacing:b.facing,hurtVelocity:F({x,y:0}),guardFx:STOCK_NARUTO_LIGHT_GUARD_FX,
  breakFx:broken?F({symbolId:679,soundId:6,freezeMs:500,shakeX:6,shakeMs:400,facing:a.facing}):null});
 const target=broken?{...finishBankaiOwnGuard(a,applyLocalStockHurt(a,h)),active:"bankai-hurt",frame:826,energy:h.energyAfter,energyCooldown:24,energyOverLoad:false,vecX:x,vecY:0,hurtHold:42,
  hitGap:4,dampingX:.1,dampingY:0,isAllowBeHit:false,qi:Math.min(300,a.qi+1.6)}:applyStockGuardContact(a,h);
 if(!target)return null;contacts.add(h);return {hit:h,target:{...target,isAllowBeHit:false},freeze:broken?30:3};
}
