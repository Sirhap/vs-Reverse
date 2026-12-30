import assert from "node:assert/strict";
export async function exerciseItachiU({p,c,route}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(ok,label){
  for(let i=0;i<480;i++){const r=await read();if(ok(r))return r;await p.clock.runFor(22);}
  throw Error(label+" "+JSON.stringify(await read()));
 }
 const idle=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&!r.itachiShots?.length&&r.p1.hp===1000,"both recovered");
 const media=()=>p.evaluate(()=>itachiGroundObserved);
 const cdp=await c.newCDPSession(p);
 const button=p.locator('#local-duel-controls [data-key="Numpad4"]');
 assert(await button.isVisible());
 async function cast(dir,touch,whiff=false,link=false){
  const before=await idle(),baseline=await media();
  if(link){
   await p.keyboard.down("Numpad1");
   await wait(r=>r.p2.frame>=175&&r.p2.frame<185,"enter J3");
   await p.keyboard.up("Numpad1");
   await wait(r=>r.p2.frame>=185&&r.p2.frame<192,"J3 grant");
  }
  if(touch){const z=await button.boundingBox();await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:z.x+z.width/2,y:z.y+z.height/2,id:1}]});}
  else await p.keyboard.down("Numpad4");
  await wait(r=>r.p2.active==="itachi-u","neutral U");
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad4");
  await wait(r=>r.itachiShots?.length===1,"fire");await idle();
  const trace=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),before.tick);
  const hits=trace.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"),shots=trace.flatMap(r=>r.itachiShots);
  const m=await media(),pcm=m.pcm.slice(baseline.pcm.length),art=[m.u-baseline.u,m.fire-baseline.fire];
  const frames=[...new Set(trace.map(r=>r.p2.frame))],victim=[...new Set(trace.map(r=>r.p1.frame))];
  const effects=[...new Set(trace.flatMap(r=>r.itachiChainFx?.effects?.map(e=>e.source)??[]))];
  const resources=[...new Set(trace.map(r=>[r.p1.qi,r.p2.qi,r.p1.energy,r.p2.energy].join()))];
  console.log(JSON.stringify({dir,touch,whiff,link,hits,frames,victim,art,pcm,effects,resources,first:shots[0],last:shots.at(-1),touches:m.touch}));
  assert(art.every(n=>n>0));if(touch)assert(m.touch>baseline.touch);
  assert(frames.includes(373)&&frames.includes(399));if(link)assert(frames.includes(185)&&!frames.includes(203));
  assert(trace.every(r=>r.p2.qi===300&&r.p2.energy===100&&r.itachiShots.length<=1));
  assert(trace.some(r=>r.p2.frame===376&&r.p2.vecX===-15*dir));
  assert(trace.some(r=>r.p2.frame===393&&r.p2.vecX===-.7*dir));
  for(let f=388;f<=394;f++)assert(trace.some(r=>r.p2.frame===f&&!!r.p2.body===(f===394)&&r.p2.dampingX===-.4));
  assert(shots.every(q=>q.facing===dir&&q.y===512));assert.equal(shots[0].ttl,119);
  const flight=shots.filter(s=>s.phase==="flight");
  for(const q of flight)assert(Math.abs(q.x-flight[0].x-dir*7.5*(119-q.ttl))<1e-6);
  for(const n of [10080,2932])assert.equal(pcm.filter(x=>x.join()===`11025,1,${n}`).length,1);
  if(whiff){
   assert.equal(hits.length,0);assert(shots.every(q=>q.phase==="flight"));assert(trace.every(r=>r.p1.hp===1000));
  }else{
   assert.equal(hits.length,1);const [h]=hits;
   assert.equal(h.id,"zh1");assert.equal(h.detachedSymbol,61);assert.equal(h.hitType,6);assert.equal(h.hitVO.hurtType,1);
   assert.deepEqual(h.hurtVelocity,{x:7*dir,y:0});assert.equal(h.hpAfter,930);assert.equal(h.sourceQi.gain,7);assert(h.hitRect.width>0&&h.hitRect.height>0);
   assert.deepEqual([...new Set(shots.filter(s=>s.phase==="hit").map(s=>s.frame))],[8,9,10,11,12]);
   assert(victim.includes(814)&&victim.includes(823));assert([507,543,261].every(id=>effects.includes(id)));
   assert.equal(pcm.filter(x=>x.join()==="22050,1,9024").length,1);
  }
 }
 if(route==="left")await cast(-1,false);
 else{
  await p.keyboard.down("d");await wait(r=>r.p1.x>=500&&r.p1.y===570,"central P1");await p.keyboard.up("d");await idle();
  await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad2");await wait(r=>r.p2.y<530,"jump");
  await p.keyboard.up("Numpad2");await wait(r=>r.p1.x-r.p2.x>130,"cross");await p.keyboard.up("ArrowLeft");await idle();
  await p.keyboard.down("ArrowRight");await wait(r=>r.p2.pose==="walk"&&r.p2.facing===1,"face target");await p.keyboard.up("ArrowRight");
  await cast(1,true);
  await p.keyboard.down("ArrowLeft");await wait(r=>r.p2.pose==="walk"&&r.p2.facing===-1,"turn away");await p.keyboard.up("ArrowLeft");
  await cast(-1,false,true);
  await p.keyboard.down("ArrowRight");await wait(r=>r.p2.facing===1&&r.p2.pose==="walk","face target for J3");await p.keyboard.up("ArrowRight");
  await cast(1,false,false,true);
  // Use the full city floor. With P1 behind the caster, ttl expires before the range test.
  await p.keyboard.down("d");await p.keyboard.down("ArrowRight");
  await wait(r=>r.p1.x>=970&&r.p2.x>=860,"right side");await p.keyboard.up("d");await p.keyboard.up("ArrowRight");await idle();
  await p.keyboard.down("ArrowLeft");await wait(r=>r.p2.facing===-1,"reverse at edge");await p.keyboard.up("ArrowLeft");
  await cast(-1,false,true);
  const all=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  assert.equal(all.flatMap(r=>r.itachiShots).at(-1).ttl,1);
 }
}
