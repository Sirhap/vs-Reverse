// Source #499 bs vs an ordinary warm #737 body. The HitVO is not zh1:
// unlike neutral U the owner earns NO qi, and victim qi caps at twenty.
import {isStockRukiaMode40BishaPair} from "./stock-rukia-naruto-practice.mjs";
import {STOCK_RUKIA_GROUND_BISHA as BS,readStockRukiaBishaMarker} from "./stock-rukia-ground-bisha.mjs";
import {STOCK_RUKIA_AIR_U_HIT} from "./stock-rukia-air-u-hit-spec.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {XIANSHI_STAGE,stageFloorHitTest} from "./xianshi-stage.mjs";
const contacts=new WeakMap(),freeze=Object.freeze;
export const isStockRukiaGroundBishaHit=(c,v)=>contacts.has(c)&&(v===undefined||contacts.get(c).victim===v);
export function readStockRukiaBishaWallKick(c,a){
  return contacts.get(c)?.attacker===a&&contacts.get(c).wall ? -20*a.facing : null;
}
export function resolveStockRukiaGroundBishaHit({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
  const marker=readStockRukiaBishaMarker(a);
  if(!marker||animationTick!==true||opposingPair!==true||counterContact!==false||
     v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true||v.grounded!==true||v.inAir===true||
     v.hpMax!==1000||!Number.isFinite(v.hp)||(v.hp<0||v.hp<=280&&!isStockRukiaMode40BishaPair(a,v))||v.hp>1000||!Number.isFinite(v.x)||
     ![1,-1].includes(v.facing)||!(v.y===XIANSHI_STAGE.playerBottom||XIANSHI_STAGE.floors.some(f=>v.y===f.y&&stageFloorHitTest(f,v.x,v.y,5)))||
     v.defending!==false||v.steel!==false||v.hurtOverride!==false||v.allowLoseHP!==true||v.defenseRate!==1||
     v.flatDefense!==0||v.hitGap!==0||v.canBeHit!==true||v.cachedBodyFrame!==v.frame)return null;
  if(!(v.frame===1&&v.actionState===0&&v.actionLabel==="站立"||
       Number.isInteger(v.frame)&&v.frame>=1034&&v.frame<=1040&&v.actionState===21&&v.actionLabel==="被打"))return null;
  const attackRect=freeze(stockSecondJWorldRect(marker,a)),bodyRect=freeze(stockSecondJWorldRect(readNarutoSecondJTargetBody(v.frame),v));
  const hitRect=stockSecondJIntersection(attackRect,bodyRect);if(!hitRect)return null;
  const snap=s=>freeze({x:s.x,y:s.y,facing:s.facing,frame:s.frame});
  const contact=freeze({type:"stock-rukia-ground-bisha-hit",kind:"hit",hitVO:BS.hitVO,hitType:5,sourceFrame:a.frame,
    victimFrame:v.frame,attacker:snap(a),target:snap(v),attackRect,bodyRect,hitRect,
    hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),rawDamage:280,
    hpLost:Math.min(280,v.hp),hpBefore:v.hp,hpAfter:Math.max(0,v.hp-280),ownerQiDelta:0,targetQiDelta:20,
    hurtVelocity:freeze({x:20*a.facing,y:0}),effect:STOCK_RUKIA_AIR_U_HIT.effect});
  contacts.set(contact,{attacker:a,victim:v,wall:v.isTouchSide===true&&Math.abs(v.x-a.x)<100});return contact;
}
