import {isTrainingKenpachiAssistResources} from "./original-training-kenpachi-assist-resources.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody,stockGuardRearHit,applyStockGuardContact,stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,owned=new WeakMap(),consumed=new WeakSet();
export const KENPACHI_ASSIST_HIT=F({id:"atm1",power:100,hitType:5,hitx:15,hity:0,hurtTime:0,hurtType:1,isBreakDef:true});
function body(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
 if(v.active==="hurt"||v.active==="kenpachi-guard-break")return readNarutoSecondJTargetBody(v.frame);
 return null;
}
export function sampleTrainingKenpachiContact(pack,a,v,{animation,stage}={}){
 if(!isTrainingKenpachiAssistResources(pack)||stage!==XIANSHI_STAGE||animation!==true||a?.kind!=="kenpachi-assist"||a.cinematic||!a.isAttacking||
  ![1,-1].includes(a.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||
  !v.grounded||v.y!==stage.playerBottom||!Number.isFinite(v.hp)||v.hp<=100)return null;
 const intersection=stockSecondJIntersection(stockSecondJWorldRect(pack.actor.hit(a.frame),{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));
 if(!intersection)return null;
 const base={attacker:"kenpachi-assist",target:"p2",id:"atm1",hitVO:KENPACHI_ASSIST_HIT,hitType:5,sourceFrame:a.frame,hpBefore:v.hp,
  hitRect:F(intersection),hitCenter:F({x:intersection.x+intersection.width/2,y:intersection.y+intersection.height/2}),facing:a.direct,ownerQiDelta:15,targetQiDelta:8};
 let c;
 if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:a.x,facing:a.direct})){
  if(!Number.isFinite(v.energy)||v.energy<0)return null;
  // isBreakDef only bypasses defense for Type11 grabs. Type5 consumes 90
  // stamina even at power100; the separate low-stamina branch adds 10 chip.
  const broken=v.energy<90,vectorX=(broken?10:15)*a.direct;
  c=F({...base,kind:broken?"break":"block",hpAfter:v.hp-(broken?15:5),chip:5,extraChip:broken?10:0,energyBefore:v.energy,
   energyAfter:Math.max(0,v.energy-90),energyCost:90,victimQiGain:8,hitGap:broken?10:8,holdAnimation:broken?42:10,
   vectorX,dampingX:broken?.1:1,hurtVelocity:F({x:vectorX,y:0}),freeze:broken?30:24});
 }else c=F({...base,kind:"hit",hpAfter:v.hp-100,rawDamage:100,hurtVelocity:F({x:15*a.direct,y:0}),freeze:24});
 owned.set(c,{pack,v});return c;
}
const valid=(c,v)=>owned.get(c)?.v===v&&isTrainingKenpachiAssistResources(owned.get(c)?.pack);
export const isTrainingKenpachiFlyHit=(c,v)=>c?.kind==="hit"&&valid(c,v);
export function applyTrainingKenpachiGuard(v,c){
 if(!valid(c,v)||consumed.has(c)||!["block","break"].includes(c.kind))return null;
 consumed.add(c);
 if(c.kind==="block")return applyStockGuardContact(v,c);
 return {...beginStockAssistOrdinaryVictim(v,c,{active:"kenpachi-guard-break",hold:42,holdKey:"kenpachiBreakHold"}),
  energy:c.energyAfter,energyCooldown:24,energyOverLoad:false,hitGap:10,qi:Math.min(300,v.qi+8),dampingY:0,defenseHit:c.hitVO};
}
export function stepKenpachiGuardBreak(v,args){
 const next=stepStockAssistOrdinaryVictim(v,args,{holdKey:"kenpachiBreakHold",resumeKey:"kenpachiResume"});
 if(!args.animation)return next;
 const e=stepStockGuardEnergyAnimation({...next,actionState:v.actionState});
 return {...next,energy:e.energy,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad};
}
