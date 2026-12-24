import {isOriginalItachiAssist} from "./original-stock-itachi-assist.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,verifiedFly=new WeakMap();
export const ITACHI_ASSIST_HITS=F({
 atm1:F({id:"atm1",power:0,hitType:4,hitx:0,hity:0,hurtTime:2000,hurtType:0,isBreakDef:false}),
 atm2:F({id:"atm2",power:20,hitType:1,hitx:0,hity:0,hurtTime:600,hurtType:0,isBreakDef:false}),
 // HitVO constructor clamps authored Type1 hurtTime=0 to 100ms.
 atm3:F({id:"atm3",power:40,hitType:1,hitx:-3,hity:0,hurtTime:100,hurtType:1,isBreakDef:false})
});
export function sampleItachiAssistContact(media,a,target,{animation,stage=XIANSHI_STAGE}={}){
 if(!isOriginalItachiAssist(media)||animation!==true||stage!==XIANSHI_STAGE||
    a?.kind!=="itachi-assist"||!a.isAttacking||a.cinematic||![1,-1].includes(a.direct)||
    target?.id!=="naruto"||target.slot!=="p2"||!target.alive||target.cachedBodyFrame!==target.frame||target.hitGap>0||
    target.canBeHit===false||target.isAllowBeHit===false||!target.grounded||target.y!==stage.playerBottom||
    !Number.isFinite(target.hp)||target.hp<0)return null;
 const mark=media.hit(a.frame),hitVO=ITACHI_ASSIST_HITS[mark?.id];if(!hitVO)return null;
 const body=target.active==="hurt"&&target.actionState===21?readNarutoSecondJTargetBody(target.frame):
   target.active==="move"&&["walk","idle"].includes(target.pose)&&target.actionState===0?readStockFirstJFrame("naruto",1)?.body:null;
 const rect=body&&stockSecondJIntersection(stockSecondJWorldRect(mark,{x:a.x,y:a.y,facing:a.direct}),stockSecondJWorldRect(body,target));
 if(!rect)return null;
 const c=F({kind:"hit",attacker:"itachi-assist",target:"p2",id:hitVO.id,hitVO,hitType:hitVO.hitType,sourceFrame:a.frame,
  hpBefore:target.hp,hpAfter:Math.max(0,target.hp-hitVO.power),rawDamage:hitVO.power,
  hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
  hurtVelocity:F({x:hitVO.hitx*a.direct,y:0}),ownerQiDelta:hitVO.power*.15,targetQiDelta:hitVO.power*.08,freeze:3});
 if(hitVO===ITACHI_ASSIST_HITS.atm3)verifiedFly.set(c,target);
 return c;
}
export const isTrainingItachiAssistFlyHit=(c,target)=>!!c&&!!target&&verifiedFly.get(c)===target&&c.hitVO===ITACHI_ASSIST_HITS.atm3;
