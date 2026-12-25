import {isTrainingTemariAssistResources} from "./original-training-temari-assist-resources.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze;
export const TEMARI_ASSIST_HIT=F({id:"atm1",power:10,hitType:4,hitx:.5,hity:-1,hurtTime:300,hurtType:0,isBreakDef:false});
export function sampleTrainingTemariContact(pack,b,v,{animation,stage}={}){
 if(!isTrainingTemariAssistResources(pack)||stage!==XIANSHI_STAGE||animation!==true||b?.kind!=="temari-wind"||b.frame<1||b.frame>=65||
   ![1,-1].includes(b.direct)||v?.id!=="naruto"||v.slot!=="p2"||!v.alive||v.hitGap>0||v.canBeHit===false||v.isAllowBeHit===false||v.cachedBodyFrame!==v.frame||v.hp<=10)return null;
 const body=v.active==="temari-assist-hurt"?readNarutoSecondJTargetBody(v.frame):v.active==="move"&&v.grounded&&["idle","walk"].includes(v.pose)&&v.y===stage.playerBottom?readStockFirstJFrame("naruto",1)?.body:null;
 if(!body)return null;const [x,y,width,height]=pack.actor.bullet().box;
 const rect=stockSecondJIntersection(stockSecondJWorldRect({x,y,width,height},{x:b.x,y:b.y,facing:b.direct}),stockSecondJWorldRect(body,v));
 if(!rect)return null;
 const h=TEMARI_ASSIST_HIT;
 return F({kind:"hit",attacker:"temari-assist",target:"p2",id:h.id,hitVO:h,hitType:4,sourceFrame:b.frame,projectileId:b.id,
  hpBefore:v.hp,hpAfter:v.hp-h.power,rawDamage:h.power,hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
  hurtVelocity:F({x:h.hitx*b.direct,y:v.inAir?-4:-7}),ownerQiDelta:0,targetQiDelta:.8,freeze:3});
}
