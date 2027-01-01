import {isStockArcadeOppositeWinnerSecondStage} from "./stock-arcade-winner-flow.mjs";
import {ownsBleachArcadeTarget} from "./stock-arcade-bleach-naruto-strike.mjs";
// #696 first-form defenseType=0: a light blade is #603/snd_fykan,
// not Naruto's fist guard #571. The #696 guard poses already live in reactions.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
import {isOriginalRenjiReactions} from "./original-stock-renji.mjs";
import {RENJI_GUARD_PROFILE,createStockGuard,pollStockGuard,stepStockGuardAnimation,applyStockGuardContact,stockGuardRearHit} from "./stock-guard.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {advanceStockWalkPosition,createStockWalk} from "./stock-walk.mjs";
const F=Object.freeze,owned=new WeakSet(),guards=new WeakSet(),contacts=new WeakSet();
const root=new URL("../assets/zhao3-contact-fx/",import.meta.url),pin="1e5a591d954a8f2fbf7d0ef2cf94f7526e157ed08004b605c3c96b9ed393b586";
export async function loadRenjiGuard(reactions,{signal}={}){
 if(!isOriginalRenjiReactions(reactions))return null;
 let image;
 try{
  const bytes=async(file,type,hash)=>{const raw=await readWinnerAssetBytes(new URL(file,root),type,400000,{signal});if(await winnerDigest(raw)!==hash)throw Error("Wrong original sword block");return raw;};
  const m=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await bytes("manifest.json","application/json",pin))),art=m.art[603],snd=m.sound[2];
  const [png,wav]=await Promise.all([bytes(art.file,"image/png",art.sha256),bytes(snd.file,"audio/wav",snd.sha256)]);
  image=await createImageBitmap(new Blob([png],{type:"image/png"}));
  const audio=await new OfflineAudioContext(1,1,22050).decodeAudioData(wav.buffer);
  if(image.width!==162||image.height!==1135||audio.length!==13750||audio.sampleRate!==22050||audio.numberOfChannels!==1||signal?.aborted)throw Error("Original #603/#2 extent");
  const pack=F({reactions,audio,sample(age){
    if(!owned.has(pack)||!Number.isInteger(age)||age<0||age>=14)return null;
    const c=art.cells.findLast(c=>c.sourceFrame<=Math.max(1,age));
    return {image,cell:{...c,sw:c.width,sh:c.height}};
   },dispose(){if(owned.delete(pack))image.close();}});owned.add(pack);return pack;
 }catch{image?.close();return null;}
}
const authentic=(p,a)=>owned.has(p)&&isOriginalRenjiReactions(p.reactions)&&a?.id==="renji"&&a.slot==="p2"&&a.alive===true&&a.grounded===true&&a.inAir!==true;
export function isRenjiGuardLive(a){return guards.has(a?.renjiGuard)&&a.guardProfile===RENJI_GUARD_PROFILE&&a.active==="guard"&&a.frame===a.renjiGuard.frame;}
// renderDefenseAnimate clears isDefensing at 防御恢复, but the four action
// slots set by setDefenseAction survive until the recovery idle() callback.
export function hasRenjiGuardActionGrant(a){return isRenjiGuardLive(a)&&(a.isDefensing||a.pose==="guard-recovery"&&a.frame===RENJI_GUARD_PROFILE.recovery)&&!a.defenseHiting&&a.actionState===20;}
// Source setDefenseAction grants jumpDown, not a normal/double jump.
export function prepareRenjiGuardRoofDrop(p,a,input,c,fixed){
 if(!authentic(p,a)||!hasRenjiGuardActionGrant(a)||
  c.stage!==XIANSHI_STAGE||c.mode!==40||c.actionEnabled===false||!input.down||!input.jump||input.up||input.attack||input.skill||input.super||
  a.vecX!==0||a.vecY!==0||fixed.isTouchBottom||fixed.inAir||!XIANSHI_STAGE.floors.includes(fixed.platformContact))return null;
 return {...createStockWalk("renji",a),actionState:a.actionState};
}
export function stepRenjiGuard(p,a,input,c,fixed){
 const source=c.mode===20&&isStockArcadeOppositeWinnerSecondStage(c.arcadeMission)&&c.arcadeMission.p2.fighter==="renji"&&
  c.resources?.p2?.stageTwo?.renjiGuard===p&&ownsBleachArcadeTarget(a,{mission:c.arcadeMission,entry:c.resources.p2.stageTwo,resources:c.resources,receipts:c.receipts});
 if(c.mode!==40&&!source||!authentic(p,a))return null;
 const active=isRenjiGuardLive(a);
 if(!active&&!(c.actionEnabled!==false&&a.active==="move"&&!a.move?.jumpState&&["idle","walk"].includes(a.pose)&&input.down&&!input.up&&!input.skill&&!input.super&&!input.attack&&!input.jump&&!input.assist&&!input.dash))return null;
 const base=advanceStockWalkPosition(fixed),seed=active?base:{...base,...createStockGuard(base,{profile:RENJI_GUARD_PROFILE}),justDefenseFrames:a.justDefenseFrames??0};
 const moved={...seed,vecX:Math.sign(seed.vecX)*Math.max(0,Math.abs(seed.vecX)-(seed.dampingX??0))};
 let n=pollStockGuard(moved,input,{enabled:c.actionEnabled!==false});
 if(c.animation)n=stepStockGuardAnimation(n,input,{enabled:c.actionEnabled!==false});
 if(n.pose==="idle")return {...n,active:"move",renjiGuard:null};
 const r=F({frame:n.frame});guards.add(r);
 return {...n,active:"guard",renjiGuard:r,defending:n.defenseActive,isAllowBeHit:n.canBeHit,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
}
export function resolveRenjiGuard(p,s,attacker,victim){
 if(!authentic(p,victim)||!isRenjiGuardLive(victim)||!victim.defenseActive||stockGuardRearHit(victim,attacker)||attacker.id!=="ichigo"||attacker.slot!=="p1"||attacker.active!=="attack"||attacker.actionLabel!=="砍1"||![131,132].includes(attacker.frame)||s?.hitVO!==readStockFirstJHitVO("ichigo")||victim.cachedBodyFrame!==victim.frame||attacker.cachedBodyFrame!==attacker.frame||victim.canBeHit===false||(victim.hitGap??0)!==0)return null;
 const target=p.reactions.bodyArea(victim.frame,victim.x,victim.y,victim.facing),mark=stockSecondJWorldRect(readStockFirstJFrame("ichigo",attacker.frame)?.attack,attacker);
 const actual=target&&stockSecondJIntersection(mark,{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
 if(!actual||!s.rect||!["x","y","width","height"].every(k=>Math.abs(actual[k]-s.rect[k])<1e-8))return null;
 const vo=s.hitVO,chip=vo.power*.05,cost=Math.trunc(vo.power/5),broken=victim.energy<cost,extra=broken?vo.power*.1:0;
 if(victim.hp<=chip+extra)return null;
 const rect=s.rect,vectorX=(broken?5:vo.hitx)*attacker.facing;
 const hit=F({id:vo.id,attacker:"p1",target:"p2",kind:broken?"break":"block",sourceFrame:attacker.frame,hitVO:vo,hitType:1,
  hpBefore:victim.hp,hpAfter:victim.hp-chip-extra,chip,extraChip:extra,energyCost:cost,energyBefore:victim.energy,energyAfter:Math.max(0,victim.energy-cost),
  hitGap:4,holdAnimation:broken?42:5,vectorX,dampingX:broken?.1:1,victimQiGain:3.2,hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),effectFacing:attacker.facing,breakFacing:victim.facing,hurtVelocity:F({x:vectorX,y:0})});
 const n=broken?{...victim,active:"candidate-hurt",pose:"hurt",actionLabel:"被打",actionState:21,frame:1035,hurtAge:0,hurtHold:42,hitGap:4,cachedBodyFrame:null,vecX:vectorX,vecY:0,dampingX:.1,dampingY:0,energy:0,energyCooldown:24,energyOverLoad:false,hp:hit.hpAfter,qi:Math.min(300,victim.qi+hit.victimQiGain),renjiGuard:null,justDefenseFrames:0,isDefensing:false,defenseActive:false,defending:false,defenseHiting:false,defenseHold:0,canBeHit:false}:applyStockGuardContact(victim,hit);
 if(!n)return null;contacts.add(hit);return {actor:{...n,...(broken?{renjiBrokenGuard:hit}:{}),isAllowBeHit:false},contact:hit};
}
export const isRenjiBlockContact=h=>contacts.has(h);
