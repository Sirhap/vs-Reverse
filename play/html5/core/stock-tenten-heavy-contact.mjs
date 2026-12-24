// Authored #31 atm2: only a real, authenticated Type-6 projectile and warm
// grounded first-form Naruto body may seed the ordinary hurt-fly.
import {isOriginalTrainingTenten} from "./original-stock-tenten.mjs";
import {TENTEN_HITS} from "./stock-tenten-clock.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const owned=new WeakMap(),F=Object.freeze;
export function sampleTrainingTentenHeavyHit(media,b,v,{animation,stage}){
 if(!isOriginalTrainingTenten(media)||stage!==XIANSHI_STAGE||!animation||b?.kind!=="atm2"||b.hittable!==true||![1,-1].includes(b.direct)||
    !Number.isInteger(b.frame)||b.frame<1||b.frame>2||v?.id!=="naruto"||v.slot!=="p2"||!v.alive||!v.grounded||v.hp<=50||
    v.cachedBodyFrame!==v.frame||(v.hitGap??0)>0||v.canBeHit===false)return null;
 const body=v.active==="hurt"?readNarutoSecondJTargetBody(v.frame):
   v.active==="move"&&["walk","idle"].includes(v.pose)?readStockFirstJFrame("naruto",1).body:null;
 const [x,y,width,height]=media.bullet("atm2").box;
 const rect=stockSecondJIntersection(stockSecondJWorldRect({x,y,width,height},{x:b.x,y:b.y,facing:b.direct}),stockSecondJWorldRect(body,v));
 if(!rect)return null;
 const hitVO=TENTEN_HITS.atm2,hit=F({kind:"hit",attacker:"tenten",target:"p2",id:hitVO.id,hitVO,hitType:6,sourceFrame:b.frame,projectileId:b.id,hpBefore:v.hp,hpAfter:v.hp-50,hitRect:F(rect),
   hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:F({x:10*b.direct,y:0})});
 owned.set(hit,{media,target:v});return hit;
}
export function isTrainingTentenHeavyHit(hit,target){
 const owner=owned.get(hit);
 return !!owner&&owner.target===target&&isOriginalTrainingTenten(owner.media);
}
