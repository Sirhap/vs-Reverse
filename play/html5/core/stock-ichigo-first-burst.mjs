// Original common Bleach hurt break owned by the normal #642 training seat.
import {isOriginalStockEnergyBurst} from "./original-stock-energy-burst.mjs";
import {startStockEnergyBurst,stepStockEnergyBurst,ownsStockEnergyBurst,readStockEnergyBurstHit} from "./stock-energy-burst.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stepStockGuardEnergyAnimation,ICHIGO_GUARD_PROFILE} from "./stock-guard.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
import {readIchigoProjectileTargetBody} from "./stock-ichigo-up-u.mjs";
import {beginStockNarutoFirstIchigoBurstFly} from "./stock-naruto-ground-u-fly.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,histories=new WeakMap(),contacts=new WeakMap();
const first=a=>a?.id==="ichigo"&&a.slot==="p1"&&(a.actorSymbol==null||a.actorSymbol===642);
const owned=(pack,a)=>first(a)&&ownsStockEnergyBurst(pack,a.energyBurst);
const validIncoming=h=>h?.kind==="hit"&&h.attacker==="p2"&&h.target==="p1"&&h.id==="k1"&&h.hitType===2&&h.hitVO?.power===20&&[132,133].includes(h.sourceFrame);
const credit=(a,n)=>Math.min(300,a.qi+n);
export const isFirstIchigoBurstFlyHit=(h,v)=>contacts.has(h)&&(v===undefined||contacts.get(h)===v);
function step(pack,a,b,input,c,next){
 if(!a.energyBurst&&a.active==="hurt"&&a.grounded&&!a.inAir&&histories.has(a.firstBurstHurt)){
  const burst=startStockEnergyBurst(pack,{...a,comicType:0},input,histories.get(a.firstBurstHurt));
  if(burst)return {...a,energyBurst:burst,qi:burst.paidQi,energy:burst.paidEnergy,energyOverLoad:burst.overload,energyCooldown:24,
    isSuperSteelBody:true,steelBody:true,isAllowBeHit:false,canBeHit:false,firstBurstHurt:null,vecX:0,vecY:0};
 }
 if(!owned(pack,a))return next(a,b,input,c);
 const prior=a.energyBurst;if(prior.hold)return a;
 const burst=stepStockEnergyBurst(pack,prior,{effectAnimation:c.animation,fighterAnimation:c.animation});
 let n=burst.idleNow?neutralActor({...a,firstBurstHurt:null},c.animation):prior.hitFrames>8?a:next(a,b,input,c);
 if(c.animation&&(burst.idleNow||prior.hitFrames>8||!a.ichigoDashRecovery&&!(c.ichigoOwnGuard&&a.guardProfile===ICHIGO_GUARD_PROFILE))&&a.active!=="guard"&&n.active!=="guard")n=stepStockGuardEnergyAnimation(n);
 const gap=Math.max(0,(a.firstBurstSteelGap??0)-Number(c.animation)),protectedNow=burst.hitFrames>0||gap>0,release=!protectedNow&&(prior.hitFrames>0||a.firstBurstSteelGap>0);
 return {...n,energyBurst:burst.steelFrames||burst.fx?burst:null,firstBurstSteelGap:gap,isSuperSteelBody:burst.steelFrames>0,
  steelBody:burst.steelFrames>0||!prior.steelFrames&&n.steelBody,...(protectedNow?{canBeHit:false,isAllowBeHit:false,hitGap:gap}:release?{canBeHit:true,isAllowBeHit:true,hitGap:0}:{})};
}
function burstHit(pack,a,b,c){
 const vo=owned(pack,a)&&readStockEnergyBurstHit(pack,a.energyBurst);
 if(!vo||!c.animation||!b.alive||b.id!=="naruto"||!b.grounded||b.inAir||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||!["move","attack"].includes(b.active))return null;
 const body=b.active==="attack"&&b.cachedBodyFrame===b.frame&&b.actionLabel==="砍1"?readStockFirstJFrame("naruto",b.frame)?.body:readIchigoProjectileTargetBody(b,{stableWall:true});
 const r=body&&intersectStockBodies(a.energyBurst.area,{x:b.x+(b.facing===1?body.x:-body.x-body.width),y:b.y+body.y,width:body.width,height:body.height});
 if(!r)return null;
 const h=F({id:null,kind:"hit",type:"ichigo-burst",attacker:"p1",target:"p2",sourceFrame:a.frame,hitType:5,hitVO:vo,rawDamage:50,hpBefore:b.hp,hpAfter:Math.max(0,b.hp-50),
  hitRect:F(r),hitCenter:F({x:r.x+r.width/2,y:r.y+r.height/2}),hurtVelocity:F({x:vo.hitx,y:0}),effect:F({symbolId:679,soundId:6,freezeMs:400})});
 contacts.set(h,b);const fly=beginStockNarutoFirstIchigoBurstFly(b,h);if(!fly)return null;
 return {p1:{...a,qi:credit(a,8.5)},p2:{...b,...fly.state,active:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,defenseActive:false,isDefensing:false,qi:credit(b,4)},contacts:F([h]),freeze:24};
}
export function wrapFirstIchigoBurstWorld(world,pack,prior){
 if(prior.mode!==40||prior.stage!==XIANSHI_STAGE||!first(prior.p1)||!isOriginalStockEnergyBurst(pack))return world;
 return {...world,stepActor(a,b,i,c){return first(a)?step(pack,a,b,i,c,world.stepActor):world.stepActor(a,b,i,c);},
  resolveContacts(a,b,c){
   let pair=world.resolveContacts(a,b,c);
   const h=(pair.contacts??[]).find(validIncoming);
   if(h&&owned(pack,a)&&a.energyBurst.steelFrames&&!a.energyBurst.hitFrames){
    const hpAfter=Math.max(0,a.hp-6),energyAfter=Math.max(0,a.energy-4),steel=F({...h,kind:"steel",superSteel:true,hpAfter,hpLost:a.hp-hpAfter,energyBefore:a.energy,energyAfter,energyCost:4,hitGap:4,effect:F({symbolId:662,soundId:31,freezeMs:400}),hurtVelocity:F({x:0,y:0})});
    return {...pair,p1:{...a,hp:hpAfter,energy:energyAfter,energyCooldown:24,energyOverLoad:a.energyOverLoad||a.energy<4,hitGap:4,firstBurstSteelGap:4,canBeHit:false,isAllowBeHit:false,qi:credit(a,1.6)},contacts:F((pair.contacts??[]).map(k=>k===h?steel:k)),freeze:24};
   }
   if(h&&pair.p1.active==="hurt"&&a.grounded&&!a.inAir){
    const previous=a.active==="hurt"?histories.get(a.firstBurstHurt):[];
    if(previous)histories.set(h,F([...previous,h.hitVO]));
    pair={...pair,p1:{...pair.p1,firstBurstHurt:h}};
   }
   return (pair.contacts?.length||c.suppressContacts||c.timeoutHpLocked)?pair:burstHit(pack,a,b,c)??pair;
  }};
}
