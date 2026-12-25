import {isTrainingRangikuAssistResources} from "./original-training-rangiku-assist-resources.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze;
export const RANGIKU_ASSIST_HIT=F({id:"atm1",power:10,hitType:4,hitx:0,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
function body(v){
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
 return F({kind:"hit",attacker:"rangiku-assist",target:"p2",id:h.id,hitVO:h,hitType:h.hitType,sourceFrame:b.frame,attackerId:b.id,
  hpBefore:v.hp,hpAfter:v.hp-h.power,rawDamage:h.power,hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
  hurtVelocity:F({x:0,y:v.inAir?-3:0}),ownerQiDelta:1.5,targetQiDelta:.8,freeze:3});
}
