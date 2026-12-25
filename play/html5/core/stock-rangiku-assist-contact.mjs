import {isTrainingRangikuAssistResources} from "./original-training-rangiku-assist-resources.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {readStockGuardBody,stockGuardRearHit,applyStockGuardContact} from "./stock-guard.mjs";
import {beginStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,owned=new WeakMap(),used=new WeakSet();
export const RANGIKU_ASSIST_HIT=F({id:"atm1",power:10,hitType:4,hitx:0,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
function body(v){
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="hurt"||v.active==="rangiku-assist-hurt")return readNarutoSecondJTargetBody(v.frame);
 // Original #737 bdmn retains the same matrix F54..78 as F1.
 if(v.active==="move"&&([ "idle","walk"].includes(v.pose)||v.pose==="jump"&&v.frame>=54&&v.frame<=78))return readStockFirstJFrame("naruto",1)?.body;
 return null;
}
export function sampleTrainingRangikuContact(pack,b,v,{animation,stage}={}){
 if(!isTrainingRangikuAssistResources(pack)||stage!==XIANSHI_STAGE||animation!==true||b?.kind!=="rangiku-ash"||!pack.actor.attacker().hits.includes(b.frame)||
   ![1,-1].includes(b.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||v.cachedBodyFrame!==v.frame||v.hp<=10)return null;
 const hitBody=body(v);if(!hitBody)return null;
 const [x,y,width,height]=pack.actor.attacker().box;
 const rect=stockSecondJIntersection(stockSecondJWorldRect({x,y,width,height},{x:b.x,y:b.y,facing:b.direct}),stockSecondJWorldRect(hitBody,v));
 if(!rect)return null;
 const h=RANGIKU_ASSIST_HIT;
 const base={attacker:"rangiku-assist",target:"p2",id:h.id,hitVO:h,hitType:h.hitType,sourceFrame:b.frame,attackerId:b.id,
  hpBefore:v.hp,hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),ownerQiDelta:1.5,targetQiDelta:.8};
 let c;
 if(v.active==="guard"&&v.defenseActive){
  if(!Number.isFinite(b.ownerX))return null;
  // FighterHitModel belongs to Assister: guard direction checks the live
  // stationary source owner, not the detached ash located on the victim.
  if(!stockGuardRearHit(v,{x:b.ownerX,facing:b.direct})){
   if(!Number.isFinite(v.energy)||v.energy<0)return null;
   const broken=v.energy<2,vectorX=broken?5*b.direct:0;
   c=F({...base,kind:broken?"break":"block",facing:b.direct,hpAfter:v.hp-.5-(broken?1:0),chip:.5,extraChip:broken?1:0,
    energyBefore:v.energy,energyAfter:Math.max(0,v.energy-2),energyCost:2,victimQiGain:.8,hitGap:4,
    holdAnimation:broken?42:5,vectorX,dampingX:broken?.1:1,hurtVelocity:F({x:vectorX,y:0}),freeze:broken?30:3});
  }
 }
 c??=F({...base,kind:"hit",hpAfter:v.hp-h.power,rawDamage:h.power,hurtVelocity:F({x:0,y:v.inAir?-3:0}),freeze:3});
 owned.set(c,{pack,v});return c;
}

export function applyTrainingRangikuGuard(v,c){
 const o=owned.get(c);if(o?.v!==v||!isTrainingRangikuAssistResources(o.pack)||used.has(c)||!["block","break"].includes(c.kind))return null;
 used.add(c);if(c.kind==="block")return applyStockGuardContact(v,c);
 return {...beginStockAssistOrdinaryVictim(v,c,{active:"rangiku-assist-hurt",hold:42,holdKey:"rangikuHurtHold"}),
  energy:c.energyAfter,energyCooldown:24,energyOverLoad:false,hitGap:4,qi:Math.min(300,v.qi+c.targetQiDelta),dampingY:0,defenseHit:c.hitVO,rangikuBreak:true};
}
