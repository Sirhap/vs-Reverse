// Read-only observations of the native game; all actions come from real P1 inputs.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
function observe(p,errors){
  const sample=after=>p.evaluate(after=>{
    const rows=window.bvnLocalDuelEvidence.rows;
    return rows.filter(r=>r.stage==="active"&&r.tick>after).map(r=>({
      tick:r.tick,x:r.p1.x,cx:r.p2.x,cy:r.p2.y,
      a:r.p1.pose,b:r.p2.pose,guard:r.p2.guarding,ground:r.p2.down,
      left:r.p2.left,right:r.p2.right,phase:r.cpu?.phase,human:r.p2HumanInput,
      decision:r.cpu?.lastDecision?.tick===r.tick?r.cpu.lastDecision:null,
      contacts:r.contacts.map(c=>({kind:c.kind,attacker:c.attacker,target:c.target})),
    }));
  },after);
  const observations=[];
  async function advance(ms){
    await p.clock.runFor(ms);
    observations.push(...await sample(observations.at(-1)?.tick??-1));
    assert.deepEqual(errors,[]);
  }
  return {advance,rows:()=>observations,last:()=>observations.at(-1)};
}
await withDefaultCpuFight(async({p,errors})=>{
  const {advance,rows}=observe(p,errors);
  await advance(16);
  // Keep the ground-neutral observation separate from random close-range skill
  // selection. Starting K immediately could skip every preceding neutral roll.
  for(let i=0;i<95&&!rows().some(r=>r.decision?.jump?.reason==="height"&&!r.decision.commands.jump);i++)
    await advance(33);
  // Jump from both stand-off and near distances, never force the CPU's random source or decision.
  for(let i=0;i<4;i++){
    await p.keyboard.down("k");await advance(75);await p.keyboard.up("k");await advance(625);
    await advance(650);
  }
  const all=rows(),a=all.filter(r=>r.decision).map(r=>({r,d:r.decision}));
  const actualWalk=all.some((r,i)=>i>0&&r.b==="walk"&&r.cx!==all[i-1].cx&&
    (r.left&&r.cx>r.x||r.right&&r.cx<r.x));
  const neutralNoJump=a.some(({d})=>d.jump?.reason==="height"&&!d.commands.jump);
  const airTried=a.some(({d})=>d.jump?.height>50&&d.jump.draws.some(x=>x.id==="jump"&&x.threshold===6));
  const cpuJump=all.some(r=>r.cy<570&&r.b==="jump");

  const lowerAirNoJump=a.some(({r,d})=>r.a==="jump"&&d.jump?.height>0&&d.jump.height<=50&&!d.commands.jump);
  const summary={actualWalk,neutralNoJump,lowerAirNoJump,airTried,cpuJump};
  console.log(JSON.stringify(summary));assert(actualWalk&&neutralNoJump&&lowerAirNoJump&&airTried&&cpuJump);
  assert(all.every(r=>r.human===false));
});

await withDefaultCpuFight(async({p,errors})=>{
  const {advance,rows,last}=observe(p,errors);
  await advance(17);
  // Meet the approaching CPU in the centre, not at a wall or after unrelated hurt/assist states.
  await p.keyboard.down("d");
  for(let i=0;i<125;i++){
    await advance(16);
    const r=last();
    if(Math.abs(r.cx-r.x)<=108)break;
  }
  await p.keyboard.up("d");const start=last();
  assert(Math.abs(start.cx-start.x)>=65&&Math.abs(start.cx-start.x)<=110);
  await p.keyboard.down("u");await advance(90);await p.keyboard.up("u");await advance(1200);
  const all=rows();
  const guarded=all.some(r=>r.guard&&r.b==="guard"&&r.a==="ground-u");
  const blocked=all.some(r=>r.contacts.some(c=>c.kind==="block"&&c.target==="p2"));
  const noPressure=all.some(r=>r.a==="idle"&&!r.ground&&!r.guard);
  console.log(JSON.stringify({guarded,blocked,noPressure,initialGap:Math.abs(start.cx-start.x)}));
  assert(guarded&&blocked&&noPressure);
});

await withDefaultCpuFight(async({p,errors})=>{
  const {advance,rows,last}=observe(p,errors);
  await advance(16);
  // Source state 10 has zero Level 6 defense-start probability at dx >= 100.
  await p.keyboard.down("j");await advance(55);await p.keyboard.up("j");await advance(650);
  const farJ=rows().filter(r=>r.a==="attack"&&Math.abs(r.x-r.cx)>=100);
  assert(farJ.length&&farJ.every(r=>!r.guard&&!r.ground));
  // Then put P1 within ordinary melee reach. Movement inside the 40-unit keep radius
  // may cease, while the same CPU can still select and land its normal ground J.
  await p.keyboard.down("d");
  for(let i=0;i<180;i++){
    await advance(33);const r=last();
    if(Math.abs(r.cx-r.x)<=37)break;
  }
  await p.keyboard.up("d");await advance(2300);
  const stoppedAtMelee=r=>Math.abs(r.x-r.cx)<=40&&r.phase==="neutral"&&r.decision&&
    !r.decision.commands.left&&!r.decision.commands.right;
  // A legal CPU special may push P1 out of the ordinary J spacing before
  // the first neutral roll there. Walk back into reach instead of assuming
  // that a fixed number of wall callbacks includes that independent case.
  let axis="";
  for(let i=0;i<360&&!rows().some(stoppedAtMelee);i++){
    const r=last(),dx=r.cx-r.x;
    const next=Math.abs(dx)>34?(dx>0?"d":"a"):"";
    if(axis!==next){if(axis)await p.keyboard.up(axis);if(next)await p.keyboard.down(next);axis=next;}
    await advance(33);
  }
  if(axis)await p.keyboard.up(axis);
  const all=rows();
  const closeHold=all.some(stoppedAtMelee);
  const hit=all.some(r=>r.contacts.some(c=>c.attacker==="p2"&&c.target==="p1"));
  console.log(JSON.stringify({farJWithoutGuard:farJ.length,closeHold,closeCpuHit:hit,nearestGap:Math.min(...all.map(r=>Math.abs(r.x-r.cx)))}));
  assert(closeHold&&hit);
});
