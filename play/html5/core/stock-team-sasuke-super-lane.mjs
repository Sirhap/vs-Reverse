// #548 maximum-Qi clock, actual hit-authorized success branch and independent
// #401. The caller binds the ordered team receipt and two actor identities.
// This lane never sets Qi or HP from an external fixture.
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isOriginalLeeEncounter} from "./original-stock-lee.mjs";
import {isOriginalRenjiReactions} from "./original-stock-renji.mjs";
import {isOriginalSasukeSuperEntry} from "./original-stock-sasuke-super-entry.mjs";
import {isOriginalSasukeSuperSuccess} from "./original-stock-sasuke-super-success.mjs";
import {isOriginalSasukeSuperHuo} from "./original-stock-sasuke-super-huo.mjs";
import {isSasukeSuperClock,isSasukeSuperFire,sampleSasukeSuper,sampleSasukeSuperFire,acceptSasukeSuperHit} from "./stock-sasuke-super-branch.mjs";
import {stepStockSasukeSuperActor,tickSasukeSuperCutIn,tickStockSasukeFire} from "./stock-training-sasuke-super.mjs";
import {beginStockLeeSuperChainHurt,beginStockRenjiSuperChainHurt,ownsStockLeeSuperHurt,ownsStockRenjiSuperHurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {beginStockLeeSuperHeavyVictim,beginStockRenjiSuperHeavyVictim} from "./stock-naruto-zhao3-victim.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
const f=Object.freeze;
export function createStockTeamSasukeSuperLane(entry,victim,body){
 const lee=victim?.id==="lee"&&isOriginalLeeEncounter(victim.reactions),renji=victim?.id==="renji"&&isOriginalRenjiReactions(victim.reactions);
 if(!isOriginalArcadeCandidateEntry(entry,"sasuke")||!lee&&!renji||!isOriginalSasukeSuperEntry(entry.superEntry)||
    !isOriginalSasukeSuperSuccess(entry.superSuccess)||!isOriginalSasukeSuperHuo(entry.superHuo))return null;
 const samples=new WeakMap(),ownsHurt=lee?ownsStockLeeSuperHurt:ownsStockRenjiSuperHurt;
 const step=(a,b,input,w)=>{
   const fixed=resolveStagePosition({...a,isFighter:true},{stage:w.stage,camera:{zoom:w.camera.zoom,autoZoomMin:1,screenRect:w.camera.targetRect}});
   return stepStockSasukeSuperActor(entry,a,b,input,w,fixed,z=>neutralActor(z,w.animation),{training:false});
 };
 function sample(a,b,detached=false){
   const t=body(a);if(!t||a.hitGap>0||a.canBeHit===false||a.isAllowBeHit===false||!a.alive)return null;
   const source=detached?b.sasukeSuperFire:b.sasukeSuper;
   if(!(detached?isSasukeSuperFire(entry,source):isSasukeSuperClock(entry,source)))return null;
   const dx=detached?0:b.x-source.x,dy=detached?0:b.y-source.y;
   const target={...t,x:t.x-dx,y:t.y-dy};
   const h=(detached?sampleSasukeSuperFire:sampleSasukeSuper)(entry,source,target,a.slot);if(!h)return null;
   const vo=h.hitVO,r=f({...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}),hit=f({id:vo.id,kind:a.hp<=vo.power?"ko":"hit",attacker:"p2",target:"p1",
     sourceFrame:h.sourceFrame,...(detached?{detachedSymbol:401}:{}),targetFrame:a.frame,targetActionLabel:a.actionLabel,hitVO:vo,hitType:vo.hitType,hpBefore:a.hp,hpAfter:Math.max(0,a.hp-vo.power),rawDamage:vo.power,
     hitRect:r,hitCenter:f({x:r.x+r.width/2,y:r.y+r.height/2}),hurtVelocity:f({x:vo.hitx*source.facing,y:vo.hity<=0&&a.inAir?vo.hity-3:vo.hity<0?vo.hity-6:vo.hity})});
   samples.set(hit,{source,h,detached});return hit;
 }
 function receive(a,hit){
   const sampled=samples.get(hit);if(!sampled)return null;samples.delete(hit);
   if(sampled.detached)return (lee?beginStockLeeSuperHeavyVictim:beginStockRenjiSuperHeavyVictim)(victim.reactions,a,hit);
   const n=(lee?beginStockLeeSuperChainHurt:beginStockRenjiSuperChainHurt)(victim.reactions,a,hit);
   if(!n)return null;
   const receipt=hit.id==="cbs1"?acceptSasukeSuperHit(entry,sampled.source,sampled.h,hit):null;
   if(hit.id==="cbs1"&&!receipt)return null;
   return {...n,sasukeSuperHurtHit:receipt};
 }
 return f({step,cutIn:(b,animation)=>tickSasukeSuperCutIn(entry,b,animation),tickFire:(a,w)=>tickStockSasukeFire(entry,a,w),
   body:a=>a.active==="sasuke-super"&&isSasukeSuperClock(entry,a.sasukeSuper)&&a.cachedBodyFrame===a.frame?(a.frame<684?entry.superEntry:entry.superSuccess).area(a.frame,a.x,a.y,a.facing,"bdmn"):null,
   ownsHurt,stepHurt:stepSasukeXzJ4Hurt,receive,sample});
}
