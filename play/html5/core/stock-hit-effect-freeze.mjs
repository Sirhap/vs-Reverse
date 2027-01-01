// Original EffectModel.initHitEffect and EffectCtrl.freeze, GameConfig.FPS_GAME=60.
// HitEffect rows; do not invent an ordinary effect for unregistered hit types.
const ms=Object.freeze({1:50,2:50,3:400,4:50,5:400,6:400,7:400,8:400,9:400,11:400});
export function stockHitEffectFreezeFrames(hitType){
 return Number.isInteger(hitType)&&Object.hasOwn(ms,hitType)?Math.trunc(ms[hitType]*60/1000):0;
}

// EffectCtrl receives each *accepted* contact after direction, cost and steel
// arbitration. A guard receipt can already carry its chosen visual effect type
// (defenseType 1 converts 1→2 and 6→3; either pair has the same clock).
export function stockContactEffectFreezeFrames({kind,hitType,effectType}){
 if(kind==="break")return 30; // doBreakDefense emits break_def last (500 ms).
 if(!Number.isInteger(hitType))return 0;
 if(kind==="steel")return hitType===0?0:24;
 if(kind==="block"){
  const type=effectType??hitType;
  return type===1||type===2||type===4?3:24; // missing defense row → defense_5.
 }
 return kind==="hit"?stockHitEffectFreezeFrames(hitType):0;
}

// EffectCtrl.freeze replaces the previous positive counter; no effect does
// not resume the game. Only use this for contacts in proven source order.
export function stockLastContactEffectFreezeFrames(contacts){
 return contacts.reduce((ticks,c)=>stockContactEffectFreezeFrames(c)||ticks,0);
}

// A readiness contract for the narrow verified body-pair clock, NOT an
// attack-admission rule. Plain source samples may carry the existing
// affirmative ordinaryBodyHit, a negative steel result, or the verified
// current owner frame. Other metadata
// can denote detached/special ownership, so do not order it without proof.
export function stockOrdinaryBodyEffectSample(sample,ownerFrame){
 const vo=sample?.hitVO;
 return Boolean(sample?.rect&&typeof vo?.id==="string"&&!vo.isBisha&&
   !vo.id.includes("bs")&&!(vo.hitType===11&&vo.isBreakDef)&&
   Object.keys(sample).every(k=>k==="hitVO"||k==="rect"||
    k==="steel"&&sample.steel===false||k==="ordinaryBodyHit"&&sample.ordinaryBodyHit===true||
    k==="sourceFrame"&&Number.isSafeInteger(ownerFrame)&&ownerFrame>0&&sample.sourceFrame===ownerFrame));
}
