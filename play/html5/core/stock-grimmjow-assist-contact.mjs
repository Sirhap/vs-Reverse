import {isTrainingGrimmjowAssistResources} from "./original-training-grimmjow-assist-resources.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,owned=new WeakMap();
export const GRIMMJOW_ASSIST_HITS=F({
 atm1:F({id:"atm1",power:20,hitType:2,hitx:3,hity:0,hurtTime:500,hurtType:0,isBreakDef:false}),
 atm2:F({id:"atm2",power:5,hitType:1,hitx:0,hity:0,hurtTime:500,hurtType:0,isBreakDef:false}),
 atm3:F({id:"atm3",power:50,hitType:6,hitx:5,hity:0,hurtTime:100,hurtType:1,isBreakDef:false})
});
function body(v){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame(v.id,1)?.body??null;
 if(v.active==="hurt"||v.active==="grimmjow-assist-hurt")return readNarutoSecondJTargetBody(v.frame);
 return null;
}
export function sampleTrainingGrimmjowContact(pack,a,v,{animation,stage}={}){
 if(!isTrainingGrimmjowAssistResources(pack)||stage!==XIANSHI_STAGE||animation!==true||a?.kind!=="grimmjow-assist"||a.cinematic||!a.isAttacking||
  ![1,-1].includes(a.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||
  !v.grounded||v.y!==stage.playerBottom)return null;
 const mark=pack.actor.hit(a.frame),h=GRIMMJOW_ASSIST_HITS[mark?.id];if(!h)return null;
 const rect=stockSecondJIntersection(stockSecondJWorldRect(mark,{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body(v),v));if(!rect)return null;
 if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:a.x,facing:a.direct}))return null;
 if(!Number.isFinite(v.hp)||v.hp<=h.power)return null;
 const c=F({kind:"hit",attacker:"grimmjow-assist",target:"p2",id:h.id,hitVO:h,hitType:h.hitType,sourceFrame:a.frame,
  hpBefore:v.hp,hpAfter:v.hp-h.power,rawDamage:h.power,hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
  hurtVelocity:F({x:h.hitx*a.direct,y:h.hity}),ownerQiDelta:h.power*.15,targetQiDelta:h.power*.08,freeze:h.hitType===6?24:3});
 if(h.hurtType===1)owned.set(c,{pack,v});return c;
}
export const isTrainingGrimmjowFlyHit=(c,v)=>owned.get(c)?.v===v&&isTrainingGrimmjowAssistResources(owned.get(c)?.pack);
