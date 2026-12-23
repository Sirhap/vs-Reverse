// The long low cbs1 zone and six tall cbs frames are two different HitVOs.
// Apply cooling body caches before reading either zone, including on guard.
import {isStockRukiaMode40SuperBishaPair} from "./stock-rukia-naruto-practice.mjs";
import {readStockRukiaSuperBishaMarker,STOCK_RUKIA_SUPER_BISHA as S} from "./stock-rukia-super-bisha.mjs";
import {isStockNarutoPracticeGuard} from "./stock-rukia-j1-guard.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
import {readNarutoSecondJTargetBody,stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {XIANSHI_STAGE as stage,stageFloorHitTest} from "./xianshi-stage.mjs";
const freeze=Object.freeze,contacts=new WeakMap();
const effect=(symbolId,soundId,freezeMs,extras={})=>freeze({symbolId,soundId,freezeMs,defaultFreezeCounter:Math.trunc(freezeMs*.06),blendMode:"add",...extras});
const light=effect(690,3,50,{randomRotation:true}),lightGuard=effect(678,14,50,{followFacing:true});
const ice=effect(765,13,400,{shine:freeze({color:10741237,alpha:.2}),shake:freeze({y:6}),special:48});
const iceGuard=effect(754,26,400,{shine:ice.shine,shake:ice.shake,followFacing:true});
export const isStockRukiaSuperBishaHit=(c,v)=>contacts.has(c)&&(v===undefined||contacts.get(c).victim===v);
export const superBishaWallKick=(c,a)=>contacts.has(c)&&contacts.get(c).attacker===a&&contacts.get(c).wall?-c.hitVO.hitx*1.4*a.facing:null;
export function resolveStockRukiaSuperBishaHit({attacker:a,victim:v,animationTick,opposingPair,counterContact}={}){
 const marker=readStockRukiaSuperBishaMarker(a),g=isStockNarutoPracticeGuard(v);
 if(!marker||animationTick!==true||opposingPair!==true||counterContact!==false||!v||!v.alive||v.grounded!==true||v.inAir===true||
   !v.canBeHit||v.cachedBodyFrame!==v.frame||!g&&v.hitGap!==0||!v.allowLoseHP||v.steel!==false||v.hurtOverride!==false||
   v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp>1000||!Number.isFinite(v.x)||![1,-1].includes(v.facing)||
   !(v.y===stage.playerBottom||stage.floors.some(f=>f.y===v.y&&stageFloorHitTest(f,v.x,v.y,5))))return null;
 const guarded=g&&v.actionState===20;
 if(g?(v.defenseType!==1||!Number.isFinite(v.energy)||v.energy<0):v.actorSymbol!==737||v.fighterId!=="naruto"||v.defending!==false)return null;
 const local=guarded?readStockGuardBody(v.frame):v.frame===1&&v.actionState===0&&v.actionLabel==="站立"||v.frame>=1034&&v.frame<=1040&&v.actionState===21&&v.actionLabel==="被打"?readNarutoSecondJTargetBody(v.frame):null;
 if(!local)return null;
 const attackRect=freeze(stockSecondJWorldRect(marker,a)),bodyRect=freeze(stockSecondJWorldRect(local,v)),hitRect=stockSecondJIntersection(attackRect,bodyRect);
 if(!hitRect)return null;
 const final=a.frame>=791,vo=final?S.final:S.initial,p=vo.power,reason=guarded?!v.defenseActive?"startup":stockGuardRearHit(v,a)?"rear":"front":"body";
 const block=reason==="front",energyCost=Math.min(50,Math.trunc(p/5)),broken=block&&v.energy<energyCost,kind=broken?"break":block?"block":"hit";
 const chip=p*.05,extraChip=broken?p*.1:0;
 if(v.hp<=(block?chip+extraChip:p)&&!isStockRukiaMode40SuperBishaPair(a,v))return null;
 const afterFirst=Math.max(0,v.hp-(block?chip:p)),hpAfter=Math.max(0,afterFirst-extraChip),fx=block?(final?iceGuard:lightGuard):final?ice:light;
 const snap=s=>freeze({x:s.x,y:s.y,frame:s.frame,facing:s.facing});
 const c=freeze({type:"stock-rukia-super-bisha-hit",kind,reason,hitVO:vo,hitType:vo.hitType,sourceFrame:a.frame,victimFrame:v.frame,
   attacker:snap(a),target:snap(v),attackRect,bodyRect,hitRect,hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
   hpBefore:v.hp,afterFirst,hpAfter,hpLost:v.hp-hpAfter,attackerQiGain:0,victimQiGain:Math.min(20,p*.08),rawDamage:p,effect:fx,
   ...(block?{guardFx:fx,chip,extraChip,energyCost,energyBefore:v.energy,energyAfter:Math.max(0,v.energy-energyCost),effectFacing:a.facing,
     hitGap:final?(broken?10:8):4,holdAnimation:broken?42:final?10:5,vectorX:(broken?5:vo.hitx)*a.facing,dampingX:broken?.1:1,
     ...(broken?{breakFx:freeze({symbolId:679,soundId:6,freezeMs:500,shakeX:6,shakeMs:400,facing:v.facing})}:{})}
    :{hurtVelocity:freeze({x:vo.hitx*a.facing,y:final?-21:0}),hurtHold:final?null:4,hitGap:4})});
 contacts.set(c,{attacker:a,victim:v,wall:v.isTouchSide===true&&Math.abs(v.x-a.x)<100});return c;
}
