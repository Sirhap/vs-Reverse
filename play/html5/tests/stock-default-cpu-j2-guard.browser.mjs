import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 const rows=[];let t=-1,axis="";
 const advance=async(ms=33)=>{await p.clock.runFor(ms);const v=await p.evaluate(t=>bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),t);if(v.length){t=v.at(-1).tick;rows.push(...v);}assert.deepEqual(errors,[]);return rows.at(-1);};
 const move=async(k)=>{if(k===axis)return;if(axis)await p.keyboard.up(axis);if(k)await p.keyboard.down(k);axis=k;};
 let contact,r=await advance(16);
 for(let attempt=0;attempt<12&&!contact;attempt++){
  for(let i=0;i<140;i++){r=await advance(32);const gap=Math.abs(r.p2.x-r.p1.x);if(r.p1.pose==="idle"&&r.p2.actionState===0&&gap>=58&&gap<90&&r.p1.facing===-r.p2.facing&&r.p1.y===570&&r.p2.y===570)break;
   const dx=r.p2.x-r.p1.x;await move(r.p1.pose==="hurt"?"":gap>80||r.p1.facing!==Math.sign(dx)?(dx>0?"d":"a"):gap<58?(dx>0?"a":"d"):"");
  }
  await move("");await p.keyboard.down("j");for(let i=0;i<45;i++){r=await advance(30);if(r.p1.frame>=153&&r.p1.frame<=161)break;}await p.keyboard.up("j");await advance(400);
  contact=rows.find(v=>v.contacts.some(c=>c.attacker==="p1"&&c.target==="p2"&&c.kind==="block"&&c.id==="k2"));

 }
 const decisions=rows.filter(v=>v.p1.frame>=144&&v.p1.frame<=161&&v.cpu?.lastDecision?.tick===v.tick&&v.cpu.lastDecision.pressure);
 if(!contact)console.log(JSON.stringify({j2:rows.filter(v=>v.p1.frame>=144&&v.p1.frame<=161).length,decisions:decisions.slice(0,6).map(v=>[v.tick,v.p1.frame,v.cpu.lastDecision.pressure.reason,v.p2.pose]),last:rows.at(-1)?.p1}));
 assert(contact,"No natural original guard on actual J2 contact");
 const rejected=decisions.find(v=>v.p1.actionState===40&&!v.cpu.lastDecision.commands.down&&v.cpu.lastDecision.pressure.draws.some(d=>d.id==="defense-start"&&d.threshold===0&&!d.passed));
 const hit=contact.contacts.find(c=>c.attacker==="p1"&&c.target==="p2"&&c.kind==="block"&&c.id==="k2");
 assert.equal(hit.sourceFrame,148===hit.sourceFrame?148:149);assert.equal(hit.hpBefore-hit.hpAfter,2.5);assert.equal(hit.energyCost,10);
 const prior=decisions.find(v=>v.tick<=contact.tick&&contact.tick-v.tick<20&&v.cpu.lastDecision.commands.down&&v.p1.actionState===10);
 assert(prior&&prior.cpu.sourceLevel===6,"original held/started guard decision must precede contact");
 assert(prior.cpu.lastDecision.pressure.draws.some(d=>["defense-start","defense-hold"].includes(d.id)&&d.passed&&[9,10].includes(d.threshold)));
 assert(rows.every(v=>!v.p2HumanInput));assert(rejected,"actual post-endAct recovered J2 cannot freshly start guard");
 console.log(JSON.stringify({tick:contact.tick,frame:hit.sourceFrame,hp:[hit.hpBefore,hit.hpAfter],energy:[hit.energyBefore,hit.energyAfter],preceding:prior.tick,recoveryRejected:rejected?.tick,draws:prior.cpu.lastDecision.pressure.draws.filter(d=>d.id.startsWith("defense"))}));
});
