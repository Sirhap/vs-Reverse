import assert from "node:assert/strict";
export async function proveIkkakuGroundBisha(p,c,read,wait){
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&!w.f.freeze&&w.f.p2.qi===300,
 rows=async(t)=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const cast=async(label,{touch=false,grant=null,wantHit}={})=>{
  const t=(await read()).f.tick,mark=await p.evaluate(()=>({...chadObserved,sounds:chadObserved.sounds.length,formats:chadObserved.formats.length}));
  const cdp=await c.newCDPSession(p);
  if(touch){
   const r=await p.locator('#local-duel-controls [data-key="Numpad5"]').boundingBox();assert(r?.width);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:r.x+r.width/2,y:r.y+r.height/2}]});
  }else await p.keyboard.down("Numpad5");
  let w=await wait(w=>[571,572].includes(w.f.ikkakuBishaClock?.frame),label+" start");
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad5");
  assert.equal(w.f.p2.qi,200);assert.equal(w.f.ikkakuBishaClock.from,grant??"idle");
  const freeze=(await wait(w=>w.f.ikkakuBishaClock?.casterOnly,label+" cut-in")).f;
  await wait(w=>w.f.ikkakuBishaClock?.frame===597,label+" cut-in end");
  await wait(w=>w.f.p2.pose==="idle"&&!w.f.freeze,label+" caster recovery");
  const hist=await rows(t),cut=hist.filter(r=>r.ikkakuBishaClock?.casterOnly),endCut=hist.find(r=>r.ikkakuBishaClock?.frame===597),hits=hist.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2"&&h.id==="bs");
  const media=await p.evaluate(m=>({actor:chadObserved.bisha-m.bisha,face:chadObserved.face-m.face,formats:chadObserved.formats.slice(m.formats)}),mark);
  console.log(JSON.stringify({label,hit:hits.map(h=>[h.sourceFrame,h.hpAfter,h.hitType]),start:hist.find(r=>r.ikkakuBishaClock)?.ikkakuBishaClock.x,end:hist.filter(r=>r.ikkakuBishaClock).at(-1)?.ikkakuBishaClock.x,freeze:freeze.world,endCut:endCut?.world,media}));
  assert.deepEqual([...new Set(cut.map(r=>r.ikkakuBishaClock.frame))],Array.from({length:23},(_,i)=>574+i));
  assert(cut.every(r=>r.world===freeze.world&&r.p1.x===freeze.p1.x&&r.p1.y===freeze.p1.y&&r.p1.hp===freeze.p1.hp));
  assert.equal(endCut.world,freeze.world);
  assert(hist.some(r=>r.ikkakuBishaClock?.frame===599&&Math.abs(r.ikkakuBishaClock.vecX)===150));
  assert(hist.some(r=>r.ikkakuBisha?.dust?.source===386));
  assert(media.actor>20&&media.face>0);
  for(const n of [13248,17952,28158])assert.equal(media.formats.filter(f=>f[0]===n).length,1);
  assert(!media.formats.some(f=>f[0]===19584));
  if(wantHit){
   assert.equal(hits.length,1);assert(hits[0].sourceFrame>=599&&hits[0].sourceFrame<=606);
   assert.deepEqual([hits[0].hitType,hits[0].hpBefore,hits[0].hpAfter],[5,1000,750]);
   assert(hist.some(r=>r.ikkakuGround.effects.some(e=>e.source===679)));
  }else assert.deepEqual(hits,[]);
  if(grant){const idx=hist.findIndex(r=>r.ikkakuBishaClock);assert(idx>0&&hist[idx-1].p2.frame>=205&&hist[idx-1].p2.frame<210);}
  return hist;
 };
 await wait(ready,"Ikkaku full Qi");
 let w=await read(),toward=w.f.p2.x>w.f.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(toward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<=125,"native I approach");await p.keyboard.up(toward);await wait(ready,"native I ready");
 await cast("inward native I",{wantHit:true});
 await wait(ready,"restore HP and Qi");
 w=await read();const away=w.f.p2.x>w.f.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>130&&z.f.p2.facing===(away==="ArrowRight"?1:-1),"away true turn");await p.keyboard.up(away);await wait(ready,"real away idle");
 await cast("reversed I",{wantHit:false});
 await wait(ready,"restore after reversed I");
 w=await read();const dir=w.f.p2.x>w.f.p1.x?"ArrowRight":"ArrowLeft";
 if(w.f.p2.facing!==(dir==="ArrowRight"?1:-1)||Math.abs(w.f.p2.x-w.f.p1.x)<250){
  await p.keyboard.down(dir);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>250&&z.f.p2.facing===(dir==="ArrowRight"?1:-1),"remote away");await p.keyboard.up(dir);await wait(ready,"remote idle");
 }
 await p.keyboard.down("Numpad1");await wait(z=>[153,154].includes(z.f.p2.frame),"J1 start");await p.keyboard.up("Numpad1");
 await wait(z=>z.f.p2.frame===161,"J1 grant");await p.keyboard.down("Numpad1");await wait(z=>[171,172,173].includes(z.f.p2.frame),"J2 start");await p.keyboard.up("Numpad1");
 await wait(z=>z.f.p2.frame===182,"J2 grant");await p.keyboard.down("Numpad1");await wait(z=>[192,193].includes(z.f.p2.frame),"J3 start");await p.keyboard.up("Numpad1");
 await wait(z=>z.f.p2.frame===205,"J3 original direct I authority");
 await cast("real J3 to touch I",{touch:true,grant:"砍3",wantHit:false});
}
