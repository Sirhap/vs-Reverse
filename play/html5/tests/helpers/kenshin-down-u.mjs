import assert from "node:assert/strict";
export async function verifyKenshinDownU({p,cdp,read,wait}){
 const U="Numpad4",D="ArrowDown",J="Numpad1";
 const seen=()=>p.evaluate(()=>({sounds:rooftopObserved.formats.length,paint:rooftopObserved.kenshinDownUPaint??0,own:rooftopObserved.kenshinOwnDefPaint??0,guard:rooftopObserved.kenshinSlashGuardPaint??0}));
 const media=mark=>p.evaluate(m=>({formats:rooftopObserved.formats.slice(m.sounds),paint:(rooftopObserved.kenshinDownUPaint??0)-m.paint,own:(rooftopObserved.kenshinOwnDefPaint??0)-m.own,guard:(rooftopObserved.kenshinSlashGuardPaint??0)-m.guard}),mark);
 const count=(m,hz,ch,n)=>m.formats.filter(a=>a[0]===hz&&a[1]===ch&&a[2]===n).length;
 async function neutral(){return(await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","both real fighters ready",5)).f;}
 async function walk(key,gap,less){await neutral();await p.keyboard.down(key);await wait(w=>w.f.p2.facing===(key==="ArrowLeft"?-1:1)&&(less?w.f.p2.x-w.f.p1.x<=gap:w.f.p2.x-w.f.p1.x>=gap),"real repositioning",5);await p.keyboard.up(key);return neutral();}
 async function cast({mode,touch=false,fromGuard=false,fromWalk=false,probe=false}){
  let before=fromGuard?(await wait(w=>w.f.p2.kenshinOwnGuard?.active&&!w.f.p2.kenshinOwnGuard.hiting,"real sword guard grant recovered",5)).f:await neutral();
  if(mode==="enemy-guard"){await p.keyboard.down("KeyS");before=(await wait(w=>w.f.p1.guarding&&w.f.p1.frame===756,"real Ichigo defense",5)).f;}
  if(fromWalk){await p.keyboard.down("ArrowRight");before=(await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1,"real walk before chord",5)).f;}
  const mark=await seen();
  if(touch){
   const points=await Promise.all([D,U].map(async(key,id)=>{const box=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(box?.width);return {id:id+70,x:box.x+box.width/2,y:box.y+box.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  }else{if(!fromGuard)await p.keyboard.down(D);await p.keyboard.down(U);}
  let walkGuard=null;
  if(fromWalk){walkGuard=(await wait(w=>[828,829].includes(w.f.p2.frame)&&w.f.p2.kenshinOwnGuard,"walking must first enter original guard",5)).f;assert(walkGuard.p2.skillHeld&&walkGuard.p2.downHeld);assert.equal(walkGuard.tick,before.tick+1);}
  const started=(await wait(w=>[376,377].includes(w.f.p2.frame),"native first down U",5)).f;
  assert(started.p2.skillHeld&&started.p2.downHeld);assert.equal(started.tick,(walkGuard??before).tick+1);
  if(touch){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});for(const key of [D,U])assert.equal(await p.locator('#local-duel-controls [data-key="'+key+'"]').getAttribute("aria-pressed"),"false");}
  else{await p.keyboard.up(U);await p.keyboard.up(D);}
  if(fromWalk)await p.keyboard.up("ArrowRight");
  if(probe){await wait(w=>w.f.p2.frame===425,"native endAct",5);await p.keyboard.down(J);const v=(await wait(w=>w.f.p2.frame===426,"late J denied",5)).f;assert(v.p2.j);await p.keyboard.up(J);}
  const end=(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"down U returns",5)).f;
  if(mode==="enemy-guard")await p.keyboard.up("KeyS");
  const rows=await p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[before.tick+1,end.tick]),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2");
  const m=await media(mark),frames=[...new Set(rows.map(r=>r.p2.frame))],casting=r=>r?.p2.frame>=376&&r.p2.frame<=438;
  const starts=rows.filter((r,i)=>casting(r)&&!casting(rows[i-1])).map(r=>[r.tick,r.p2.frame,r.p2.skillHeld,r.p2.downHeld]),keys=rows.filter((r,i)=>i===0||r.p2.skillHeld!==rows[i-1].p2.skillHeld||r.p2.downHeld!==rows[i-1].p2.downHeld).map(r=>[r.tick,r.p2.frame,r.p2.skillHeld,r.p2.downHeld]);
  console.log("actual down U",JSON.stringify({mode,fromGuard,fromWalk,walkGuard:walkGuard?.p2.kenshinOwnGuard,starts,keys,first:[before.p1.x,before.p2.x,before.p2.facing,before.p1.frame,before.p2.frame],resources:[before.p2.qi,end.p2.qi,before.p2.energy,end.p2.energy],hits,media:m,frames,guardEnergy:end.p1.energy}));
  assert.equal(starts.length,1);assert(m.paint>0&&frames.includes(425)&&frames.includes(438));assert.equal(count(m,44100,1,23040),1);assert.equal(count(m,44100,1,60200),1);
  if(mode==="hit"){assert(hits.length&&hits.every(h=>h.id==="zh2"&&h.kind==="hit"&&h.hpBefore-h.hpAfter===15));assert.equal(count(m,22050,1,7423),hits.length);}
  else if(mode==="enemy-guard"){assert(hits.length&&hits.every(h=>h.id==="zh2"&&h.kind==="block"&&h.hpBefore-h.hpAfter===.75));assert(m.guard>0);assert.equal(count(m,22050,1,13750),hits.length);assert.equal(count(m,22050,1,7423),0);}
  else {assert.deepEqual(hits,[]);assert.equal(count(m,22050,1,7423),0);assert.equal(count(m,22050,1,13750),0);}
  for(let i=1;i<hits.length;i++)assert(hits[i].sourceFrame-hits[i-1].sourceFrame>=4);
  return {before,end,hits,m};
 }
 await cast({mode:"hit",probe:true});
 await walk("ArrowRight",260,false);await cast({mode:"miss",touch:true});
 await walk("ArrowLeft",65,true);await cast({mode:"enemy-guard",touch:true});
 await walk("ArrowLeft",27,true);await p.keyboard.down(D);
 const ready=(await wait(w=>w.f.p2.kenshinOwnGuard?.frame===831&&w.f.p2.kenshinOwnGuard.active,"genuine #618 guard pose",5)).f;
 const mark=await seen();await p.keyboard.down("KeyJ");const struck=(await wait(w=>w.f.contacts.some(c=>c.kenshinOwnGuard&&c.kind==="block"),"real Ichigo J against Kenshin guard",5)).f;await p.keyboard.up("KeyJ");
 const block=struck.contacts.find(c=>c.kenshinOwnGuard);assert.equal(block.hpBefore-block.hpAfter,2);assert.equal(block.energyBefore-block.energyAfter,8);
 await p.keyboard.down(U);const noGrant=(await wait(w=>w.f.tick>struck.tick&&w.f.p2.skillHeld,"real down U during defense hold",5)).f;assert.equal(noGrant.p2.active,"kenshin-guard");assert(noGrant.p2.kenshinOwnGuard.hiting);await p.keyboard.up(U);
 const ownMedia=await media(mark);console.log("actual own guard hold",JSON.stringify({ready:ready.p2.kenshinOwnGuard,struck:block,next:noGrant.p2.kenshinOwnGuard,media:ownMedia}));
 assert(ownMedia.own>0&&ownMedia.guard>0&&count(ownMedia,22050,1,13750)===1&&count(ownMedia,22050,1,7423)===0);
 await cast({mode:"hit",fromGuard:true});await neutral();
 await cast({mode:"miss",fromWalk:true});await neutral();
}
