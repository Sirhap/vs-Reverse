import assert from "node:assert/strict";
export async function verifyKenshinUpJ({p,cdp,read,wait}){
 await p.evaluate(()=>{window.kenshinPointerTrace=[];for(const event of ["pointerdown","pointerup","pointercancel","lostpointercapture","click"])document.addEventListener(event,e=>{if(e.isTrusted&&e.target.closest?.('[data-key]'))kenshinPointerTrace.push([event,e.pointerId,e.target.closest('[data-key]').dataset.key,e.detail]);},true);});
 const seen=()=>p.evaluate(()=>({sounds:rooftopObserved.formats.length,paint:rooftopObserved.kenshinUpPaint??0,shine:rooftopObserved.kenshinUpShine?.length??0}));
 async function neutral(){return (await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","both real fighters ready",5)).f;}
 async function cast({mode,touch=false}){
  let before=await neutral();
  if(mode==="guard"){
   await p.keyboard.down("KeyS");
   const def=(await wait(w=>w.f.p1.guarding&&w.f.p1.frame===756,"real Ichigo signed defense",5)).f;
   assert.equal(def.p1.energy,100);assert.equal(def.p1.facing,-def.p2.facing);before=def;
  }
  const mark=await seen();
  if(touch){
   const points=await Promise.all(["ArrowUp","Numpad1"].map(async(key,id)=>{const box=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(box?.width);return {id:id+41,x:box.x+box.width/2,y:box.y+box.height/2};}));
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  }else{await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");}
  // Source enters F274 and can immediately animate to F275 on the
  // same eligible world callback. Do not keep the physical chord down
  // waiting for an F274 already passed; that can legally start a second cast.
  const up=(await wait(w=>[274,275].includes(w.f.p2.frame),"first native upper slash sample",4)).f;
  assert.equal(up.tick,before.tick+1);assert(up.p2.j&&up.p2.upHeld);
  if(touch){
   await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   assert(await p.locator('#local-duel-controls [data-key="Numpad1"]').getAttribute("aria-pressed")==="false");
   assert(await p.locator('#local-duel-controls [data-key="ArrowUp"]').getAttribute("aria-pressed")==="false");
  }
  else{await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");}
  const end=(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"upper slash returns",5)).f;
  if(mode==="guard")await p.keyboard.up("KeyS");
  const rows=await p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[before.tick+1,end.tick]);
  const hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
  const media=await p.evaluate(m=>({formats:rooftopObserved.formats.slice(m.sounds),paint:(rooftopObserved.kenshinUpPaint??0)-m.paint,shine:rooftopObserved.kenshinUpShine?.slice(m.shine)??[]}),mark);
  const frames=[...new Set(rows.map(r=>r.p2.frame))];
  const casting=r=>r?.p2.frame>=274&&r.p2.frame<=308;
  const starts=rows.filter((r,i)=>casting(r)&&!casting(rows[i-1])).map(r=>[r.tick,r.p2.j,r.p2.upHeld]);
  const keys=rows.filter((r,i)=>i===0||r.p2.j!==rows[i-1].p2.j||r.p2.upHeld!==rows[i-1].p2.upHeld).map(r=>[r.tick,r.p2.frame,r.p2.j,r.p2.upHeld]);
  const pointer=await p.evaluate(()=>kenshinPointerTrace.slice(-12));
  console.log("actual up J",JSON.stringify({mode,starts,keys,pointer,first:[before.p1.x,before.p2.x,before.p2.facing,before.p1.frame],resources:[before.p2.qi,end.p2.qi,before.p2.energy,end.p2.energy],hits,media,frames,guardEnergy:end.p1.energy}));
  const cue=(hz,ch,samples)=>media.formats.some(a=>a[0]===hz&&a[1]===ch&&a[2]===samples);
  assert.equal(starts.length,1,"one real chord must not replay");
  for(const [hz,ch,n] of [[11025,1,4335],[44100,1,8064],[11025,2,4130]])
   assert.equal(media.formats.filter(a=>a[0]===hz&&a[1]===ch&&a[2]===n).length,1,"single native source cue");
  assert(media.paint>0&&media.shine.includes(.16)&&cue(11025,1,4335)&&cue(44100,1,8064)&&cue(11025,2,4130));
  assert.equal(end.p2.energy,before.p2.energy);assert(frames.includes(300)&&frames.includes(308));
  if(mode==="hit"){
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.kind,h.hpBefore-h.hpAfter]),[["kj21",289,"hit",100],["kj2",298,"hit",80]]);
   assert(cue(22050,1,9024)&&cue(11025,1,8064));
  }else if(mode==="guard"){
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.kind,h.hpBefore-h.hpAfter,h.energyAfter]),[["kj21",289,"block",5,80],["kj2",298,"break",12,0]]);
   assert(cue(22050,1,29951)&&cue(22050,1,14842)&&cue(11025,1,9216));
   assert(!cue(22050,1,9024)&&!cue(11025,1,8064));assert(rows.some(r=>r.p1.guardBreakHold===42));
  }else{assert.deepEqual(hits,[]);assert(!cue(22050,1,9024)&&!cue(11025,1,8064));}
  return {before,end};
 }
 await cast({mode:"hit"});
 await neutral();
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.x>w.f.p1.x+180,"physically move away",5);await p.keyboard.up("ArrowRight");
 await neutral();await cast({mode:"miss",touch:true});
 await neutral();
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.facing===-1&&w.f.p2.x-w.f.p1.x<=45,"real approach for both guard windows",5);await p.keyboard.up("ArrowLeft");
 await neutral();await cast({mode:"guard",touch:true});await neutral();
}
