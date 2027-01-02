import {sampleKenshinBisha} from "./stock-kenshin-neutral-bisha.mjs";
import {sampleKenshinUpU} from "./stock-kenshin-up-u.mjs";
import {isOriginalKenshinUpJ,isOriginalKenshinGuardMedia} from "./original-stock-kenshin.mjs";
import {sampleKenshinAir} from "./stock-kenshin-air.mjs";
import {readKenshinFirstJHitVO} from "./stock-kenshin-first-j.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {isToushirouIchigoGuardEntry,isOwnedToushirouIchigoGuardSample} from "./stock-training-toushirou.mjs";
import {isDidalaIchigoGuardEntry,didalaGuardSource} from "./stock-didala-opponent-guard.mjs";
import {isYinIchigoGuardEntry,isOwnedYinIchigoGuardSample} from "./stock-training-yin.mjs";
import {isSasukeZyGuardEntry,isOwnedSasukeZyGuardSample} from "./stock-sasuke-zy-guard-sample.mjs";
import {isUlquiorraDefenseEntry} from "./stock-ulquiorra-defense.mjs";
import {isOwnedUlquiorraGuardSample} from "./stock-ulquiorra-guard-sample.mjs";
import {sampleSasukeSuper} from "./stock-sasuke-super-branch.mjs";
import {sampleSasukeUpBisha} from "./stock-sasuke-up-bisha.mjs";
import {isChadGuardEntry,isOwnedChadGuardSample} from "./stock-chad-guard.mjs";
// Ichigo #642 ground guard against the signed Sasuke Type9 or Chad ordinary markers.
import {isVerifiedOriginalStockIchigoGuard} from "./original-stock-ichigo-guard.mjs";
import {isOriginalShockGuard} from "./original-stock-shock-guard.mjs";
import {isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {readStockGuardBody,ICHIGO_GUARD_PROFILE,createStockGuard,pollStockGuard,stepStockGuardAnimation,stockGuardRearHit,applyStockGuardContact,stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {sampleSasukeGroundBishaHit} from "./stock-sasuke-ground-bisha.mjs";
import {readSasukeDownUHit} from "./stock-sasuke-down-u.mjs";
import {stockSecondJWorldRect} from "./stock-second-j.mjs";
import {createStockWalk,advanceStockWalkPosition} from "./stock-walk.mjs";
import {appendStockHurtDamage} from "./stock-naruto-zhao3-victim.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
const F=Object.freeze;
export function isSasukeType9GuardEntry(e){
 return e?.id==="sasuke"&&isVerifiedOriginalStockIchigoGuard(e.ichigoGuard)&&isOriginalShockGuard(e.shockGuard)&&isOriginalStockGuardBreakEffects(e.guardBreak);
}
const idle=a=>{const stand=createStockWalk("ichigo",a);return {...a,...stand,vecX:0,vecY:0,active:"move",move:createJumpPreviewState(stand),frame:1,actionLabel:"站立",actionState:0,idleFrame:2,childFrame:0,cachedBodyFrame:null,justDefenseFrames:6,defenseHit:null,currentHurtDamage:0,sasukeGuardBreakHold:null};};
const isKenshinGuardEntry=e=>e?.id==="kenshin"&&isOriginalKenshinUpJ(e.kenshinUpJ)&&isOriginalKenshinGuardMedia(e.kenshinGuard)&&
 isVerifiedOriginalStockIchigoGuard(e.ichigoGuard)&&e.ichigoGuard===e.kenshinGuard.fist.actor;
function ownsKenshinGuardSample(e,s,a,b){
 if(!isKenshinGuardEntry(e)||!a.alive||a.id!=="kenshin"||a.slot!=="p2"||a.actorSymbol!==618||
  b.id!=="ichigo"||b.slot!=="p1"||b.actorSymbol!==642||a.kenshinBisha?.group!=="super"&&a.frame!==a.cachedBodyFrame||b.frame!==b.cachedBodyFrame)return false;
 const rect=stockSecondJWorldRect(readStockGuardBody(b.frame,b.guardProfile),b);
 if(!rect)return false;
 const body={x:rect.left,y:rect.top,width:rect.right-rect.left,height:rect.bottom-rect.top};
 let hit;
 if(a.active==="kenshin-air")hit=sampleKenshinAir(e.kenshinAir,a,body);
 else if(a.active==="kenshin-up-u")hit=sampleKenshinUpU(e,a,body);
 else if(a.active==="kenshin-bisha")hit=sampleKenshinBisha(e,a,b,body,{animation:true});
 else if(a.active==="candidate-j"&&a.candidateJ?.frame===a.frame){
  const pack=a.actionLabel==="招2"?e.kenshinDownU:a.actionLabel==="招1"?e.kenshinGroundU:a.actionLabel==="砍技2"?e.kenshinUpJ:["砍技1","砍技12"].includes(a.actionLabel)?e.kenshinDownJ:a.actionLabel==="砍1"?e.firstJ:e.kenshinChain;
  const vo=readKenshinFirstJHitVO(pack,a.candidateJ),m=pack?.attackArea(a.frame,a.x,a.y,a.facing);
  const r=m&&stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},rect);
  if(vo&&r)hit={hitVO:vo,rect:r};
 }
 return !!hit&&hit.hitVO===s.hitVO&&["x","y","width","height"].every(k=>Math.abs(hit.rect[k]-s.rect[k])<1e-8);
}
export const isTrainingIchigoGuardEntry=e=>isKenshinGuardEntry(e)||isSasukeType9GuardEntry(e)||isChadGuardEntry(e)||isUlquiorraDefenseEntry(e)||isSasukeZyGuardEntry(e)||isYinIchigoGuardEntry(e)||isDidalaIchigoGuardEntry(e)||isToushirouIchigoGuardEntry(e);
export function stepTrainingIchigoGuard(entry,a,input,c){
 if(!isTrainingIchigoGuardEntry(entry)||a.id!=="ichigo"||a.slot!=="p1"||c.mode!==40)return null;
 const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
 if(a.sasukeGuardBreakHold!=null){
  const moved=advanceStockWalkPosition(resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}));
  const n={...moved,vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1)};
  if(!c.animation)return n;
  const hold=a.sasukeGuardBreakHold-1,gap=Math.max(0,a.hitGap-1),e=stepStockGuardEnergyAnimation(n);
  if(hold<0)return {...idle(e),canBeHit:false,isAllowBeHit:false,sasukeGuardResume:true};
  const frame=(isChadGuardEntry(entry)||isUlquiorraDefenseEntry(entry)||isSasukeZyGuardEntry(entry)||isYinIchigoGuardEntry(entry)||isDidalaIchigoGuardEntry(entry)||isToushirouIchigoGuardEntry(entry))?Math.min(784,777+42-hold):784;
  return {...e,frame,cachedBodyFrame:frame,sasukeGuardBreakHold:hold,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
 }
 if(a.active!=="guard"&&!(c.actionEnabled!==false&&a.active==="move"&&!a.move.jumpState&&a.grounded&&input.down&&!input.up&&!input.attack&&!input.skill&&!input.jump&&!input.assist))return null;
 const fixed=advanceStockWalkPosition(resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}));
 let seed=a.active==="guard"?fixed:{...fixed,...createStockGuard(fixed,{profile:ICHIGO_GUARD_PROFILE}),justDefenseFrames:a.justDefenseFrames??0};
 seed={...seed,vecX:Math.sign(seed.vecX)*Math.max(0,Math.abs(seed.vecX)-(seed.dampingX??0))};
 let n=pollStockGuard(seed,input,{enabled:c.actionEnabled!==false});
 if(c.animation)n=stepStockGuardAnimation(n,input,{enabled:c.actionEnabled!==false});
 if(n.pose==="idle")return idle(n);
 return {...n,active:"guard",defending:n.defenseActive,isAllowBeHit:n.canBeHit,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
}
// The caller samples a verified, overlapping original marker in the normal
// Mode40 pair. No unowned hit is exposed as a public application function.
export function resolveTrainingIchigoGuard(entry,sample,owner,victim){
 if(!isTrainingIchigoGuardEntry(entry)||!sample||victim.active!=="guard"||
    !victim.defenseActive||victim.guardProfile!==ICHIGO_GUARD_PROFILE)return null;
 const winter=isToushirouIchigoGuardEntry(entry),didala=isDidalaIchigoGuardEntry(entry),source=didala?didalaGuardSource(entry,sample,owner,victim):owner;
 if(!source||stockGuardRearHit(victim,source))return null;
 if(didala){/* signed root marker or original projectile already verified */}
 else if(isKenshinGuardEntry(entry)){if(!ownsKenshinGuardSample(entry,sample,owner,victim))return null;}
 else if(winter){
  if(!isOwnedToushirouIchigoGuardSample(entry,sample,owner,victim))return null;
 }else if(isYinIchigoGuardEntry(entry)){
  if(!isOwnedYinIchigoGuardSample(entry,sample,owner,victim))return null;
 }else if(isUlquiorraDefenseEntry(entry)){
  if(!isOwnedUlquiorraGuardSample(entry,sample,owner,victim))return null;
 }else if(isSasukeZyGuardEntry(entry)){
  if(!isOwnedSasukeZyGuardSample(entry,sample,owner,victim))return null;
 }else if(isChadGuardEntry(entry)){
  if(!isOwnedChadGuardSample(entry,sample,owner,victim))return null;
 }else{
  if(!(sample.hitVO.id==="cbs1"&&owner.active==="sasuke-super"||sample.hitVO.id==="zh2"&&owner.active==="sasuke-down-u"||["bs","sbs2","sbs"].includes(sample.hitVO.id)&&owner.active==="sasuke-bisha"))return null;
  const superCast=owner.active==="sasuke-super",bisha=owner.active==="sasuke-bisha",upper=bisha&&sample.hitVO.id!=="bs",target=stockSecondJWorldRect(readStockGuardBody(victim.frame,victim.guardProfile),victim),dx=owner.x-(superCast?owner.sasukeSuper.x:bisha?owner.sasukeBisha.x:owner.sasukeDownU.x);
  const actual=target&&(superCast?sampleSasukeSuper(entry,owner.sasukeSuper,{x:target.left-dx,y:target.top,width:target.right-target.left,height:target.bottom-target.top},victim.slot):bisha?(upper?sampleSasukeUpBisha:sampleSasukeGroundBishaHit)(upper?entry.upBisha:entry.bisha,owner.sasukeBisha,{x:target.left-dx,y:target.top,width:target.right-target.left,height:target.bottom-target.top}):readSasukeDownUHit(entry.downU,owner.sasukeDownU,{...target,left:target.left-dx,right:target.right-dx}));
  if(!actual||actual.hitVO!==sample.hitVO||Math.abs(actual.rect.x+dx-sample.rect.x)>1e-9||actual.rect.y!==sample.rect.y||actual.rect.width!==sample.rect.width||actual.rect.height!==sample.rect.height)return null;
 }
 const vo=sample.hitVO,cost=vo.isBreakDef?90:Math.min(Math.trunc(vo.power/5),50),chip=vo.power*.05,broken=victim.energy<cost,extra=broken?vo.power*.1:0;
 if(!Number.isFinite(victim.hp)||victim.hp<0)return null;
 const vectorX=(broken?Math.min(10,Math.max(5,vo.hitx)):vo.hitx)*owner.facing,r=sample.rect,
 c=F({id:vo.id,attacker:"p2",target:"p1",sourceFrame:([73,198,268,327,615,764,883].includes(sample.detachedSymbol)||winter&&[101,471].includes(sample.detachedSymbol))?sample.sourceFrame:owner.frame,...(([73,198,268,327,615,764,883].includes(sample.detachedSymbol)||winter&&[101,471].includes(sample.detachedSymbol))?{detachedSymbol:sample.detachedSymbol}:{}),...([615,764,883].includes(sample.detachedSymbol)?{sourceQi:F({before:owner.qi,gain:Math.min(300-owner.qi,sample.ownerQiGain),after:Math.min(300,owner.qi+sample.ownerQiGain)})}:{}),kind:broken?"break":"block",hitVO:vo,hitType:vo.hitType,...(isKenshinGuardEntry(entry)||isYinIchigoGuardEntry(entry)||didala||winter?{effectType:winter&&![1,2,3,4,5,6].includes(vo.hitType)?5:vo.hitType}:{}),...((didala||winter)&&sample.detachedSymbol!=null?{sourceQi:sample.sourceQi}:{}),
   hpBefore:victim.hp,hpAfter:Math.max(0,victim.hp-chip-extra),chip,extraChip:extra,energyCost:cost,energyBefore:victim.energy,energyAfter:Math.max(0,victim.energy-cost),
   victimQiGain:Math.min(20,vo.power*.08),hitGap:vo.hurtType===1?(broken?10:8):4,
   holdAnimation:broken?42:vo.hurtType===1?10:Math.max(5,Math.min(10,Math.trunc(vo.hurtTime/1000*60/5))),vectorX,dampingX:broken?.1:1,
   hitRect:F(r),hitCenter:F({x:r.x+r.width/2,y:r.y+r.height/2}),facing:owner.facing,hurtVelocity:F({x:vectorX,y:0})});
 const next=broken?{...victim,hp:c.hpAfter,energy:0,energyCooldown:24,energyOverLoad:false,qi:Math.min(300,victim.qi+c.victimQiGain),
  currentHurtDamage:appendStockHurtDamage(victim,c),active:"hurt",pose:"hurt",frame:(isChadGuardEntry(entry)||isUlquiorraDefenseEntry(entry)||isSasukeZyGuardEntry(entry)||isYinIchigoGuardEntry(entry)||isDidalaIchigoGuardEntry(entry)||isToushirouIchigoGuardEntry(entry))?777:784,cachedBodyFrame:null,actionState:21,actionLabel:"被打",sasukeGuardBreakHold:42,
  vecX:vectorX,vecY:0,dampingX:.1,dampingY:0,defenseActive:false,defending:false,isDefensing:false,defenseHiting:false,defenseHold:0,
  canBeHit:false,isAllowBeHit:false,hitGap:c.hitGap,defenseHit:vo,justDefenseFrames:0}:applyStockGuardContact(victim,c);
 return next?{actor:{...next,isAllowBeHit:false},contact:c}:null;
}

// Preserve the narrower, existing Type9 public adapter.
export const stepSasukeType9Guard=(e,...args)=>isSasukeType9GuardEntry(e)?stepTrainingIchigoGuard(e,...args):null;
export const resolveSasukeType9Guard=(e,...args)=>isSasukeType9GuardEntry(e)?resolveTrainingIchigoGuard(e,...args):null;
