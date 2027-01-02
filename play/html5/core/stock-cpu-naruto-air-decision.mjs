// Source #737 non-contingent airborne grants (FighterMcCtrler.setAirAllAct).
// AImain ranges are checked independently by the authentic live host.
import {arcadeSourceDifficultyThreshold} from "./stock-arcade-difficulty-thresholds.mjs";
const f=Object.freeze;
export function traceStockNarutoAirJumpJ({cpu,target,moveFrame,rng,level=6,attackRange,skillRange,groundTarget,jumpGranted=true,launchPending=false}){
 if(!Number.isInteger(level)||level<1||level>6||!cpu||!target||
    (level!==6&&(cpu.id!=="naruto"||target.id!=="ichigo"))||![0,14].includes(cpu.state)||!cpu.inAir&&!launchPending||![0,14].includes(target.state)||!Number.isFinite(cpu.energy)||
    !Number.isInteger(moveFrame)||moveFrame<0||moveFrame>60||typeof rng!=="function")return null;
 const draws=[];let valid=true;
 function sample(id,threshold){const value=rng();valid=valid&&typeof value==="number"&&value>=0&&value<1;
  const passed=valid&&value*10<threshold;draws.push(f({id,threshold,value,passed}));return passed;}
 const dx=Math.abs(cpu.x-target.x);
 const args={level,state:target.state,dist:dx,deltaY:cpu.y-target.y,energy:cpu.energy,opposite:cpu.facing!==target.facing,
  toward:cpu.facing===(target.x>cpu.x?1:-1)};
 const prob=(key,extra={})=>arcadeSourceDifficultyThreshold(key,{...args,...extra});
 const dash=sample("dash",prob("dash"));
 const attack=sample("attackAIR",prob("attack"))&&cpu.y<target.y&&attackRange;
 // Original AIR attack and skill are distinct grants; skill is later in renderAirAction.
 const skill=sample("skillAIR",prob("skill",{breaks:false}))&&skillRange;
 const catch1=sample("catch1",prob("catch")),catch2=sample("catch2",prob("catch"));
 sample("assist",prob("assist"));
 const keep=!attack&&(catch1||catch2)?15:40;
 const moving=moveFrame<60||sample("move",prob("move"));
 let left=moving&&cpu.x>target.x+keep,right=moving&&cpu.x<target.x-keep;
 const nextMoveFrame=left||right?(moveFrame<60?moveFrame+1:0):60;
 if(cpu.facing===target.facing&&!left&&!right){left=cpu.x>target.x;right=!left;}
 const jump=sample("jump",prob("jump"));
 sample("jumpDown",prob("jumpDown"));sample("downJump",prob("downJump"));sample("defense",prob("defense"));
 if(!valid)return null;
 // Air J consumes the jump budget and clears the later AIR skill/dash grants.
 const boundary=attack?(groundTarget?null:"airborne-target-air-j"):skill?"skillAIR":jump&&jumpGranted?"air-jump":dash?"air-dash":null;
 return f({draws:f(draws),nextMoveFrame,boundary,commands:boundary?null:f({left,right,attack:false,...(attack?{airJ:true}:{})}),
  attackRange,skillRange,groundTarget});
}
