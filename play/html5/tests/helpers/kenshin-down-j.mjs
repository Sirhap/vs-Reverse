import assert from "node:assert/strict";
export async function verifyKenshinDownJ({p,cdp,read,wait}){
 const seen=()=>p.evaluate(()=>({sounds:rooftopObserved.sounds.length,downPaint:rooftopObserved.kenshinDownPaint??0,shine:rooftopObserved.kenshinDownShine?.length??0}));
 async function perform(near,touch=false){
  const first=(await wait(w=>w.f.p2.pose==="idle","neutral before down J")).f,mark=await seen();
  await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===174,"signed ordinary J2",5);await p.keyboard.up("Numpad1");
  await wait(w=>w.f.p2.frame===180,"signed J2 down-J grant",5);
  const before=(await read()).f;
  if(touch){
   const points=await Promise.all(["ArrowDown","Numpad1"].map(async(key,id)=>{const box=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(box?.width);return {id:id+41,x:box.x+box.width/2,y:box.y+box.height/2};}));
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  }else{await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");}
  const entry=(await wait(w=>w.f.p2.frame===221,"original down J root",4)).f;assert(entry.p2.j);
  if(touch)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  else{await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");}
  await wait(w=>w.f.p2.frame===223,"original checker opens",4);
  const follow=(await wait(w=>w.f.p2.frame===234,"checker or naturally reached",4)).f;
  assert.equal(!!follow.p2.kenshinGround.earlyFrom,near);
  assert.equal(follow.p2.vecX,9.6*first.p2.facing);
  if(near){
   await wait(w=>w.f.p2.frame===245,"original follow grants J3",5);
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===194,"J3 from original follow",4);await p.keyboard.up("Numpad1");
  }
  const end=(await wait(w=>w.f.p2.pose==="idle","down J returns to standing",5)).f;
  const rows=await p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[first.tick+1,end.tick]);
  const downContacts=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"&&h.id!=="k1"&&h.id!=="k2");
  const frames=[...new Set(rows.filter(r=>r.tick>=entry.tick).map(r=>r.p2.frame))];
  const media=await p.evaluate(m=>({sounds:rooftopObserved.sounds.slice(m.sounds),downPaint:(rooftopObserved.kenshinDownPaint??0)-m.downPaint,shine:rooftopObserved.kenshinDownShine?.slice(m.shine)??[]}),mark);
  console.log("actual down J",JSON.stringify({near,entry:entry.p2.frame,pre:before.p2.frame,early:follow.p2.kenshinGround.earlyFrom,first:[first.p2.x,first.p2.facing],
   resources:[first.p2.qi,end.p2.qi,first.p2.energy,end.p2.energy],downContacts,frames,media,shadow:Math.max(...rows.map(r=>r.kenshinMedia?.shadow?.captures??0))}));
  assert.equal(end.p2.energy,first.p2.energy);
  assert(rows.filter(r=>r.tick>=entry.tick&&r.tick<=follow.tick).every(r=>!r.contacts.some(h=>h.attacker==="p2"&&h.id==="kj1")));
  assert(media.downPaint>0&&media.shine.includes(.16)&&media.sounds.includes(59075)&&media.sounds.includes(39168)&&media.sounds.includes(4130)&&media.sounds.includes(17952));
  if(near){assert(downContacts.some(h=>h.id==="kj1"&&h.sourceFrame>=235&&h.sourceFrame<=244&&h.hpBefore-h.hpAfter===50));assert(frames.includes(194));}
  else{assert.equal(downContacts.length,0);assert(frames.includes(233)&&frames.includes(234));}
  return {first,end};
 }
 await perform(true);
 await wait(w=>w.f.p1.pose==="idle","target recovered",5);
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.x>w.f.p1.x+200,"away from target",5);await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.p2.pose==="idle","right-facing idle",5);await perform(false,true);
}
