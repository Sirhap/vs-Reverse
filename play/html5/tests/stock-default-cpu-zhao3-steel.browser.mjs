// Do not seed or alter CPU decisions. Pursue with the physical controls; strike
// only after observing the source AI grant (before P2's windup), as a player could.
import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
  await p.evaluate(()=>{
    const sounds=window.heardArmor=[];
    const start=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
      const b=this.buffer;
      if(b?.length===30848&&b.sampleRate===22050&&b.numberOfChannels===1)
        sounds.push((window.bvnLocalDuelEvidence.rows.at(-1)?.tick??-1)+1);
      return start.apply(this,args);
    };
  });
  let axis="",j=false,observed=null,seek=0;
  const attempts=[];
  async function key(a,want){if(a!==want){if(a)await p.keyboard.up(a);if(want)await p.keyboard.down(want);}return want;}
  for(let i=0;i<4400&&!observed;i++){
    await p.clock.runFor(16);
    const a=await p.evaluate(()=>{const r=window.bvnLocalDuelEvidence.rows.at(-1);
      return {p1:r.p1,p2:r.p2,round:r.round,t:r.tick,stage:r.stage,active:r.sourceActionOpen,
        contacts:r.contacts,grant:r.cpu?.lastDecision?.tick===r.tick&&r.cpu.lastDecision.commands?.zhao3===true};});
    assert.deepEqual(errors,[]);
    if(a.contacts?.some(c=>c.kind==="steel")){observed=a;break;}
    if(a.stage!=="active"||!a.active)continue;
    const dx=a.p2.x-a.p1.x;
    if(a.grant&&Math.abs(dx)<65&&a.p1.pose!=="hurt"&&!j){
      axis=await key(axis,"");await p.keyboard.down("j");j=true;seek=a.t+6;attempts.push([a.t,dx,a.p1.frame]);
    }else if(j&&a.t>=seek){await p.keyboard.up("j");j=false;}
    else if(!j)axis=await key(axis,Math.abs(dx)>29?dx>0?"d":"a":"");
  }
  if(j)await p.keyboard.up("j");if(axis)await p.keyboard.up(axis);
  assert(observed,"No natural steel counter witnessed: "+JSON.stringify(attempts));
  const hit=observed.contacts.find(c=>c.kind==="steel");
  assert.equal(hit.id,"k1");assert.equal(hit.target,"p2");assert.equal(hit.hpBefore-hit.hpAfter,26);
  assert.equal(observed.p2.pose,"zhao3");assert.equal(hit.effectSoundId,31);
  const ticks=await p.evaluate(()=>window.heardArmor);assert(ticks.includes(observed.t));
  await p.clock.runFor(500);
  const history=await p.evaluate(t=>window.bvnLocalDuelEvidence.rows.filter(r=>r.tick>=t&&r.tick<=t+27)
    .map(r=>[r.tick,r.p2.frame,r.p2.hp]),observed.t);
  assert(history.filter(r=>r[1]===observed.p2.frame).length>=24);
  assert(history.some(r=>r[1]>observed.p2.frame));
  console.log(JSON.stringify({mode:22,tick:observed.t,moveFrame:observed.p2.frame,damage:hit.hpLost,
    hp:observed.p2.hp,energy:observed.p2.energy,freezeObserved:24,sound:31,attempts}));
});
