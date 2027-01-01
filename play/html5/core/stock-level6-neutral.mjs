// BVN 3.3 Level 6 FighterAILogic / FighterAILogicBase callbacks.
// Narrow evidence oracle: ordinary grounded CPU idle/walk, opposite facings
// or the opted-in same-floor ordinary same-facing target,
// no other targets, no hitstop. Qi >=100 is an opt-in Sasuke/Naruto decision-only
// cohort which reports not-yet-connected special requests. The original same-floor neutral
// cohort optionally admits an independently verified ordinary K or held S target.
// No global RNG substitute or claim of complete/default CPU AI.
import {arcadeSourceDifficultyThreshold} from "./stock-arcade-difficulty-thresholds.mjs";
const staticSkills=Object.freeze(["skill1","skill2","zhao1","zhao2","zhao3"]);
const walkingSkills=Object.freeze(["skill2","zhao1","zhao3"]);
const beforeGroundJ=Object.freeze(["skill2","skill1","zhao3","zhao2"]);

// FighterAILogic.updateAttackAI, non-continuation rows only. These values
// are thresholds out of ten, not a Settings-to-Mode22 difficulty mapping.
const ordinaryJDefault=Object.freeze([.5,1,4,6,8,10]);
const ordinaryJByState=Object.freeze({
  10:Object.freeze([.5,1,1,0,0,0]),
  16:Object.freeze([.5,1,1,.5,0,0]),
  20:Object.freeze([.5,1,3,2,2,1]),
});
export function stockOrdinaryGroundJThreshold(level,targetState){
  if(targetState===11||targetState===12||targetState===13)return 0;
  const column=level===0||level===1?0:Number.isInteger(level)&&level>=2&&level<=5?level-1:5;
  return (ordinaryJByState[targetState]??ordinaryJDefault)[column];
}

export function traceStockLevel6Neutral({cpu,target,moveFrame,fixture,tape,rng}={}){
  const targetJump=fixture?.ordinaryJumpTarget===true&&
    target?.state===14&&target?.inAir===true&&target?.pose==="jump";
  const hurtTarget=fixture?.ordinaryHurtTarget===true&&target?.state===21&&target?.inAir===false&&target?.pose==="hurt"&&cpu?.y===target.y;
  const lowerTarget=fixture?.ordinaryLowerTarget===true&&cpu?.y<target?.y&&target?.state===0&&target?.inAir===false&&["idle","walk"].includes(target?.pose);
  const roofTarget=fixture?.ordinaryRoofTarget===true&&cpu?.y>target?.y&&target?.state===0&&target?.inAir===false&&["idle","walk"].includes(target?.pose);
  const targetGuard=fixture?.ordinaryGuardTarget===true&&
    target?.state===20&&target?.inAir===false&&target?.pose==="guard"&&cpu?.y===target.y;
  const narutoHighQi=fixture?.ordinaryNarutoHighQi===true&&cpu?.id==="naruto"&&target?.id==="ichigo";
  const highQi=(narutoHighQi||fixture?.ordinarySasukeHighQi===true&&cpu?.id==="sasuke")&&cpu.qi>=100&&cpu.qi<=300&&
    (narutoHighQi&&fixture?.ordinaryNarutoHighQiGuard===true&&targetGuard||
      target?.state===0&&target.inAir===false&&["idle","walk"].includes(target.pose)&&cpu.y===target.y);
  const sameFacing=fixture?.ordinarySameFacingTarget===true&&
    target?.facing===cpu?.facing&&target?.state===0&&target?.inAir===false&&
    ["idle","walk"].includes(target?.pose)&&cpu?.y===target.y&&!highQi;
  if(!Number.isInteger(fixture?.level)||fixture.level<1||fixture.level>6||
    (fixture.level!==6&&!(fixture.ordinaryInheritedDifficulty===true&&cpu?.id==="naruto"&&target?.id==="ichigo"))||fixture?.otherTargets!==0||fixture?.defenseWasHeld!==false||
    fixture?.targetCanBeHit!==true||fixture?.exactAuthoredGeometry!==true||
    cpu?.state!==0||cpu?.alive!==true||target?.alive!==true||
    cpu?.inAir!==false||!["idle","walk"].includes(cpu.pose)||
    (!targetJump&&!targetGuard&&!lowerTarget&&!roofTarget&&!hurtTarget&&(target.state!==0||target.inAir!==false||!["idle","walk"].includes(target.pose)||cpu.y!==target.y))||
    !Number.isFinite(cpu.x)||!Number.isFinite(target.x)||!Number.isFinite(cpu.y)||!Number.isFinite(target.y)||
    (targetJump&&target.y>cpu.y)||![1,-1].includes(cpu.facing)||(!sameFacing&&target.facing!==-cpu.facing)||
    !Number.isFinite(cpu.energy)||cpu.energy<0||!Number.isFinite(cpu.qi)||cpu.qi<0||(cpu.qi>=100&&!highQi)||
    !Number.isInteger(moveFrame)||moveFrame<0||moveFrame>60)return null;
  const skills=cpu.pose==="walk"?walkingSkills:staticSkills;
  if(!["attack",...skills].every(key=>typeof fixture.inRange?.[key]==="boolean")||
    !skills.every(key=>typeof fixture.breaksDefense?.[key]==="boolean"))return null;
  const supers=highQi?["bisha","bishaUp",...(cpu.pose==="idle"&&cpu.qi===300?["bishaSuper"]:[])]:[];
  if(!supers.every(key=>typeof fixture.inRange?.[key]==="boolean"&&fixture.breaksDefense?.[key]===(!narutoHighQi||key!=="bishaUp")))return null;
  const expected=supers.length+14-(staticSkills.length-skills.length)+Number(moveFrame===60)-(hurtTarget?2:0);
  const valid=n=>typeof n==="number"&&n>=0&&n<1;
  if(rng===undefined){
    if(!Array.isArray(tape)||tape.length!==expected||!tape.every(valid))return null;
  }else if(typeof rng!=="function"||tape!==undefined)return null;
  let cursor=0,invalidDraw=false;
  const draws=[];
  function sample(id,threshold){
    const value=rng?rng():tape[cursor++];
    if(!valid(value))invalidDraw=true;
    const passed=!invalidDraw&&value*10<threshold;
    draws.push(Object.freeze({id,threshold,value,passed}));
    return passed;
  }
  const dx=Math.abs(cpu.x-target.x);
  const level=fixture.level,sourceArgs={level,state:target.state,dist:dx,deltaY:cpu.y-target.y,energy:cpu.energy,
    opposite:cpu.facing!==target.facing,toward:cpu.facing===(target.x>cpu.x?1:-1)};
  const prob=(key,extra={})=>arcadeSourceDifficultyThreshold(key,{...sourceArgs,...extra});
  const dash=sample("dash",prob("dash"));
  const attack=sample("attack",prob("attack"))&&fixture.inRange.attack;
  const competingSkills=skills.filter(k=>sample(k,prob("skill",{breaks:fixture.breaksDefense[k]}))&&fixture.inRange[k]);
  // updateBisha follows updateSkill. #548 has all three breakAct groups;
  // #737 sbs/sbs2 do not break guard. Facing a held S, breakAct uses 10/10;
  // facing neutral, 2/10. Even zero-threshold sbs grants consume their draw.
  const competingSupers=supers.filter(k=>sample(k,prob("super",{breaks:fixture.breaksDefense[k]}))&&fixture.inRange[k]);
  const catchThreshold=prob("catch");
  // updateCache returns before either catch draw for source target actionState 21/22/23.
  const catch1=!hurtTarget&&sample("catch1",catchThreshold);
  const catch2=!hurtTarget&&sample("catch2",catchThreshold);
  const assist=sample("assist",prob("assist"));
  // addContOrder sorts descending. For these positive three-digit priorities
  // the source's default lexicographic sort orders 300, 150, 110 as written.
  const selectedCatch=attack?null:catch1?"catch1":catch2?"catch2":null;
  const pursue=moveFrame<60||sample("move",prob("move"));
  const keep=selectedCatch?15:40;
  let left=pursue&&cpu.x>target.x+keep,right=pursue&&cpu.x<target.x-keep;
  const nextMoveFrame=left||right?(moveFrame<60?moveFrame+1:0):60;
  // Original updateMoveAI: when the keep window stops normal pursuit,
  // reset the counter to FPS_GAME, then turn/step toward a same-facing target.
  if(sameFacing&&!left&&!right){left=cpu.x>target.x;right=!left;}
  // Non-conting grounded Naruto, target state 14 uses the default family.
  const jump=sample("jump",prob("jump"));
  const jumpDown=sample("jumpDown",prob("jumpDown"));
  const downJump=sample("downJump",prob("downJump"));
  sample("defense",prob("defense"));
  if(invalidDraw)return null;
  // Candidate sampling above follows updateSkill, not renderFloorAction.
  // For an admitted same-floor J, only a skill dispatched earlier can
  // block it. Later grants were still sampled but doAttack clears them.
  const blockingSkill=level!==6
    ? (attack?beforeGroundJ:[...beforeGroundJ,"zhao1"]).find(key=>competingSkills.includes(key))
    : attack&&!targetJump?beforeGroundJ.find(key=>competingSkills.includes(key))
      : targetGuard?[...beforeGroundJ,"zhao1"].find(key=>competingSkills.includes(key)):competingSkills[0];
  // FighterMcCtrler.renderFloorAction dispatches assistance before every
  // other candidate. Retain the independently certified request even when
  // an unported follow-on exists. Report that follow-on, never synthesize it.
  // The fighter's own FZ gate remains independent of the AI result.
  const chosenSuper=["bishaSuper","bishaUp","bisha"].find(k=>competingSupers.includes(k));
  if(fixture.ordinaryAssist===true&&targetGuard&&assist){
    const following=selectedCatch??chosenSuper??blockingSkill??(attack?"attack":dash?"dash":jump?"jump":null);
    return Object.freeze({draws:Object.freeze(draws),nextMoveFrame,downJump,boundary:following?"assist-followup:"+following:null,
      commands:Object.freeze({left:!following&&left,right:!following&&right,attack:false,assist:true})});
  }
  // Floor dispatch checks the surviving catches, then SUPER/UP/I, before
  // skills, J or dash. No synthetic commands for a not-yet-connected super.
  // Lower levels may request an assist on an ordinary neutral target. Its
  // existing consumer is signed only for held-S; it precedes even Bisha.
  if(level!==6&&assist&&(!targetGuard||fixture.ordinaryAssist!==true))return Object.freeze({draws:Object.freeze(draws),nextMoveFrame,downJump,
    boundary:"assist",commands:null});
  if(chosenSuper==="bisha"&&narutoHighQi&&!selectedCatch&&!targetGuard&&fixture.ordinaryGroundBisha===true)return Object.freeze({draws:Object.freeze(draws),nextMoveFrame,downJump,boundary:null,commands:Object.freeze({left:false,right:false,attack:false,bisha:true})});
  if(chosenSuper)return Object.freeze({draws:Object.freeze(draws),nextMoveFrame,downJump,
    boundary:selectedCatch??chosenSuper,commands:null});
  // Guarded-target floor dispatch: assistance comes first. A surviving
  // catch (after J at 300 beats catches at 150/110) precedes skills, and
  // dash is after skills and J. Don't substitute known J for another lane.
  const boundary=level!==6?((assist?"assist":null)??selectedCatch??blockingSkill??(dash&&!attack?"dash":null)):
    targetGuard?(assist?"assist":selectedCatch??blockingSkill??(dash&&!attack?"dash":null)):
    (dash?"dash":blockingSkill??selectedCatch);
  // The native ground dash is dispatched after earlier catch, skills,
  // J and defense. Admit the signed stationary ordinary cohort only;
  // don't promote a sampled dash over an earlier action.
  if(fixture.ordinaryGroundDash===true&&!targetJump&&!targetGuard&&dash&&!attack&&!selectedCatch&&!blockingSkill&&!assist&&(level!==6||!jump))
    return Object.freeze({draws:Object.freeze(draws),nextMoveFrame,downJump,boundary:null,
      commands:Object.freeze({left,right,attack:false,dash:true})});
  // Ordinary first forms: renderFloorAction tries live catch grants first,
  // then skill2/skill1, 招3, 招2, J, 招1. Dash does not preempt a skill.
  // Do not promote another skill, an out-of-range draw or held guard/air.
  if(lowerTarget&&jumpDown&&!attack&&!selectedCatch&&!blockingSkill&&!dash&&!assist&&!jump)
    return Object.freeze({draws:Object.freeze(draws),nextMoveFrame,downJump,boundary:null,
      commands:Object.freeze({left:false,right:false,attack:false,jump:true,down:true})});
  const useZhao3=fixture.ordinaryZhao3===true&&!targetGuard&&!targetJump&&!selectedCatch&&
    beforeGroundJ.find(key=>competingSkills.includes(key))==="zhao3";
  if(useZhao3)return Object.freeze({draws:Object.freeze(draws),nextMoveFrame,downJump,boundary:null,
    commands:Object.freeze({left,right,attack:false,zhao3:true})});
  // 招1 is an independent projectile and comes AFTER ordinary J and
  // BEFORE defense/dash. Only the signed normal Mode22 host opts in.
  if(fixture.ordinaryZhao1===true&&!targetGuard&&!targetJump&&(target.state===0||hurtTarget)&&!selectedCatch&&!attack){
    const higher=beforeGroundJ.find(key=>competingSkills.includes(key));
    if(higher)return Object.freeze({draws:Object.freeze(draws),nextMoveFrame,downJump,boundary:higher,commands:null});
    if(competingSkills.includes("zhao1"))
      return Object.freeze({draws:Object.freeze(draws),nextMoveFrame,downJump,boundary:null,
        commands:Object.freeze({left:false,right:false,attack:false,zhao1:true})});
  }
  // Unsupported competing decisions are detected and reported, never silently
  // interpreted as a legal stock walk/J command.
  const unsupportedJump=level!==6&&jump&&!attack&&!targetJump&&!roofTarget&&!fixture.ordinaryGroundJump?"jump":null;
  const stop=boundary??unsupportedJump;
  return Object.freeze({draws:Object.freeze(draws),nextMoveFrame,downJump,boundary:stop??null,
    commands:stop?null:Object.freeze({left,right,attack,...(jump&&!attack?{jump:true}:{})})});
}
