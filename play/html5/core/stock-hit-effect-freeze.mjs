// Original EffectModel.initHitEffect and EffectCtrl.freeze, GameConfig.FPS_GAME=60.
// Ordinary hit effects only. Defense, steel and skill-driven stops are separate.
const ms=Object.freeze({1:50,2:50,3:400,4:50,5:400,6:400,7:400,8:400,9:400,11:400});
export function stockHitEffectFreezeFrames(hitType){
 return Number.isInteger(hitType)&&Object.hasOwn(ms,hitType)?Math.trunc(ms[hitType]*60/1000):0;
}
