import assert from "node:assert/strict";
export async function proveIkkakuUpperBisha(p,c,read,wait,{roofOnly=false}={}){
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&!w.f.freeze&&w.f.p2.qi===300,
 rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 async function cast(label,{touch=false,grant="idle",wantHit,elevated=false}={}){
  const t=(await read()).f.tick,mark=await p.evaluate(()=>({upper:chadObserved.upper,face:chadObserved.face,formats:chadObserved.formats.length}));
  const cdp=await c.newCDPSession(p);
  if(touch){
   const points=[];for(const [id,key] of [[7,"ArrowUp"],[8,"Numpad5"]]){
    const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r?.width);
    points.push({id,x:r.x+r.width/2,y:r.y+r.height/2});
   }
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  }else{await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");}
  let w=await wait(w=>[631,632].includes(w.f.ikkakuBishaClock?.frame),label+" start");
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");}
  assert.equal(w.f.p2.qi,200);assert.equal(w.f.ikkakuBishaClock.from,grant);
  const freeze=(await wait(w=>w.f.ikkakuBishaClock?.casterOnly,label+" cut-in")).f;
  await wait(w=>w.f.ikkakuBishaClock?.frame===658,label+" cut-in end");
  await wait(w=>w.f.p2.pose==="idle"&&!w.f.freeze,label+" caster recovery");
  const hist=await rows(t),cut=hist.filter(r=>r.ikkakuBishaClock?.casterOnly),endCut=hist.find(r=>r.ikkakuBishaClock?.frame===658),
   hits=hist.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2"&&h.id==="sbs");
  const media=await p.evaluate(m=>({actor:chadObserved.upper-m.upper,face:chadObserved.face-m.face,formats:chadObserved.formats.slice(m.formats)}),mark);
  console.log(JSON.stringify({label,hit:hits.map(h=>[h.sourceFrame,h.hpAfter,h.hitType]),freeze:freeze.world,endCut:endCut?.world,heights:[freeze.p1.y,freeze.p2.y],media}));
  assert.deepEqual([...new Set(cut.map(r=>r.ikkakuBishaClock.frame))],Array.from({length:25},(_,i)=>633+i));
  assert(cut.every(r=>r.world===freeze.world&&r.p1.x===freeze.p1.x&&r.p1.y===freeze.p1.y&&r.p1.hp===freeze.p1.hp));
  assert.equal(endCut.world,freeze.world);if(elevated)assert(freeze.p1.y<freeze.p2.y-50);
  assert(hist.filter(r=>r.ikkakuBishaClock).every(r=>r.ikkakuBishaClock.vecX===0));
  const flashes=hist.filter(r=>r.ikkakuBishaClock?.shine).map(r=>r.ikkakuBishaClock.frame);
  assert.deepEqual([...new Set(flashes)],[631,661]);
  assert(!hist.some(r=>r.ikkakuBisha?.dust));assert(media.actor>20&&media.face>0);
  for(const n of [13248,23545,28047])assert.equal(media.formats.filter(f=>f[0]===n).length,1);
  assert(!media.formats.some(f=>f[0]===17952));
  if(wantHit){
   assert.equal(hits.length,1);assert(hits[0].sourceFrame>=661&&hits[0].sourceFrame<=668);
   assert.deepEqual([hits[0].hitType,hits[0].hpBefore,hits[0].hpAfter],[5,1000,700]);
   assert(hist.some(r=>r.ikkakuGround.effects.some(e=>e.source===679)));
  }else assert.deepEqual(hits,[]);
  if(grant!=="idle"){const idx=hist.findIndex(r=>r.ikkakuBishaClock);assert(idx>0&&hist[idx-1].p2.frame>=282&&hist[idx-1].p2.frame<287);}
 }
 await wait(ready,"Ikkaku full Qi");
 if(roofOnly){
  await p.keyboard.down("ArrowLeft");await wait(z=>z.f.p2.x<465,"bring camera inward");await p.keyboard.up("ArrowLeft");await wait(ready,"centered");
  await p.keyboard.down("KeyA");await wait(z=>z.f.p1.x<235,"P1 under left roof");await p.keyboard.up("KeyA");await wait(ready,"P1 before jump");
  await p.keyboard.down("KeyK");await wait(z=>z.f.p1.pose==="jump"&&z.f.p1.y<525,"true P1 roof jump");await p.keyboard.up("KeyK");
  await wait(z=>ready(z)&&Math.abs(z.f.p1.y-493.2)<.01,"native elevated landing");
  await p.keyboard.down("ArrowLeft");await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<65&&z.f.p2.facing===-1,"P2 on ground below roof");await p.keyboard.up("ArrowLeft");await wait(ready,"roof geometry ready");
  await cast("native WI against elevated roof",{wantHit:true,elevated:true});return;
 }
 let w=await read(),toward=w.f.p2.x>w.f.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(toward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<=65,"WI approach");await p.keyboard.up(toward);await wait(ready,"WI ready");
 await cast("inward native WI",{wantHit:true});
 await wait(ready,"restore HP and Qi");
 w=await read();const away=w.f.p2.x>w.f.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>240&&z.f.p2.facing===(away==="ArrowRight"?1:-1),"away true turn");await p.keyboard.up(away);await wait(ready,"real away idle");
 await cast("remote reversed WI",{wantHit:false});
 await wait(ready,"restore after remote WI");
 await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");await wait(z=>z.f.p2.frame>=235&&z.f.p2.frame<=237,"WJ start");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");
 await wait(z=>z.f.p2.frame===257,"native WJ floor grant");
 await p.keyboard.down("Numpad1");await wait(z=>z.f.p2.frame>=272&&z.f.p2.frame<=274,"native WJ22");await p.keyboard.up("Numpad1");
 await wait(z=>z.f.p2.frame===282,"WJ22 original upper I authority");
 await cast("real WJ22 to touch WI",{touch:true,grant:"砍技22",wantHit:false});
}
