import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 const seen=[];let lastTick=-1;const tick=async(ms=33)=>{await p.clock.runFor(ms);const chunk=await p.evaluate(t=>bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),lastTick);
  if(chunk.length){lastTick=chunk.at(-1).tick;seen.push(...chunk);}assert.deepEqual(errors,[]);return seen.at(-1);};
 let r=await tick();let axis="";
 const move=async(key)=>{if(axis!==key){if(axis)await p.keyboard.up(axis);if(key)await p.keyboard.down(key);axis=key;}};
 const k=async()=>{await p.keyboard.down("k");await tick(100);await p.keyboard.up("k");};
 // Lead the unmodified CPU to the right-hand Xianshi rooftop by genuine walk/jump inputs.
 const bothReady=r=>r.p1.y<550&&r.p1.pose==="idle"&&r.p2.y<550&&r.p2.pose==="idle";
 for(let attempt=0;attempt<12&&!bothReady(r);attempt++){
   for(let i=0;i<120;i++){r=await tick();if(r.p1.x>=685)break;await move("d");if(r.p1.x>r.p2.x-40&&r.p1.x<r.p2.x+40&&r.p1.pose==="idle")await k();}
   await move("d");await k();
   for(let i=0;i<100;i++){r=await tick();if(r.p1.x>=820){await move("");break;}}
   await move("");
   for(let i=0;i<100;i++){r=await tick();if(r.p1.y<550&&r.p1.pose==="idle"&&r.p2.y<550&&r.p2.pose==="idle")break;}
   if(bothReady(r))break;
   await move("a");for(let i=0;i<100;i++){r=await tick();if(r.p1.x<660)break;}await move("");
 }
 const perched=bothReady(r)?r:null;
 assert(perched,"CPU and player never naturally settled together on roof");console.log("perched",JSON.stringify([r.tick,r.p1.x,r.p1.y,r.p2.x,r.p2.y,r.p1.facing,r.p2.facing]));
 // P1 uses the original stationary S+K floor-drop, not a modified coordinate.
 await move("");
 for(let i=0;i<140;i++){r=await tick(16);if(r.p1.pose==="idle"&&r.p1.y<550){
   await p.keyboard.down("s");await p.keyboard.down("k");await tick(100);await p.keyboard.up("k");await p.keyboard.up("s");
  }if(r.p1.y===570&&r.p1.pose==="idle")break;}
 if(r.p1.x>975){await move("a");await tick(160);await move("");r=await tick(33);}
 // Face the roof CPU from ground if crossing changed P1 orientation.
 if(r.p1.facing!==Math.sign(r.p2.x-r.p1.x)){await move(r.p2.x>r.p1.x?"d":"a");await tick(35);await move("");}
 for(let i=0;i<220&&!seen.some(r=>r.cpu?.lastDecision?.tick===r.tick&&r.cpu.phase==="lower-target"&&r.cpu.lastDecision.commands?.down);i++)r=await tick();
 await tick(900);
  const goal=seen.find(r=>r.cpu?.lastDecision?.tick===r.tick&&r.cpu.phase==="lower-target"&&r.cpu.lastDecision.commands?.down===true);
 assert(goal,"CPU never selected original roof drop");
 const draw=goal.cpu.lastDecision.jump.draws.find(d=>d.id==="jumpDown");
 assert.equal(draw.threshold,6);assert(draw.value<.6&&draw.passed);
 assert(seen.some(r=>r.tick>goal.tick&&r.p2.frame===69&&r.p2.pose==="jump")&&seen.some(r=>r.tick>goal.tick&&r.p2.y===570&&r.p2.pose==="idle"));
 assert(seen.every(r=>!r.p2HumanInput));assert.equal(goal.cpu.sourceLevel,6);console.log(JSON.stringify({perched:perched.tick,goal:goal.tick,height:goal.p1.y-goal.p2.y,roll:draw.value,threshold:draw.threshold,landed:seen.find(r=>r.tick>goal.tick&&r.p2.y===570&&r.p2.pose==="idle").tick}));
});
