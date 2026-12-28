// Original Bleach engine hurt-break on the owned F3/#1168 training actor.
import {startStockEnergyBurst,stepStockEnergyBurst,ownsStockEnergyBurst,readStockEnergyBurstHit} from "./stock-energy-burst.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
import {readIchigoProjectileTargetBody} from "./stock-ichigo-up-u.mjs";
import {beginStockNarutoBankaiAirUFly} from "./stock-naruto-ground-u-fly.mjs";
import {isBankaiTrainingHit} from "./stock-ichigo-bankai-player.mjs";
const F=Object.freeze,contacts=new WeakMap();
export const isBankaiBurstFlyHit=(h,v)=>contacts.has(h)&&(v===undefined||contacts.get(h)===v);
const owned=(p,a)=>a?.actorSymbol===1168&&a.id==="ichigo_wanjie"&&ownsStockEnergyBurst(p?.burst,a.energyBurst);
export function stepBankaiBurstPlayer(p,a,b,input,c,next){
 if(!p.burst||a.actorSymbol!==1168)return next(p,a,b,input,c);
 if(!a.energyBurst&&a.active==="bankai-hurt"&&a.grounded&&!a.inAir&&isBankaiTrainingHit(a.bankaiBurstHurt)&&a.bankaiBurstHurt.attacker==="p2"&&a.bankaiBurstHurt.target==="p1"&&a.bankaiBurstHurt.hitType===2){
  const burst=startStockEnergyBurst(p.burst,{...a,comicType:0},input,[a.bankaiBurstHurt.hitVO]);
  if(burst)return {...a,energyBurst:burst,qi:burst.paidQi,energy:burst.paidEnergy,energyOverLoad:burst.overload,energyCooldown:24,
   isSuperSteelBody:true,steelBody:true,isAllowBeHit:false,canBeHit:false,bankaiBurstHurt:null,vecX:0,vecY:0};
 }
 if(!owned(p,a))return next(p,a,b,input,c);
 const prior=a.energyBurst;if(prior.hold)return a;
 const burst=stepStockEnergyBurst(p.burst,prior,{effectAnimation:c.animation,fighterAnimation:c.animation});
 let n=burst.idleNow?neutralActor({...a,bankaiBurstHurt:null},c.animation):prior.hitFrames>8?a:next(p,a,b,input,c);
 if(c.animation&&a.active!=="bankai-guard"&&n.active!=="bankai-guard")n=stepStockGuardEnergyAnimation(n);
 const gap=Math.max(0,(a.bankaiBurstSteelGap??0)-Number(c.animation)),protectedNow=burst.hitFrames>0||gap>0,release=!protectedNow&&(prior.hitFrames>0||a.bankaiBurstSteelGap>0);
 n={...n,energyBurst:burst.steelFrames||burst.fx?burst:null,bankaiBurstSteelGap:gap,
  isSuperSteelBody:burst.steelFrames>0,steelBody:burst.steelFrames>0||!prior.steelFrames&&n.steelBody,
  ...(protectedNow?{canBeHit:false,isAllowBeHit:false,hitGap:gap}:release?{canBeHit:true,isAllowBeHit:true,hitGap:0}:{})};
 return n;
}
export function resolveBankaiBurstContact(p,a,b,c){
 const vo=owned(p,a)&&readStockEnergyBurstHit(p.burst,a.energyBurst);
 if(!vo||!c.animation||!b.alive||b.id!=="naruto"||!b.grounded||b.inAir||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap>0||!["move","attack"].includes(b.active))return null;
 const body=b.active==="attack"&&b.cachedBodyFrame===b.frame&&b.actionLabel==="砍1"?readStockFirstJFrame("naruto",b.frame)?.body:readIchigoProjectileTargetBody(b,{stableWall:true}),r=body&&intersectStockBodies(a.energyBurst.area,{x:b.x+(b.facing===1?body.x:-body.x-body.width),y:b.y+body.y,width:body.width,height:body.height});
 if(!r)return null;
 const h=F({id:null,kind:"hit",type:"bankai-burst",attacker:"p1",target:"p2",sourceFrame:a.frame,hitType:5,hitVO:vo,rawDamage:50,hpBefore:b.hp,hpAfter:Math.max(0,b.hp-50),
  hitRect:F(r),hitCenter:F({x:r.x+r.width/2,y:r.y+r.height/2}),hurtVelocity:F({x:vo.hitx,y:0}),effect:F({symbolId:679,soundId:6,freezeMs:400})});
 contacts.set(h,b);
 const fly=beginStockNarutoBankaiAirUFly(b,h);if(!fly)return null;
 return {p1:a,p2:{...b,...fly.state,active:"ground-u-fly",groundUFly:fly.state,groundUFlyEvents:fly.receipt.events,defenseActive:false,isDefensing:false,defenseHiting:false,qi:Math.min(300,b.qi+4)},contacts:F([h]),freeze:24};
}
export function resolveBankaiBurstSteel(p,a,b,h){
 if(!owned(p,a)||!a.energyBurst.steelFrames||a.energyBurst.hitFrames||a.hp<=6)return null;
 const energyAfter=Math.max(0,a.energy-4),hpAfter=a.hp-6;
 const steel=F({...h,kind:"steel",superSteel:true,hpAfter,hpLost:6,energyBefore:a.energy,energyAfter,energyCost:4,hitGap:4,
  effect:F({symbolId:662,soundId:31,freezeMs:400}),hurtVelocity:F({x:0,y:0})});
 return {p1:{...a,hp:hpAfter,energy:energyAfter,energyCooldown:24,energyOverLoad:a.energyOverLoad||a.energy<4,hitGap:4,bankaiBurstSteelGap:4,
  canBeHit:false,isAllowBeHit:false,qi:Math.min(300,a.qi+1.6)},p2:{...b,qi:Math.min(300,b.qi+3.4)},contacts:F([steel]),freeze:24};
}
