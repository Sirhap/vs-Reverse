import assert from "node:assert/strict";
export async function proveSasukeBisha(p,c,read,wait){
 const button=p.locator('#local-duel-controls [data-key="Numpad5"]'),cdp=await c.newCDPSession(p);
 assert(await button.isVisible());
 for(const dir of [process.env.BVN_SASUKE_REVERSED==="1"?1:-1]){
  if(dir===1){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<80,"P2 centered for actual crossing");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","P2 stop");await p.keyboard.down("d");await p.keyboard.down("k");await wait(w=>w.f.p1.x>w.f.p2.x+70,"physically mirror");await p.keyboard.up("k");await p.keyboard.up("d");await wait(w=>w.f.p1.pose==="idle"&&w.f.p1.y===570&&w.f.p2.facing===1,"facing right on same floor");}
  await p.keyboard.down(dir===1?"ArrowRight":"ArrowLeft");await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<99,"approach");await p.keyboard.up(dir===1?"ArrowRight":"ArrowLeft");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.qi===300&&w.f.p1.hp===1000,"fresh neutral");
  const t=(await read()).f.tick;
  if(dir===-1)await p.keyboard.down("Numpad5");else{const r=await button.boundingBox();await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:6,x:r.x+r.width/2,y:r.y+r.height/2}]});}
  const begin=await wait(w=>w.f.p2.active==="sasuke-bisha","neutral I entry");
  if(dir===-1)await p.keyboard.up("Numpad5");else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const hold=await wait(w=>w.f.p2.sasukeBisha?.casterOnly,"F541");
  await wait(w=>w.f.p1.hp===700,"real 300 hit");
  await wait(w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","native restore");
  const r=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(x=>x.tick>t),t),cast=r.filter(x=>x.p2.sasukeBisha?.casterOnly),hits=r.flatMap(x=>x.contacts??[]);
  console.log(JSON.stringify({dir,begin:begin.f.p2,hold:cast.map(x=>[x.world,x.p2.frame]),hits,frames:[...new Set(r.map(x=>x.p2.frame))],voice:await p.evaluate(()=>sasukeObserved.sounds)}));
  assert.equal(begin.f.p2.qi,200);assert(cast.length>=32&&cast.every(x=>x.world===hold.f.world));assert(cast.every(x=>x.p1.x===hold.f.p1.x&&x.p1.frame===hold.f.p1.frame));
  assert.equal(hits.length,1);assert.equal(hits[0].id,"bs");assert.equal(hits[0].hitType,9);assert.equal(hits[0].hurtVelocity.x,15*dir);
  assert(r.some(x=>x.p2.frame===589)&&r.some(x=>x.p2.sasukeBisha?.branch));assert(r.some(x=>x.sasukeDownJ.shock.attached));
  const media=await p.evaluate(()=>({sounds:sasukeObserved.sounds,paint:[sasukeObserved.bishaActor,sasukeObserved.bishaFace,sasukeObserved.bishaFlash]}));
  assert(media.paint.every(x=>x>0));for(const id of [13248,6696,11291])assert.equal(media.sounds.filter(x=>x===id).length,1);
  console.log(JSON.stringify({dir,media}));
 }
 if(process.env.BVN_SASUKE_REVERSED==="1")return;
 // Put the target beyond the detector's movement span.
 await p.keyboard.down("a");await wait(w=>w.f.p1.x<135,"P1 left");await p.keyboard.up("a");await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>650,"P2 separated beyond scanner");await p.keyboard.up("ArrowRight");await p.keyboard.down("ArrowLeft");await p.clock.runFor(67);await p.keyboard.up("ArrowLeft");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===-1&&w.f.p2.qi===300,"far neutral");
 const t=(await read()).f.tick;await p.keyboard.down("Numpad5");await wait(w=>w.f.p2.active==="sasuke-bisha","far I");await p.keyboard.up("Numpad5");await wait(w=>w.f.p2.pose==="idle","miss returns original idle");
 const far=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(x=>x.tick>t),t);assert(far.some(x=>x.p2.frame===573));assert(!far.some(x=>x.p2.frame>=575&&x.p2.frame<=599||x.contacts?.length));const pcm=await p.evaluate(()=>sasukeObserved.sounds);
 assert.equal(pcm.filter(x=>x===13248).length,2);assert.equal(pcm.filter(x=>x===6696).length,1);assert.equal(pcm.filter(x=>x===11291).length,1);
 console.log(JSON.stringify({miss:true,frames:[...new Set(far.map(x=>x.p2.frame))],pcm}));
}
