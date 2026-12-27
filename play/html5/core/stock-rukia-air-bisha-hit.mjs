// sbs (240,15,10), with the source shear and body cache. Never synthesize an
// airborne target from an idle stance merely because its Y is above the floor.
import {isStockRukiaMode40AirBishaPair} from "./stock-rukia-naruto-practice.mjs";
import {readStockRukiaAirBishaMarker,STOCK_RUKIA_AIR_BISHA} from "./stock-rukia-air-bisha.mjs";
import {ownsStockNarutoUpJVictim} from "./stock-rukia-up-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {STOCK_RUKIA_AIR_U_HIT} from "./stock-rukia-air-u-hit-spec.mjs";
import {XIANSHI_STAGE,stageFloorHitTest} from "./xianshi-stage.mjs";
const freeze=Object.freeze,pairs=new WeakMap();
export const isStockRukiaAirBishaHit=(c,v)=>pairs.has(c)&&(v===undefined||pairs.get(c).v===v);
export const getStockRukiaAirBishaWallKick=(c,a)=>pairs.has(c)&&pairs.get(c).a===a&&pairs.get(c).nearWall?-20*a.facing:null;
export function resolveStockRukiaAirBishaHit({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
 const m=readStockRukiaAirBishaMarker(a),{hitVO}=STOCK_RUKIA_AIR_BISHA;
 if(!m||animationTick!==true||opposingPair!==true||counterContact!==false||
   v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true||!Number.isFinite(v.hp)||v.hp<0||v.hp<=240&&!isStockRukiaMode40AirBishaPair(a,v)||v.hp>1000||v.hpMax!==1000||
   v.canBeHit!==true||v.hitGap!==0||v.cachedBodyFrame!==v.frame||v.defending!==false||v.steel!==false||v.hurtOverride!==false||
   v.flatDefense!==0||v.defenseRate!==1||v.allowLoseHP!==true||![1,-1].includes(v.facing)||!Number.isFinite(v.x)||!Number.isFinite(v.y))return null;
 const linked=ownsStockNarutoUpJVictim(v),hurt=v.actionState===21&&v.actionLabel==="被打"&&v.frame>=1034&&v.frame<=1040;
 const later=linked&&v.actionState===0&&(v.phase==="fall"&&v.frame===69||v.phase==="landing"&&v.frame>=74&&v.frame<=78);
 const stand=v.actionState===0&&v.actionLabel==="站立"&&v.frame===1;
 if(v.inAir===true?!(linked&&!v.grounded&&(hurt||later)):!(v.grounded===true&&(stand||hurt||later)&&
   (v.y===XIANSHI_STAGE.playerBottom||XIANSHI_STAGE.floors.some(f=>f.y===v.y&&stageFloorHitTest(f,v.x,v.y,5)))))return null;
 const attackRect=freeze(stockSecondJWorldRect(m,a)),bodyRect=freeze(stockSecondJWorldRect(readNarutoSecondJTargetBody(hurt?v.frame:1),v));
 const hitRect=stockSecondJIntersection(attackRect,bodyRect);if(!hitRect)return null;
 const snap=s=>freeze({x:s.x,y:s.y,facing:s.facing,frame:s.frame});
 const c=freeze({type:"stock-rukia-air-bisha-hit",kind:"hit",sourceFrame:a.frame,victimFrame:v.frame,attacker:snap(a),target:snap(v),
  attackRect,bodyRect,hitRect,hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),hitVO,hitType:5,
  rawDamage:240,hpLost:Math.min(240,v.hp),hpBefore:v.hp,hpAfter:Math.max(0,v.hp-240),ownerQiDelta:0,targetQiDelta:240*.08,
  hurtVelocity:freeze({x:15*a.facing,y:10}),effect:STOCK_RUKIA_AIR_U_HIT.effect});
 pairs.set(c,{a,v,nearWall:v.isTouchSide===true&&Math.abs(v.x-a.x)<100});return c;
}
