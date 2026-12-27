// Mode12 source cast and #472 victim. The caller owns the ordered pair and
// its body hooks; no seat-swapped training collision or fabricated hit.
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isOriginalRenjiReactions} from "./original-stock-renji.mjs";
import {isOriginalLeeEncounter} from "./original-stock-lee.mjs";
import {isOriginalSasukeGroundBisha} from "./original-stock-sasuke-ground-bisha.mjs";
import {isOriginalSasukeUpBisha} from "./original-stock-sasuke-up-bisha.mjs";
import {isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {isOriginalSasukeBishaFace1} from "./original-stock-sasuke-bisha-face1.mjs";
import {isVerifiedOriginalKonAudio} from "./original-kon-audio.mjs";
import {isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {enterSasukeGroundBisha,stepSasukeGroundBisha,sampleSasukeGroundBishaHit,isSasukeGroundBishaClock} from "./stock-sasuke-ground-bisha.mjs";
import {enterSasukeUpBisha,stepSasukeUpBisha,sampleSasukeUpBisha,isSasukeUpBishaClock} from "./stock-sasuke-up-bisha.mjs";
import {beginStockLeeBishaVictim,beginStockRenjiBishaVictim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume} from "./stock-naruto-zhao3-victim.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
const f=Object.freeze;
export function createStockTeamSasukeBishaLane(entry,victim,body){
 const lee=victim?.id==="lee"&&isOriginalLeeEncounter(victim.reactions),renji=victim?.id==="renji"&&isOriginalRenjiReactions(victim.reactions);
 if(!isOriginalArcadeCandidateEntry(entry,"sasuke")||!lee&&!renji||
    !isOriginalSasukeGroundBisha(entry.bisha)||!isOriginalSasukeUpBisha(entry.upBisha)||
    !isOriginalStockBishaCutIn(entry.bishaCutIn)||!isOriginalSasukeBishaFace1(entry.bishaFace1)||
    !isVerifiedOriginalKonAudio(entry.bishaAudio)||!isVerifiedOriginalKonEffects(entry.bishaEffects)||typeof body!=="function")return null;
 const isUpper=s=>isSasukeUpBishaClock(entry.upBisha,s);
 const isCast=s=>isUpper(s)||isSasukeGroundBishaClock(entry.bisha,s);
 function update(a,s,n,w){
  const out={...a,...n,qi:s?a.qi:n.qi,candidateJ:null,sasukeBisha:n,steelBody:n.steel,cachedBodyFrame:n.bodyWarm?n.frame:null};
  return n.pose==="idle"?{...neutralActor(out,w.animation),sasukeBisha:null,steelBody:false}: {...out,active:"sasuke-bisha"};
 }
 function stepActor(a,t,input,w){
  if(a.slot==="p1"){
   if(a.zhao3Victim?.[victim.id])return stepNarutoZhao3Victim(a,w);
   return releaseNarutoZhao3HurtResume(a,w.animation);
  }
  const prior=a.sasukeBisha;
  if(prior&&!isCast(prior))throw TypeError("Unowned team super clock");
  const upper=prior?isUpper(prior):input.up===true;
  const source=prior??(upper?enterSasukeUpBisha(entry.upBisha,a,input,{enabled:w.actionEnabled!==false}):
    enterSasukeGroundBisha(entry.bisha,a,input,{enabled:w.actionEnabled!==false}));
  if(!source)return null;
  const fixed=resolveStagePosition({...a,isFighter:true},{stage:w.stage,camera:{zoom:w.camera.zoom,autoZoomMin:1,screenRect:w.camera.targetRect}});
  const next=upper?stepSasukeUpBisha(entry.upBisha,source,{animation:w.animation}):
    stepSasukeGroundBisha(entry.bisha,source,{animation:w.animation,x:fixed.x,speedPlus:w.speedPlus??.5,targetBody:body(t)});
  return update(a,prior,next,w);
 }
 function cutIn(battle,animation){
  const a=battle.p2,s=a.sasukeBisha;
  if(!isCast(s)||!s.casterOnly)return null;
  const n=isUpper(s)?stepSasukeUpBisha(entry.upBisha,s,{animation,worldRan:false}):
    stepSasukeGroundBisha(entry.bisha,s,{animation,worldRan:false});
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:f([]),p2:update(a,s,n,{animation})};
 }
 function sample(a,b){
  const s=b.sasukeBisha,t=body(a);
  if(!isCast(s)||!t||a.hitGap>0||a.canBeHit===false||a.isAllowBeHit===false||!a.alive)return null;
  const dx=b.x-s.x,target={...t,x:t.x-dx};
  const h=isUpper(s)?sampleSasukeUpBisha(entry.upBisha,s,target):
    b.cachedBodyFrame===b.frame&&sampleSasukeGroundBishaHit(entry.bisha,s,target);
  if(!h)return null;
  const rect=f({...h.rect,x:h.rect.x+dx}),vo=h.hitVO;
  return f({id:vo.id,kind:a.hp<=vo.power?"ko":"hit",attacker:"p2",target:"p1",sourceFrame:b.frame,targetFrame:a.frame,targetActionLabel:a.actionLabel,
    hitVO:vo,hitType:vo.hitType,hpBefore:a.hp,hpAfter:Math.max(0,a.hp-vo.power),rawDamage:vo.power,hitRect:rect,
    hitCenter:f({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:f({x:vo.hitx*b.facing,y:vo.hity<=0&&a.inAir?vo.hity-3:vo.hity<0&&!a.inAir?vo.hity-6:vo.hity})});
 }
 return f({stepActor,cutIn,sample,body:a=>{
   if(a.active!=="sasuke-bisha"||!isCast(a.sasukeBisha)||a.cachedBodyFrame!==a.frame)return null;
   return (isUpper(a.sasukeBisha)?entry.upBisha:entry.bisha).area(a.frame,a.x,a.y,a.facing,"bdmn");
 },receive:(a,hit)=>(lee?beginStockLeeBishaVictim:beginStockRenjiBishaVictim)(victim.reactions,a,hit)});
}
