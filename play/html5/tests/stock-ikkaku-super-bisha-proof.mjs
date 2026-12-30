import assert from "node:assert/strict";
export async function proveIkkakuSuperBisha(p,c,read,wait,{lowQiOnly=false}={}){
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze,
 ready=w=>idle(w)&&w.f.p1.hp===1000&&w.f.p2.qi===300,
 rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 await wait(ready,"full Qi");
 if(lowQiOnly){
  let w=await read();const dir=w.f.p1.x<w.f.p2.x?"KeyD":"KeyA";
  await p.keyboard.down(dir);await wait(q=>q.f.p1.facing===(dir==="KeyD"?1:-1)&&Math.abs(q.f.p2.x-q.f.p1.x)<=29,"P1 melee");await p.keyboard.up(dir);
  await wait(idle,"stand");await p.keyboard.down("KeyJ");
  w=await wait(q=>q.f.p1.active==="attack"&&q.f.p1.frame===130,"true Ichigo F130",4);await p.keyboard.up("KeyJ");
  const middle=w.f.world;
  await wait(q=>q.f.p1.frame===130&&q.f.world===middle+1,"intervening callback",4);
  await p.keyboard.down("Numpad5");w=await wait(q=>q.f.p2.active==="candidate-hurt","true I interrupt",4);await p.keyboard.up("Numpad5");
  assert(Math.abs(w.f.p2.qi-203.2)<1e-7);
  w=await wait(idle,"low Qi idle");const t=w.f.tick,qi=w.f.p2.qi;
  await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");await p.clock.runFor(55);await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
  await p.clock.runFor(20);const h=await rows(t);
  assert(h.some(r=>r.p2.super&&r.p2.down));assert(h.every(r=>!r.ikkakuBishaClock&&r.p2.qi===qi));
  console.log(JSON.stringify({lowQi:qi,denied:true}));return;
 }
 const pressSI=async(down,touch)=>{
  if(touch){
   if(!down){await touch.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});return;}
   const points=[];for(const [id,key] of [[7,"ArrowDown"],[8,"Numpad5"]]){
    const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r?.width);
    points.push({id,x:r.x+r.width/2,y:r.y+r.height/2});
   }
   await touch.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  }else if(down){await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");}
  else{await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");}
 };
 async function cast(label,{touch=false,grant="idle",wantHit}={}){
  const t=(await read()).f.tick,mark=await p.evaluate(()=>({super:chadObserved.super,face:chadObserved.face,formats:chadObserved.formats.length}));
  const cdp=touch?await c.newCDPSession(p):null;await pressSI(true,cdp);
  let w=await wait(w=>[727,728].includes(w.f.ikkakuBishaClock?.frame),label+" start");await pressSI(false,cdp);
  assert.equal(w.f.p2.qi,0);assert.equal(w.f.ikkakuBishaClock.from,grant);assert.equal(w.f.ikkakuBishaClock.actionState,13);
  const freeze=(await wait(w=>w.f.ikkakuBishaClock?.casterOnly,label+" cut-in")).f;
  await wait(w=>w.f.ikkakuBishaClock?.frame===771,label+" cut-in end");
  await wait(w=>w.f.p2.pose==="idle"&&!w.f.freeze,label+" caster recovery");
  const hist=await rows(t),cut=hist.filter(r=>r.ikkakuBishaClock?.casterOnly),endCut=hist.find(r=>r.ikkakuBishaClock?.frame===771),
   hits=hist.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2"&&["cbs1","cbs"].includes(h.id));
  const media=await p.evaluate(m=>({actor:chadObserved.super-m.super,face:chadObserved.face-m.face,formats:chadObserved.formats.slice(m.formats)}),mark);
  console.log(JSON.stringify({label,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType]),freeze:freeze.world,endCut:endCut?.world,zoom:[...new Set(cut.map(r=>r.ikkakuBishaZoom))],media}));
  assert.deepEqual([...new Set(cut.map(r=>r.ikkakuBishaClock.frame))],Array.from({length:42},(_,i)=>729+i));
  assert(cut.every(r=>r.world===freeze.world&&r.p1.x===freeze.p1.x&&r.p1.y===freeze.p1.y&&r.p1.hp===freeze.p1.hp));
  assert.equal(endCut.world,freeze.world);assert(cut.every(r=>r.ikkakuBishaZoom===3.5));
  const clockRows=hist.filter(r=>r.ikkakuBishaClock);
  assert(clockRows.filter(r=>r.ikkakuBishaClock.frame<772).every(r=>!r.ikkakuBishaClock.bodyWarm));
  assert(clockRows.some(r=>r.ikkakuBishaClock.frame===772&&r.ikkakuBishaClock.bodyWarm));
  assert(clockRows.every(r=>r.ikkakuBishaClock.vecX===0));
  const paired=hist.find(r=>r.ikkakuBishaClock?.frame===775&&r.ikkakuBishaClock.soundCount===2);assert(paired);assert.deepEqual(paired.ikkakuBisha.cues.slice(-2),[775,7751]);
  assert(media.actor>100&&media.face>0);
  for(const n of [29952,22364,17086,28158,48196])assert.equal(media.formats.filter(f=>f[0]===n).length,1);
  assert(!media.formats.some(f=>f[0]===17952||f[0]===13248));
  if(wantHit){
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),[["cbs1",775,900],["cbs1",779,800],["cbs1",783,700],["cbs1",787,600],["cbs",791,500]]);
   for(const h of hits){assert.equal(h.hpBefore-h.hpAfter,100);assert(h.id==="cbs1"?h.sourceFrame>=775&&h.sourceFrame<=787&&h.hitType===6:h.sourceFrame>=788&&h.sourceFrame<=793&&h.hitType===7);}
   assert(hist.some(r=>r.xzJ4?.effects.some(e=>e.source===507)));
   assert(hist.some(r=>r.ikkakuGround.effects.some(e=>e.source===825)&&r.ikkakuGround.attached));
   assert(media.formats.some(f=>f[0]===9024)&&media.formats.some(f=>f[0]===51350));
  }else assert.deepEqual(hits,[]);
  if(grant!=="idle"){const idx=hist.findIndex(r=>r.ikkakuBishaClock);assert(idx>0&&hist[idx-1].p2.frame>=182&&hist[idx-1].p2.frame<187);}
 }
 let w=await read(),toward=w.f.p2.x>w.f.p1.x?"ArrowLeft":"ArrowRight";
 // Native setMoveAction grants I/WI, not SI. Sample real held movement
 // and both keys before returning to standing.
 await p.keyboard.down(toward);w=await wait(z=>z.f.p2.pose==="walk","actual walking");
 const walkTick=w.f.tick;await pressSI(true,null);await p.clock.runFor(40);await pressSI(false,null);await p.keyboard.up(toward);
 const wh=await rows(walkTick);assert(wh.some(r=>r.p2.super&&r.p2.down&&r.p2.pose==="walk"));
 assert(wh.every(r=>!r.ikkakuBishaClock&&r.p2.qi===300));
 console.log(JSON.stringify({nativeWalkingDenied:true}));
 await wait(ready,"stand after walking");w=await read();toward=w.f.p2.x>w.f.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(toward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<=55,"SI approach");await p.keyboard.up(toward);await wait(ready,"SI ready");
 await cast("inward native SI",{wantHit:true});
 await wait(ready,"restore after native SI");
 w=await read();const away=w.f.p2.x>w.f.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>300&&z.f.p2.facing===(away==="ArrowRight"?1:-1),"away real turn");await p.keyboard.up(away);await wait(ready,"far SI idle");
 await cast("remote reversed SI",{wantHit:false});
 await wait(ready,"restore after remote SI");
 await p.keyboard.down("Numpad1");await wait(z=>[153,154].includes(z.f.p2.frame),"J1 start");await p.keyboard.up("Numpad1");
 await wait(z=>z.f.p2.frame===161,"J1 grant");await p.keyboard.down("Numpad1");await wait(z=>[171,172,173].includes(z.f.p2.frame),"J2 start");await p.keyboard.up("Numpad1");
 await wait(z=>z.f.p2.frame===182,"J2 original SI grant");
 await cast("real J2 to touch SI",{touch:true,grant:"砍2",wantHit:false});
}
