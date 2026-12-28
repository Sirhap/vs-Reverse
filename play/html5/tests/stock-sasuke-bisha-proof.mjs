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

export async function proveSasukeBishaCancel(p,c,read,wait){
 const route=process.env.BVN_SASUKE_I_CANCEL,walking=route==="walk"||route==="upper-walk",upper=route==="upper-walk",frame=Number(route),third=frame>=233;
 const cdp=await c.newCDPSession(p),button=p.locator('#local-duel-controls [data-key="Numpad5"]');
 const t=(await read()).f.tick;
 if(walking){
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.vecX===-8,"actual walk grant");
 }else{
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<38,"near real J marker");await p.keyboard.up("ArrowLeft");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","warm stance");
  await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===(third?224:161)||w.f.p2.frame===(third?225:162),"real ordinary J entry");await p.keyboard.up("Numpad1");
  await wait(w=>w.f.p2.frame===frame,"exact original I grant");
 }
 if(upper)await p.keyboard.down("ArrowUp");
 if([174,239].includes(frame)){const r=await button.boundingBox();await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:r.x+r.width/2,y:r.y+r.height/2}]});}
 else await p.keyboard.down("Numpad5");
 const start=await wait(w=>w.f.p2.active==="sasuke-bisha","native I cancel");
 await p.keyboard.up("ArrowLeft");await p.keyboard.up("ArrowUp");await p.keyboard.up("Numpad5");if([174,239].includes(frame))await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),i=rows.findIndex(r=>r.p2.active==="sasuke-bisha"),before=rows[i-1].p2,after=rows[i].p2;
 assert.equal(after.qi,200);assert.equal(start.f.p2.qi,200);assert(walking?before.pose==="walk":before.frame===frame);
 assert(Math.abs(after.x-before.x-before.vecX*.5)<1e-7,"native paid old velocity "+JSON.stringify({route,frame:before.frame,v:before.vecX,dx:after.x-before.x}));
 await wait(w=>w.f.p2.sasukeBisha?.casterOnly,"source cut-in");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"actual recovery");
 const end=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),t),hits=end.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2");
 if(!walking){const expected=third?[20,30,30,80,300]:[20,300];assert.deepEqual(hits.map(h=>h.hitVO.power),expected);}
 else if(upper)assert(hits.every(h=>h.hitVO.power===250));else assert(hits.every(h=>h.hitVO.power===300));
 const proof=await p.evaluate(()=>({sounds:sasukeObserved.sounds,actor:sasukeObserved.bishaActor??0,upper:sasukeObserved.upperActor??0,face:sasukeObserved.bishaFace??0,flash:sasukeObserved.bishaFlash??0}));
 assert(proof.face>0&&proof.flash>0&&(upper?proof.upper:proof.actor)>0);assert(proof.sounds.includes(13248));if(!walking){assert(proof.sounds.includes(6696)&&proof.sounds.includes(11291));assert(end.some(r=>r.p2.frame===577));}
 console.log(JSON.stringify({route,from:before.frame,raw:before.vecX,delta:after.x-before.x,qi:after.qi,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),proof}));
}
