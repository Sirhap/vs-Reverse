import assert from "node:assert/strict";
export async function verifyKenshinGroundU({p,cdp,read,wait}){
 const U="Numpad4",J="Numpad1";
 async function neutral(){return (await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","both real fighters ready",5)).f;}
 const seen=()=>p.evaluate(()=>({sounds:rooftopObserved.formats.length,paint:rooftopObserved.kenshinGroundUPaint??0,hit:rooftopObserved.kenshinMagicPaint??0,guard:rooftopObserved.kenshinMagicGuardPaint??0}));
 async function approach(gap){await neutral();await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.facing===-1&&w.f.p2.x-w.f.p1.x<=gap,"real approach toward target",5);await p.keyboard.up("ArrowLeft");return neutral();}
 async function away(gap){await neutral();await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.x-w.f.p1.x>=gap,"real movement away from target",5);await p.keyboard.up("ArrowRight");return neutral();}
 async function cast({mode,touch=false,probe=false}){
  let before=await neutral();
  if(mode==="guard"){await p.keyboard.down("KeyS");before=(await wait(w=>w.f.p1.guarding&&w.f.p1.frame===756,"real Ichigo defense",5)).f;}
  const mark=await seen();
  if(touch){
   const box=await p.locator('#local-duel-controls [data-key="'+U+'"]').boundingBox();assert(box?.width);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:61,x:box.x+box.width/2,y:box.y+box.height/2}]});
  }else await p.keyboard.down(U);
  const started=(await wait(w=>[316,317].includes(w.f.p2.frame),"native first neutral U",5)).f;
  assert(started.p2.skillHeld);assert.equal(started.tick,before.tick+1);
  if(touch){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});assert.equal(await p.locator('#local-duel-controls [data-key="'+U+'"]').getAttribute("aria-pressed"),"false");}
  else await p.keyboard.up(U);
  if(probe){
   await wait(w=>w.f.p2.frame===336,"native endAct",5);await p.keyboard.down(J);
   const v=(await wait(w=>w.f.p2.frame===337,"late J not a grant",5)).f;assert(v.p2.j);assert.equal(v.p2.frame,337);await p.keyboard.up(J);
  }
  const end=(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"neutral U returns",5)).f;if(mode==="guard")await p.keyboard.up("KeyS");
  const rows=await p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[before.tick+1,end.tick]);
  const hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
  const media=await p.evaluate(m=>({formats:rooftopObserved.formats.slice(m.sounds),paint:(rooftopObserved.kenshinGroundUPaint??0)-m.paint,hit:(rooftopObserved.kenshinMagicPaint??0)-m.hit,guard:(rooftopObserved.kenshinMagicGuardPaint??0)-m.guard}),mark);
  const frames=[...new Set(rows.map(r=>r.p2.frame))],casting=r=>r?.p2.frame>=316&&r.p2.frame<=355;
  const starts=rows.filter((r,i)=>casting(r)&&!casting(rows[i-1])).map(r=>[r.tick,r.p2.frame,r.p2.skillHeld]);
  const keys=rows.filter((r,i)=>i===0||r.p2.skillHeld!==rows[i-1].p2.skillHeld).map(r=>[r.tick,r.p2.frame,r.p2.skillHeld]);
  console.log("actual neutral U",JSON.stringify({mode,starts,keys,first:[before.p1.x,before.p2.x,before.p2.facing,before.p1.frame],resources:[before.p2.qi,end.p2.qi,before.p2.energy,end.p2.energy],hits,media,frames,guardEnergy:end.p1.energy}));
  assert.equal(starts.length,1);assert.equal(end.p2.energy,before.p2.energy);assert(media.paint>0&&frames.includes(336)&&frames.includes(355));
  for(const [hz,ch,n] of [[44100,1,36864],[44100,2,66396]])assert.equal(media.formats.filter(a=>a[0]===hz&&a[1]===ch&&a[2]===n).length,1,"original F316 dual cue exactly once");
  const count=(hz,ch,n)=>media.formats.filter(a=>a[0]===hz&&a[1]===ch&&a[2]===n).length;
  if(mode==="hit"){assert(hits.length&&hits.every(h=>h.id==="zh1"&&h.kind==="hit"&&h.sourceFrame>=324&&h.sourceFrame<=335&&h.hpBefore-h.hpAfter===40));assert(media.hit>0&&count(22050,1,16128)===hits.length);}
  else if(mode==="guard"){assert(hits.length&&hits.every(h=>h.id==="zh1"&&h.kind==="block"&&h.hpBefore-h.hpAfter===2));assert(media.guard>0&&count(22050,1,16128)===0&&count(22050,1,13824)===hits.length);}
  else{assert.deepEqual(hits,[]);assert.equal(count(22050,1,16128),0);assert.equal(media.hit,0);assert.equal(media.guard,0);}
 }
 await away(215);await approach(185);await cast({mode:"hit",probe:true});
 await away(240);await cast({mode:"miss",touch:true});
 await approach(140);await cast({mode:"guard",touch:true});await neutral();
 await p.keyboard.down(J);await wait(w=>[156,157].includes(w.f.p2.frame),"normal J after original recovery",5);await p.keyboard.up(J);await neutral();
}
