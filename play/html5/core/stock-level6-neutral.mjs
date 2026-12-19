// BVN 3.3 Level 6 FighterAILogic / FighterAILogicBase callbacks.
// Narrow evidence oracle: same-floor, neutral living target, ordinary grounded
// CPU idle/walk, opposite facings, no other targets, no hitstop, qi below 100.
// No global RNG substitute or claim of complete/default CPU AI.
const staticSkills=Object.freeze(["skill1","skill2","zhao1","zhao2","zhao3"]);
const walkingSkills=Object.freeze(["skill2","zhao1","zhao3"]);

export function traceStockLevel6Neutral({cpu,target,moveFrame,fixture,tape}={}){
  if(fixture?.level!==6||fixture?.otherTargets!==0||fixture?.defenseWasHeld!==false||
    fixture?.targetCanBeHit!==true||fixture?.exactAuthoredGeometry!==true||
    cpu?.state!==0||target?.state!==0||cpu?.alive!==true||target?.alive!==true||
    cpu?.inAir!==false||target?.inAir!==false||!["idle","walk"].includes(cpu.pose)||
    !["idle","walk"].includes(target.pose)||!Number.isFinite(cpu.x)||!Number.isFinite(target.x)||
    !Number.isFinite(cpu.y)||cpu.y!==target.y||![1,-1].includes(cpu.facing)||target.facing!==-cpu.facing||
    !Number.isFinite(cpu.energy)||cpu.energy<0||!Number.isFinite(cpu.qi)||cpu.qi<0||cpu.qi>=100||
    !Number.isInteger(moveFrame)||moveFrame<0||moveFrame>60)return null;
  const skills=cpu.pose==="walk"?walkingSkills:staticSkills;
  if(!["attack",...skills].every(key=>typeof fixture.inRange?.[key]==="boolean")||
    !skills.every(key=>typeof fixture.breaksDefense?.[key]==="boolean"))return null;
  const expected=14-(staticSkills.length-skills.length)+Number(moveFrame===60);
  if(!Array.isArray(tape)||tape.length!==expected||!tape.every(n=>typeof n==="number"&&n>=0&&n<1))return null;
  let cursor=0;
  const draws=[];
  function sample(id,threshold){
    const value=tape[cursor++],passed=value*10<threshold;
    draws.push(Object.freeze({id,threshold,value,passed}));
    return passed;
  }
  const dx=Math.abs(cpu.x-target.x);
  const dash=sample("dash",cpu.energy>=40&&dx>200?9:0);
  const attack=sample("attack",10)&&fixture.inRange.attack;
  const competingSkills=skills.filter(k=>sample(k,fixture.breaksDefense[k]?0:.2)&&fixture.inRange[k]);
  const catch1=sample("catch1",dx<50?1:0);
  const catch2=sample("catch2",dx<50?1:0);
  sample("assist",0);
  // addContOrder sorts descending. For these positive three-digit priorities
  // the source's default lexicographic sort orders 300, 150, 110 as written.
  const selectedCatch=attack?null:catch1?"catch1":catch2?"catch2":null;
  const pursue=moveFrame<60||sample("move",10);
  const keep=selectedCatch?15:40;
  const left=pursue&&cpu.x>target.x+keep,right=pursue&&cpu.x<target.x-keep;
  const nextMoveFrame=left||right?(moveFrame<60?moveFrame+1:0):60;
  sample("jump",0);sample("jumpDown",0);
  const downJump=sample("downJump",5);
  sample("defense",0);
  const boundary=dash?"dash":competingSkills[0]??selectedCatch;
  // Unsupported competing decisions are detected and reported, never silently
  // interpreted as a legal stock walk/J command.
  return Object.freeze({draws:Object.freeze(draws),nextMoveFrame,downJump,boundary:boundary??null,
    commands:boundary?null:Object.freeze({left,right,attack})});
}
