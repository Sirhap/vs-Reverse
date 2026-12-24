import {isTrainingTsunateAssistResources} from "./original-training-tsunate-assist-resources.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,owned=new WeakMap();
export const TSUNATE_HIT=F({id:"atm1",power:50,hitType:5,hitx:15,hity:0,hurtTime:500,hurtType:1,isBreakDef:false});
function body(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
 if(v.id==="ichigo")return readIchigoNarutoJ1TargetBody(v.frame);
 if(v.id==="naruto"&&v.active==="hurt")return readNarutoSecondJTargetBody(v.frame);
 return null;
}
const rect=(m,a,v)=>stockSecondJIntersection(stockSecondJWorldRect(m,{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));
export function sampleTrainingTsunateHeal(pack,a,v,{animation,stage}={}){
 if(!isTrainingTsunateAssistResources(pack)||stage!==XIANSHI_STAGE||animation!==true||a?.kind!=="tsunate"||![1,-1].includes(a.direct)||
   ![7,10,13,16,19,22,25,28].includes(a.frame)||v?.id!=="ichigo"||v.slot!=="p1"||!v.alive||!Number.isFinite(v.hp)||!Number.isFinite(v.hpMax)||v.hp<0||v.hp>v.hpMax)return null;
 const intersection=rect(pack.actor.heal(a.frame),a,v);if(!intersection)return null;
 return F({type:"heal",frame:a.frame,owner:v.slot,hpBefore:v.hp,hpAfter:Math.min(v.hpMax,v.hp+5),requested:5,hitRect:F(intersection)});
}
export function sampleTrainingTsunateHit(pack,a,v,{animation,stage}={}){
 if(!isTrainingTsunateAssistResources(pack)||stage!==XIANSHI_STAGE||animation!==true||a?.kind!=="tsunate"||!a.isAttacking||
  ![1,-1].includes(a.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||!v.grounded||v.y!==stage.playerBottom||v.hp<=TSUNATE_HIT.power)return null;
 const intersection=rect(pack.actor.hit(a.frame),a,v);
 if(!intersection||v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:a.x,facing:a.direct}))return null;
 const c=F({kind:"hit",attacker:"tsunate",target:"p2",id:"atm1",hitVO:TSUNATE_HIT,hitType:5,sourceFrame:a.frame,
  hpBefore:v.hp,hpAfter:v.hp-50,rawDamage:50,hitRect:F(intersection),hitCenter:F({x:intersection.x+intersection.width/2,y:intersection.y+intersection.height/2}),
  hurtVelocity:F({x:15*a.direct,y:0}),ownerQiDelta:7.5,targetQiDelta:4,freeze:24});
 owned.set(c,{pack,v});return c;
}
export const isTrainingTsunateFlyHit=(c,v)=>owned.get(c)?.v===v&&isTrainingTsunateAssistResources(owned.get(c)?.pack);
