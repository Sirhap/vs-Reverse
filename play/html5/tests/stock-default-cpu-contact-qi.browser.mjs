// Actual default entry; no seeded RNG, life/meter writes, diagnostics, or P2 commands.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";

await withDefaultCpuFight(async({p,live,state,until,errors})=>{
  const snapshot=()=>p.evaluate(()=>bvnLocalDuelEvidence.rows.at(-1));
  const initial=await snapshot();
  assert.equal(initial.round,1);
  assert.deepEqual([initial.p1.id,initial.p2.id],["ichigo","naruto"]);
  assert.deepEqual([initial.p1.hp,initial.p2.hp],[1000,1000]);
  assert.deepEqual([initial.p1.qi,initial.p2.qi],[0,0]);
  assert.equal(initial.cpu.scope,"bounded-live-neutral");
  assert.equal(initial.cpu.controlledTape,false);
  // Same actual key and movement gate as the public two-round fixture.
  await p.keyboard.down("d");
  try{await until(s=>s.fight.p1x>live.fight.p1x,"Physical P1 D moves Ichigo",{step:35,limit:60});}
  finally{await p.keyboard.up("d");}
  const movement=(await snapshot()).p1.x-initial.p1.x;
  let last=initial.tick-1,prev=null,roundEnded=false,witness=null,held=null,
    seen=[],latest=null;
  async function steer(key){
    if(held===key)return;
    if(held)await p.keyboard.up(held);
    held=key;if(held)await p.keyboard.down(held);
  }
  try{
    for(let i=0;i<360&&!witness&&!roundEnded;i++){
      const rows=await p.evaluate(t=>bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t).map(r=>({
        t:r.tick,round:r.round,open:r.sourceActionOpen,animated:r.animation,frozen:r.frozen,
        p1:r.p1,p2:r.p2,contacts:r.contacts,cpu:r.cpu?.scope,tape:r.cpu?.controlledTape,human:r.p2HumanInput,
      })),last);
      for(const r of rows){
        last=r.t;
        if(r.round!==1){roundEnded=true;break;}
        latest=r;
        assert.equal(r.cpu,"bounded-live-neutral");assert.equal(r.human,false);assert.equal(r.tape,false);
        for(const c of r.contacts){
          seen.push({t:r.t,id:c.id,kind:c.kind,pair:[c.attacker,c.target],qiBefore:prev?[prev.p1.qi,prev.p2.qi]:null,
            qiAfter:[r.p1.qi,r.p2.qi],hp:[r.p1.hp,r.p2.hp],sourceFrame:c.sourceFrame});
        }
        const k1=r.contacts.find(c=>c.attacker==="p2"&&c.target==="p1"&&c.kind==="hit"&&c.id==="k1"&&
          [132,133].includes(c.sourceFrame)&&c.hpBefore-c.hpAfter===20);
        // Same signed ordinary J1, no simultaneous hit/assist/meter cap.
        if(k1&&r.contacts.length===1&&prev?.t===r.t-1&&r.open&&r.animated&&
           prev.p1.qi<=298.4&&prev.p2.qi<=296.6&&prev.p1.hp===k1.hpBefore&&r.p1.hp===k1.hpAfter&&
           r.p2.hp===prev.p2.hp){
          witness={tick:r.t,frame:k1.sourceFrame,contact:k1.id,damage:k1.hpBefore-k1.hpAfter,
            p1Hp:[prev.p1.hp,r.p1.hp],p2Hp:[prev.p2.hp,r.p2.hp],before:[prev.p1.qi,prev.p2.qi],after:[r.p1.qi,r.p2.qi],
            actualDelta:[r.p1.qi-prev.p1.qi,r.p2.qi-prev.p2.qi],expectedDelta:[1.6,3.4]};
          break;
        }
        prev=r;
      }
      if(witness||roundEnded)break;
      // Give the autonomous CPU at least 180 callbacks to pursue a still target
      // first. Only close a large lingering neutral gap, not an active attack.
      if(latest&&latest.t-initial.tick>180){
        const dx=latest.p2.x-latest.p1.x;
        const neutral=[latest.p1,latest.p2].every(a=>a.actionState===0&&["idle","walk"].includes(a.pose));
        await steer(neutral&&Math.abs(dx)>(held?55:90)?dx>0?"d":"a":null);
      }
      await p.clock.runFor(100);assert.deepEqual(errors,[]);
    }
  }finally{await steer(null);}
  console.log(JSON.stringify({mode:22,realDefaultEntry:true,physicalP1Movement:movement,
    p2Human:false,naturalRng:true,witness,seen,roundEnded,last,latest:latest&&{
      pose:[latest.p1.pose,latest.p2.pose],hp:[latest.p1.hp,latest.p2.hp],qi:[latest.p1.qi,latest.p2.qi]}},null,2));
  assert(witness,"INCONCLUSIVE: no isolated signed CPU k1 actual contact");
  assert(Math.abs(witness.actualDelta[0]-1.6)<1e-9,
    "RED: actual ordinary J1 recipient must gain 1.6 Qi");
  assert(Math.abs(witness.actualDelta[1]-3.4)<1e-9,
    "RED: actual ordinary J1 owner must gain 3.4 Qi");
  assert.deepEqual(errors,[]);
  console.log("PASS real Mode22 ordinary P2 J1 Qi accounting");
});
