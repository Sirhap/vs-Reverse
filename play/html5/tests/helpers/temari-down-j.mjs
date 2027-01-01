import assert from "node:assert/strict";
export async function verifyTemariDownJ({p,cdp,read,wait}){
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=()=>wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000,"original training restores");
 async function near(){
  const w=await read();
  if(w.f.p1.y<570){await p.keyboard.down("d");await wait(w=>w.f.p1.y===570,"walk off roof");await p.keyboard.up("d");}
  if((await read()).f.p2.x-(await read()).f.p1.x>35){
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<=33,"approach from right");await p.keyboard.up("ArrowLeft");
  }
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","near idle");
 }
 async function attack(route){
  const start=(await read()).f,media=await p.evaluate(()=>rooftopObserved);
  if(route==="chain"){
   await p.keyboard.down("Numpad1");await wait(w=>[205,206].includes(w.f.p2.frame),"J2 from J1");await p.keyboard.up("Numpad1");
   await wait(w=>w.f.p2.frame===214,"exact J2 grant");
  }
  if(route==="far"){
   const rect=async k=>p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox(),d=await rect("ArrowDown"),j=await rect("Numpad1");
   assert(d&&j);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:5,x:d.x+d.width/2,y:d.y+d.height/2},{id:6,x:j.x+j.width/2,y:j.y+j.height/2}]});
  }else{await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");}
  await wait(w=>[328,329].includes(w.f.p2.frame),"real S+J source");
  if(route==="far")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  else{await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");}
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","source returns");
  const rows=(await trace()).filter(r=>r.tick>start.tick),hits=rows.flatMap(r=>r.contacts),obs=await p.evaluate(()=>rooftopObserved),art=(obs.temariDownJ??0)-(media.temariDownJ??0),pcm=obs.formats.slice(media.formats.length),heavy=(obs.temariHeavy??0)-(media.temariHeavy??0),frames=[...new Set(rows.map(r=>r.p2.frame))];
  console.log(JSON.stringify({route,gap:start.p2.x-start.p1.x,frames,hits,art,pcm,heavy,victim:[...new Set(rows.map(r=>r.p1.frame))]}));
  assert([329,330,334,352,356,357,362].every(f=>frames.includes(f)));assert(art>40);
  assert.equal(pcm.filter(f=>f.join()==="11025,1,8932").length,1);
  assert.equal(pcm.filter(f=>f.join()==="44100,1,8064").length,route==="chain"?3:1);
  const action=rows.filter(r=>r.p2.frame>=328&&r.p2.frame<=362);assert(action.every(r=>r.p2.vecX===0&&r.p2.qi===300));
  if(route==="far"){assert.equal(hits.length,0);assert.equal(heavy,0);assert((obs.temariChainTouch??0)>(media.temariChainTouch??0));return;}
  assert.deepEqual(hits.map(h=>[h.id,h.hpAfter]),route==="chain"?[["k1",970],["k2",920],["kj1",800]]:[["kj1",880]]);
  const h=hits.at(-1);assert.deepEqual([h.hitType,h.hitVO.hurtType,h.hurtVelocity.x,h.hurtVelocity.y],[3,1,-15,0]);assert(h.sourceFrame>=334&&h.sourceFrame<=352&&h.hitRect.width>0&&h.hitRect.height>0);
  const at=rows.findIndex(r=>r.contacts.some(h=>h.id==="kj1"));let end=at+1;while(!rows[end].worldRan)end++;assert.equal(end-at,24);
  assert(heavy>0&&rows.some(r=>r.temariChainFx?.effects.some(e=>e.source===651)));
  assert([790,795,805,814,823].every(f=>rows.some(r=>r.p1.frame===f)));assert(rows.some(r=>r.temariChainFx?.floor?.effects.some(e=>e.source===543||e.source===261)));
 }
 await attack("standing");await idle();await near();
 await attack("chain");await idle();
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.x-w.f.p1.x>230,"reverse far");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","reverse idle");
 await attack("far");await near();
}
