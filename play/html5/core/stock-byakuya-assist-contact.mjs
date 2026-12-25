import {isTrainingByakuyaAssistResources} from "./original-training-byakuya-assist-resources.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody,stockGuardRearHit,applyStockGuardContact,stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {readNarutoSecondJTargetBody,NARUTO_STOPPED_HURT_BODY,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,owned=new WeakMap(),used=new WeakSet();
export const BYAKUYA_ASSIST_HIT=F({id:"atm1",power:50,hitType:11,hitx:0,hity:0,hurtTime:1750,hurtType:0,isBreakDef:false});
function body(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="byakuya-assist-hurt"&&v.frame===1033)return NARUTO_STOPPED_HURT_BODY;
 if(v.active==="hurt"||v.active==="byakuya-guard-break")return readNarutoSecondJTargetBody(v.frame);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
 return null;
}
export function sampleTrainingByakuyaCheck(pack,a,v,{stage}={}){
 if(!isTrainingByakuyaAssistResources(pack)||stage!==XIANSHI_STAGE||a?.kind!=="byakuya-assist"||a.cinematic||!a.checking||![1,-1].includes(a.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(pack.actor.check(a.frame),{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));
 return rect?F({kind:"target-check",sourceFrame:a.frame,hitRect:F(rect)}):null;
}
export function sampleTrainingByakuyaContact(pack,a,v,{animation,stage}={}){
 if(!isTrainingByakuyaAssistResources(pack)||stage!==XIANSHI_STAGE||animation!==true||a?.kind!=="byakuya-attacker"||
  ![1,-1].includes(a.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||
  !v.grounded||v.y!==stage.playerBottom||!Number.isFinite(v.hp)||v.hp<=50)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(pack.actor.hit(a.frame),{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));if(!rect)return null;
 const h=BYAKUYA_ASSIST_HIT,base={attacker:"byakuya-assist",target:"p2",id:h.id,hitVO:h,hitType:h.hitType,sourceFrame:a.frame,hpBefore:v.hp,hitRect:F(rect),
  hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),facing:a.direct,ownerQiDelta:7.5,targetQiDelta:4};
 let c;
 if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:a.x,facing:a.direct})){
  if(!Number.isFinite(v.energy)||v.energy<0)return null;
  const broken=v.energy<10,vectorX=broken?5*a.direct:0;
  c=F({...base,kind:broken?"break":"block",hpAfter:v.hp-2.5-(broken?5:0),chip:2.5,extraChip:broken?5:0,energyBefore:v.energy,energyAfter:Math.max(0,v.energy-10),energyCost:10,victimQiGain:4,hitGap:4,
   holdAnimation:broken?42:10,vectorX,dampingX:broken?.1:1,hurtVelocity:F({x:vectorX,y:0}),freeze:broken?30:24});
 }else c=F({...base,kind:"hit",hpAfter:v.hp-50,rawDamage:50,hurtVelocity:F({x:0,y:0}),freeze:24});
 owned.set(c,{pack,v});return c;
}
export function applyTrainingByakuyaGuard(v,c){
 const e=owned.get(c);if(e?.v!==v||!isTrainingByakuyaAssistResources(e.pack)||used.has(c)||!["block","break"].includes(c.kind))return null;used.add(c);
 if(c.kind==="block")return applyStockGuardContact(v,c);
 return {...beginStockAssistOrdinaryVictim(v,c,{active:"byakuya-guard-break",hold:42,holdKey:"byakuyaHurtHold"}),energy:c.energyAfter,energyCooldown:24,energyOverLoad:false,qi:Math.min(300,v.qi+c.targetQiDelta),dampingY:0,defenseHit:c.hitVO,hitGap:c.hitGap};
}
export function stepByakuyaGuardBreak(v,args){
 const n=stepStockAssistOrdinaryVictim(v,args,{holdKey:"byakuyaHurtHold",resumeKey:"byakuyaResume"});
 if(!args.animation)return n;
 const e=stepStockGuardEnergyAnimation({...n,actionState:v.actionState});return {...n,energy:e.energy,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad};
}
