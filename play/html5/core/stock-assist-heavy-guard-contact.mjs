import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody,stockGuardRearHit,applyStockGuardContact,stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze;
export function createTrainingHeavyAssistContact({isPack,actorKind,hitVO,breakActive,holdKey,resumeKey,ownerQiRate=.15}){
 if(![5,7].includes(hitVO.hitType)||hitVO.hurtType!==1||hitVO.isBreakDef!==true)throw TypeError("Expected original Type5/7 guard-breaking source");
 const owned=new WeakMap(),consumed=new WeakSet(),power=hitVO.power,chip=power*.05,extra=power/10;
 function body(v){
  if(v.cachedBodyFrame!==v.frame)return null;
  if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
  if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
  if(v.active==="hurt"||v.active===breakActive)return readNarutoSecondJTargetBody(v.frame);
  return null;
 }
 function sample(pack,a,v,{animation,stage}={}){
  if(!isPack(pack)||stage!==XIANSHI_STAGE||animation!==true||a?.kind!==actorKind||a.cinematic||!a.isAttacking||
   ![1,-1].includes(a.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||
   !v.grounded||v.y!==stage.playerBottom||!Number.isFinite(v.hp)||v.hp<=power)return null;
  const intersection=stockSecondJIntersection(stockSecondJWorldRect(pack.actor.hit(a.frame),{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));
  if(!intersection)return null;
  const base={attacker:actorKind,target:"p2",id:"atm1",hitVO,hitType:hitVO.hitType,sourceFrame:a.frame,hpBefore:v.hp,
   hitRect:F(intersection),hitCenter:F({x:intersection.x+intersection.width/2,y:intersection.y+intersection.height/2}),facing:a.direct,ownerQiDelta:power*ownerQiRate,targetQiDelta:power*.08};
  let c;
  if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:a.x,facing:a.direct})){
   if(!Number.isFinite(v.energy)||v.energy<0)return null;
   // isBreakDef only bypasses defense for Type11 grabs. A guard-breaking heavy strike consumes 90
   // stamina independently of power; the low-stamina branch adds 10% chip.
   const broken=v.energy<90,vectorX=(broken?Math.min(10,Math.max(5,hitVO.hitx)):hitVO.hitx)*a.direct;
   c=F({...base,kind:broken?"break":"block",hpAfter:v.hp-chip-(broken?extra:0),chip,extraChip:broken?extra:0,energyBefore:v.energy,
    energyAfter:Math.max(0,v.energy-90),energyCost:90,victimQiGain:power*.08,hitGap:broken?10:8,holdAnimation:broken?42:10,
    vectorX,dampingX:broken?.1:1,hurtVelocity:F({x:vectorX,y:0}),freeze:broken?30:24});
  }else c=F({...base,kind:"hit",hpAfter:v.hp-power,rawDamage:power,hurtVelocity:F({x:hitVO.hitx*a.direct,y:hitVO.hity<0?hitVO.hity-6:hitVO.hity}),freeze:24});
  owned.set(c,{pack,v});return c;
 }
 const valid=(c,v)=>owned.get(c)?.v===v&&isPack(owned.get(c)?.pack);
 const isFlyHit=(c,v)=>c?.kind==="hit"&&valid(c,v);
 function applyGuard(v,c){
  if(!valid(c,v)||consumed.has(c)||!["block","break"].includes(c.kind))return null;
  consumed.add(c);
  if(c.kind==="block")return applyStockGuardContact(v,c);
  return {...beginStockAssistOrdinaryVictim(v,c,{active:breakActive,hold:42,holdKey}),
   energy:c.energyAfter,energyCooldown:24,energyOverLoad:false,hitGap:10,qi:Math.min(300,v.qi+power*.08),dampingY:0,defenseHit:c.hitVO};
 }
 function stepGuardBreak(v,args){
  const next=stepStockAssistOrdinaryVictim(v,args,{holdKey,resumeKey});
  if(!args.animation)return next;
  const e=stepStockGuardEnergyAnimation({...next,actionState:v.actionState});
  return {...next,energy:e.energy,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad};
 }
 return F({sample,isFlyHit,applyGuard,stepGuardBreak});
}
