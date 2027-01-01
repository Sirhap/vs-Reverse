import assert from "node:assert/strict";
export async function verifyTemariJ2({p,cdp,wait,read,third=false}){
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 async function chain(touch){
  const begin=(await read()).f,media=await p.evaluate(()=>rooftopObserved);
  const key="Numpad1",rect=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();
  const down=()=>touch?cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:5,x:rect.x+rect.width/2,y:rect.y+rect.height/2}]}):p.keyboard.down(key);
  const up=()=>touch?cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]}):p.keyboard.up(key);
  await down();await wait(w=>w.f.p2.frame===205||w.f.p2.frame===206,"F184 grant consumed by J2");
  if(third)await wait(w=>w.f.p2.frame===238||w.f.p2.frame===239,"F214 grant consumed by J3");await up();
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","original J2 return");
  const rows=(await trace()).filter(r=>r.tick>begin.tick),hits=rows.flatMap(r=>r.contacts),frames=[...new Set(rows.map(r=>r.p2.frame))];
  const obs=await p.evaluate(()=>rooftopObserved),art=(obs.temariChain??0)-(media.temariChain??0),pcm=obs.formats.slice(media.formats.length);
  const facing=begin.p2.facing,heavy=(obs.temariHeavy??0)-(media.temariHeavy??0);
  console.log(JSON.stringify({touch,third,heavy,facing,gap:begin.p2.x-begin.p1.x,frames,hits,art,pcm,launch:rows.filter(r=>[207,242].includes(r.p2.frame)).map(r=>[r.p2.vecX,r.p2.x])}));
  assert([184,207,208,209,...(third?[214,240,242,243,245,259,263]:[221,228])].every(f=>frames.includes(f)));
  assert(rows.some(r=>r.p2.frame===207&&r.p2.vecX===9*facing));
  assert(art>10);
  assert.equal(pcm.filter(v=>v.join()==="44100,1,8064").length,third?3:2);
  if(third){assert(rows.some(r=>r.p2.frame===242&&r.p2.vecX===13.5*facing));assert.equal(pcm.filter(v=>v.join()==="11025,1,2548").length,1);}
  if(touch){assert((obs.temariChainTouch??0)>(media.temariChainTouch??0));assert.equal(heavy,0);}
  if(touch)assert.equal(hits.length,0);
  else {assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["k1",1000,970],["k2",970,920],...(third?[["k3",920,840]]:[])]);
   assert([209,210].includes(hits[1].sourceFrame));assert.equal(hits[1].hitType,2);assert(hits[1].hitRect.width>0&&hits[1].hitRect.height>0);
   if(third){
    const h=hits[2];assert([245,246,247].includes(h.sourceFrame));assert.deepEqual([h.hitType,h.hurtVelocity.x,h.hurtVelocity.y],[3,-7,-14]);assert(h.hitRect.width>0&&h.hitRect.height>0);
    const freezes=hits.map(h=>{const at=rows.findIndex(r=>r.contacts.some(c=>c.id===h.id&&c.attacker==="p2"));let after=at+1;for(;after<rows.length&&!rows[after].worldRan;after++)assert.equal(rows[after].world,rows[at].world);return after-at;});
    assert.deepEqual(freezes,[3,3,24]);assert(heavy>0);assert.equal(pcm.filter(v=>v.join()==="11025,1,8064").length,1);
    assert(rows.some(r=>r.p1.pose==="hurt"&&r.p1.y<550));assert(rows.some(r=>r.temariChainFx?.effects.some(e=>e.source===651)));console.log(JSON.stringify({freezes,heavy,airHurtMin:Math.min(...rows.map(r=>r.p1.y))}));
   }}
 }
 await chain(false);
 await wait(w=>w.f.p1.hp===1000,"training restore");
 // Face away, well outside both original attack boxes.
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.x-w.f.p1.x>150,"reverse far");await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.p2.pose==="idle","reverse idle");await chain(true);
 // J3 may physically land Ichigo on the real left rooftop. Walk him off it
 // before the existing grounded counter check, not by moving his state.
 if((await read()).f.p1.y<570){
  await p.keyboard.down("d");await wait(w=>w.f.p1.y===570,"Ichigo walks off real rooftop");await p.keyboard.up("d");
  await wait(w=>w.f.p1.pose==="idle","Ichigo on main floor");
 }
 // Restore near normal facing for existing base counter regression.
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<35,"near");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","near idle");
}
