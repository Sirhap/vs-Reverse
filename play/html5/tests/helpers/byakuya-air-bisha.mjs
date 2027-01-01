import assert from "node:assert/strict";
export async function verifyByakuyaAirBisha({p,wait,rows,cdp,ready,mirror}){
 const K="Numpad2",I="Numpad5",U="Numpad4";
 const down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k),to=async(fn,label)=>(await wait(w=>fn(w.f),label,6)).f;
 const start=(await wait(ready,"air I ready")).f;
 const mark=await p.evaluate(()=>{
  const m=byakuyaObserved,src=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  m.airBishaSegments=[];m.bishaPixels=[];m.bishaFaces=0;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer?.length===27703)m.airBishaSegments.push(a);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
   if(this.canvas.id==="duel"&&image.width===502&&image.height===4540)m.bishaPixels.push(a[1]);
   if(this.canvas.id==="duel"&&image.width===169&&image.height===120)m.bishaFaces++;
   return draw.call(this,image,...a);};
  return m.formats.length;
 });
 await down(K);await to(f=>f.p2.frame===51,"real jump");await up(K);await to(f=>f.p2.frame===56,"midair");
 if(mirror){const r=await p.locator('#local-duel-controls [data-key="'+I+'"]').boundingBox();assert(r?.width);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:2,x:r.x+r.width/2,y:r.y+r.height/2}]});}
 else await down(I);
 const entry=await to(f=>f.p2.active==="byakuya-air-bisha","air I admission");
 if(mirror)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await up(I);
 const cinematic=await to(f=>f.byakuyaChainFx.bishaCut!==null,"original cut");
 if(process.env.BVN_CAPTURE)await p.screenshot({path:process.env.BVN_CAPTURE});
 await to(f=>f.byakuyaChainFx.bishaChildren.length>0,"spawn shijie");
 await to(f=>f.p2.active==="move"&&f.p2.frame===61,"after F564");
 await wait(ready,"original recovery");
 const history=await rows(start.tick),acts=history.filter(f=>f.p2.active==="byakuya-air-bisha"),hits=history.flatMap(f=>f.contacts.map(h=>({tick:f.tick,h,child:f.byakuyaChainFx.bishaChildren,qi:f.p2.qi}))),children=history.flatMap(f=>f.byakuyaChainFx.bishaChildren),slow=history.filter(f=>f.byakuyaAirBishaSlow?.left>0);
 const media=await p.evaluate(n=>({pcm:byakuyaObserved.formats.slice(n),segments:byakuyaObserved.airBishaSegments,pixels:[...new Set(byakuyaObserved.bishaPixels)],faces:byakuyaObserved.bishaFaces,touch:byakuyaObserved.directionTouches}),mark);
 const stops=hits.map(e=>{let n=0;while(history.some(z=>z.tick===e.tick+n+1&&!z.worldRan))n++;return n;});
 console.log(JSON.stringify({stops,followXs:[...new Set(children.map(q=>q.x))],mirror,entry:entry.p2,cinematic:cinematic.byakuyaChainFx,frames:[...new Set(acts.map(r=>r.p2.frame))],hits,children:[...new Set(children.map(q=>q.frame))],slow:slow.map(f=>[f.tick,f.byakuyaAirBishaSlow.left,f.byakuyaAirBishaSlow.animateGap,f.worldRan]),media}));
 assert.equal(entry.p2.qi,200);assert.equal(entry.byakuyaChainFx.bishaClock.jumps,1);
 assert(acts.some(f=>f.byakuyaChainFx.bishaClock.casterOnly)&&acts.filter(f=>f.byakuyaChainFx.bishaClock.casterOnly).every(f=>!f.byakuyaChainFx.bishaClock.bodyWarm));
 assert(acts.some(f=>f.p2.frame===527&&f.byakuyaChainFx.bishaClock.bodyWarm));
 assert.deepEqual(slow.map(f=>f.byakuyaAirBishaSlow.left),Array.from({length:30},(_,i)=>30-i));
 assert(slow.every(f=>f.byakuyaAirBishaSlow.animateGap===2));
 assert.deepEqual(hits.map(({h,child})=>[h.id,h.hitType,h.hpAfter,child[0].frame]),[
  ["bs",1,970,7],["bs",1,940,11],["bs",1,910,15],["bs",1,880,19],["bs",1,850,23],["bs",1,820,27],["bs1",6,740,31]]);
 assert.deepEqual(stops,[2,2,2,2,2,2,23]);assert.equal(hits.at(-1).h.hurtVelocity.x,entry.p2.facing*10);
 assert(hits.every(e=>e.h.hitRect.width>0&&e.h.hitRect.height>0));
 assert(new Set(children.map(q=>q.x)).size>1);
 assert(hits.every(h=>h.h.detachedSymbol===416&&h.h.sourceFrame===521&&h.h.attacker==="p2"));
 assert(children.every(q=>q.symbol===416&&q.sourceFrame===521));
 assert(media.pcm.some(q=>q[0]===25837)&&media.pcm.some(q=>q[0]===22148)&&media.pcm.some(q=>q[0]===27703));
 assert.equal(media.segments.length,1);assert.equal(media.segments[0][1],153/44100);
 assert(media.pixels.length>20&&media.faces>0);
 if(mirror)assert(media.touch.includes(I));
 // Source AIR U spends the air-hit budget and grants no I. Press I in
 // the middle of its real activity and again before the natural landing.
 const before=(await readLast(p));
 await down(K);await to(f=>f.p2.frame===51,"jump for spent-air counterexample");await up(K);
 await to(f=>f.p2.frame===56,"air U grant");await down(U);await to(f=>f.p2.active==="byakuya-air","air U");await up(U);
 await down(I);await to(f=>f.p2.active==="move"&&f.p2.frame===61,"air U ends");
 await wait(ready,"spent-air recovery");await up(I);
 const denied=await rows(before.tick);
 assert(!denied.some(f=>f.p2.active==="byakuya-air-bisha"||f.byakuyaChainFx.bishaChildren.length));
 assert(denied.some(f=>f.p2.active==="move"&&f.p2.byakuyaAirGrant?.inAir&&f.p2.byakuyaAirGrant.airHitTimes===0&&f.p2.byakuyaAirGrant.inputSuper));
}
const readLast=p=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows.at(-1));
