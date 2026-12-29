import assert from "node:assert/strict";
export async function exerciseDidalaGroundChain({p,c}){
 const read=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
 async function wait(pred,label){for(let i=0;i<600;i++){const r=await read();if(pred(r))return r;await p.clock.runFor(22);}throw Error(label+" "+JSON.stringify(await read()));}
 const idle=()=>wait(r=>r.p1.pose==="idle"&&r.p2.pose==="idle"&&r.p1.hp===1000,"both recovered");
 const rows=from=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),from);
 const cdp=await c.newCDPSession(p),z=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(z);
 const press=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:z.x+z.width/2,y:z.y+z.height/2,id:1}]});
 const release=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const approach=async dir=>{const key=dir>0?"ArrowRight":"ArrowLeft";await p.keyboard.down(key);await wait(r=>Math.abs(r.p2.x-r.p1.x)<30&&r.p2.facing===dir,"true melee");await p.keyboard.up(key);await idle();};
 async function chain(dir,touch,whiff=false){
  const before=await idle(),start=before.tick;
  if(touch)await press();else await p.keyboard.down("Numpad1");
  await wait(r=>r.p2.frame>=182&&r.p2.frame<210,"true adjacent fourth attack");
  if(touch)await release();else await p.keyboard.up("Numpad1");
  await idle();const trace=await rows(start),hits=trace.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
  const frames=[...new Set(trace.map(r=>r.p2.frame))];assert(frames.some(f=>f>=141&&f<159)&&frames.some(f=>f>=160&&f<180)&&frames.some(f=>f>=182&&f<210));
  assert(trace.some(r=>r.p2.frame===143&&Math.abs(r.p2.vecX-5*dir)<.01));
  assert(trace.some(r=>r.p2.frame===161&&Math.abs(r.p2.vecX-13*dir)<.01));
  assert(trace.some(r=>r.p2.frame===186&&Math.abs(r.p2.vecX-10*dir)<.01));
  const payload=hits.map(h=>[h.id,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity]);console.log(JSON.stringify({dir,touch,whiff,payload,frames,position:[before.p1.x,before.p1.y,before.p2.x,before.p2.y],active:trace.filter(r=>[145,164,186].includes(r.p2.frame)&&r.worldRan).map(r=>[r.p2.frame,r.p1.x,r.p1.y,r.p2.x,r.p2.y])}));
  if(whiff)assert.equal(hits.length,0);else{
   assert.deepEqual(hits.map(h=>h.id),["k1","k2","k3","k4"]);assert.deepEqual(hits.map(h=>h.hpAfter),[980,960,910,860]);assert.deepEqual(hits.map(h=>h.hitType),[2,2,3,3]);assert.deepEqual(hits.map(h=>h.hurtVelocity),[{x:4*dir,y:0},{x:4*dir,y:0},{x:5*dir,y:0},{x:3*dir,y:-13}]);assert(trace.some(r=>r.p1.y<570));
  }
 }
 const route=process.env.BVN_DIDALA_GROUND_ROUTE??"left";
 if(route==="left"){await approach(-1);await chain(-1,false);}
 else if(route==="mirror"){
  // Fresh true central ground, rather than accidentally landing on the left roof.
  await p.keyboard.down("d");await wait(r=>r.p1.x>=500&&r.p1.y===570,"central P1 floor");await p.keyboard.up("d");await idle();
  await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad2");await wait(r=>r.p2.y<530,"jump");await p.keyboard.up("Numpad2");await wait(r=>r.p1.x-r.p2.x>80,"cross");await p.keyboard.up("ArrowLeft");await idle();
  await approach(1);await chain(1,true);
  await p.keyboard.down("ArrowLeft");await wait(r=>r.p2.facing===-1&&r.p2.pose==="walk","reverse direction from target");await p.keyboard.up("ArrowLeft");await idle();await chain(-1,false,true);
 }else throw Error("unknown actual chain route");
 const media=await p.evaluate(()=>didalaObserved);assert(media.chain>30&&media.heavy>0);assert(media.pcm.some(a=>a.join()==="11025,1,8064"));for(const n of [8064,4156,4130,4791])assert(media.pcm.some(a=>a[2]===n));
 console.log(JSON.stringify(media));
}
