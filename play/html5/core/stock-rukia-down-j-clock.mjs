// #499 F257: FighterEffectCtrl.slowDown(.5) -> EffectCtrl.slowDown(1.5,500).
// EffectCtrl.render runs and decrements its 30-wall counter before GameCtrl's
// animation pass. setAnimateFPS resets the fighter divider, not the FX divider.
// GameCamera.tweenSpd is an AS3 int (3.75 -> 3; 2.5 -> 2 on resume).
export function createRukiaDownJClock(){
  let triggered=false,left=0,actor=0,fx=0;
  return Object.freeze({
    trigger(durationMs=500){if(![300,500].includes(durationMs))throw RangeError("Unverified Rukia slow duration");triggered=true;left=durationMs*60/1000;actor=0;},
    step(nativeAnimation,renderGame=true){
      if(!triggered){
        fx=nativeAnimation?0:1;
        return {animation:nativeAnimation,effectAnimation:nativeAnimation,speedPlus:.5,cameraTween:null,slowLeft:0};
      }
      if(left>0&&--left===0)actor=0;
      const gap=left>0?2:1;
      const effectAnimation=fx++>=gap;if(effectAnimation)fx=0;
      const animation=renderGame&&actor++>=gap;if(animation)actor=0;
      return {animation,effectAnimation,speedPlus:left>0?.5/1.5:.5,cameraTween:left>0?3:2,slowLeft:left};
    },
  });
}
