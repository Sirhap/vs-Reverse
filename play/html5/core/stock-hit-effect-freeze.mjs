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
