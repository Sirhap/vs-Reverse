import assert from "node:assert/strict";
export async function verifyRukiaReciprocalHp({p,transformed}){
 const read=()=>p.evaluate(()=>{const r=window.bvnStockTrainingFightEvidence.rows.at(-1);
  return {world:r.world,gap:r.p2.x-r.p1.x,p1:r.p1,p2:r.p2,freeze:r.freeze,p1Mode:r.p1Mode,p2Mode:r.p2Mode};});
 const hits=[];let last=(await read()).world,walk="";
 for(let i=0;i<1250&&hits.length<51;i++){
  const r=await read(),free=r.p1.pose==="idle"&&r.p2Mode==="idle"&&!r.freeze,move=Math.abs(r.gap)>39?(r.gap>0?"d":"a"):"";
  if(move!==walk){if(walk)await p.keyboard.up(walk);if(move)await p.keyboard.down(move);walk=move;}
  if(!walk&&free){await p.keyboard.down("Numpad1");await p.clock.runFor(40);await p.keyboard.up("Numpad1");}
  await p.clock.runFor(walk?40:120);
  const batch=await p.evaluate(w=>{const rows=bvnStockTrainingFightEvidence.rows;return {world:rows.at(-1).world,h:rows.filter(r=>r.world>w&&r.contact).map(r=>[r.contact.hpBefore,r.p1.hp,r.contact.hpLost,r.contact.sourceFrame,r.p1.actorSymbol,r.p1.frame,r.freeze,r.contact.effect.symbolId,r.contact.effect.soundId])};},last);last=batch.world;hits.push(...batch.h);
 }
 if(walk)await p.keyboard.up(walk);
 assert.equal(hits.length,51);assert.deepEqual(hits.map(r=>r[1]),Array.from({length:51},(_,i)=>Math.max(0,1000-(i+1)*20)));
 const actor=transformed?952:499,hurt=transformed?950:854;
 assert.deepEqual(hits.slice(-2),[[20,0,20,132,actor,hurt,3,662,3],[0,0,0,132,actor,hurt,3,662,3]]);
 if(!transformed&&process.env.BVN_RUKIA_ZERO_WANKAI==="1"){
  for(let i=0;i<50&&(await read()).p1.pose!=="idle";i++)await p.clock.runFor(20);
  const base=await read();assert.equal(base.p1.hp,0);assert.equal(base.p1.pose,"idle");
  await p.keyboard.down("j");await p.keyboard.down("k");await p.clock.runFor(40);await p.keyboard.up("j");await p.keyboard.up("k");
  const now=await read();assert.equal(now.p1Mode,"wankai");assert.equal(now.p1.hp,0);
  for(let i=0;i<140&&(await read()).p1.actorSymbol!==952;i++)await p.clock.runFor(40);
  const handoff=await read();assert.equal(handoff.p1.actorSymbol,952);assert.equal(handoff.p1.hp,0);
  for(let i=0;i<200;i++){const r=await read();if(r.p1.hp===1000&&r.p1.pose==="idle")break;await p.clock.runFor(40);}
  const end=await read();assert.equal(end.p1.actorSymbol,952);assert.equal(end.p1.hp,1000);assert.equal(end.p1.pose,"idle");
  console.log(JSON.stringify({zeroHpWanKai:true,from:499,to:952,handoffHp:handoff.p1.hp,recovered:end.p1.hp}));return;
 }
 await p.clock.runFor(1800);const r=await read();assert.equal(r.p1.hp,1000);assert.equal(r.p1.pose,"idle");assert.equal(r.p1.actorSymbol,actor);
 console.log(JSON.stringify({actor,reciprocalHits:hits.length,lastTwo:hits.slice(-2),recovered:r.p1.hp}));
}
