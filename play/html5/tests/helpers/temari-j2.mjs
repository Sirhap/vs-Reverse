import assert from "node:assert/strict";
export async function verifyTemariJ2({p,cdp,wait,read}){
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 async function chain(touch){
  const begin=(await read()).f,media=await p.evaluate(()=>rooftopObserved);
  const key="Numpad1",rect=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();
  const down=()=>touch?cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:5,x:rect.x+rect.width/2,y:rect.y+rect.height/2}]}):p.keyboard.down(key);
  const up=()=>touch?cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}):p.keyboard.up(key);
  await down();await wait(w=>w.f.p2.frame===205||w.f.p2.frame===206,"F184 grant consumed by J2");await up();
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","original J2 return");
  const rows=(await trace()).filter(r=>r.tick>begin.tick),hits=rows.flatMap(r=>r.contacts),frames=[...new Set(rows.map(r=>r.p2.frame))];
  const obs=await p.evaluate(()=>rooftopObserved),art=(obs.temariChain??0)-(media.temariChain??0),pcm=obs.formats.slice(media.formats.length);
  const facing=begin.p2.facing;
  console.log(JSON.stringify({touch,facing,gap:begin.p2.x-begin.p1.x,frames,hits,art,pcm,launch:rows.filter(r=>r.p2.frame===207).map(r=>[r.p2.vecX,r.p2.x])}));
  assert(frames.includes(184)&&frames.includes(207)&&frames.includes(208)&&frames.includes(209)&&frames.includes(221)&&frames.includes(228));
  assert(rows.some(r=>r.p2.frame===207&&r.p2.vecX===9*facing));
  assert(art>10);
  assert.equal(pcm.filter(v=>v.join()==="44100,1,8064").length,2);
  if(touch)assert.equal(hits.length,0);
  else {assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["k1",1000,970],["k2",970,920]]);
   assert([209,210].includes(hits[1].sourceFrame));assert.equal(hits[1].hitType,2);assert(hits[1].hitRect.width>0&&hits[1].hitRect.height>0);}
 }
 await chain(false);
 await wait(w=>w.f.p1.hp===1000,"training restore");
 // Face away, well outside both original attack boxes.
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.x-w.f.p1.x>150,"reverse far");await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.p2.pose==="idle","reverse idle");await chain(true);
 // Restore near normal facing for existing base counter regression.
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<35,"near");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","near idle");
}
