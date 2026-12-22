// Actual homepage → Mode22, no seeded RNG, state mutation or P2 human input.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
  await p.evaluate(()=>{
    const records=window.actualSkillAudio=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      if(this.buffer){const b=this.buffer;
        records.push({tick:(window.bvnLocalDuelEvidence?.rows.at(-1)?.tick??-1)+1,n:b.length,hz:b.sampleRate,ch:b.numberOfChannels});
      }
      return start.apply(this,args);
    };
  });
  const rows=[];
  const advance=async ms=>{
    await p.clock.runFor(ms);
    rows.push(...await p.evaluate(after=>window.bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>after)
      .map(r=>({tick:r.tick,anim:r.animation,p2:r.p2,p1:r.p1,round:r.round,human:r.p2HumanInput,
        grant:r.cpu?.lastDecision?.tick===r.tick&&r.cpu.lastDecision.commands?.zhao3===true})),rows.at(-1)?.tick??-1));
    assert.deepEqual(errors,[]);
  };
  // Maintain non-J melee spacing naturally. At close J range the ordinary
  // attack is certain, but source priority may still award an earlier skill.
  await p.keyboard.down("d");
  for(let i=0;i<60;i++){await advance(16);const a=rows.at(-1);if(a&&Math.abs(a.p1.x-a.p2.x)<90)break;}
  await p.keyboard.up("d");
  let first;
  for(let i=0;i<350&&!first;i++){await advance(175);first=rows.find(r=>r.p2.pose==="zhao3");}
  assert(first,"No autonomous Naruto 招3 before the verified fight ended");
  for(let i=0;i<40;i++){
    await advance(90);
    if(rows.some(r=>r.tick>first.tick&&r.round===first.round&&r.p2.frame===1&&r.p2.pose==="idle"))break;
  }
  const started=rows.findLast(r=>r.tick<=first.tick&&r.grant);assert(started);
  assert.equal(first.tick,started.tick+1);
  const cycle=rows.filter(r=>r.tick>=first.tick&&r.round===first.round);
  const skill=cycle.filter(r=>r.p2.pose==="zhao3");
  assert(skill.every(r=>r.p2.actionState===11&&!r.human));
  for(const frame of [491,494,495,496,498,503,504,505,510])assert(skill.some(r=>r.p2.frame===frame));
  const lift=skill.find(r=>r.p2.inAir);assert(lift&&lift.p2.y<570);
  assert(cycle.some(r=>r.p2.frame===69&&r.p2.pose==="jump"));
  assert(cycle.some(r=>r.p2.frame===74&&r.p2.pose==="jump"));
  assert(cycle.some(r=>r.p2.frame===1&&r.p2.pose==="idle"));
  const heard=await p.evaluate(()=>window.actualSkillAudio);
  const expected=[[494,8064,22050,2],[495,8064,44100,1],[503,8064,22050,2],[505,8261,22050,1]];
  for(const [frame,n,hz,ch] of expected){
    const tick=skill.find(r=>r.p2.frame===frame).tick;
    assert(heard.some(e=>e.tick===tick&&e.n===n&&e.hz===hz&&e.ch===ch),"missing source WebAudio cue F"+frame+" at "+tick+": "+JSON.stringify(heard));
  }
  console.log(JSON.stringify({audio:expected,mode:22,decision:started.tick,first:first.tick,apex:Math.min(...cycle.map(r=>r.p2.y)),fall:69,land:74,stood:1}));
});
