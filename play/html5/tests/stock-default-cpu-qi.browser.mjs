import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";

// The same F275 skill credit as Mode40, with an autonomous CPU and no
// TrainingCtrler. Count animation advances so hitstop cannot pad the wait.
await withDefaultCpuFight(async({p,errors})=>{
  const rows=()=>p.evaluate(()=>bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.sourceActionOpen));
  const start=(await rows()).at(-1);
  assert.deepEqual([start.p1.qi,start.p2.qi],[0,0]);
  await p.keyboard.down("u");
  await p.clock.runFor(45);
  await p.keyboard.up("u");
  let trace=[];
  for(let i=0;i<60;i++){
    await p.clock.runFor(100);
    trace=(await rows()).filter(r=>r.tick>start.tick);
    if(trace.filter(r=>r.animation).length>=65)break;
  }
  assert.deepEqual(errors,[]);
  const credit=trace.find(r=>r.p1.frame===275);
  assert(credit,"actual neutral U");
  assert.equal(credit.p1.qi,5);
  assert(trace.some(r=>r.p1.frame===281&&r.groundUShots?.length));
  const after=trace.filter(r=>r.tick>credit.tick);
  assert(after.filter(r=>r.animation).length>=60&&after.length>=120);
  assert(after.every(r=>r.round===start.round&&!r.p2HumanInput&&!r.cpu.controlledTape&&r.p1.qi>=5&&r.p1.qi<300));
  console.log(JSON.stringify({mode:22,qi:[start.p1.qi,credit.p1.qi,after.at(-1).p1.qi],
    animations:after.filter(r=>r.animation).length,callbacks:after.length,hp:after.at(-1).p2.hp}));
});
