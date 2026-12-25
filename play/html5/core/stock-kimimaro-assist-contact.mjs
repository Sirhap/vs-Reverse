import {isTrainingKimimaroAssistResources} from "./original-training-kimimaro-assist-resources.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody,stockGuardRearHit,applyStockGuardContact,stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,owned=new WeakMap(),used=new WeakSet();
export const KIMIMARO_ASSIST_HIT=F({id:"atm1",power:15,hitType:1,hitx:0,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
function body(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="hurt"||v.active==="kimimaro-assist-hurt"||v.active==="kimimaro-guard-break")return readNarutoSecondJTargetBody(v.frame);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
 return null;
}
const intersection=(mark,a,v)=>stockSecondJIntersection(stockSecondJWorldRect(mark,{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));
export function sampleTrainingKimimaroCheck(pack,a,v,{stage}={}){
 if(!isTrainingKimimaroAssistResources(pack)||stage!==XIANSHI_STAGE||a?.kind!=="kimimaro-assist"||a.cinematic||!a.checking||![1,-1].includes(a.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive)return null;
 const rect=intersection(pack.actor.check(a.frame),a,v);return rect?F({kind:"target-check",sourceFrame:a.frame,hitRect:F(rect)}):null;
}
export function sampleTrainingKimimaroContact(pack,a,v,{animation,stage}={}){
 if(!isTrainingKimimaroAssistResources(pack)||stage!==XIANSHI_STAGE||animation!==true||a?.kind!=="kimimaro-assist"||a.cinematic||!a.isAttacking||
  ![1,-1].includes(a.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||
  !v.grounded||v.y!==stage.playerBottom||!Number.isFinite(v.hp)||v.hp<=15)return null;
 const rect=intersection(pack.actor.hit(a.frame),a,v);if(!rect)return null;
 const h=KIMIMARO_ASSIST_HIT,base={attacker:"kimimaro-assist",target:"p2",id:h.id,hitVO:h,hitType:1,sourceFrame:a.frame,hpBefore:v.hp,
 hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),facing:a.direct,ownerQiDelta:2.25,targetQiDelta:1.2};
 let c;
 if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:a.x,facing:a.direct})){
  if(!Number.isFinite(v.energy)||v.energy<0)return null;
  const broken=v.energy<3,vectorX=broken?5*a.direct:0;
  c=F({...base,kind:broken?"break":"block",hpAfter:v.hp-.75-(broken?1.5:0),chip:.75,extraChip:broken?1.5:0,energyBefore:v.energy,energyAfter:Math.max(0,v.energy-3),energyCost:3,victimQiGain:1.2,
   hitGap:4,holdAnimation:broken?42:5,vectorX,dampingX:broken?.1:1,hurtVelocity:F({x:vectorX,y:0}),freeze:broken?30:3});
 }else c=F({...base,kind:"hit",hpAfter:v.hp-15,rawDamage:15,hurtVelocity:F({x:0,y:0}),freeze:3});
 owned.set(c,{pack,v});return c;
}
export function applyTrainingKimimaroGuard(v,c){
 const o=owned.get(c);if(o?.v!==v||!isTrainingKimimaroAssistResources(o.pack)||used.has(c)||!["block","break"].includes(c.kind))return null;
 used.add(c);if(c.kind==="block")return applyStockGuardContact(v,c);
 return {...beginStockAssistOrdinaryVictim(v,c,{active:"kimimaro-guard-break",hold:42,holdKey:"kimimaroHurtHold"}),energy:c.energyAfter,energyCooldown:24,energyOverLoad:false,qi:Math.min(300,v.qi+1.2),dampingY:0,defenseHit:c.hitVO};
}
export function stepKimimaroGuardBreak(v,args){
 const n=stepStockAssistOrdinaryVictim(v,args,{holdKey:"kimimaroHurtHold",resumeKey:"kimimaroResume"});
 if(!args.animation)return n;const e=stepStockGuardEnergyAnimation({...n,actionState:v.actionState});
 return {...n,energy:e.energy,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad};
}
