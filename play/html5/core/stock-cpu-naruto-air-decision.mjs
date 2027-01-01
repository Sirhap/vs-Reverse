// Source #737 non-contingent airborne grants (FighterMcCtrler.setAirAllAct).
// AImain ranges are checked independently by the authentic live host.
const f=Object.freeze;
export function traceStockNarutoAirJumpJ({cpu,target,moveFrame,rng,attackRange,skillRange,groundTarget}){
 if(!cpu||!target||![0,14].includes(cpu.state)||!cpu.inAir||![0,14].includes(target.state)||!Number.isFinite(cpu.energy)||
    !Number.isInteger(moveFrame)||moveFrame<0||moveFrame>60||typeof rng!=="function")return null;
 const draws=[];let valid=true;
 function sample(id,threshold){const value=rng();valid=valid&&typeof value==="number"&&value>=0&&value<1;
  const passed=valid&&value*10<threshold;draws.push(f({id,threshold,value,passed}));return passed;}
 const dx=Math.abs(cpu.x-target.x);
 const dash=sample("dash",dx>200&&cpu.energy>=40&&cpu.facing!==target.facing?9:0);
 const attack=sample("attackAIR",10)&&cpu.y<target.y&&attackRange;
 // Original AIR attack and skill are distinct grants; skill is later in renderAirAction.
 const skill=sample("skillAIR",.2)&&skillRange;
 const catch1=sample("catch1",dx<50?1:0),catch2=sample("catch2",dx<50?1:0);
 sample("assist",0);
 const keep=!attack&&(catch1||catch2)?15:40;
 const moving=moveFrame<60||sample("move",10);
 let left=moving&&cpu.x>target.x+keep,right=moving&&cpu.x<target.x-keep;
 const nextMoveFrame=left||right?(moveFrame<60?moveFrame+1:0):60;
 if(cpu.facing===target.facing&&!left&&!right){left=cpu.x>target.x;right=!left;}
 const jump=sample("jump",cpu.y>target.y+50?6:0);
 sample("jumpDown",cpu.y<target.y-50?6:0);sample("downJump",5);sample("defense",0);
 if(!valid)return null;
 // Air J consumes the jump budget and clears the later AIR skill/dash grants.
 const boundary=attack?(groundTarget?null:"airborne-target-air-j"):skill?"skillAIR":jump?"air-jump":dash?"air-dash":null;
 return f({draws:f(draws),nextMoveFrame,boundary,commands:boundary?null:f({left,right,attack:false,...(attack?{airJ:true}:{})}),
  attackRange,skillRange,groundTarget});
}
