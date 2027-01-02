import {isOriginalStockSasukeGuard} from "./original-stock-sasuke-guard.mjs";
import {isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
// Candidate first-J vs the signed original Ichigo #642 ground guard.
// Positive-HP guard and stamina break; startup/rear are genuine unblocked hits.
import {isVerifiedOriginalStockIchigoGuard,findOriginalStockIchigoGuardCell} from "./original-stock-ichigo-guard.mjs";
import {isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {ICHIGO_GUARD_PROFILE,ARCADE_ENEMY_GUARD_PROFILES,isStockArcadeEnemyGuard,createStockGuard,pollStockGuard,stepStockGuardAnimation,stockGuardRearHit,applyStockGuardContact} from "./stock-guard.mjs";
import {claimArcadeCandidateHit} from "./stock-arcade-candidate-strike.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isOriginalArcadeGroundU} from "./original-arcade-ground-u.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isOriginalStockSakuraGuard} from "./original-stock-sakura-guard.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
const decay=(x,d)=>Math.sign(x)*Math.max(0,Math.abs(x)-d);
function stepGuard(a,k,t,profile){
  const seed=a.active==="guard"?a:{...a,...createStockGuard(a,{profile}),justDefenseFrames:a.justDefenseFrames??0};
  const base={...seed,x:seed.x+seed.vecX*.5,vecX:decay(seed.vecX,seed.dampingX??0)};
  const poll=pollStockGuard(base,k,{enabled:t.actionEnabled});
  const n=t.animation?stepStockGuardAnimation(poll,k,{enabled:t.actionEnabled}):poll;
  return {...n,active:n.pose==="idle"?"move":"guard",child:n.pose==="idle"?3:0,defending:n.defenseActive,
    isAllowBeHit:n.canBeHit,cachedBodyFrame:t.animation?n.frame:seed.cachedBodyFrame};
}
export function createArcadePlayerGuard(resources,entry,play){
 const actor=resources.p1?.ichigoGuard,common=resources.p1?.guard;
 if(!isVerifiedOriginalStockIchigoGuard(actor)||!isVerifiedOriginalNarutoGuardPack(common))return null;
 const impact=resources.p1?.arcadeGroundU;
 const fx=createStockHitEffectTrack(m=>{
   if(m.source===679)return impact.readImpact(m.age);
   const cell=common.layout.contact[Math.max(1,m.age)-1];return cell?{image:common.images.contact,cell}:null;
 });
 return Object.freeze({
   accepts(a,k,t){return a.active==="guard"||t.actionEnabled&&["idle","walk"].includes(a.pose)&&k.down&&!k.up&&!k.attack&&!k.skill&&!k.dash&&!k.jump&&!k.assist;},
   step:(a,k,t)=>stepGuard(a,k,t,ICHIGO_GUARD_PROFILE),
   contact(v,owner,hit,beginBreak){
     if(!v.defenseActive||stockGuardRearHit(v,owner))return {unblocked:true};
     const vo=hit.hitVO,cost=Math.min(Math.trunc(vo.power/5),50),chip=vo.power*.05;
     const broken=v.energy<cost,extra=broken?vo.power*.1:0;
     if(v.hp<=chip+extra||vo.hitType!==2||vo.hurtType!==0)return {boundary:true};
     const receipt=Object.freeze({kind:broken?"guard-break":"block",hpBefore:v.hp,hpAfter:v.hp-chip-extra,
       chip,extraChip:extra,energyBefore:v.energy,energyAfter:Math.max(0,v.energy-cost),
       victimQiGain:Math.min(20,vo.power*.08),hitVO:vo,hitGap:4,holdAnimation:broken?42:5,
       vectorX:broken?Math.min(10,Math.max(5,vo.hitx))*owner.facing:hit.pushX,dampingX:broken?.1:1});
     let next;
     if(broken){
       if(!isOriginalArcadeGroundU(impact))return {boundary:true};
       const hurt=beginBreak?.();
       if(!hurt)return {boundary:true};
       next={...v,...hurt.read(),active:"hurt",pose:"hurt",actionLabel:"被打",strike:null,hurt,
         energy:receipt.energyAfter,energyCooldown:24,energyOverLoad:false,
         qi:Math.min(300,v.qi+receipt.victimQiGain),defending:false,defenseActive:false,
         isDefensing:false,defenseHiting:false,defenseHold:0,canBeHit:false,defenseHit:vo,
         justDefenseFrames:0,dampingX:.1,dampingY:0};
     }else{
       if(!claimArcadeCandidateHit(hit,resources.mission,entry,v))return {boundary:true};
       const blocked=applyStockGuardContact(v,receipt);
       if(!blocked)return {boundary:true};
       next={...blocked,isAllowBeHit:false};
     }
     const rect=hit.rect,center={x:rect.x+rect.width/2,y:rect.y+rect.height/2};
     fx.mark({source:571,...center,facing:owner.facing,age:0,add:true});play(common.audio.contact);
     if(broken){fx.mark({source:679,...center,facing:v.facing,age:0,add:true});play(impact.audio[6]);fx.startShakeX(6,400);}
     return {actor:next,receipt,center};
   },
   tick:fx.advance,drawFx:fx.draw,read:()=>({...fx.witness(),shakeX:fx.shiftX()}),shiftX:fx.shiftX,reset:fx.reset,
   draw(ctx,a,x,y){
     if(a.active!=="guard")return false;
     const c=findOriginalStockIchigoGuardCell(actor,a.frame);if(!c)throw Error("Missing native Ichigo guard pose");
     ctx.save();ctx.translate(x,y);ctx.scale(a.facing,1);ctx.drawImage(actor.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();return true;
   },
 });
}


// Candidate guards must own their own encounter sprite; Naruto's pack contributes only common #571 art and #14 cue.
export function createArcadeEnemyGuard(resources,entry,play,receipts){
 const profile=ARCADE_ENEMY_GUARD_PROFILES[entry?.id],common=resources.p1?.guard;
 const village=resources.mode===20&&isStockArcadeCandidateFirstStage(resources.mission)&&resources.p2?.candidate===entry&&
    isOriginalArcadeCandidateEntry(entry,resources.mission.p2.fighter)&&ownsStockBattleLoadingReceipts(resources,receipts);
 const sakura=village&&entry.id==="sakura"&&isOriginalStockSakuraGuard(entry.sakuraGuard);
 const sasuke=village&&entry.id==="sasuke"&&isOriginalStockSasukeGuard(entry.ownGuard)&&isOriginalStockLightSlashGuard(entry.slashGuard);
 if(!profile||(!sakura&&!sasuke&&!isOriginalArcadeSecondFighter(entry))||!isVerifiedOriginalNarutoGuardPack(common))return null;
 const fx=createStockHitEffectTrack(m=>{
   if(sasuke)return entry.slashGuard.read(m.age);
   const cell=common.layout.contact[Math.max(1,m.age)-1];return cell?{image:common.images.contact,cell}:null;
 });
 return Object.freeze({
   accepts(a,k,t){return isStockArcadeEnemyGuard(a)||t.actionEnabled&&["idle","walk"].includes(a.pose)&&k.action==="defense";},
   step(a,k,t){
     return stepGuard(a,{left:k.left,right:k.right,down:k.defense===true},t,profile);
   },
   contact(v,owner,hit){
     if(!isStockArcadeEnemyGuard(v)||v.guardProfile!==profile)return {boundary:true};
     if(!v.defenseActive||stockGuardRearHit(v,owner))return {unblocked:true};
     const vo=hit.hitVO,cost=Math.min(Math.trunc(vo.power/5),50),chip=vo.power*.05;
     if(vo.hitType!==1||vo.hurtType!==0||sasuke&&vo.isBreakDef||v.hp<=chip||v.energy<cost||
       !claimArcadeCandidateHit(hit,resources.mission,entry,v))return {boundary:true};
     const receipt=Object.freeze({kind:"block",hpBefore:v.hp,hpAfter:v.hp-chip,chip,energyBefore:v.energy,energyAfter:v.energy-cost,
       victimQiGain:Math.min(20,vo.power*.08),hitVO:vo,hitGap:4,holdAnimation:5,vectorX:hit.pushX,dampingX:1});
     const blocked=applyStockGuardContact(v,receipt);if(!blocked)return {boundary:true};
     const rect=hit.rect,center={x:rect.x+rect.width/2,y:rect.y+rect.height/2};
     // Base Sasuke defenseType 0 keeps Type1. Only defenseType 1 remaps it to Type2.
     fx.mark({source:sasuke?603:571,...center,facing:owner.facing,age:0,add:true});
     play(sasuke?entry.slashGuard.audio:common.audio.contact);
     return {actor:{...blocked,isAllowBeHit:false},receipt,center};
   },
   draw(ctx,a,x,y){
     if(!isStockArcadeEnemyGuard(a)||a.guardProfile!==profile)return false;
     return village?(sasuke?entry.ownGuard:entry.sakuraGuard).draw(ctx,a.frame,x,y,a.facing):entry.reactions.draw(ctx,a.frame,x,y,a.facing,0);
   },
   tick:fx.advance,drawFx:fx.draw,read:fx.witness,reset:fx.reset,
 });
}
