import assert from "node:assert/strict";
export async function proveIkkakuAir(p,c,read,wait){
 const J="Numpad1",K="Numpad2",U="Numpad4";
 const press=k=>p.keyboard.down(k),release=k=>p.keyboard.up(k);
 const reach=f=>wait(w=>w.f.p2.frame===f,"air F"+f);
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000;
 const rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const dim=await p.evaluate(async()=>{const m=await(await fetch("./assets/stock-ikkaku-air/manifest.json")).json();return [m.atlas.width,m.atlas.height];});
 await p.evaluate(dim=>{window.ikkakuAirDraws=0;const old=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"&&im.width===dim[0]&&im.height===dim[1])ikkakuAirDraws++;return old.call(this,im,...a);};},dim);
 for(const near of [false,true])for(const kind of ["J","U","chain"]){
  await wait(ready,"before "+kind);
  let old=(await read()).f;
  // The previous launch can leave the opponent on a side roof. Walk them
  // through central ground before testing the same low jump/contact again.
  if(old.p1.y!==570||old.p1.x<330||old.p1.x>670){
   const k=old.p1.x<500?"KeyD":"KeyA";
   await press(k);await wait(w=>w.f.p1.x>=465&&w.f.p1.x<=535&&w.f.p1.y===570,"opponent central floor");
   await release(k);await wait(ready,"opponent central rest");old=(await read()).f;
  }
  if(old.p2.x<400||old.p2.x>650){
   const k=old.p2.x<400?"ArrowRight":"ArrowLeft";
   await press(k);await wait(w=>w.f.p2.x>=480&&w.f.p2.x<=520,"center");await release(k);await wait(ready,"center rest");
  }
  const w=(await read()).f,away=w.p2.x>w.p1.x?"ArrowRight":"ArrowLeft";
  if(near){
   const toward=away==="ArrowRight"?"ArrowLeft":"ArrowRight";
   if(Math.abs(w.p1.x-w.p2.x)<80){
    await press(away);await wait(s=>Math.abs(s.f.p2.x-s.f.p1.x)>80,"step out before approach");await release(away);await wait(ready,"outward rest");
   }
   await press(toward);await wait(s=>Math.abs(s.f.p2.x-s.f.p1.x)<=40&&s.f.p2.pose==="walk","real near");await release(toward);await wait(ready,"facing opponent");
   const n=(await read()).f;assert.equal(n.p2.facing,Math.sign(n.p1.x-n.p2.x));
  }else{await press(away);await wait(s=>s.f.p2.pose==="walk","face away");await release(away);await wait(ready,"reverse rest");}
  const initial=(await read()).f,t=initial.tick,mark=await p.evaluate(()=>[chadObserved.formats.length,ikkakuAirDraws]);
  await press(K);await wait(s=>s.f.p2.y<545&&s.f.p2.pose==="jump","true airborne");await release(K);
  await press(kind==="U"?U:J);
  const start=kind==="U"?107:89;
  await wait(s=>s.f.p2.active==="ikkaku-air"&&s.f.p2.frame>=start&&s.f.p2.frame<=start+2,"air entry "+kind);await release(kind==="U"?U:J);
  if(kind==="chain"){
   await reach(98);await press(U);await wait(s=>s.f.p2.active==="ikkaku-air"&&s.f.p2.frame>=107&&s.f.p2.frame<=109,"air J direct U");await release(U);
  }
  await wait(ready,"air end "+kind);
  const hist=await rows(t),frames=hist.map(r=>r.p2.frame),media=await p.evaluate(([s,n])=>({audio:chadObserved.formats.slice(s),draws:ikkakuAirDraws-n}),mark);
  console.log(JSON.stringify({near,kind,initial:[initial.p1.x,initial.p1.y,initial.p2.x,initial.p2.y,initial.p2.facing],f93:hist.filter(r=>r.p2.frame===93).map(r=>[r.p1.x,r.p1.y,r.p2.x,r.p2.y]),frames:[...new Set(frames)],hits:hist.flatMap(r=>r.contacts),...media}));
  assert(media.draws>10);
  const hits=hist.flatMap(r=>r.contacts).map(h=>[h.id,h.sourceFrame,h.hitType,h.hpAfter]);
  if(!near)assert.deepEqual(hits,[]);
  else {
   if(kind!=="U")assert.deepEqual(hits[0],["tk",93,6,950]);
   if(kind!=="J")assert(hits.some(h=>h[0]==="tz"&&h[2]===3&&h[1]>=131&&h[1]<=133));
   if(kind==="J")assert.equal(hits.length,1);
  }
  assert(frames.includes(kind==="J"?93:131));
  if(kind==="chain"){const i=frames.indexOf(107);assert(i>0&&[98,99].includes(frames[i-1]));}
  assert(media.audio.some(a=>a.join()==="2778,44100,1"));
  if(kind!=="J")assert(media.audio.some(a=>a.join()==="25980,22050,1"));
 }
}
