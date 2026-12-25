import {isTrainingHinataAssistResources} from "./original-training-hinata-assist-resources.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze;
export const HINATA_ASSIST_HITS=F({
 atm1:F({id:"atm1",power:20,hitType:4,hitx:5,hity:0,hurtTime:1000,hurtType:0,isBreakDef:true})
});
function body(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
 if(v.active==="hurt"||v.active==="hinata-assist-hurt")return readNarutoSecondJTargetBody(v.frame);
 return null;
}
export function sampleTrainingHinataContact(pack,a,v,{animation,stage}={}){
 if(!isTrainingHinataAssistResources(pack)||stage!==XIANSHI_STAGE||animation!==true||a?.kind!=="hinata-assist"||a.cinematic||!a.isAttacking||
  ![1,-1].includes(a.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||
  !v.grounded||v.y!==stage.playerBottom)return null;
 const mark=pack.actor.hit(a.frame),h=HINATA_ASSIST_HITS[mark?.id];if(!h)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(mark,{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));if(!rect)return null;
 if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:a.x,facing:a.direct}))return null;
 if(!Number.isFinite(v.hp)||v.hp<=h.power)return null;
 const c=F({kind:"hit",attacker:"hinata-assist",target:"p2",id:h.id,hitVO:h,hitType:h.hitType,sourceFrame:a.frame,
  hpBefore:v.hp,hpAfter:v.hp-h.power,rawDamage:h.power,hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
  hurtVelocity:F({x:h.hitx*a.direct,y:h.hity}),ownerQiDelta:h.power*.15,targetQiDelta:h.power*.08,freeze:3});
 return c;
}
