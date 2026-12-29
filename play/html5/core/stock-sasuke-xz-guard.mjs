// Both profiles use the native defenseType=1 controller. Their media, hurt clocks and grants never cross.
import {isOriginalSasukeXzEncounter} from "./original-stock-sasuke-xz.mjs";
import {isOriginalSasukeZyReactions} from "./original-stock-sasuke-zy.mjs";
import {SASUKE_XZ_GUARD_PROFILE,SASUKE_ZY_GUARD_PROFILE,createStockGuard,pollStockGuard,stepStockGuardAnimation,stockGuardRearHit,applyStockGuardContact} from "./stock-guard.mjs";
import {createStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {appendStockHurtDamage} from "./stock-naruto-zhao3-victim.mjs";
const F=Object.freeze,grants=new WeakMap();
export const isSasukeXzGuardEntry=e=>isOriginalSasukeXzEncounter(e?.reactions);
function fit(e,a){
 const profile=isSasukeXzGuardEntry(e)?SASUKE_XZ_GUARD_PROFILE:isOriginalSasukeZyReactions(e?.reactions)?SASUKE_ZY_GUARD_PROFILE:null;
 return profile&&a?.id===profile.fighterId&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===profile.actorSymbol)?profile:null;
}
const idle=a=>{const stand=createStockWalk(a.id,a);return {...a,...stand,vecX:0,vecY:0,active:"move",move:createJumpPreviewState(stand),frame:1,actionLabel:"站立",actionState:0,idleFrame:2,childFrame:0,cachedBodyFrame:null,justDefenseFrames:6,defenseActive:false,defenseHiting:false,defenseHit:null,currentHurtDamage:0,xzGuardBreakHold:null,xzGuardGrant:null};};
export function hasSasukeXzGuardGrant(e,a){
 const profile=fit(e,a);return !!profile&&a.active==="guard"&&a.actionState===20&&a.pose==="guard"&&a.guardProfile===profile&&a.grounded&&!a.inAir&&a.isDefensing===true&&grants.get(a.xzGuardGrant)===e&&a.frame===a.xzGuardGrant.frame;
}
// renderDefenseAnimate only clears isDefensing at F799, not the registered
// _action.bishaSUPER permission. idle() clears the remaining actions later.
export const hasCursedSasukeRecoveryGrant=(e,a)=>fit(e,a)===SASUKE_ZY_GUARD_PROFILE&&a.active==="guard"&&a.actionState===20&&a.pose==="guard-recovery"&&a.guardProfile===SASUKE_ZY_GUARD_PROFILE&&a.grounded&&!a.inAir&&!a.defenseHiting&&a.frame===799&&grants.get(a.xzGuardGrant)===e&&a.xzGuardGrant.frame===799;
export const clearSasukeXzGuard=(e,a)=>hasSasukeXzGuardGrant(e,a)||hasCursedSasukeRecoveryGrant(e,a)?{xzGuardGrant:null,guardProfile:null,defenseActive:false,defenseHiting:false,isDefensing:false,defenseHit:null,defenseHold:0}:{};
export function stepSasukeXzGuard(e,a,input,c){
 const profile=fit(e,a);if(!profile||c.mode!==40)return null;
 const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
 if(a.xzGuardBreakHold!=null){
  const m=advanceStockWalkPosition(resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera})),n={...m,vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1)};
  if(!c.animation)return n;
  const hold=a.xzGuardBreakHold-1,gap=Math.max(0,a.hitGap-1),frame=Math.min(profile===SASUKE_ZY_GUARD_PROFILE?823:1324,a.frame+1);
  if(hold<0)return {...idle(n),canBeHit:false,isAllowBeHit:false,xzGuardResume:true};
  return {...n,frame,cachedBodyFrame:frame,xzGuardBreakHold:hold,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
 }
 if(a.active!=="guard"&&!(c.actionEnabled!==false&&a.active==="move"&&!a.move?.jumpState&&a.grounded&&input.down&&!input.up&&!input.attack&&!input.skill&&!input.super&&!input.jump&&!input.assist))return null;
 const fixed=advanceStockWalkPosition(resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}));
 let n=a.active==="guard"?fixed:{...fixed,...createStockGuard(fixed,{profile}),justDefenseFrames:a.justDefenseFrames??0};
 n={...n,vecX:Math.sign(n.vecX)*Math.max(0,Math.abs(n.vecX)-(n.dampingX??0))};n=pollStockGuard(n,input,{enabled:c.actionEnabled!==false});
 // Caller owns the common P2 30Hz energy tick once.
 if(c.animation){const before=n;n=stepStockGuardAnimation(n,input,{enabled:c.actionEnabled!==false});n={...n,energy:before.energy,energyCooldown:before.energyCooldown,energyOverLoad:before.energyOverLoad};}
 if(n.pose==="idle")return idle(n);
 const receipt=F({frame:n.frame});grants.set(receipt,e);
 return {...n,active:"guard",xzGuardGrant:receipt,isAllowBeHit:n.canBeHit,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
}
export function resolveSasukeXzGuard(e,h,owner,victim){
 const profile=fit(e,victim);if(!profile||h?.hitVO!==readStockFirstJHitVO("ichigo")||owner.id!=="ichigo"||owner.slot!=="p1"||!owner.alive||owner.active!=="attack"||owner.actionLabel!=="砍1"||owner.cachedBodyFrame!==owner.frame||!victim.alive||victim.cachedBodyFrame!==victim.frame||!victim.canBeHit||victim.isAllowBeHit===false||victim.hitGap>0||victim.active!=="guard"||victim.guardProfile!==profile||grants.get(victim.xzGuardGrant)!==e||victim.frame!==victim.xzGuardGrant.frame||!victim.defenseActive||stockGuardRearHit(victim,owner))return null;
 const marker=readStockFirstJFrame("ichigo",owner.frame)?.attack,t=e.reactions.bodyArea(victim.frame,victim.x,victim.y,victim.facing);
 const r=marker&&t&&stockSecondJIntersection(stockSecondJWorldRect(marker,owner),{left:t.x,top:t.y,right:t.x+t.width,bottom:t.y+t.height});
 if(!r||!h.rect||["x","y","width","height"].some(k=>Math.abs(r[k]-h.rect[k])>1e-9)||!Number.isFinite(victim.hp)||victim.hp<0||!Number.isFinite(victim.energy)||victim.energy<0)return null;
 const vo=h.hitVO,cost=8,chip=2,broken=victim.energy<cost,extra=broken?4:0,vectorX=(broken?5:3)*owner.facing;
 const c=F({id:"k1",attacker:"p1",target:"p2",sourceFrame:owner.frame,kind:broken?"break":"block",hitVO:vo,hitType:1,hpBefore:victim.hp,hpAfter:Math.max(0,victim.hp-chip-extra),chip,extraChip:extra,energyCost:cost,energyBefore:victim.energy,energyAfter:Math.max(0,victim.energy-cost),victimQiGain:3.2,hitGap:4,holdAnimation:broken?42:5,vectorX,dampingX:broken?.1:1,hitRect:F(r),hitCenter:F({x:r.x+r.width/2,y:r.y+r.height/2}),facing:owner.facing,hurtVelocity:F({x:vectorX,y:0})});
 const n=broken?{...victim,hp:c.hpAfter,energy:0,energyCooldown:24,energyOverLoad:false,qi:Math.min(300,victim.qi+c.victimQiGain),currentHurtDamage:appendStockHurtDamage(victim,c),active:"candidate-hurt",pose:"hurt",frame:profile===SASUKE_ZY_GUARD_PROFILE?811:1312,cachedBodyFrame:null,actionState:21,actionLabel:"被打",xzGuardBreakHold:42,xzGuardGrant:null,vecX:vectorX,vecY:0,dampingX:.1,dampingY:0,defenseActive:false,defenseHiting:false,isDefensing:false,hitGap:4,canBeHit:false,isAllowBeHit:false}:applyStockGuardContact(victim,c);
 return n?{actor:{...n,isAllowBeHit:false},contact:c}:null;
}
