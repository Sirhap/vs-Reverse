import assert from "node:assert/strict";
export async function verifyKenshinDownJGrants({p,cdp,read,wait}){
 const J="Numpad1",D="ArrowDown";
 const seen=()=>p.evaluate(()=>({sounds:rooftopObserved.formats.length,paint:rooftopObserved.kenshinDownPaint??0,own:rooftopObserved.kenshinOwnDefPaint??0,guard:rooftopObserved.kenshinSlashGuardPaint??0,shine:rooftopObserved.kenshinDownShine?.length??0}));
 const media=mark=>p.evaluate(m=>({formats:rooftopObserved.formats.slice(m.sounds),paint:(rooftopObserved.kenshinDownPaint??0)-m.paint,own:(rooftopObserved.kenshinOwnDefPaint??0)-m.own,guard:(rooftopObserved.kenshinSlashGuardPaint??0)-m.guard,shine:rooftopObserved.kenshinDownShine?.slice(m.shine)??[]}),mark);
 const count=(m,hz,ch,n)=>m.formats.filter(a=>a[0]===hz&&a[1]===ch&&a[2]===n).length;
 async function neutral(){return(await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","both real fighters ready",5)).f;}
 async function walk(key,gap,less){await neutral();await p.keyboard.down(key);await wait(w=>w.f.p2.facing===(key==="ArrowLeft"?-1:1)&&(less?w.f.p2.x-w.f.p1.x<=gap:w.f.p2.x-w.f.p1.x>=gap),"real repositioning",5);await p.keyboard.up(key);return neutral();}
 async function cast({mode,touch=false,fromGuard=false,fromWalk=false,follow=false}){
  let before=fromGuard?(await wait(w=>w.f.p2.kenshinOwnGuard?.active&&!w.f.p2.kenshinOwnGuard.hiting,"real sword guard grant recovered",5)).f:await neutral();
  if(fromWalk){
   // Previous close down J can physically pass the target. For a meaningful
   // reverse-direction positive, make/verify that real relative geometry.
   if(before.p2.x>=before.p1.x-10){
    await p.keyboard.down("ArrowLeft");await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.x<w.f.p1.x-55,"true K cross behind target",5);
    await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowLeft");await neutral();
   }
   await p.keyboard.down("ArrowRight");before=(await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1&&w.f.p1.x-w.f.p2.x>0&&w.f.p1.x-w.f.p2.x<=45,"real right-facing walk toward target",5)).f;
  }
  const mark=await seen();
  if(touch){
   const points=await Promise.all([D,J].map(async(key,id)=>{const box=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(box?.width);return {id:id+80,x:box.x+box.width/2,y:box.y+box.height/2};}));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  }else{if(!fromGuard)await p.keyboard.down(D);await p.keyboard.down(J);}
  let walkGuard=null;
  if(fromWalk){walkGuard=(await wait(w=>[828,829].includes(w.f.p2.frame)&&w.f.p2.kenshinOwnGuard,"walking must first enter original guard",5)).f;assert(walkGuard.p2.j&&walkGuard.p2.downHeld);assert.equal(walkGuard.tick,before.tick+1);}
  const started=(await wait(w=>[221,222].includes(w.f.p2.frame),"native first down J",5)).f;
  assert(started.p2.j&&started.p2.downHeld);assert.equal(started.tick,(walkGuard??before).tick+1);
  if(touch){await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});for(const key of [D,J])assert.equal(await p.locator('#local-duel-controls [data-key="'+key+'"]').getAttribute("aria-pressed"),"false");}
  else{await p.keyboard.up(J);await p.keyboard.up(D);}
  if(fromWalk)await p.keyboard.up("ArrowRight");
  await wait(w=>w.f.p2.frame===223,"original checker opens",4);
  const slash=(await wait(w=>w.f.p2.frame===234,"original checker or natural transition",4)).f;
  if(follow){await wait(w=>w.f.p2.frame===245,"native follow grant",5);await p.keyboard.down(J);await wait(w=>[194,195].includes(w.f.p2.frame),"legal J3 from direct down J",5);await p.keyboard.up(J);}
  const end=(await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"down J returns",5)).f;
  const rows=await p.evaluate(([a,b])=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=a&&r.tick<=b),[before.tick+1,end.tick]),hits=rows.flatMap(r=>r.contacts).filter(h=>h.attacker==="p2"&&h.id==="kj1");
  const m=await media(mark),frames=[...new Set(rows.map(r=>r.p2.frame))],casting=r=>r?.p2.frame>=221&&r.p2.frame<=259;
  const starts=rows.filter((r,i)=>casting(r)&&!casting(rows[i-1])).map(r=>[r.tick,r.p2.frame,r.p2.j,r.p2.downHeld]),keys=rows.filter((r,i)=>i===0||r.p2.j!==rows[i-1].p2.j||r.p2.downHeld!==rows[i-1].p2.downHeld).map(r=>[r.tick,r.p2.frame,r.p2.j,r.p2.downHeld]);
  const early=slash.p2.kenshinGround?.earlyFrom??null;console.log("actual down J grant",JSON.stringify({mode,fromGuard,fromWalk,walkGuard:walkGuard?.p2.kenshinOwnGuard,starts,keys,first:[before.p1.x,before.p2.x,before.p2.facing,before.p2.frame],early,resources:[before.p2.qi,end.p2.qi,before.p2.energy,end.p2.energy],hits,media:m,frames,shadow:Math.max(...rows.map(r=>r.kenshinMedia?.shadow?.captures??0))}));
  assert.equal(starts.length,1);assert(m.paint>0&&m.shine.includes(.16));
  for(const [hz,ch,n] of [[44100,2,59075],[44100,2,39168]])assert.equal(count(m,hz,ch,n),1);
  // Current F234 and the legal subsequent J3 F198 BOTH use original #154.
  // The explicitly-tested J3 continuation should contribute its own cue.
  assert.equal(count(m,11025,2,4130),follow?2:1);
  assert(m.formats.some(x=>x[2]===17952));assert(rows.filter(r=>r.tick<=slash.tick).every(r=>!r.contacts.some(h=>h.attacker==="p2"&&h.id==="kj1")));
  if(mode==="hit"){assert(early!==null);assert(hits.length&&hits.every(h=>h.sourceFrame>=235&&h.sourceFrame<=244&&h.hpBefore-h.hpAfter===50));assert.equal(count(m,22050,1,7423),hits.length);}
  else {assert.equal(early,null);assert.deepEqual(hits,[]);assert(frames.includes(233)&&frames.includes(234));assert.equal(count(m,22050,1,7423),0);}
  if(follow)assert(frames.includes(194)||frames.includes(195));
  return {before,end,hits,m};
 }
 await cast({mode:"hit",follow:true});
 await walk("ArrowRight",260,false);await cast({mode:"miss",touch:true});
 await walk("ArrowLeft",27,true);await p.keyboard.down(D);
 const ready=(await wait(w=>w.f.p2.kenshinOwnGuard?.frame===831&&w.f.p2.kenshinOwnGuard.active,"genuine #618 guard pose",5)).f;
 const mark=await seen();await p.keyboard.down("KeyJ");const struck=(await wait(w=>w.f.contacts.some(c=>c.kenshinOwnGuard&&c.kind==="block"),"real Ichigo J against Kenshin guard",5)).f;await p.keyboard.up("KeyJ");
 const block=struck.contacts.find(c=>c.kenshinOwnGuard);assert.equal(block.hpBefore-block.hpAfter,2);assert.equal(block.energyBefore-block.energyAfter,8);
 await p.keyboard.down(J);const noGrant=(await wait(w=>w.f.tick>struck.tick&&w.f.p2.j,"real down J during defense hold",5)).f;assert.equal(noGrant.p2.active,"kenshin-guard");assert(noGrant.p2.kenshinOwnGuard.hiting);await p.keyboard.up(J);
 const ownMedia=await media(mark);console.log("actual down-J own guard hold",JSON.stringify({ready:ready.p2.kenshinOwnGuard,struck:block,next:noGrant.p2.kenshinOwnGuard,media:ownMedia}));
 assert(ownMedia.own>0&&ownMedia.guard>0&&count(ownMedia,22050,1,13750)===1);
 await cast({mode:"hit",fromGuard:true});await neutral();
 await cast({mode:"hit",fromWalk:true});await neutral();
}
