// Original #499 F116–119 tzatm; normal training contact is not restricted
// to the historical fixed-birth diagnostic lane or a stationary full-HP target.
import {isStockRukiaAirUState,sealStockRukiaPracticeAirU} from "./stock-rukia-air-u.mjs";
import {readStockRukiaAirUMarker} from "./stock-rukia-air-u-overlap.mjs";
import {STOCK_RUKIA_AIR_U_HIT as U} from "./stock-rukia-air-u-hit-spec.mjs";
import {isStockNarutoPracticeGuard} from "./stock-rukia-j1-guard.mjs";
import {readStockRukiaGroundSkillGuard} from "./stock-rukia-ground-skill-guard.mjs";
import {isStockRukiaMode40AirUPair} from "./stock-rukia-naruto-practice.mjs";
import {readStockRukiaPush} from "./stock-rukia-body-pair.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze,contacts=new WeakMap(),recoils=new WeakMap();
export function isStockRukiaPracticeAirUContact(c,v){return contacts.has(c)&&(v===undefined||contacts.get(c)===v);}
export function resolveStockRukiaPracticeAirUContact({attacker:a,victim:v,animationTick,opposingPair,counterContact,allowBreak=false}={}){
 const marker=readStockRukiaAirUMarker(a?.frame);
 if(!marker||!isStockRukiaAirUState(a)||!a.practice||a.phase!=="air-u"||!a.bodyWarm||animationTick!==true||opposingPair!==true||counterContact!==false||
    v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true)return null;
 const guard=isStockNarutoPracticeGuard(v)?readStockRukiaGroundSkillGuard(a,v,{hitVO:U.hitVO,mode40Pair:isStockRukiaMode40AirUPair,allowBreak}):null;
 if(isStockNarutoPracticeGuard(v)&&!guard)return null;
 if(!guard&&(v.cachedBodyFrame!==v.frame||v.hitGap!==0||v.canBeHit!==true||v.allowLoseHP!==true||v.steel!==false||v.defending!==false||
    v.hurtOverride!==false||v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000||
    v.hp<=120&&!isStockRukiaMode40AirUPair(a,v)))return null;
 const body=guard?.body??(v.frame===1&&v.actionState===0&&v.actionLabel==="站立"?readStockFirstJFrame("naruto",1).body:
   v.frame>=1034&&v.frame<=1040&&v.actionState===21&&v.actionLabel==="被打"?readStockGuardBody(1018):null);
 const attackRect=stockSecondJWorldRect(marker,a),bodyRect=stockSecondJWorldRect(body,v),hitRect=stockSecondJIntersection(attackRect,bodyRect);
 if(!hitRect)return null;
 const damage=guard?.meta.damage??U.hitVO.power,c=f({type:"stock-rukia-practice-air-u-contact",kind:guard?.meta.kind??"hit",
   sourceFrame:a.frame,victimFrame:v.frame,attacker:f({x:a.x,y:a.y,facing:a.facing,frame:a.frame}),target:f({x:v.x,y:v.y,facing:v.facing,frame:v.frame}),
   attackRect,bodyRect,hitRect,hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),hitVO:U.hitVO,hitType:5,rawDamage:120,
   hpBefore:v.hp,hpAfter:Math.max(0,v.hp-damage),hpLost:Math.min(v.hp,damage),ownerQiDelta:U.ownerQiDelta,targetQiDelta:U.targetQiDelta,
   hurtVelocity:f({x:6*a.facing,y:6}),effect:guard?.meta.guardFx??U.effect,...(guard?{...guard.meta,effectFacing:a.facing}:{})});
 contacts.set(c,v);if(v.isTouchSide===true&&Math.abs(v.x-a.x)<100)recoils.set(c,a);return c;
}
export function applyStockRukiaPracticeAirURecoil(a,c){
 if(recoils.get(c)!==a)return a;recoils.delete(c);return sealStockRukiaPracticeAirU(a,{...a,vec2X:-6*a.facing*1.4,damping2X:.9});
}
export function pushStockRukiaPracticeAirUPair(a,b,opts){
 if(!isStockRukiaAirUState(a)||!a.practice)return null;
 const push=readStockRukiaPush(a,b,opts);return push?f({p1:sealStockRukiaPracticeAirU(a,{...a,x:push.xA}),push}):null;
}
