import {isTrainingJiraiyaAssistResources} from "./original-training-jiraiya-assist-resources.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody,stockGuardRearHit,applyStockGuardContact,stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,owned=new WeakMap(),used=new WeakSet();
export const JIRAIYA_ASSIST_HITS=F({
 atm1:F({id:"atm1",power:50,hitType:4,hitx:3,hity:0,hurtTime:800,hurtType:0,isBreakDef:false}),
 atm2:F({id:"atm2",power:50,hitType:5,hitx:15,hity:0,hurtTime:0,hurtType:1,isBreakDef:false})
});
function body(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="hurt"||v.active==="jiraiya-assist-hurt"||v.active==="jiraiya-guard-break")return readNarutoSecondJTargetBody(v.frame);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
 return null;
}
export function sampleTrainingJiraiyaContact(pack,a,v,{animation,stage}={}){
 if(!isTrainingJiraiyaAssistResources(pack)||stage!==XIANSHI_STAGE||animation!==true||a?.kind!=="jiraiya-assist"||a.cinematic||!a.isAttacking||
  ![1,-1].includes(a.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||
  !v.grounded||v.y!==stage.playerBottom||!Number.isFinite(v.hp)||v.hp<=50)return null;
 const mark=pack.actor.hit(a.frame),h=JIRAIYA_ASSIST_HITS[mark?.id];if(!h)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(mark,{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));if(!rect)return null;
 const heavy=h.hurtType===1,base={attacker:"jiraiya-assist",target:"p2",id:h.id,hitVO:h,hitType:h.hitType,sourceFrame:a.frame,hpBefore:v.hp,hitRect:F(rect),
  hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),facing:a.direct,ownerQiDelta:7.5,targetQiDelta:4};
 let c;
 if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:a.x,facing:a.direct})){
  if(!Number.isFinite(v.energy)||v.energy<0)return null;
  const broken=v.energy<10,vectorX=(broken?Math.min(10,Math.max(5,h.hitx)):h.hitx)*a.direct;
  c=F({...base,kind:broken?"break":"block",hpAfter:v.hp-2.5-(broken?5:0),chip:2.5,extraChip:broken?5:0,
   energyBefore:v.energy,energyAfter:Math.max(0,v.energy-10),energyCost:10,victimQiGain:4,hitGap:broken?(heavy?10:4):(heavy?8:4),
   holdAnimation:broken?42:heavy?10:5,vectorX,dampingX:broken?.1:1,hurtVelocity:F({x:vectorX,y:0}),freeze:broken?30:heavy?24:3});
 }else c=F({...base,kind:"hit",hpAfter:v.hp-50,rawDamage:50,hurtVelocity:F({x:h.hitx*a.direct,y:0}),freeze:heavy?24:3});
 owned.set(c,{pack,v});return c;
}
const valid=(c,v)=>owned.get(c)?.v===v&&isTrainingJiraiyaAssistResources(owned.get(c)?.pack);
export const isTrainingJiraiyaFlyHit=(c,v)=>c?.kind==="hit"&&c.hitVO===JIRAIYA_ASSIST_HITS.atm2&&valid(c,v);
export function applyTrainingJiraiyaGuard(v,c){
 if(!valid(c,v)||used.has(c)||!["block","break"].includes(c.kind))return null;used.add(c);
 if(c.kind==="block")return applyStockGuardContact(v,c);
 return {...beginStockAssistOrdinaryVictim(v,c,{active:"jiraiya-guard-break",hold:42,holdKey:"jiraiyaHurtHold"}),energy:c.energyAfter,energyCooldown:24,energyOverLoad:false,qi:Math.min(300,v.qi+4),dampingY:0,defenseHit:c.hitVO,hitGap:c.hitGap};
}
export function stepJiraiyaGuardBreak(v,args){
 const n=stepStockAssistOrdinaryVictim(v,args,{holdKey:"jiraiyaHurtHold",resumeKey:"jiraiyaResume"});
 if(!args.animation)return n;
 const e=stepStockGuardEnergyAnimation({...n,actionState:v.actionState});return {...n,energy:e.energy,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad};
}
