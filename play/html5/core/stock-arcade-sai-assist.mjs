// FighterAILogic.updateAssist -> FighterAILogicBase.getAIByFighterState/getAIResult.
// The column is the mission AI level; the row is the TARGET's current actionState.
// Use the caller's existing updateAssist random draw; do not consume a second draw.
const neutral=Object.freeze([0,.02,.05,.05,0,0]);
const defense=Object.freeze([0,.02,.05,.1,.3,.5]);
export function arcadeSaiThreshold(level,targetActionState){
  if(!Number.isInteger(level)||level<0||level>6||!Number.isInteger(targetActionState))throw RangeError("Invalid stock assist AI state");
  if(targetActionState===12||targetActionState===13)return 0;
  return (targetActionState===20?defense:neutral)[Math.max(0,level-1)];
}
export function readArcadeSaiDecision(level,targetActionState,roll){
  if(!Number.isFinite(roll)||roll<0||roll>=1)throw RangeError("Invalid stock assist AI roll");
  const threshold=arcadeSaiThreshold(level,targetActionState);
  return Object.freeze({level,targetActionState,threshold,roll,assist:roll*10<threshold});
}
