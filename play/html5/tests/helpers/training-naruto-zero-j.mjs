import assert from "node:assert/strict";
export {recordNarutoJ1Audio} from "./mode21-naruto-directional-j.mjs";
export async function verifyTrainingNarutoZeroJ({p}){
 const read=()=>p.evaluate(()=>{const r=bvnStockTrainingFightEvidence.rows.at(-1);return {world:r.world,gap:r.p2.x-r.p1.x,p1:r.p1,p2:r.p2,worldRan:r.worldRan};});
 const voiceBase=(await p.evaluate(()=>__narutoJ1Audio)).length;
 const hits=[];let last=(await read()).world,walk="";
 for(let i=0;i<1500&&hits.length<51;i++){
  const r=await read(),free=r.p1.frame===1&&r.p2.frame===1&&r.worldRan,move=Math.abs(r.gap)>38?(r.gap>0?"d":"a"):"";
  if(move!==walk){if(walk)await p.keyboard.up(walk);if(move)await p.keyboard.down(move);walk=move;}
  if(!walk&&free){await p.keyboard.down("Numpad1");await p.clock.runFor(40);await p.keyboard.up("Numpad1");}
  await p.clock.runFor(walk?40:110);
  const batch=await p.evaluate(w=>{const rows=bvnStockTrainingFightEvidence.rows;return {world:rows.at(-1).world,h:rows.filter(r=>r.world>w&&r.contacts.some(c=>c.attacker==="p2")).map(r=>{const c=r.contacts.find(c=>c.attacker==="p2");return [c.hpBefore,c.hpAfter,c.hpLost,c.sourceFrame,r.p1.frame,r.p1.actionState,c.effect.symbolId,c.effect.soundId];})};},last);
  last=batch.world;hits.push(...batch.h);
 }
 if(walk)await p.keyboard.up(walk);
 assert.equal(hits.length,51);
 assert.deepEqual(hits.map(x=>x[1]),Array.from({length:51},(_,i)=>Math.max(0,1000-20*(i+1))));
 assert.deepEqual(hits.slice(-2),[[20,0,20,132,777,21,662,3],[0,0,0,132,777,21,662,3]]);
 await p.clock.runFor(1800);
 const end=await read();assert.equal(end.p1.hp,1000);assert.equal(end.p1.frame,1);
 const timing=await p.evaluate(()=>{const rr=bvnStockTrainingFightEvidence.rows;const restored=rr.findLastIndex(r=>r.restore.patches.some(x=>x.seat==="p1"&&x.key==="hp"&&x.before===0&&x.after===1000));const lastHurt=rr.findLastIndex((r,i)=>i<restored&&r.worldRan&&r.p1.actionState===21);return {restored,lastHurt,steps:rr.slice(lastHurt+1,restored+1).filter(r=>r.worldRan).length};});
 assert(timing.restored>timing.lastHurt&&timing.lastHurt>=0);assert.equal(timing.steps,60);
 const heard=await p.evaluate(()=>__narutoJ1Audio);assert.equal(heard.slice(voiceBase).filter(i=>i===3).length,51);
 console.log(JSON.stringify({mode:40,narutoJHits:51,lastTwo:hits.slice(-2),recovered:end.p1.hp,restoreActiveTicks:60,actualHitSounds:51}));
}
