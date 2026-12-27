import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {isOriginalStockSasukeGuard} from "./original-stock-sasuke-guard.mjs";
import {isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {SASUKE_GUARD_PROFILE,createStockGuard,pollStockGuard,stepStockGuardAnimation,stepStockGuardEnergyAnimation,stockGuardRearHit,applyStockGuardContact} from "./stock-guard.mjs";
import {createStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {appendStockHurtDamage} from "./stock-naruto-zhao3-victim.mjs";
const f=Object.freeze,grants=new WeakSet();
export const isOwnSasukeGuardEntry=e=>isOriginalStockSasukeGuard(e?.ownGuard)&&isOriginalStockLightSlashGuard(e?.slashGuard);
const idle=a=>{const stand=createStockWalk("sasuke",a);return {...a,...stand,vecX:0,vecY:0,active:"move",move:createJumpPreviewState(stand),frame:1,actionLabel:"站立",actionState:0,idleFrame:2,childFrame:0,cachedBodyFrame:null,justDefenseFrames:6,defenseActive:false,defenseHiting:false,defenseHit:null,currentHurtDamage:0,ownGuardBreakHold:null,ownGuardGrant:null};};
export function hasSasukeOwnGuardGrant(a){
 return a?.id==="sasuke"&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===548)&&a.active==="guard"&&a.actionState===20&&a.pose==="guard"&&a.guardProfile===SASUKE_GUARD_PROFILE&&a.grounded&&!a.inAir&&grants.has(a.ownGuardGrant)&&a.frame===a.ownGuardGrant.frame;
}
export const clearSasukeOwnGuard=a=>hasSasukeOwnGuardGrant(a)?{ownGuardGrant:null,defenseActive:false,defenseHiting:false,isDefensing:false,defenseHit:null}:{};
export function stepSasukeOwnGuard(e,a,input,c){
 if(!isOwnSasukeGuardEntry(e)||a.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||a.slot!=="p2"||c.mode!==40)return null;
 const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
 if(a.ownGuardBreakHold!=null){
  const moved=advanceStockWalkPosition(resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera})),n={...moved,vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1)};
  if(!c.animation)return n;
  const hold=a.ownGuardBreakHold-1,gap=Math.max(0,a.hitGap-1),frame=Math.min(805,a.frame+1);
  if(hold<0)return {...idle(n),canBeHit:false,isAllowBeHit:false,sasukeOwnGuardResume:true};
  return {...n,frame,cachedBodyFrame:frame,ownGuardBreakHold:hold,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
 }
 if(a.active!=="guard"&&!(c.actionEnabled!==false&&a.active==="move"&&!a.move.jumpState&&a.grounded&&input.down&&!input.up&&!input.attack&&!input.skill&&!input.super&&!input.jump&&!input.assist))return null;
 const fixed=advanceStockWalkPosition(resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}));
 let n=a.active==="guard"?fixed:{...fixed,...createStockGuard(fixed,{profile:SASUKE_GUARD_PROFILE}),justDefenseFrames:a.justDefenseFrames??0};
 n={...n,vecX:Math.sign(n.vecX)*Math.max(0,Math.abs(n.vecX)-(n.dampingX??0))};n=pollStockGuard(n,input,{enabled:c.actionEnabled!==false});
 // Global P2 candidate owner applies energy once; local guard callback handles state only.
 if(c.animation){const before=n;n=stepStockGuardAnimation(n,input,{enabled:c.actionEnabled!==false});n={...n,energy:before.energy,energyCooldown:before.energyCooldown,energyOverLoad:before.energyOverLoad};}
 if(n.pose==="idle")return idle(n);
 const receipt=f({frame:n.frame});grants.add(receipt);
 return {...n,active:"guard",ownGuardGrant:receipt,isAllowBeHit:n.canBeHit,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
}
export function resolveOwnSasukeGuard(e,h,owner,victim){
 if(!isOwnSasukeGuardEntry(e)||h?.hitVO!==readStockFirstJHitVO("ichigo")||owner.id!=="ichigo"||owner.slot!=="p1"||!owner.alive||owner.active!=="attack"||owner.actionLabel!=="砍1"||owner.cachedBodyFrame!==owner.frame||!victim.alive||victim.id!=="sasuke"||victim.slot!=="p2"||victim.cachedBodyFrame!==victim.frame||!victim.canBeHit||victim.isAllowBeHit===false||victim.hitGap>0||victim.active!=="guard"||victim.guardProfile!==SASUKE_GUARD_PROFILE||!grants.has(victim.ownGuardGrant)||victim.frame!==victim.ownGuardGrant.frame||!victim.defenseActive||stockGuardRearHit(victim,owner))return null;
 const marker=readStockFirstJFrame("ichigo",owner.frame)?.attack,body=e.ownGuard.body(victim.frame);
 const r=marker&&body&&stockSecondJIntersection(stockSecondJWorldRect(marker,owner),stockSecondJWorldRect(body,victim));
 if(!r||!h.rect||["x","y","width","height"].some(k=>Math.abs(r[k]-h.rect[k])>1e-9)||!Number.isFinite(victim.hp)||victim.hp<0||!Number.isFinite(victim.energy)||victim.energy<0)return null;
 const vo=h.hitVO,cost=8,chip=2,broken=victim.energy<cost,extra=broken?4:0,vectorX=(broken?5:3)*owner.facing;
 const c=f({id:"k1",attacker:"p1",target:"p2",sourceFrame:owner.frame,kind:broken?"break":"block",hitVO:vo,hitType:1,
  hpBefore:victim.hp,hpAfter:Math.max(0,victim.hp-chip-extra),chip,extraChip:extra,energyCost:cost,energyBefore:victim.energy,energyAfter:Math.max(0,victim.energy-cost),
  victimQiGain:3.2,hitGap:4,holdAnimation:broken?42:5,vectorX,dampingX:broken?.1:1,hitRect:f(r),hitCenter:f({x:r.x+r.width/2,y:r.y+r.height/2}),facing:owner.facing,hurtVelocity:f({x:vectorX,y:0})});
 const n=broken?{...victim,hp:c.hpAfter,energy:0,energyCooldown:24,energyOverLoad:false,qi:Math.min(300,victim.qi+c.victimQiGain),
  currentHurtDamage:appendStockHurtDamage(victim,c),active:"candidate-hurt",pose:"hurt",frame:798,cachedBodyFrame:null,actionState:21,actionLabel:"被打",ownGuardBreakHold:42,ownGuardGrant:null,
  vecX:vectorX,vecY:0,dampingX:.1,dampingY:0,defenseActive:false,defenseHiting:false,isDefensing:false,hitGap:4,canBeHit:false,isAllowBeHit:false}:applyStockGuardContact(victim,c);
 return n?{actor:{...n,isAllowBeHit:false},contact:c}:null;
}
