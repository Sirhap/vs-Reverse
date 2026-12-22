// Timed front defense against the real CPU decision. The player holds S only after
// Naruto telegraphs 招3; holding it permanently would change the CPU's decisions.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
  let after=-1,latest,move=null,down=false,saw=null;
  await p.evaluate(()=>{
    const start=AudioBufferSourceNode.prototype.start;window.z3GuardSamples=[];
    AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer)window.z3GuardSamples.push(this.buffer.length);
      return start.apply(this,args);};
  });
  for(let n=0;n<1200&&!saw;n++){
    const rows=await p.evaluate(after=>window.bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>after).map(r=>
      ({tick:r.tick,p1:r.p1,p2:r.p2,human:r.p2HumanInput,h:r.contacts.find(c=>c.sourceAction==="naruto-zhao3"&&c.kind==="block"),
        sparks:r.effects?.zhao3?.hits??[]})),after);
    for(const r of rows){
      after=r.tick;latest=r;assert.equal(r.human,false);
      if(r.h&&r.sparks.some(e=>e.symbol===(r.h.id==="zh3"?603:554))){saw=r;break;}
    }
    const holding=latest?.p2.pose==="zhao3"&&latest.p2.frame>=490&&latest.p2.frame<=507;
    let key=null;
    if(!holding&&latest?.p1.actionState===0&&Math.abs(latest.p2.x-latest.p1.x)>50)key=latest.p2.x>latest.p1.x?"d":"a";
    if(move!==key){if(move)await p.keyboard.up(move);if(key)await p.keyboard.down(key);move=key;}
    if(down!==holding){if(holding)await p.keyboard.down("s");else await p.keyboard.up("s");down=holding;}
    await p.clock.runFor(60);assert.deepEqual(errors,[]);
  }
  if(move)await p.keyboard.up(move);if(down)await p.keyboard.up("s");
  assert(saw,"No real front block on a CPU 招3");const {h,p1}=saw;
  const samples=await p.evaluate(()=>window.z3GuardSamples),mid=h.id==="zh3";
  assert.equal(p1.hp,h.hpAfter);assert.equal(h.hpBefore-h.hpAfter,mid?1.5:3);
  assert.equal(h.energyBefore-h.energyAfter,mid?6:12);assert.equal(p1.energy,h.energyAfter);
  assert(samples.includes(mid?13750:14842));
  console.log(JSON.stringify({tick:saw.tick,frame:h.sourceFrame,hp:[h.hpBefore,h.hpAfter],stamina:[h.energyBefore,h.energyAfter],
    effect:saw.sparks.at(-1).symbol,soundSamples:mid?13750:14842,down:p1.down}));
});
