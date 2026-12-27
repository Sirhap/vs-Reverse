// Original #548 F780–783/F786, normal Mode22 P1 owner. Original Naruto
// k1 makes a Type2 defense_2 contact, not the Ichigo slash/type1 receipt.
import {isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {SASUKE_GUARD_PROFILE,createStockGuard,pollStockGuard,stepStockGuardAnimation,stockGuardRearHit,applyStockGuardContact} from "./stock-guard.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {neutralActor,applyLocalStockHurt} from "./local-duel-actors.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const owned=new WeakSet(),F=Object.freeze;
export const isMode22SasukeGuard=(a,e)=>isOriginalMode22SasukePlayerEntry(e)&&a.id==="sasuke"&&a.slot==="p1"&&a.active==="guard"&&a.guardProfile===SASUKE_GUARD_PROFILE&&a.actionState===20&&owned.has(a.mode22GuardGrant)&&a.mode22GuardGrant.frame===a.frame;
export function stepMode22SasukeGuard(e,a,input,w){
 if(w.mode!==22||a.id!=="sasuke"||a.slot!=="p1"||!isOriginalMode22SasukePlayerEntry(e)||!a.alive||!a.grounded||a.inAir)return null;
 const enter=a.active==="move"&&!a.move.jumpState&&w.actionEnabled!==false&&input.down&&!input.up&&!input.attack&&!input.skill&&!input.super&&!input.jump&&!input.assist;
 if(!isMode22SasukeGuard(a,e)&&!enter)return null;
 const camera={zoom:w.camera.zoom,autoZoomMin:1,screenRect:w.camera.targetRect},fixed=advanceStockWalkPosition(resolveStagePosition({...a,isFighter:true},{stage:w.stage,camera}));
 let n=enter?{...fixed,...createStockGuard(fixed,{profile:SASUKE_GUARD_PROFILE}),justDefenseFrames:a.justDefenseFrames??0}:fixed;
 n={...n,vecX:Math.sign(n.vecX)*Math.max(0,Math.abs(n.vecX)-(n.dampingX??0))};n=pollStockGuard(n,input,{enabled:w.actionEnabled!==false});
 if(w.animation)n=stepStockGuardAnimation(n,input,{enabled:w.actionEnabled!==false});
 if(n.pose==="idle")return {...neutralActor(n,w.animation),mode22GuardGrant:null};
 const grant=F({frame:n.frame});owned.add(grant);
 return {...n,active:"guard",mode22GuardGrant:grant,cachedBodyFrame:w.animation?n.frame:a.cachedBodyFrame};
}
export function resolveMode22SasukeGuard(e,attacker,victim){
 if(!isMode22SasukeGuard(victim,e)||!victim.defenseActive||victim.cachedBodyFrame!==victim.frame||!victim.canBeHit||!victim.alive||victim.hitGap>0||stockGuardRearHit(victim,attacker)||
  attacker.id!=="naruto"||attacker.slot!=="p2"||!attacker.alive||attacker.active!=="attack"||attacker.actionLabel!=="砍1"||attacker.cachedBodyFrame!==attacker.frame||![132,133].includes(attacker.frame))return null;
 const vo=readStockFirstJHitVO("naruto"),marker=readStockFirstJFrame("naruto",attacker.frame)?.attack,b=e.ownGuard.body(victim.frame);
 const r=marker&&b&&stockSecondJIntersection(stockSecondJWorldRect(marker,attacker),stockSecondJWorldRect(b,victim));
 if(!r||!Number.isFinite(victim.energy)||victim.energy<0)return null;
 const chip=1,cost=4,broken=victim.energy<cost,extra=broken?2:0;
 // Source first-chip DIE and the separate second-debit zero-HP survivor
 // need their own receipts; do not reinterpret as 20-point ordinary DIE.
 if(victim.hp<=chip+extra)return F({boundary:"guard-zero-hp-unbound"});
 const vectorX=(broken?5:2)*attacker.facing,contact=F({id:"k1",attacker:"p2",target:"p1",sourceFrame:attacker.frame,targetFrame:victim.frame,kind:broken?"break":"block",hitVO:vo,hitType:2,
  hpBefore:victim.hp,hpAfter:victim.hp-chip-extra,chip,extraChip:extra,energyCost:cost,energyBefore:victim.energy,energyAfter:Math.max(0,victim.energy-cost),victimQiGain:1.6,attackerQiGain:3.4,
  hitGap:4,holdAnimation:broken?42:5,vectorX,dampingX:broken?.1:1,hitRect:F(r),hitCenter:F({x:r.x+r.width/2,y:r.y+r.height/2}),effectFacing:attacker.facing,hurtVelocity:F({x:vectorX,y:0}),
  ...(broken?{breakFx:F({effectClass:"XG_mfdjx",symbolId:679,soundId:6,freezeMs:500,shakeX:6,shakeMs:400,facing:victim.facing})}:{})});
 const actor=broken?{...applyLocalStockHurt(victim,contact),hp:contact.hpAfter,energy:0,energyCooldown:24,energyOverLoad:false,mode22GuardGrant:null,active:"candidate-hurt",frame:798,hurtHold:42,qi:Math.min(300,victim.qi+1.6),canBeHit:false}:applyStockGuardContact(victim,contact);
 return actor?F({actor,contact,freeze:broken?30:3}):null;
}
