import {hasKenshinJ3UpUGrant} from "./stock-kenshin-first-j.mjs";
import {hasKonanFirstJDashGrant} from "./stock-konan-first-j.mjs";
import {ownsArcadeTieredJumpTrack} from "./stock-arcade-tiered-movement.mjs";
import {hasToushirouChainGrant} from "./stock-toushirou-first-j.mjs";
import {hasYinChainGrant} from "./stock-yin-first-j.mjs";
import {hasIkkakuChainGrant} from "./stock-ikkaku-first-j.mjs";
// BVN 3.3 first-form ground 瞬步: a one-seat, main-floor action.
// FighterMcCtrler.doDash/dash/dashStop/idle, FighterMC.goFrame/renderAnimate,
// FighterMain.renderEnergy, BaseGameSprite.renderVelocity and signed F34–49.
import {createStockWalk,advanceStockWalkPosition,STOCK_WALK_PROFILES} from "./stock-walk.mjs";
import {readRenjiGroundDashEntry} from "./stock-renji-ground-dash-entry.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {createJumpPreviewState,resumeJumpAfterDash,hasKarinAirDashGrant,hasIkkakuAirDashGrant,hasYinAirDashGrant,hasKenshinAirDashGrant,hasKenpachiAirDashGrant,hasZeroAirDashGrant,hasSasukeAirDashGrant,hasSasukeXzAirDashGrant,hasChadAirDashGrant,hasToushirouAirDashGrant,hasItachiAirDashGrant,hasByakuyaAirDashGrant,hasJuggoAirDashGrant,hasGaaraAirDashGrant,hasNejiAirDashGrant,retireNejiAirMovementReceipt,hasKonanAirDashGrant,consumeKonanAirDashGrant} from "./jump-preview-state.mjs";
import {resolveXianshiStage,XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";

import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isStockArcadeCandidateFirstStage,isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {isOriginalChadAir} from "./original-stock-chad.mjs";
import {hasSasukeXzDashGrant} from "./stock-sasuke-xz-first-j.mjs";
import {hasKenpachiGroundChainGrant} from "./stock-kenpachi-first-j.mjs";
import {hasKarinChainGrant,hasKarinChainAttackGrant} from "./stock-karin-first-j.mjs";
import {hasChadGroundChainGrant} from "./stock-chad-first-j.mjs";
import {isOriginalAirDashClip,isVerifiedStockGroundDashFx} from "./stock-ground-dash-fx.mjs";
const freeze=Object.freeze,empty=freeze([]);
// Signed first-form P1 ground dash on the ordinary Mode40 host; separate
// from the old birth-only fixture and the already-admitted air dash.
import {isVerifiedOriginalStockGroundDashArt} from "./stock-ground-dash-art.mjs";
import {hasIchigoThirdJDashGrant} from "./stock-ichigo-third-j.mjs";
import {hasIchigoUpUDashGrant} from "./stock-ichigo-up-u.mjs";
const ichigoFloorDashReceipts=new WeakSet();
export const isIchigoFloorDashReceipt=r=>ichigoFloorDashReceipts.has(r);
export function hasIchigoFloorDashBishaGrant(a){
 const r=a?.ichigoFloorDash;return isIchigoFloorDashReceipt(r)&&a.active==="dash"&&a.grounded&&!a.inAir&&!a.airDash&&a.id==="ichigo"&&a.slot==="p1"&&r.frame===a.frame&&r.phase==="motion"&&a.frame>=35&&a.frame<46;
}
export function cancelIchigoFloorDash(a){
 if(!hasIchigoFloorDashBishaGrant(a))return null;
 const r=freeze({...a.ichigoFloorDash,phase:"cancel",events:freeze([event("dash-cancel",a.frame,a,1)])});ichigoFloorDashReceipts.add(r);return r;
}
export function stepIchigoFloorDash(pack,a,input,c){
 if(!isVerifiedOriginalStockGroundDashArt(pack)||c.mode!==40||c.stage!==XIANSHI_STAGE||a.id!=="ichigo"||a.slot!=="p1"||a.actorSymbol!=null&&a.actorSymbol!==642||!a.alive)return null;
 let out;
 const p=STOCK_GROUND_DASH.ichigo;
 if(a.active==="dash"&&!a.airDash){if(!isIchigoFloorDashReceipt(a.ichigoFloorDash))return null;out=stepDash(a,null,input,c,{seat:1,cross:false,airOnly:false},p);}
 else{
  if(c.actionEnabled===false||!input.dash||input.down||input.skill||input.super||input.assist||!a.grounded||a.inAir||a.y!==XIANSHI_STAGE.playerBottom||!Number.isFinite(a.energy)||!canSpend(a,20)||a.dashUsed)return null;
  const from=hasIchigoThirdJDashGrant(a)?"j3":hasIchigoUpUDashGrant(a)?"up-u":null,free=a.active==="move"&&!a.move?.jumpState&&["idle","walk"].includes(a.pose)&&a.actionState===0;
  if(!from&&!free||free&&input.attack)return null;
  const moved=advanceStockWalkPosition(resolveXianshiStage({...a,isFighter:true},{camera:stageCamera(c.camera)}));
  if(moved.inAir)return null;
  const n={...moved,facing:direction(a,input),active:"dash",pose:"dash",frame:34,cachedBodyFrame:null,actionState:15,actionLabel:"瞬步",airDash:false,
   actionGrants:null,attackEvent:null,swingFrame:null,j3Active:false,j3Sound:null,upUCue:null,upUFire:false,upUShine:false,
   vecX:0,vecY:0,dampingX:0,dampingY:0,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,gravityEnabled:false,isApplyG:false,...spend(a,20),dashUsed:true,dashCrossProof:true,ichigoDashFrom:from??a.pose};
  out=advanceTimeline(n,c,[event("dash-enter",34,n,1)],p);
 }
 if(!out)return null;ichigoFloorDashReceipts.add(out.dash);return {...out,actor:{...out.actor,ichigoFloorDash:out.dash}};
}

// The first signed Mode20 village player owns its own timeline receipts.
// Do not relax the existing Mode40 or Naruto host admissions.
const arcadeIchigoDashRecords=new WeakMap(),arcadeIchigoAirDashResumeTracks=new WeakMap();
export function ownsArcadeIchigoDashReceipt(d,resources,mission){
 const o=arcadeIchigoDashRecords.get(d);
 return !!o&&!!(resources||mission)&&(!resources||o.resources===resources)&&(!mission||o.resources.mission===mission)&&ownsStockBattleLoadingReceipts(o.resources,o.receipts);
}
export function ownsArcadeIchigoFloorDash(a,resources,mission){
 const d=a?.arcadeIchigoDash;
 return !arcadeIchigoDashRecords.get(d)?.air&&ownsArcadeIchigoDashReceipt(d,resources,mission)&&a.id==="ichigo"&&a.slot==="p1"&&a.actorSymbol===642&&a.active==="dash"&&!a.airDash&&d.frame===a.frame;
}
export const isArcadeIchigoDashBrake=(a,resources)=>(ownsArcadeIchigoFloorDash(a,resources)||ownsArcadeIchigoAirDash(a,resources))&&a.arcadeIchigoDash.phase==="brake"&&a.frame>=46&&a.frame<49;
export function stepArcadeIchigoFloorDash(a,input,c,{resources,receipts}={}){
 const m=resources?.mission,stage=resources?.map?.stage,p=STOCK_GROUND_DASH.ichigo;
 if(resources?.mode!==20||c?.mode!==20||c.arcadeMission!==m||c.stage!==stage||!c.camera||!isStockArcadeCandidateFirstStage(m)||
    m.p1.fighter!=="ichigo"||!isVerifiedOriginalMode40MuyecunPack(resources.map)||!ownsStockBattleLoadingReceipts(resources,receipts)||
    !isVerifiedOriginalStockGroundDashArt(resources.p1?.arcadeDashArt)||!isVerifiedStockGroundDashFx(resources.p1?.arcadeDashFx)||
    a?.id!=="ichigo"||a.slot!=="p1"||a.actorSymbol!==642||!a.alive||!Number.isFinite(a.energy)||a.energy<0||
    a.inAir||!a.grounded||!a.isTouchBottom||a.y!==stage.playerBottom||a.vec2X)return null;
 const continuing=ownsArcadeIchigoFloorDash(a,resources);
 if(a.active==="dash"&&!continuing)return null;
 if(!continuing){
   if(c.actionEnabled===false||!input?.dash||input.attack||input.jump||input.up||input.down||input.skill||input.super||input.assist||
      a.hitGap||a.hurt||a.strike||a.active!=="move"||!["idle","walk"].includes(a.pose)||a.actionState!==0)return null;
   if(a.dashUsed||!canSpend(a,20))return freeze({actor:a,dash:null,blocked:a.dashUsed?"release":"energy"});
 }
 const r=stepDash({...a,move:null},null,input,c,{seat:1,cross:false,airOnly:false,candidateGround:true,stage},p);
 if(!r)return null;
 arcadeIchigoDashRecords.set(r.dash,{resources,receipts});
 return freeze({actor:{...r.actor,child:r.actor.active==="dash"?0:3,arcadeIchigoDash:r.actor.active==="dash"?r.dash:null},dash:r.dash});
}
// Unprivileged source motion, shared without forging a Mode40 context.
// Its caller must authenticate the jump track and the actual stage.
export function stepIchigoAirDashMotion(a,input,c){
 if(a?.id!=="ichigo"||a.actorSymbol!==642||a.slot!=="p1"||!a.alive||!c?.stage||!c.camera||!Number.isFinite(a.energy)||a.energy<0)return null;
 if(a.active==="dash"?!a.airDash:(!a.inAir||a.grounded||!a.move?.jumpState||a.active!=="move"||input.skill||input.super))return null;
 return stepDash(a,null,input,c,{seat:1,cross:false,airOnly:true,stage:c.stage},STOCK_GROUND_DASH.ichigo);
}
export function ownsArcadeIchigoAirDash(a,resources,mission){
 const d=a?.arcadeIchigoDash,o=arcadeIchigoDashRecords.get(d);
 return !!o?.air&&ownsArcadeIchigoDashReceipt(d,resources,mission)&&a.id==="ichigo"&&a.slot==="p1"&&a.actorSymbol===642&&a.active==="dash"&&a.airDash===true&&d.frame===a.frame;
}
export function ownsArcadeIchigoAirDashResumeTrack(track,map){
 const o=arcadeIchigoAirDashResumeTracks.get(track);return !!o&&o.resources.map===map&&ownsStockBattleLoadingReceipts(o.resources,o.receipts);
}
export function stepArcadeIchigoAirDash(a,input,c,{resources,receipts}={}){
 const m=resources?.mission,stage=resources?.map?.stage;
 if(resources?.mode!==20||c?.mode!==20||c.arcadeMission!==m||c.stage!==stage||!isStockArcadeCandidateFirstStage(m)||
    m.p1.fighter!=="ichigo"||!isVerifiedOriginalMode40MuyecunPack(resources.map)||!ownsStockBattleLoadingReceipts(resources,receipts)||
    !isVerifiedOriginalStockGroundDashArt(resources.p1?.arcadeDashArt)||!isVerifiedStockGroundDashFx(resources.p1?.arcadeDashFx)||
    a?.id!=="ichigo"||a.actorSymbol!==642||a.slot!=="p1"||!a.alive||a.vec2X)return null;
 const current=ownsArcadeIchigoAirDash(a,resources);
 if(!current){
   if(!a.inAir||a.grounded||a.active!=="jump"||a.pose!=="jump"||!ownsArcadeTieredJumpTrack(a.jumpTrack,a,resources.map)||!input.dash||input.skill||input.super||input.attack||input.assist||input.down||
      c.actionEnabled===false)return null;
   const j=a.jumpTrack.jumpState;
   if(input.jump&&j.jumpGranted||!j.horizontalAirGrant||j.jumpTimes<=0||!canSpend(a,30)||a.dashUsed)return freeze({actor:a,dash:null,blocked:"air-grant"});
 }
 const r=stepIchigoAirDashMotion(current?a:{...a,active:"move",move:a.jumpTrack},{...input},{...c,tick:c.outerTick});
 // At a real post-physics floor probe, doDashAir is refused. The ordinary
 // jump/landing controller still owns that wall; don't spend energy.
 if(!r)return !current?freeze({actor:a,dash:null,blocked:"air-surface"}):null;
 arcadeIchigoDashRecords.set(r.dash,{resources,receipts,air:true});
 if(r.actor.active!=="dash"&&r.actor.move&&r.dash.events.some(e=>e.type==="dash-idle"&&e.frame===49))arcadeIchigoAirDashResumeTracks.set(r.actor.move,{resources,receipts});
 return freeze({actor:{...r.actor,...(!current?{dashUsed:true}:{}),active:r.actor.active==="dash"?"dash":r.actor.pose==="jump"?"jump":"move",child:r.actor.active==="dash"?0:r.actor.move?.evidence?.childFrame??3,
   arcadeIchigoDash:r.actor.active==="dash"?r.dash:null,jumpTrack:r.actor.active==="dash"?null:r.actor.move},dash:r.dash});
}
export const STOCK_GROUND_DASH=freeze({
  ichigo:freeze({seat:1,entry:34,launch:35,stop:46,idle:49,speed:STOCK_WALK_PROFILES.ichigo.speed}),
  naruto:freeze({seat:2,entry:34,launch:35,stop:44,idle:49,speed:STOCK_WALK_PROFILES.naruto.speed}),
});
const toushirouAirDashReceipts=new WeakMap();
export const isToushirouAirDashReceipt=r=>toushirouAirDashReceipts.has(r);
export function interruptToushirouAirDash(a){
 const r=a?.toushirouDash,pack=toushirouAirDashReceipts.get(r);
 if(!pack||a.id!=="toushirou"||a.slot!=="p2"||a.active!=="dash"||!a.airDash||r.phase!=="brake"||r.frame!==a.frame)return null;
 const end=freeze({...r,phase:"hurt",events:freeze([event("dash-hurt",r.frame,a,2)])});toushirouAirDashReceipts.set(end,pack);return end;
}
export function stepToushirouAirDash(e,a,b,input,c){
 const pack=e?.dash;
 if(!isOriginalArcadeCandidateDash(pack,"toushirou")||!isOriginalAirDashClip(e.toushirouAirDashClip)||c.mode!==40||c.stage!==XIANSHI_STAGE||a.id!=="toushirou"||a.slot!=="p2"||a.actorSymbol!==612||!a.alive||!Number.isFinite(a.energy))return null;
 if(a.active==="dash"?(!a.airDash||toushirouAirDashReceipts.get(a.toushirouDash)!==pack||a.toushirouDash.frame!==a.frame):(!hasToushirouAirDashGrant(a.move)||input.up||input.skill||input.super))return null;
 const n=stepDash(a,b,input,c,{seat:2,cross:true,airOnly:true},{seat:2,entry:36,launch:37,stop:45,idle:48,fallFrom:48,speed:8,multiplier:3});
 if(!n)return null;toushirouAirDashReceipts.set(n.dash,pack);return {...n.actor,toushirouDash:n.dash};
}
// #618 original ground L and F203–210 J3 branch. The shared clock owns
// old-velocity payment, stage clamping, energy, cross and the true F32 brake.
const kenshinFloorDashRecords=new WeakMap(),kenshinBishaGrants=freeze(["normal","up","super"]);
export const isKenshinFloorDashReceipt=(entry,r)=>!!entry&&kenshinFloorDashRecords.get(r)===entry;
export const hasKenshinFloorDashBishaGrant=(entry,a)=>a?.id==="kenshin"&&a.slot==="p2"&&a.active==="dash"&&!a.airDash&&a.grounded&&!a.inAir&&isKenshinFloorDashReceipt(entry,a.kenshinFloorDash)&&a.frame===a.kenshinFloorDash.frame&&a.frame>=29&&a.frame<32&&a.isDashing===true;
export function stepKenshinFloorDash(entry,a,b,i,c){
 const art=entry?.dash,p={seat:2,entry:27,cue:28,launch:29,stop:32,idle:38,speed:12,multiplier:4.5},opts={seat:2,cross:true,candidateGround:true,airOnly:false};
 if(!isOriginalArcadeCandidateDash(art,"kenshin")||art.first!==27||art.dustFrame!==28||art.launch!==29||art.brake!==32||art.idle!==38||art.rawSpeed!==54||c.mode!==40||c.stage!==XIANSHI_STAGE||a?.id!=="kenshin"||a.actorSymbol!==618||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy)||a.energy<0)return null;
 let n,from=a.kenshinFloorDash?.from;
 if(a.active==="dash"){
  if(a.airDash||!isKenshinFloorDashReceipt(entry,a.kenshinFloorDash)||a.kenshinFloorDash.frame!==a.frame)return null;
  n=stepDash(a,b,i,c,opts,p);
 }else{
  if(c.actionEnabled===false||!i.dash||i.down||i.assist||a.inAir||!a.grounded||a.hitGap||a.dashUsed||!canSpend(a,20))return null;
  const j3=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&a.actionLabel==="砍3"&&hasKenshinJ3UpUGrant(a.candidateJ,entry.kenshinChain);
  if(j3){
   from=a.frame;
   const old=advanceStockWalkPosition(resolveXianshiStage({...a,isFighter:true},{camera:stageCamera(c.camera)}));if(old.inAir)return null;
   const v={...old,facing:direction(a,i),active:"dash",pose:"dash",frame:p.entry,candidateJ:null,ichigoJSource:null,actionLabel:"瞬步",actionState:15,airDash:false,dashUsed:true,vecX:0,vecY:0,dampingX:0,dampingY:0,gravityEnabled:false,isApplyG:false,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,attackEvent:null,dashCrossProof:true,...spend(a,20)};
   n=advanceTimeline(v,c,[event("dash-enter",p.entry,v,2)],p);
  }else{
   if(a.active!=="move"||a.move?.jumpState||!["idle","walk"].includes(a.pose)||a.actionState!==0||i.skill||i.super||i.attack&&!i.jump)return null;
   from=a.pose;n=stepDash(a,b,{...i,up:false,jump:false,attack:false},c,opts,p);
  }
 }
 if(!n)return null;
 const f=n.dash.frame,r=freeze({...n.dash,from,phase:f<29?"startup":n.dash.phase,bishaGrants:f>=29&&f<32?kenshinBishaGrants:empty});
 kenshinFloorDashRecords.delete(a.kenshinFloorDash);kenshinFloorDashRecords.set(r,entry);
 return {...n.actor,airDash:false,dashUsed:!!i.dash,kenshinFloorDash:r};
}
// #618 全动作_1 F28 has a separate dust cue before the F29 velocity.
const kenshinAirDashReceipts=new WeakMap();
export const isKenshinAirDashReceipt=(r,e)=>!!e&&kenshinAirDashReceipts.get(r)===e;
export function stepKenshinAirDash(e,a,b,input,c){
 const p=e?.dash;
 if(!isOriginalArcadeCandidateDash(p,"kenshin")||!isOriginalAirDashClip(e.kenshinAirDashClip)||c.mode!==40||c.stage!==XIANSHI_STAGE||
    a.id!=="kenshin"||a.actorSymbol!==618||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy))return null;
 if(a.active==="dash"?(!a.airDash||!isKenshinAirDashReceipt(a.kenshinDash,e)||a.kenshinDash.frame!==a.frame):
    (a.active!=="move"||!hasKenshinAirDashGrant(a.move)||a.frame!==a.move.actor.frame||input.skill))return null;
 const n=stepDash(a,b,input,c,{seat:2,cross:true,airOnly:true},{
  seat:2,entry:p.first,cue:p.dustFrame,launch:p.launch,stop:p.brake,idle:p.idle,fallFrom:p.idle,speed:p.rawSpeed,multiplier:1,deferLanding:true});
 if(!n)return null;
 kenshinAirDashReceipts.set(n.dash,e);
 return {...n.actor,kenshinDash:n.dash};
}
// Ordinary #500 F25–40: F26 effect (no shadow), F28 dash(3), F35 dashStop().
const gaaraAirDashReceipts=new WeakMap();
export const isGaaraAirDashReceipt=(pack,r)=>!!pack&&gaaraAirDashReceipts.get(r)===pack;
export function isGaaraAirDashBrake(pack,a){
 const r=a?.gaaraDash;
 return a?.id==="gaara"&&a.actorSymbol===500&&a.slot==="p2"&&a.active==="dash"&&a.airDash===true&&
   isGaaraAirDashReceipt(pack,r)&&r.frame===a.frame&&r.phase==="brake"&&a.frame>=pack.brake&&a.frame<pack.idle;
}
export function interruptGaaraAirDash(pack,a){
 if(!isGaaraAirDashBrake(pack,a))return null;
 const prior=a.gaaraDash,r=freeze({...prior,phase:"hurt",events:freeze([event("dash-hurt",a.frame,a,2)])});
 gaaraAirDashReceipts.delete(prior);gaaraAirDashReceipts.set(r,pack);return r;
}
export function stepGaaraAirDash(entry,a,b,input,c){
 const p=entry?.dash;
 if(!isOriginalArcadeCandidateDash(p,"gaara")||p.offset!==null||!isOriginalAirDashClip(entry.gaaraAirDashClip)||c.mode!==40||c.stage!==XIANSHI_STAGE||
   entry.id!=="gaara"||a.id!=="gaara"||a.actorSymbol!==500||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy))return null;
 if(a.active==="dash"?(!a.airDash||!isGaaraAirDashReceipt(p,a.gaaraDash)||a.gaaraDash.frame!==a.frame):
   (a.active!=="move"||!a.inAir||a.grounded||a.move?.actor.frame!==a.frame||a.move.actor.facing!==a.facing||!hasGaaraAirDashGrant(a.move)||input.skill||input.super))return null;
 const n=stepDash(a,b,input,c,{seat:2,cross:true,airOnly:true},{seat:2,entry:p.first,cue:p.cue,launch:p.launch,stop:p.brake,idle:p.idle,fallFrom:p.idle,speed:STOCK_WALK_PROFILES.gaara.speed,multiplier:3,deferLanding:true});
 if(!n)return null;gaaraAirDashReceipts.set(n.dash,p);return {...n.actor,gaaraDash:n.dash};
}
// Original ordinary #539 F26–40; F29 dash(5) and effect.dash coincide.
// The original three Bisha declarations belong to that live receipt;
// their attacks/individual admission rules remain outside this slice.
const nejiAirDashReceipts=new WeakMap(),nejiBishaGrants=freeze(["normal","up","super"]);
export const isNejiAirDashReceipt=(pack,r)=>!!pack&&nejiAirDashReceipts.get(r)===pack;
// Ghost admission ends a live air dash without inventing a hurt event or cue.
export function retireNejiAirDashReceipt(pack,a){
 return a?.id==="neji"&&a.actorSymbol===539&&a.slot==="p2"&&a.active==="dash"&&a.airDash===true&&isNejiAirDashReceipt(pack,a.nejiDash)&&a.nejiDash.frame===a.frame&&nejiAirDashReceipts.delete(a.nejiDash);
}
export function isNejiAirDashBrake(pack,a){
 const r=a?.nejiDash;
 return a?.id==="neji"&&a.actorSymbol===539&&a.slot==="p2"&&a.active==="dash"&&a.airDash===true&&
  isNejiAirDashReceipt(pack,r)&&r.frame===a.frame&&r.phase==="brake"&&a.frame>=35&&a.frame<pack.idle&&!!pack.body(a);
}
export function interruptNejiAirDash(pack,a){
 if(!isNejiAirDashBrake(pack,a))return null;
 const prior=a.nejiDash,r=freeze({...prior,phase:"hurt",bishaGrants:empty,events:freeze([event("dash-hurt",a.frame,a,2)])});
 nejiAirDashReceipts.delete(prior);nejiAirDashReceipts.set(r,pack);return r;
}
export function hasNejiAirDashBishaGrant(pack,a,kind){
 const r=a?.nejiDash;return a?.id==="neji"&&a.actorSymbol===539&&a.slot==="p2"&&a.active==="dash"&&a.airDash===true&&
  isNejiAirDashReceipt(pack,r)&&r.frame===a.frame&&r.bishaGrants.includes(kind);
}
export function stepNejiAirDash(entry,a,b,input,c){
 const p=entry?.dash;
 if(!isOriginalArcadeCandidateDash(p,"neji")||p.offset!==null||!isOriginalAirDashClip(entry.nejiAirDashClip)||c.mode!==40||c.stage!==XIANSHI_STAGE||
   entry.id!=="neji"||a.id!=="neji"||a.actorSymbol!==539||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy)||a.energy<0)return null;
 const continuing=a.active==="dash";
 if(continuing?(!a.airDash||!isNejiAirDashReceipt(p,a.nejiDash)||a.nejiDash.frame!==a.frame):
   (a.active!=="move"||!a.inAir||a.grounded||a.move?.actor.frame!==a.frame||a.move.actor.facing!==a.facing||!hasNejiAirDashGrant(a.move)||input.skill||input.super))return null;
 const n=stepDash(a,b,input,c,{seat:2,cross:true,airOnly:true},{seat:2,entry:p.first,cue:p.launch,launch:p.launch,stop:p.brake,idle:p.idle,fallFrom:p.idle,speed:STOCK_WALK_PROFILES.neji.speed,multiplier:5,deferLanding:true});
 if(!n)return null;
 const r=freeze({...n.dash,bishaGrants:n.dash.frame>=p.launch&&n.dash.frame<p.brake?nejiBishaGrants:empty});
 if(continuing)nejiAirDashReceipts.delete(a.nejiDash);else retireNejiAirMovementReceipt(a.move);
 nejiAirDashReceipts.set(r,p);return {...n.actor,nejiDash:r};
}
// Ordinary #640 F30–40 uses dash(3), with no stopMove at F38.
// doDashAir spends 30 and all remaining jumps without a new direction poll.
const byakuyaDashReceipts=new WeakMap();
export const isByakuyaAirDashReceipt=(pack,r)=>!!pack&&byakuyaDashReceipts.get(r)===pack;
export const hasByakuyaAirDashReceipt=r=>byakuyaDashReceipts.has(r);
export const isByakuyaAirDashBrake=(pack,a)=>a?.id==="byakuya"&&a.slot==="p2"&&a.active==="dash"&&a.airDash&&
 isByakuyaAirDashReceipt(pack,a.byakuyaDash)&&a.byakuyaDash.frame===a.frame&&a.byakuyaDash.phase==="brake";
export function stepByakuyaAirDash(e,a,b,input,c){
 const p=e?.dash;
 if(!isOriginalArcadeCandidateDash(p,"byakuya")||!isOriginalAirDashClip(e.byakuyaAirDashClip)||c.mode!==40||c.stage!==XIANSHI_STAGE||
   a.id!=="byakuya"||a.actorSymbol!==640||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy))return null;
 if(a.active==="dash"?(!a.airDash||!isByakuyaAirDashReceipt(p,a.byakuyaDash)||a.byakuyaDash.frame!==a.frame):
   (a.active!=="move"||!hasByakuyaAirDashGrant(a.move)||input.up||input.skill||input.super))return null;
 const n=stepDash(a,b,input,c,{seat:2,cross:true,airOnly:true},{seat:2,entry:p.first,launch:p.launch,stop:p.brake,idle:p.idle,fallFrom:p.idle,speed:10,multiplier:3});
 if(!n)return null;byakuyaDashReceipts.set(n.dash,p);return {...n.actor,byakuyaDash:n.dash};
}
// Ordinary #505 F26/27/36/40. Same signed generic aerial dash rule;
// F36 dashStop alone applies half of the raw 17.5, not stopMove().
const juggoDashReceipts=new WeakMap();
export const isJuggoAirDashReceipt=(pack,r)=>!!pack&&juggoDashReceipts.get(r)===pack;
export const hasJuggoAirDashReceipt=r=>juggoDashReceipts.has(r);
export const isJuggoAirDashBrake=(pack,a)=>a?.id==="juggo"&&a.slot==="p2"&&a.active==="dash"&&a.airDash===true&&
 isJuggoAirDashReceipt(pack,a.juggoDash)&&a.juggoDash.frame===a.frame&&a.juggoDash.phase==="brake";
export function interruptJuggoAirDash(pack,a){
 if(!isJuggoAirDashBrake(pack,a))return null;
 const r=freeze({...a.juggoDash,phase:"hurt",events:freeze([event("dash-hurt",a.frame,a,2)])});juggoDashReceipts.set(r,pack);return r;
}
export function stepJuggoAirDash(e,a,b,input,c){
 const p=e?.dash;
 if(!isOriginalArcadeCandidateDash(p,"juggo")||!isOriginalAirDashClip(e.juggoAirDashClip)||c.mode!==40||c.stage!==XIANSHI_STAGE||
   a.id!=="juggo"||a.actorSymbol!==505||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy))return null;
 if(a.active==="dash"?(!a.airDash||!isJuggoAirDashReceipt(p,a.juggoDash)||a.juggoDash.frame!==a.frame):
   (a.active!=="move"||!hasJuggoAirDashGrant(a.move)||input.skill))return null;
 const n=stepDash(a,b,input,c,{seat:2,cross:true,airOnly:true},{seat:2,entry:p.first,launch:p.launch,stop:p.brake,idle:p.idle,fallFrom:p.idle,speed:7,multiplier:2.5});
 if(!n)return null;juggoDashReceipts.set(n.dash,p);return {...n.actor,juggoDash:n.dash};
}
// #566 F27 dash(3) + dash_air only (no shadow), F34 dashStop() THEN
// stopMove() -> setVelocity(0,0) resets even the newly computed damping.
const itachiDashReceipts=new WeakMap();
export const hasItachiAirDashReceipt=r=>itachiDashReceipts.has(r);
export const isItachiAirDashReceipt=(pack,r)=>!!pack&&itachiDashReceipts.get(r)===pack;
export const isItachiAirDashBrake=(pack,a)=>a?.id==="itachi"&&a.slot==="p2"&&a.active==="dash"&&a.airDash===true&&
 isItachiAirDashReceipt(pack,a.itachiDash)&&a.itachiDash.frame===a.frame&&a.itachiDash.phase==="brake";
export function interruptItachiAirDash(pack,a){
 if(!isItachiAirDashBrake(pack,a))return null;
 const r=freeze({...a.itachiDash,phase:"hurt",events:freeze([event("dash-hurt",a.frame,a,2)])});itachiDashReceipts.set(r,pack);return r;
}
export function stepItachiAirDash(e,a,b,input,c){
 const p=e?.dash;
 if(!isOriginalArcadeCandidateDash(p,"itachi")||!isOriginalAirDashClip(e.itachiAirDashClip)||c.mode!==40||c.stage!==XIANSHI_STAGE||
   a.id!=="itachi"||a.actorSymbol!==566||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy))return null;
 if(a.active==="dash"?(!a.airDash||!isItachiAirDashReceipt(p,a.itachiDash)||a.itachiDash.frame!==a.frame):
   (!hasItachiAirDashGrant(a.move)||input.up||input.skill||input.super))return null;
 const n=stepDash(a,b,input,c,{seat:2,cross:true,airOnly:true},{seat:2,entry:p.first,launch:p.launch,stop:p.brake,idle:p.idle,fallFrom:p.idle,speed:10,multiplier:3});
 if(!n)return null;itachiDashReceipts.set(n.dash,p);
 return {...n.actor,...(n.dash.frame===p.brake?{vecX:0,dampingX:0}:{}),itachiDash:n.dash};
}
// Ordinary #612 ground dash: signed F37 raw 8*3; F45 clears its grants.
const toushirouGroundDashReceipts=new WeakMap();
export const isToushirouGroundDashReceipt=r=>toushirouGroundDashReceipts.has(r);
export function hasToushirouGroundDashBishaGrant(a){
 const r=a?.toushirouDash;
 return a?.id==="toushirou"&&a.actorSymbol===612&&a.slot==="p2"&&a.active==="dash"&&!a.airDash&&a.grounded&&!a.inAir&&isToushirouGroundDashReceipt(r)&&r.frame===a.frame&&r.phase==="motion"&&a.frame>=37&&a.frame<45;
}
function endToushirouGroundDash(a,phase){
 const r=a?.toushirouDash,p=toushirouGroundDashReceipts.get(r);
 if(!p||a.id!=="toushirou"||a.slot!=="p2"||a.active!=="dash"||a.airDash||r.frame!==a.frame)return null;
 const end=freeze({...r,phase,events:freeze([event("dash-"+phase,r.frame,a,2)])});toushirouGroundDashReceipts.set(end,p);return end;
}
export const cancelToushirouGroundDash=a=>hasToushirouGroundDashBishaGrant(a)?endToushirouGroundDash(a,"cancel"):null;
export const interruptToushirouGroundDash=a=>a?.toushirouDash?.phase==="brake"?endToushirouGroundDash(a,"hurt"):null;
export function stepToushirouGroundDash(entry,a,b,i,c){
 const art=entry?.dash,p={seat:2,entry:36,launch:37,stop:45,idle:48,speed:8,multiplier:3},opts={seat:2,cross:true,candidateGround:true,airOnly:false};
 if(!isOriginalArcadeCandidateDash(art,"toushirou")||c.mode!==40||c.stage!==XIANSHI_STAGE||a.id!=="toushirou"||a.actorSymbol!==612||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy))return null;
 let r;
 if(a.active==="dash"){
  if(a.airDash||toushirouGroundDashReceipts.get(a.toushirouDash)!==art||a.toushirouDash.frame!==a.frame)return null;
  r=stepDash(a,b,i,c,opts,p);
 }else{
  if(c.actionEnabled===false||!i.dash||i.up||i.down||i.jump||i.attack||i.assist||i.skill||i.super||a.inAir||!a.grounded)return null;
  // K wind-up is not a ground stand, even before its physical air flag sets.
  // Do not let generic stepDash admit it without #612's own air grant.
  if(a.active!=="candidate-j"&&(a.active!=="move"||a.move?.jumpState||!["idle","walk"].includes(a.pose)))return null;
  // GameCtrl checks renderAnimate before renderGameSprite polls doDash.
  // Tick old stamina once; the newly selected F36 may not consume that animation.
  const startContext={...c,animation:false};
  if(c.animation)a=stepStockGuardEnergyAnimation(a);
  if(a.active==="candidate-j"){
   if(a.frame!==a.candidateJ?.frame||!hasToushirouChainGrant(a.candidateJ,"瞬步")||a.dashUsed||!canSpend(a,20))return null;
   const old=advanceStockWalkPosition(resolveXianshiStage({...a,isFighter:true},{camera:stageCamera(c.camera)})),v={...old,facing:direction(a,i),active:"dash",pose:"dash",frame:36,candidateJ:null,actionLabel:"瞬步",actionState:15,airDash:false,dashUsed:true,
    vecX:0,vecY:0,dampingX:0,dampingY:0,gravityEnabled:false,isApplyG:false,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,attackEvent:null,dashCrossProof:true,...spend(a,20)};
   r=advanceTimeline(v,startContext,[event("dash-enter",36,v,2)],p);
  }else r=stepDash(a,b,i,startContext,opts,p);
 }
 if(!r)return null;toushirouGroundDashReceipts.set(r.dash,art);return {...r.actor,airDash:false,toushirouDash:r.dash};
}
// #561 F26–39: F27 authored #46 (no common dust/ghost sound), F30 dash(3),
// F36 dashStop clears grants. Ground costs 20; the same signed ordinary
// clip in the air costs 30, clears jumps, and leaves original air-hit allowance.
const konanGroundDashReceipts=new WeakMap(),konanBishaGrants=freeze(["normal","up","super"]);
export const isKonanGroundDashReceipt=(pack,d)=>!!pack&&konanGroundDashReceipts.get(d)===pack;
export function retireKonanBishaDashReceipt(pack,a){
 return a?.id==="konan"&&a.actorSymbol===561&&a.slot==="p2"&&a.active==="dash"&&!a.airDash&&isKonanGroundDashReceipt(pack,a.konanDash)&&a.konanDash.frame===a.frame&&konanGroundDashReceipts.delete(a.konanDash);
}
export function retireKonanAirDashReceipt(pack,a){
 return a?.id==="konan"&&a.actorSymbol===561&&a.slot==="p2"&&a.active==="dash"&&a.airDash===true&&isKonanGroundDashReceipt(pack,a.konanDash)&&a.konanDash.frame===a.frame&&konanGroundDashReceipts.delete(a.konanDash);
}
export function stepKonanGroundDash(entry,a,b,i,c){
 const art=entry?.dash,p={seat:2,entry:26,cue:27,launch:30,stop:36,idle:40,fallFrom:40,speed:STOCK_WALK_PROFILES.konan.speed,multiplier:3,deferLanding:true},opts={seat:2,cross:true,candidateGround:true,airOnly:false};
 if(!isOriginalArcadeCandidateDash(art,"konan")||art.offset!==null||c.mode!==40||c.stage!==XIANSHI_STAGE||entry.id!=="konan"||a.id!=="konan"||a.actorSymbol!==561||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy)||a.energy<0)return null;
 let n,from=a.konanDash?.from;
 if(a.active==="dash"){
  if(!isKonanGroundDashReceipt(art,a.konanDash)||a.konanDash.frame!==a.frame||a.frame>=p.idle||Boolean(a.airDash)!==Boolean(a.konanDash.air))return null;
  n=stepDash(a,b,i,c,{...opts,airOnly:a.airDash===true},p);
 }else if(a.inAir){
  // Native W+L polls the ordinary dash before the ghost. When ghost
  // admission fails, retain the original ordinary payment and facing.
  if(a.active!=="move"||a.grounded||c.worldRan===false||a.dashUsed||i.down||i.skill||i.super||a.move?.actor.frame!==a.frame||a.move.actor.facing!==a.facing||!hasKonanAirDashGrant(a.move))return null;
  n=stepDash(a,b,i,c,{...opts,airOnly:true},p);if(!n||!consumeKonanAirDashGrant(a.move))return null;
  from="jump";
 }else{
  if(c.actionEnabled===false||!i.dash||i.down||i.assist||a.inAir||!a.grounded||a.hitGap||a.dashUsed||!canSpend(a,20))return null;
  // Source floor handler checks L before movement or K; neutral J precedes L.
  const input={...i,up:false,jump:false,attack:false};
  if(a.active==="candidate-j"){
   if(a.frame!==a.candidateJ?.frame||!hasKonanFirstJDashGrant(a.candidateJ)||i.attack&&!i.up&&!i.jump)return null;
   from="砍1";
   const old=advanceStockWalkPosition(resolveXianshiStage({...a,isFighter:true},{camera:stageCamera(c.camera)})),v={...old,facing:direction(a,i),active:"dash",pose:"dash",frame:p.entry,candidateJ:null,actionLabel:"瞬步",actionState:15,airDash:false,dashUsed:true,
    vecX:0,vecY:0,dampingX:0,dampingY:0,gravityEnabled:false,isApplyG:false,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,attackEvent:null,dashCrossProof:true,...spend(a,20)};
   n=advanceTimeline(v,c,[event("dash-enter",p.entry,v,2)],p);
  }else{
   if(a.active!=="move"||a.move?.jumpState||!["idle","walk"].includes(a.pose)||a.actionState!==0||i.skill||i.super||i.attack&&(i.up||!i.jump))return null;
   from=a.pose;n=stepDash(a,b,input,c,opts,p);
  }
 }
 if(!n)return null;
 const r=freeze({...n.dash,from,air:from==="jump",bishaGrants:n.dash.frame>=p.launch&&n.dash.frame<p.stop?konanBishaGrants:empty});
 konanGroundDashReceipts.delete(a.konanDash);konanGroundDashReceipts.set(r,art);
 return {...n.actor,airDash:n.actor.airDash===true,dashUsed:!!i.dash,konanDash:r};
}
const renjiAirProfile=freeze({seat:2,entry:31,launch:32,stop:43,idle:46,speed:STOCK_WALK_PROFILES.renji.speed,multiplier:2.3});
const birth=seat=>seat===1?XIANSHI_STAGE.p1pos:XIANSHI_STAGE.p2pos;
const near=(a,b)=>Math.abs(a-b)<1e-8;
const mainFloor=a=>a.alive===true&&a.grounded===true&&a.y===XIANSHI_STAGE.playerBottom&&
  a.vecY===0&&!a.isTouchSide&&!a.platformContact;
const warmAnchor=(a,seat,x=birth(seat).x)=>a.slot===`p${seat}`&&(x===null||near(a.x,x))&&mainFloor(a)&&
  a.active==="move"&&a.pose==="idle"&&a.frame===1&&a.cachedBodyFrame===1&&a.actionState===0&&a.vecX===0&&
  !a.move?.jumpState&&!a.hitGap;
const direction=(actor,sample)=>Number(sample.right===true)-Number(sample.left===true)||actor.facing;
const event=(type,frame,a,seat)=>freeze({type,frame,x:a.x,y:a.y,facing:a.facing,seat,...(a.airDash?{airborne:true}:{})});
const phase=(frame,p)=>frame===p.entry?"startup":frame<p.stop?"motion":frame<p.idle?"brake":"idle";
const stageCamera=c=>({zoom:c.zoom,autoZoomMin:1,screenRect:c.targetRect});

// FighterMain.hasEnergy(cost,true) permits one overdraft, not a cooldown lock.
// A balance of exactly zero after paying is not an overdraft.
function canSpend(actor,cost){return actor.energy>=cost||!actor.energyOverLoad;}
function spend(actor,cost){
  const balance=actor.energy-cost;
  return {energy:Math.max(0,balance),energyOverLoad:actor.energyOverLoad||balance<0,energyCooldown:24};
}

function result(actor,d,events=empty){
  return freeze({actor,dash:freeze({seat:d.seat,fighter:actor.id,frame:d.frame,phase:d.phase,
    events:events===empty?empty:freeze(events)})});
}

function advanceTimeline(a,context,events,p){
  if(!context.animation)return result(a,{seat:p.seat,frame:a.frame,phase:phase(a.frame,p)},events);
  // renderEnergy precedes the fighter timeline (including F49 idle).
  a=stepStockGuardEnergyAnimation(a);
  const frame=a.frame+1;
  const cachedBodyFrame=a.dashCrossProof?frame:null;
  if(frame===p.cue&&p.cue!==p.launch)events.push(event("dash-effect",frame,a,p.seat));
  if(frame===p.launch){
    a={...a,frame,cachedBodyFrame,vecX:a.facing*p.speed*(p.multiplier??2.5),dampingX:0,
      isDashing:true,isCross:true,canBeHit:false,isAllowBeHit:false,gravityEnabled:false,isApplyG:false};
    events.push(event("dash-launch",frame,a,p.seat));
  }else if(frame===p.stop){
    a={...a,frame,cachedBodyFrame,dampingX:Math.abs(a.vecX)*.5,actionState:0,
      isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true};
    events.push(event("dash-stop",frame,a,p.seat));
  }else if(frame===p.idle&&a.airDash){
    const physics={...a.move.jumpState,x:a.x,y:a.y,inAir:a.inAir,isTouchBottom:a.isTouchBottom,
      platformContact:a.platformContact, isTouchSide:a.isTouchSide,facing:a.facing};
    const move=resumeJumpAfterDash(a.move,physics,context.tick,p.fallFrom,p.deferLanding===true);
    events.push(event("dash-idle",frame,a,p.seat));
    a={...a,...move.actor,move,airDash:false,active:"move",actionState:0,actionLabel:"落",
      cachedBodyFrame:move.actor.frame,grounded:!move.actor.inAir,isDashing:false,isCross:false,
      canBeHit:true,isAllowBeHit:true,isApplyG:true,gravityEnabled:true,attackEvent:null};
  }else if(frame===p.idle){
    // F49 executes idle and returns actual rendered F1 in this same wall.
    // Build the walk/K projection at the current physical anchor, never birth.
    const idle={...createStockWalk(a.id,{x:a.x,y:a.y,facing:a.facing}),idleFacingTicks:1};
    a={...a,...idle,active:"move",move:createJumpPreviewState(idle),cachedBodyFrame:1,idleFrame:3,
      actionState:0,actionLabel:"站立",grounded:true,isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,
      gravityEnabled:true,isApplyG:true,dampingX:0,dampingY:0,justDefenseFrames:6,attackEvent:null};
    events.push(event("dash-idle",frame,a,p.seat));
  }else a={...a,frame,cachedBodyFrame};
  return result(a,{seat:p.seat,frame,phase:phase(frame,p)},events);
}

/** Use only through an authenticated training owner (or explicit unsigned
 * kernel fixture). Null returns control to the original local actor. */
export function stepStockGroundDash(actor,opponent,sample,context,{seat,cross=false,airOnly=false}={}){
  return stepDash(actor,opponent,sample,context,{seat,cross,airOnly},actor.id==="renji"&&airOnly?renjiAirProfile:STOCK_GROUND_DASH[actor.id]);
}
// Original #437 aerial instant step spends the remaining jump, not a ground dash.
const ikkakuAirDashReceipts=new WeakSet();
export const isIkkakuAirDashReceipt=r=>ikkakuAirDashReceipts.has(r);
export function interruptIkkakuAirDash(a){
 const r=a.ikkakuDashReceipt;
 if(!isIkkakuAirDashReceipt(r)||a.id!=="ikkaku"||a.slot!=="p2"||a.active!=="dash"||!a.airDash||r.phase!=="brake"||r.frame!==a.frame)return null;
 const end=freeze({...r,phase:"hurt",events:freeze([event("dash-hurt",r.frame,a,2)])});ikkakuAirDashReceipts.add(end);return end;
}
export function stepIkkakuAirDash(entry,a,b,input,c){
 const pack=entry?.dash;
 if(!isOriginalArcadeCandidateDash(pack,"ikkaku")||!isOriginalAirDashClip(entry.ikkakuAirDashClip)||
    c.mode!==40||c.stage!==XIANSHI_STAGE||a.id!=="ikkaku"||a.actorSymbol!=null&&a.actorSymbol!==437||
    a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy)||
    a.active==="dash"&&(!a.airDash||!isIkkakuAirDashReceipt(a.ikkakuDashReceipt))||
    a.active!=="dash"&&(!hasIkkakuAirDashGrant(a.move)||input.skill||input.super||a.ikkakuAirSpent))return null;
 const n=stepDash(a,b,input,c,{seat:2,cross:true,airOnly:true},{seat:2,entry:27,launch:28,stop:38,idle:41,fallFrom:41,speed:11,multiplier:2.5});
 if(!n)return null;ikkakuAirDashReceipts.add(n.dash);return {...n.actor,ikkakuDashReceipt:n.dash};
}
// Ordinary #437 grounded 瞬步: source F28 grants all three ground Bisha
// actions, F38 clears those grants, F41 returns to original stand.
const ikkakuGroundDashReceipts=new WeakMap();
export const isIkkakuGroundDashReceipt=r=>ikkakuGroundDashReceipts.has(r);
export function hasIkkakuGroundDashBishaGrant(a){
 const r=a?.ikkakuDashReceipt;
 return a?.id==="ikkaku"&&a.slot==="p2"&&a.active==="dash"&&!a.airDash&&a.grounded&&!a.inAir&&
  isIkkakuGroundDashReceipt(r)&&r.frame===a.frame&&r.phase==="motion"&&a.frame>=28&&a.frame<38;
}
function endIkkakuGroundDash(a,phase){
 const r=a?.ikkakuDashReceipt,p=ikkakuGroundDashReceipts.get(r);
 if(!p||a.id!=="ikkaku"||a.slot!=="p2"||a.active!=="dash"||a.airDash||r.frame!==a.frame)return null;
 const end=freeze({...r,phase,events:freeze([event("dash-"+phase,r.frame,a,2)])});
 ikkakuGroundDashReceipts.set(end,p);return end;
}
export const cancelIkkakuGroundDash=a=>hasIkkakuGroundDashBishaGrant(a)?endIkkakuGroundDash(a,"cancel"):null;
export const interruptIkkakuGroundDash=a=>a?.ikkakuDashReceipt?.phase==="brake"?endIkkakuGroundDash(a,"hurt"):null;
export function stepIkkakuGroundDash(e,a,b,i,c){
 const art=e?.dash;
 if(!isOriginalArcadeCandidateDash(art,"ikkaku")||!e.ikkakuBishaDust?.read(0)||
    c.mode!==40||c.stage!==XIANSHI_STAGE||a.id!=="ikkaku"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==437||!a.alive||!Number.isFinite(a.energy))return null;
 const p={seat:2,entry:27,launch:28,stop:38,idle:41,speed:11,multiplier:2.5},opts={seat:2,cross:true,candidateGround:true,airOnly:false};
 let s;
 if(a.active==="dash"){
  if(a.airDash||ikkakuGroundDashReceipts.get(a.ikkakuDashReceipt)!==art||a.ikkakuDashReceipt.frame!==a.frame)return null;
  s=stepDash(a,b,i,c,opts,p);
 }else{
  if(!i.dash||i.up||i.down||i.jump||i.attack||i.assist||i.skill||i.super||c.actionEnabled===false||a.inAir||!a.grounded)return null;
  if(a.active==="candidate-j"){
   if(a.frame!==a.candidateJ?.frame||!hasIkkakuChainGrant(a.candidateJ,"dash")||a.dashUsed||!canSpend(a,20))return null;
   const old=advanceStockWalkPosition(resolveXianshiStage({...a,isFighter:true},{camera:stageCamera(c.camera)})),v={...old,facing:direction(a,i),active:"dash",pose:"dash",frame:p.entry,candidateJ:null,actionLabel:"瞬步",actionState:15,airDash:false,dashUsed:true,
    vecX:0,vecY:0,dampingX:0,dampingY:0,gravityEnabled:false,isApplyG:false,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,attackEvent:null,dashCrossProof:true,...spend(a,20)};
   s=advanceTimeline(v,c,[event("dash-enter",p.entry,v,2)],p);
  }else s=stepDash(a,b,i,c,opts,p);
 }
 if(!s)return null;ikkakuGroundDashReceipts.set(s.dash,art);return {...s.actor,airDash:false,ikkakuDashReceipt:s.dash};
}
// #696 warm main-floor opener only. Keep candidate authorization outside the
// generic kernel: an unsigned caller cannot select a Renji ground profile.
export function stepStockRenjiGroundDash(pack,actor,opponent,input,c){
  if(!isOriginalArcadeCandidateDash(pack,"renji")||actor.id!=="renji"||actor.actorSymbol!=null&&actor.actorSymbol!==696||c.mode!==40||c.stage!==XIANSHI_STAGE||actor.move?.jumpState)return null;
  const from=readRenjiGroundDashEntry(actor);
  return stepDash(actor,opponent,input,c,{seat:2,cross:true,airOnly:false,from},renjiAirProfile);
}
// Stage-aware reuse is confined to the authenticated original Naruto first
// Arcade mission; all existing shared callers retain their Xianshi default.
const arcadeNarutoDashReceipts=new WeakMap();
export function ownsStockArcadeNarutoDash(a,mission,map){
 const own=arcadeNarutoDashReceipts.get(a?.arcadeNarutoDash);
 return !!own&&own.mission===mission&&own.map===map&&a.arcadeNarutoDash.frame===a.frame;
}
export function stepStockArcadeNarutoGroundDash(a,b,input,c,{mission,map}={}){
 if(!isStockArcadeNarutoFirstStage(mission)||!isVerifiedOriginalMode40MuyecunPack(map)||
    c.mode!==20||c.arcadeMission!==mission||c.stage!==map.stage||a?.id!=="naruto"||a.slot!=="p2"||
    a.actorSymbol!=null&&a.actorSymbol!==737||b?.id!=="ichigo"||b.slot!=="p1"||
    a.alive!==true||!a.grounded||a.inAir||a.y!==map.stage.playerBottom||a.platformContact||
    !Number.isFinite(a.energy)||a.energy<0)return null;
 if(a.active==="dash"){
   if(!ownsStockArcadeNarutoDash(a,mission,map))return null;
 }else if(a.move?.jumpState||a.active!=="move"||!["idle","walk"].includes(a.pose)||a.cachedBodyFrame!==a.frame||
    !b.alive||!b.grounded||b.inAir||b.y!==a.y||b.platformContact)return null;
 const r=stepDash(a,b,input,c,{seat:2,cross:true,airOnly:false,candidateGround:true,stage:map.stage},STOCK_GROUND_DASH.naruto);
 if(!r)return null;
 arcadeNarutoDashReceipts.set(r.dash,{mission,map});
 return freeze({actor:{...r.actor,arcadeNarutoDash:r.actor.active==="dash"?r.dash:null},dash:r.dash});
}
function stepDash(actor,opponent,sample,context,{seat,cross,airOnly,from=null,candidateGround=false,stage=XIANSHI_STAGE},p){
  const nearProof=cross===true;
  if(!p||p.seat!==seat||actor.slot!==`p${seat}`)return null;
  if(actor.active==="dash"){
    // Stage resolution and spending the OLD vector precede damping and the
    // new frame script. Until the stop frame damping is exactly zero.
    const fixed=resolveXianshiStage({...actor,isFighter:true},{stage,camera:stageCamera(context.camera)});
    const moved=advanceStockWalkPosition(fixed);
    const vecX=Math.sign(moved.vecX)*Math.max(0,Math.abs(moved.vecX)-moved.dampingX);
    const step=advanceTimeline({...moved,vecX,grounded:!moved.inAir,swingFrame:null},context,[],p);
    if(!nearProof)return step;
    const camera=context.camera;
    const wallStep=freeze({clampedX:fixed.x,touched:fixed.isTouchSide===true,zoom:camera.zoom,
      viewLeft:camera.targetRect.x,viewWidth:camera.targetRect.width});
    return freeze({actor:step.actor,dash:freeze({...step.dash,wallStep})});
  }
  // Source renderJumpAnimate enables the same 瞬步 timeline as the ground action.
  // The world spends the previous jump velocity before doDashAir zeroes it.
  const jump=actor.move?.jumpState;
  if(actor.active==="move"&&jump?.horizontalAirGrant&&jump.jumpTimes>0&&
      // K precedes L only when the air-jump grant is already open.
      context.actionEnabled!==false&&sample.dash&&!sample.down&&!(sample.jump&&jump.jumpGranted)&&!sample.attack&&!sample.assist&&
      canSpend(actor,30)){
    const physics=stepStockJumpPhysics({...jump,x:actor.x,y:actor.y},{stage,camera:stageCamera(context.camera),speedPlus:context.speedPlus??.5,actorSpeedPlus:context.speedPlus??.5});
    if(physics.inAir){
      const a={...actor,x:physics.x,y:physics.y,inAir:true,grounded:false,isTouchBottom:false,
        platformContact:physics.platformContact,isTouchSide:physics.isTouchSide,airDash:true,
        move:{...actor.move,jumpState:{...physics,jumpTimes:0}},active:"dash",pose:"dash",
        frame:p.entry,cachedBodyFrame:null,actionState:15,actionLabel:"瞬步",attackEvent:null,swingFrame:null,
        vecX:0,vecY:0,dampingX:0,dampingY:0,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,
        gravityEnabled:false,isApplyG:false,...spend(actor,30),dashCrossProof:airOnly};
      return advanceTimeline(a,context,[event("dash-enter",p.entry,a,seat)],p);
    }
  }
  if(airOnly||actor.dashUsed||context.actionEnabled===false||sample.dash!==true||sample.down||sample.up||
     sample.attack||sample.jump||sample.assist||!canSpend(actor,20)||
     !(candidateGround?actor.active==="move"&&["idle","walk"].includes(actor.pose)&&actor.grounded&&!actor.inAir&&actor.actionState===0&&!actor.hitGap:from?mainFloor(actor)&&!actor.hitGap:warmAnchor(actor,seat,null))||!candidateGround&&!warmAnchor(opponent,3-seat,nearProof?null:undefined)||
     (nearProof&&(seat!==2||opponent.id!=="ichigo")))return null;
  // Signed walk/attack cancels pay the previous velocity once before
  // doAction zeroes both axes. Ordinary warmed stand has no old vector.
  const prior=from||candidateGround?advanceStockWalkPosition(resolveXianshiStage({...actor,isFighter:true},{stage,camera:stageCamera(context.camera)})):actor;
  const a={...prior,...(from?{candidateJ:null,renjiDirectionJ:null,renjiGroundU:null,renjiDashFrom:from}:actor.id==="renji"?{renjiDashFrom:"stand"}:{}),active:"dash",pose:"dash",frame:p.entry,cachedBodyFrame:null,
    facing:direction(actor,sample),actionState:15,actionLabel:"瞬步",attackEvent:null,swingFrame:null,
    vecX:0,vecY:0,dampingX:0,dampingY:0,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,
    gravityEnabled:false,isApplyG:false,...spend(actor,20),dashUsed:true,dashCrossProof:nearProof||candidateGround};
  return advanceTimeline(a,context,[event("dash-enter",p.entry,a,seat)],p);
}

// #503 F24 only calls EffectCtrler.dash; F26 applies 10*5; it never calls shadow().
const kenpachiSteps=new WeakMap();
export const isKenpachiDashReceipt=(r,e)=>!!r&&kenpachiSteps.get(r)===e&&!!e;
export function stepKenpachiDash(e,a,b,i,c){
 const k=e?.dash;
 if(!isOriginalArcadeCandidateDash(k,"kenpachi")||!isOriginalAirDashClip(e.kenpachiAirDashFx)||c.mode!==40||c.stage!==XIANSHI_STAGE||a.id!=="kenpachi"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==503||!a.alive||!Number.isFinite(a.energy))return null;
 const p={seat:2,entry:k.first,cue:k.cue,launch:k.launch,stop:k.brake,idle:k.idle,fallFrom:k.idle,speed:10,multiplier:5},opts={seat:2,cross:true,candidateGround:true,airOnly:a.inAir};
 let s;
 if(a.active==="dash"){
  if(!isKenpachiDashReceipt(a.kenpachiDash,e))return null;
  s=stepDash(a,b,i,c,{...opts,airOnly:a.airDash===true},p);
 }else{
  if(!i.dash||i.up||i.down||i.jump||i.attack||i.assist||i.skill||i.super||c.actionEnabled===false)return null;
  if(a.inAir&&(!hasKenpachiAirDashGrant(a.move)||a.kenpachiAirSpent))return null;
  if(a.active==="candidate-j"){
   if(a.frame!==a.candidateJ?.frame||a.facing!==a.candidateJ.facing||!hasKenpachiGroundChainGrant(a.candidateJ,"dash")||a.dashUsed||!a.grounded||a.inAir||!canSpend(a,20))return null;
   const old=advanceStockWalkPosition(resolveXianshiStage({...a,isFighter:true},{camera:stageCamera(c.camera)})),v={...old,facing:direction(a,i),active:"dash",pose:"dash",frame:p.entry,candidateJ:null,actionLabel:"瞬步",actionState:15,airDash:false,dashUsed:true,
    vecX:0,vecY:0,dampingX:0,dampingY:0,gravityEnabled:false,isApplyG:false,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,attackEvent:null,dashCrossProof:true,...spend(a,20)};
   s=advanceTimeline(v,c,[event("dash-enter",p.entry,v,2)],p);
  }else s=stepDash(a,b,i,c,opts,p);
 }
 if(!s)return null;kenpachiSteps.set(s.dash,e);return {...s.actor,kenpachiDash:s.dash};
}
const signedSasukeDash=new WeakSet();
export const isSasukeAirDashReceipt=r=>signedSasukeDash.has(r);
export function hasSasukeGroundDashBishaGrant(a){
  const r=a?.sasukeDash;
  return isSasukeAirDashReceipt(r)&&a.active==="dash"&&r.fighter==="sasuke"&&r.phase==="motion"&&r.frame===a.frame&&a.frame>=33&&a.frame<44&&a.grounded&&!a.inAir&&!a.airDash&&a.actionState===15&&a.isDashing===true;
}
export function stopSasukeGroundDashForBisha(a){
  if(!hasSasukeGroundDashBishaGrant(a))return {};
  const {sasukeDash:r}=a,stopped=freeze({...r,phase:"cancel",events:freeze([event("dash-cancel",a.frame,a,2)])});
  signedSasukeDash.add(stopped);
  return {sasukeDash:stopped,isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true,isApplyG:true,gravityEnabled:true};
}
// Same movement controller, using #548's own F32/33/44/47 and 8*2.3,
// never #966/#602 or the standing dust clip. No new textures or audio.
export function stepSasukeAirDash(entry,a,b,input,c){
  const pack=entry?.dash;
  if(!isOriginalArcadeCandidateDash(pack,"sasuke")||!isOriginalAirDashClip(entry.airDashFx)||
    c.mode!==40||c.stage!==XIANSHI_STAGE||a.id!=="sasuke"||a.actorSymbol!=null&&a.actorSymbol!==548||a.slot!=="p2"||!a.alive||
    !Number.isFinite(a.energy)||a.active==="dash"&&!isSasukeAirDashReceipt(a.sasukeDash)||
    a.active!=="dash"&&((a.inAir&&!hasSasukeAirDashGrant(a.move))||input.skill||input.super))return null;
  const s=stepDash(a,b,input,c,{seat:2,airOnly:a.inAir,candidateGround:true},{seat:2,entry:pack.first,launch:pack.launch,stop:pack.brake,idle:pack.idle,speed:8,multiplier:2.3});
  if(!s)return null;
  signedSasukeDash.add(s.dash);
  return {...s.actor,sasukeDash:s.dash};
}

// Native Mode22 P1 source receipt; no Mode40 or TEAM grant can open it.
const mode22SasukeReceipts=new WeakMap();
export const isMode22SasukeGroundDashReceipt=(r,entry)=>mode22SasukeReceipts.has(r)&&(entry===undefined||mode22SasukeReceipts.get(r)===entry);
export function interruptMode22SasukeGroundDash(a){
 const r=a.mode22Dash;
 if(!isMode22SasukeGroundDashReceipt(r)||a.id!=="sasuke"||a.slot!=="p1"||a.active!=="dash"||a.frame!==r.frame||r.phase!=="brake")return null;
 const end=freeze({...r,phase:"hurt",events:freeze([event("dash-hurt",r.frame,a,1)])});mode22SasukeReceipts.set(end,mode22SasukeReceipts.get(r));return end;
}
export function stepMode22SasukeGroundDash(entry,a,b,input,c){
 const pack=entry?.dash;
 if(!isOriginalMode22SasukePlayerEntry(entry)||!isOriginalArcadeCandidateDash(pack,"sasuke")||c.mode!==22||c.stage!==XIANSHI_STAGE||a.id!=="sasuke"||a.slot!=="p1"||a.actorSymbol!=null&&a.actorSymbol!==548||!a.alive||!a.grounded||a.inAir||a.move?.jumpState||
    !Number.isFinite(a.energy)||a.active==="dash"&&!isMode22SasukeGroundDashReceipt(a.mode22Dash,entry)||a.active!=="dash"&&(input.skill||input.super))return null;
 const s=stepDash(a,b,input,c,{seat:1,airOnly:false,candidateGround:true},{seat:1,entry:pack.first,launch:pack.launch,stop:pack.brake,idle:pack.idle,speed:8,multiplier:2.3});
 if(!s)return null;
 mode22SasukeReceipts.set(s.dash,entry);return {...s.actor,mode22Dash:s.dash};
}

const chadReceipts=new WeakSet();
export const isChadDashReceipt=r=>chadReceipts.has(r);
export function interruptChadDash(r,actor){
 if(!isChadDashReceipt(r)||actor.active!=="dash"||r.frame!==actor.frame||actor.id!=="chad"||r.phase!=="brake")return null;
 const end=freeze({...r,phase:"hurt",events:freeze([event("dash-hurt",r.frame,actor,2)])});chadReceipts.add(end);return end;
}
// #541 F33 dash(3) on its own speed six. Default classic controls poll
// held dash; down suppresses it. J4's source setDash is live only 231..235.
export function stepChadGroundDash(entry,a,b,i,c){
 const pack=entry?.dash,p={seat:2,entry:32,launch:33,stop:44,idle:47,speed:6,multiplier:3};
 if(!entry?.chadChain||!isOriginalArcadeCandidateDash(pack,"chad")||c.mode!==40||c.stage!==XIANSHI_STAGE||
    a.id!=="chad"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==541||!a.alive)return null;
 let out;
 if(a.active==="dash"){
  if(!isChadDashReceipt(a.chadDash))return null;
  out=stepDash(a,b,i,c,{seat:2,cross:true,airOnly:a.airDash===true},p);
 }else if(a.inAir){
  if(!isOriginalChadAir(entry.chadAir)||!isOriginalAirDashClip(entry.chadAirDashClip)||!hasChadAirDashGrant(a.move)||a.chadAirSpent||i.up||i.down||i.skill||i.super||!Number.isFinite(a.energy))return null;
  out=stepDash(a,b,i,c,{seat:2,cross:true,airOnly:true},p);
 }else{
  if(c.actionEnabled===false||!i.dash||i.down||i.skill||i.super||i.assist||!a.grounded||a.inAir||
     !Number.isFinite(a.energy)||!canSpend(a,20))return null;
  const chain=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&a.facing===a.candidateJ.facing&&hasChadGroundChainGrant(a.candidateJ,"dash"),
   free=a.active==="move"&&!a.move.jumpState&&["idle","walk"].includes(a.pose)&&a.actionState===0;
  if(!chain&&!free||free&&i.attack)return null;
  // Actor and any previous strike advance their old velocity before doAction.
  const moved=advanceStockWalkPosition(resolveXianshiStage({...a,isFighter:true},{camera:stageCamera(c.camera)})),
   facing=i.right?1:i.left?-1:a.facing,v={...moved,facing,active:"dash",pose:"dash",frame:p.entry,candidateJ:null,actionLabel:"瞬步",actionState:15,airDash:false,
   vecX:0,vecY:0,dampingX:0,dampingY:0,gravityEnabled:false,isApplyG:false,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,
   cachedBodyFrame:null,attackEvent:null,swingFrame:null,dashCrossProof:true,...spend(a,20)};
  out=advanceTimeline(v,c,[event("dash-enter",32,v,2)],p);
 }
 if(!out)return null;
 chadReceipts.add(out.dash);return {...out.actor,chadDash:out.dash};
}

// Karin #425 F25 dash(3), F32 dashStop + move(0,0), F36 idle.
const karinDashReceipts=new WeakSet();
export const isKarinGroundDashReceipt=r=>karinDashReceipts.has(r);
// Native F25 sets all three Bisha grants; F32 dashStop clears action.
// A receipt for the startup or brake cannot be relabeled to the grant.
export function hasKarinGroundDashBishaGrant(a){
 const r=a?.karinDash;
 return isKarinGroundDashReceipt(r)&&r.frame===a.frame&&r.phase==="motion"&&a.active==="dash"&&a.id==="karin"&&a.actorSymbol===425&&a.slot==="p2"&&a.grounded&&!a.inAir&&!a.airDash&&a.frame>=25&&a.frame<32;
}
export function stepKarinGroundDash(entry,a,b,i,c){
 const pack=entry?.dash,p={seat:2,entry:22,launch:25,stop:32,idle:36,speed:10,multiplier:3};
 if(!entry?.karinChain||!isOriginalArcadeCandidateDash(pack,"karin")||c.mode!==40||c.stage!==XIANSHI_STAGE||a.id!=="karin"||a.slot!=="p2"||a.actorSymbol!==425||!a.alive)return null;
 let out;
 if(a.active==="dash"){
  if(!isKarinGroundDashReceipt(a.karinDash))return null;
  out=stepDash(a,b,i,c,{seat:2,cross:true,airOnly:false},p);
 }else{
  if(c.actionEnabled===false||!i.dash||i.down||i.up||i.skill||i.super||i.assist||i.jump||a.dashUsed||!a.grounded||a.inAir||!Number.isFinite(a.energy)||!canSpend(a,20))return null;
  const chain=a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasKarinChainGrant(a.candidateJ,"dash"),free=a.active==="move"&&!a.move?.jumpState&&["idle","walk"].includes(a.pose)&&a.actionState===0;
  if(!chain&&!free||i.attack&&(free||chain&&hasKarinChainAttackGrant(a.candidateJ)))return null;
  const moved=advanceStockWalkPosition(resolveXianshiStage({...a,isFighter:true},{camera:stageCamera(c.camera)})),facing=i.right?1:i.left?-1:a.facing,v={...moved,facing,active:"dash",pose:"dash",frame:22,candidateJ:null,karinGround:null,actionLabel:"瞬步",actionState:15,airDash:false,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:false,gravityEnabled:false,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,dashCrossProof:true,attackEvent:null,swingFrame:null,...spend(a,20),dashUsed:true,karinDashFrom:chain?a.actionLabel:a.pose};
  out=advanceTimeline(v,c,[event("dash-enter",22,v,2)],p);
 }
 if(!out)return null;
 karinDashReceipts.add(out.dash);
 return {...out.actor,...(out.dash.frame===32?{vecX:0,dampingX:0}:{}),karinDash:out.dash};
}
// Karin's air dash uses the same signed #425 frames, but the original
// doDashAir pays 30, consumes remaining jump capacity, and uses dash_air.
const karinAirDashReceipts=new WeakSet();
export const isKarinAirDashReceipt=r=>karinAirDashReceipts.has(r);
export function stepKarinAirDash(entry,a,b,i,c){
 if(!entry?.karinAir||!isOriginalAirDashClip(entry.karinAirDashFx)||!isOriginalArcadeCandidateDash(entry.dash,"karin")||c.mode!==40||c.stage!==XIANSHI_STAGE||a.id!=="karin"||a.slot!=="p2"||a.actorSymbol!==425||!a.alive||!Number.isFinite(a.energy)||
    (a.active==="dash"?(!a.airDash||!isKarinAirDashReceipt(a.karinDash)):(!hasKarinAirDashGrant(a.move)||a.karinAirSpent||i.skill)))return null;
 const n=stepDash(a,b,i,c,{seat:2,cross:true,airOnly:true},{seat:2,entry:22,launch:25,stop:32,idle:36,fallFrom:36,speed:10,multiplier:3});
 if(!n)return null;karinAirDashReceipts.add(n.dash);
 return {...n.actor,...(n.dash.frame===32?{vecX:0,dampingX:0}:{}),karinDash:n.dash,karinDashFrom:a.active==="dash"?a.karinDashFrom:"air"};
}
// Yin uses the same F30–45 actor in the air, but native doDashAir pays 30 and consumes the remaining jump.
const yinAirDashReceipts=new WeakMap();
export const isYinAirDashReceipt=r=>yinAirDashReceipts.has(r);
export const interruptYinAirDash=a=>a?.airDash&&a?.yinDashReceipt?.phase==="brake"?endYinDash(a,"hurt"):null;
export function stepYinAirDash(entry,a,b,input,c){
 const pack=entry?.dash;
 if(!isOriginalArcadeCandidateDash(pack,"yin")||!isOriginalAirDashClip(entry.yinAirDashClip)||c.mode!==40||c.stage!==XIANSHI_STAGE||
  a.id!=="yin"||a.actorSymbol!==435||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy)||
  (a.active==="dash"?(!a.airDash||yinAirDashReceipts.get(a.yinDashReceipt)!==pack||a.frame!==a.yinDashReceipt.frame):(!hasYinAirDashGrant(a.move)||a.yinAirSpent||input.skill)))return null;
 const out=stepDash(a,b,input,c,{seat:2,cross:true,airOnly:true},{seat:2,entry:30,launch:31,stop:42,idle:45,fallFrom:45,deferLanding:true,speed:10,multiplier:2});
 if(!out)return null;yinAirDashReceipts.set(out.dash,pack);return {...out.actor,yinDashReceipt:out.dash};
}
// Original Yin #435 F30/31/42/45: dash(2), shared native kernel.
const yinGroundDashReceipts=new WeakMap();
export const isYinGroundDashReceipt=r=>yinGroundDashReceipts.has(r);
// Original renderFloorAction uses physical floor contact, not the action's airborne origin.
const ownsYinDashReceipt=(a,r)=>a.airDash?isYinAirDashReceipt(r):isYinGroundDashReceipt(r);
export function hasYinGroundDashBishaGrant(a){
 const r=a?.yinDashReceipt;
 return a?.id==="yin"&&a.actorSymbol===435&&a.slot==="p2"&&a.active==="dash"&&a.grounded&&!a.inAir&&
  ownsYinDashReceipt(a,r)&&r.phase==="motion"&&r.frame===a.frame&&a.frame>=31&&a.frame<42;
}
// Original dashStop clears actions but restores normal state before the F45 idle.
export function hasYinGroundDashAssistGrant(a){
 const r=a?.yinDashReceipt;
 return a?.id==="yin"&&a.actorSymbol===435&&a.slot==="p2"&&a.active==="dash"&&a.actionState===0&&a.grounded&&!a.inAir&&
  ownsYinDashReceipt(a,r)&&r.phase==="brake"&&r.frame===a.frame&&a.frame>=42&&a.frame<45;
}
function endYinDash(a,phase){
 const r=a?.yinDashReceipt,owners=a?.airDash?yinAirDashReceipts:yinGroundDashReceipts,p=owners.get(r);
 if(!p||a.id!=="yin"||a.slot!=="p2"||a.active!=="dash"||r.frame!==a.frame)return null;
 const end=freeze({...r,phase,events:freeze([event("dash-"+phase,r.frame,a,2)])});owners.set(end,p);return end;
}
export const cancelYinGroundDash=a=>hasYinGroundDashBishaGrant(a)?endYinDash(a,"cancel"):null;
export const interruptYinGroundDash=a=>(!a?.airDash||a.grounded&&!a.inAir)&&a?.yinDashReceipt?.phase==="brake"?endYinDash(a,"hurt"):null;
export function stepYinGroundDash(entry,a,b,i,c){
 const art=entry?.dash,p={seat:2,entry:30,launch:31,stop:42,idle:45,speed:10,multiplier:2},opts={seat:2,cross:true,candidateGround:true,airOnly:false};
 if(!isOriginalArcadeCandidateDash(art,"yin")||c.mode!==40||c.stage!==XIANSHI_STAGE||a.id!=="yin"||a.actorSymbol!==435||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy))return null;
 let r;
 if(a.active==="dash"){
  if(a.airDash||yinGroundDashReceipts.get(a.yinDashReceipt)!==art||a.yinDashReceipt.frame!==a.frame)return null;
  r=stepDash(a,b,i,c,opts,p);
 }else{
  if(c.actionEnabled===false||!i.dash||i.up||i.down||i.jump||i.attack||i.assist||i.skill||i.super||a.inAir||!a.grounded)return null;
  if(a.active==="candidate-j"){
   if(a.frame!==a.candidateJ?.frame||!hasYinChainGrant(a.candidateJ,"dash")||a.dashUsed||!canSpend(a,20))return null;
   const old=advanceStockWalkPosition(resolveXianshiStage({...a,isFighter:true},{camera:stageCamera(c.camera)})),v={...old,facing:direction(a,i),active:"dash",pose:"dash",frame:30,candidateJ:null,yinGround:null,actionLabel:"瞬步",actionState:15,airDash:false,dashUsed:true,
    vecX:0,vecY:0,dampingX:0,dampingY:0,gravityEnabled:false,isApplyG:false,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,attackEvent:null,dashCrossProof:true,...spend(a,20)};
   r=advanceTimeline(v,c,[event("dash-enter",30,v,2)],p);
  }else r=stepDash(a,b,i,c,opts,p);
 }
 if(!r)return null;yinGroundDashReceipts.set(r.dash,art);return {...r.actor,airDash:false,yinDashReceipt:r.dash};
}
// #602 F20/23/28/30: original speed12*3.5, no shadow call.
const xzAirDashReceipts=new WeakSet();
export const isSasukeXzAirDashReceipt=r=>xzAirDashReceipts.has(r);
export function stepSasukeXzAirDash(entry,a,b,input,c){
 const pack=entry?.dash,p={seat:2,entry:pack?.first,launch:pack?.launch,stop:pack?.brake,idle:pack?.idle,speed:12,multiplier:3.5};
 if(!isOriginalArcadeCandidateDash(pack,"sasuke_xz")||pack.offset!==null||!isOriginalAirDashClip(entry.xzAirDashFx)||c.mode!==40||c.stage!==XIANSHI_STAGE||a.id!=="sasuke_xz"||a.actorSymbol!=null&&a.actorSymbol!==602||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy)||
    a.active==="dash"&&!isSasukeXzAirDashReceipt(a.xzAirDash)||a.active!=="dash"&&(input.skill||input.super||input.up||input.down))return null;
 let s;
 if(a.active==="dash")s=stepDash(a,b,input,c,{seat:2,airOnly:a.airDash===true,cross:true,candidateGround:true},p);
 else if(a.inAir){
  if(!hasSasukeXzAirDashGrant(a.move)||a.xzAirJSpent)return null;
  s=stepDash(a,b,input,c,{seat:2,airOnly:true,cross:true,candidateGround:true},p);
 }else if(a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&hasSasukeXzDashGrant(entry.j5,a.candidateJ)){
  if(!input.dash||input.attack||input.jump||input.assist||a.dashUsed||!a.grounded||c.actionEnabled===false||!canSpend(a,20))return null;
  const old=advanceStockWalkPosition(resolveXianshiStage({...a,isFighter:true},{camera:stageCamera(c.camera)})),v={...old,facing:direction(a,input),active:"dash",pose:"dash",frame:p.entry,candidateJ:null,actionLabel:"瞬步",actionState:15,airDash:false,dashUsed:true,
   vecX:0,vecY:0,dampingX:0,dampingY:0,gravityEnabled:false,isApplyG:false,isDashing:false,isCross:false,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null,attackEvent:null,dashCrossProof:true,...spend(a,20)};
  s=advanceTimeline(v,c,[event("dash-enter",p.entry,v,2)],p);
 }else s=stepDash(a,b,input,c,{seat:2,airOnly:false,cross:true,candidateGround:true},p);
 if(!s)return null;xzAirDashReceipts.add(s.dash);return {...s.actor,xzAirDash:s.dash};
}


// Original F2/#270 airborne-only instant step, shared source dash clock.
const zeroAirDashReceipts=new WeakSet();
export const isZeroAirDashReceipt=r=>zeroAirDashReceipts.has(r);
export function interruptZeroAirDash(a){
 const r=a.zeroAirDash;if(!isZeroAirDashReceipt(r)||a.id!=="ichigo_zero"||a.active!=="dash"||r.phase!=="brake"||r.frame!==a.frame)return null;
 const end=freeze({...r,phase:"hurt",events:freeze([event("dash-hurt",r.frame,a,2)])});zeroAirDashReceipts.add(end);return end;
}
export function stepZeroAirDash(entry,a,b,input,c){
 const pack=entry?.dash;
 if(entry?.id!=="ichigo_zero"||!isOriginalArcadeCandidateDash(pack,"ichigo_zero")||!isOriginalAirDashClip(entry.zeroAirDashClip)||c.mode!==40||c.stage!==XIANSHI_STAGE||
  a.id!=="ichigo_zero"||a.actorSymbol!=null&&a.actorSymbol!==270||a.slot!=="p2"||!a.alive||!Number.isFinite(a.energy)||
  (a.active==="dash"?(!a.airDash||!isZeroAirDashReceipt(a.zeroAirDash)):(!a.inAir||!hasZeroAirDashGrant(a.move)||a.zeroAirSpent||input.skill||input.super)))return null;
 const s=stepDash(a,b,input,c,{seat:2,airOnly:true,cross:true,candidateGround:true},{seat:2,entry:pack.first,launch:pack.launch,stop:pack.brake,idle:pack.idle,speed:7,multiplier:2.5});
 if(!s)return null;zeroAirDashReceipts.add(s.dash);return {...s.actor,zeroAirDash:s.dash};
}
