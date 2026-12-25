import assert from "node:assert/strict";
import {withDefaultCpuFight} from "./helpers/default-cpu-fight.mjs";
await withDefaultCpuFight(async({p,errors})=>{
 const observations=[];let t=-1,axis="";
 async function advance(ms=33){await p.clock.runFor(ms);const rows=await p.evaluate(t=>bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"&&r.tick>t),t);if(rows.length){t=rows.at(-1).tick;observations.push(...rows);}assert.deepEqual(errors,[]);return observations.at(-1);}
 const move=async(next)=>{if(axis===next)return;if(axis)await p.keyboard.up(axis);if(next)await p.keyboard.down(next);axis=next;};
 let decided;
 await advance(1600);
 for(let i=0;i<480;i++){
  const r=await advance(33);if(!r)continue;
  decided=observations.find(v=>v.cpu?.phase==="hurt-target"&&v.cpu.lastDecision?.tick===v.tick&&v.cpu.lastDecision.commands?.attack);
  if(decided)break;
  const dx=r.p2.x-r.p1.x;await move(r.p1.pose!=="idle"&&r.p1.pose!=="walk"?"":((Math.abs(dx)>36||r.p1.facing!==Math.sign(dx))?(dx>0?"d":"a"):""));
 }
 await move("");assert(decided,"CPU did not naturally choose ordinary J against original target state21");
 await advance(900);
 const d=decided.cpu.lastDecision.jump.draws;
 assert.equal(decided.p1.pose,"hurt");assert.equal(decided.p1.actionState,21);
 assert.equal(decided.cpu.sourceLevel,6);assert.equal(d.find(x=>x.id==="attack").threshold,10);assert(!d.some(x=>x.id==="catch1"||x.id==="catch2"));
 const start=observations.find(r=>r.tick>decided.tick&&r.p2.pose==="attack"&&r.p2.frame>=128&&r.p2.frame<132);
 const hit=observations.find(r=>r.tick>decided.tick&&r.tick<=decided.tick+25&&r.contacts.some(c=>c.attacker==="p2"&&c.target==="p1"&&c.id==="k1"&&[132,133].includes(c.sourceFrame)&&c.hpAfter<c.hpBefore));
 assert(start&&hit,"natural selected J must actually enter and hit the original target");
 assert(observations.some(r=>r.p1.pose==="idle"&&r.cpu?.lastDecision?.tick===r.tick&&r.cpu.lastDecision.jump?.draws.some(x=>x.id==="catch1")),"live neutral restores catch draws");
 assert(observations.every(r=>!r.p2HumanInput));
 console.log(JSON.stringify({decision:decided.tick,p1Frame:decided.p1.frame,roll:d.find(x=>x.id==="attack").value,draws:d.map(x=>x.id),start:start.tick,hit:hit.tick,hp:hit.p1.hp}));
});
