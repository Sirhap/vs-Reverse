import assert from "node:assert/strict";
export async function proveIkkakuDirection(p,c,read,wait,proof){
 const expected={
  WJ:[[250,6,920],[273,6,840]],SJ:[305,309,313,317,321,325,329,333,338].map((f,i)=>[f,1,985-i*15]),
  U:[[372,5,880]],SU:[[420,3,860]],WU:[[482,6,900],[486,6,800]]
 };
 const sounds={WJ:[4428,3990,8261,8261,9024,9024],SJ:[4428,...Array(12).fill(2778)],U:[16717],SU:[18673,22932],WU:[16717,16238,9024,9024,3990]};
 const cdp=await c.newCDPSession(p),ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze,rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const touch=async(k,d)=>{if(!d)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const q=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(q);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:q.x+q.width/2,y:q.y+q.height/2}]});};
 const ground=async()=>{await wait(ready,"rest");for(const seat of ["p1","p2"]){const w=await read();if(w.f[seat].y===570)continue;const k=seat==="p1"?(w.f.p1.x<500?"KeyD":"KeyA"):(w.f.p2.x<500?"ArrowRight":"ArrowLeft");await p.keyboard.down(k);await wait(z=>z.f[seat].y===570,"real descent");await p.keyboard.up(k);await wait(ready,"rest on ground");}};
 const near=async(gap)=>{await ground();let w=await read();if((w.f.p2.x<110||w.f.p2.x>890)&&Math.abs(w.f.p2.x-w.f.p1.x)<90){const k=w.f.p2.x<110?"KeyD":"KeyA";await p.keyboard.down(k);await wait(z=>z.f.p1.x>270&&z.f.p1.x<730,"return opponent to central ground");await p.keyboard.up(k);await wait(ready,"central rest");w=await read();}let delta=w.f.p2.x-w.f.p1.x,toward=delta>0?"ArrowLeft":"ArrowRight",outward=delta>0?"ArrowRight":"ArrowLeft";if(Math.abs(delta)<gap-6){await p.keyboard.down(outward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>gap+15,"outward step");await p.keyboard.up(outward);await wait(ready,"outward rest");}w=await read();if(Math.abs(w.f.p2.x-w.f.p1.x)>gap||w.f.p2.facing!==(w.f.p2.x>w.f.p1.x?-1:1)){await p.keyboard.down(toward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<=gap,"true approach");await p.keyboard.up(toward);}await wait(ready,"near actual");};
 if(proof==="roof-grant"){
  // Reproduce the original missed F257 case at the right wall, not just on
  // the main floor. Reach the roof through the normal W+U ascent.
  await ground();await p.keyboard.down("ArrowRight");
  await wait(w=>w.f.p2.x>=930,"right roof approach");await p.keyboard.up("ArrowRight");await wait(ready,"ground rest");
  await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");
  await wait(w=>w.f.p2.frame>=478&&w.f.p2.frame<=481,"actual WU");
  await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");
  await wait(w=>ready(w)&&Math.abs(w.f.p2.y-492.2)<.01,"land on right roof");
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>=989&&w.f.p2.facing===1,"right roof wall");
  await p.keyboard.up("ArrowRight");await wait(ready,"roof rest");
  const start=(await read()).f.tick;
  await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");
  await wait(w=>w.f.p2.frame>=235&&w.f.p2.frame<=238,"roof WJ");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");
  await wait(w=>w.f.p2.frame===257,"real roof F257");await touch("Numpad1",true);
  await p.clock.runFor(75);await touch("Numpad1",false);
  const trace=await rows(start),i=trace.findIndex(r=>r.p2.active==="ikkaku-direction"&&r.p2.frame===272);
  assert(i>0&&[257,258].includes(trace[i-1].p2.frame),JSON.stringify(trace.slice(-10).map(r=>[r.p2.frame,r.p2.y,r.p2.j])));
  assert(Math.abs(trace[i-1].p2.y-492.2)<.01);
  await wait(ready,"roof recovery");
  assert(!(await rows(start)).some(r=>r.contacts.length));
  console.log(JSON.stringify({roofY:trace[i-1].p2.y,wallX:trace[i-1].p2.x,from:trace[i-1].p2.frame,to:trace[i].p2.frame,hits:0}));
  return;
 }
 if(proof==="grants"){await ground();return proveGrants(p,read,wait,touch,rows,ready,ground);}
 if(proof==="steel"){
  await near(34);const t=(await read()).f.tick;
  await p.keyboard.down("KeyJ");await p.keyboard.down("Numpad4");
  await wait(w=>w.f.p2.frame===366,"start steel");
  await p.keyboard.up("KeyJ");await p.keyboard.up("Numpad4");
  await wait(ready,"both recover from steel");
  const history=await rows(t),contacts=history.flatMap(r=>r.contacts.map(h=>[h.sourceFrame,h.kind,h.hpAfter,r.p2.frame,r.p2.energy]));
  console.log(JSON.stringify({contacts}));
  assert.deepEqual(contacts.map(a=>a.slice(0,3)),[[131,"steel",974],[372,"hit",880]]);
  assert(contacts[0][3]>=366&&contacts[0][3]<372);assert.equal(contacts[0][4],84);
  return;
 }
 await p.evaluate(()=>{window.directionInk={j:0,u:0};const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(a,...b){if(this.canvas.id==="duel"){if(a.width===window.ikkakuDimensions?.j[0]&&a.height===window.ikkakuDimensions.j[1])directionInk.j++;if(a.width===window.ikkakuDimensions?.u[0]&&a.height===window.ikkakuDimensions.u[1])directionInk.u++;}return draw.call(this,a,...b);}});
 const dims=await p.evaluate(async()=>{const x=await (await fetch("./assets/stock-ikkaku-direction-j/manifest.json")).json(),y=await (await fetch("./assets/stock-ikkaku-direction-u/manifest.json")).json();return {j:[x.atlas.width,x.atlas.height],u:[y.atlas.width,y.atlas.height]};});await p.evaluate(x=>window.ikkakuDimensions=x,dims);
 for(const [kind,d,k,gap,start,end] of [["WJ","ArrowUp","Numpad1",60,235,250],["SJ","ArrowDown","Numpad1",34,302,305],["U",null,"Numpad4",34,366,372],["SU","ArrowDown","Numpad4",34,408,420],["WU","ArrowUp","Numpad4",34,478,482]].filter(x=>!process.env.BVN_IKKAKU_DIRECTION_LAST||x[0]==="WU")){
  await near(gap);const t=(await read()).f.tick,mark=await p.evaluate(()=>[chadObserved.formats.length,directionInk.j,directionInk.u]);
  if(d)await p.keyboard.down(d);if(kind==="WJ"||kind==="SU"){await touch(k,true);await wait(w=>w.f.p2.active==="ikkaku-direction"&&w.f.p2.frame>=start,"native direction input");await touch(k,false);}else{await p.keyboard.down(k);await wait(w=>w.f.p2.active==="ikkaku-direction"&&w.f.p2.frame>=start,"native direction key");await p.keyboard.up(k);}if(d)await p.keyboard.up(d);
  if(kind==="WJ"){await wait(w=>w.f.p2.frame===257,"native direction followup");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=272&&w.f.p2.frame<=274,"native second WJ");await p.keyboard.up("Numpad1");}
  await wait(ready,"recovery "+kind);
  const hist=await rows(t),hits=hist.flatMap(x=>x.contacts??[]).map(h=>[h.sourceFrame,h.hitType,h.hpAfter]);
  const fx=[...new Set(hist.flatMap(r=>r.ikkakuGround.effects.map(e=>e.source)))];
  const media=await p.evaluate(([start,j,u])=>({pcm:chadObserved.formats.slice(start),j:directionInk.j-j,u:directionInk.u-u}),mark);
  const captures=hist.at(-1).ikkakuGround.captures-hist[0].ikkakuGround.captures;
  console.log(JSON.stringify({kind,hits,fx,captures,...media}));
  assert.deepEqual(hits,expected[kind]);
  assert((kind.endsWith("J")?media.j:media.u)>30);
  const pcm=media.pcm.map(x=>x[0]);
  for(const count of sounds[kind]){const i=pcm.indexOf(count);assert(i>=0,kind+" missing PCM "+count);pcm.splice(i,1);}
  if(kind==="WJ")assert.equal(media.pcm.filter(([n,h,c])=>n===8261&&h===22050&&c===2).length,2);
  if(kind==="U")assert(!pcm.includes(16232));
  if(kind==="U"||kind==="SU")for(const id of [kind==="U"?679:651,543,261])assert(fx.includes(id));
  if(kind==="WU")for(const id of [543,261])assert(fx.includes(id));
  if(["WJ","SU","WU"].includes(kind))assert(captures>0);
  if(kind==="U"||kind==="WU")assert(hist.some(r=>r.ikkakuGround.flash>0&&r.ikkakuGround.tint===(kind==="U"?"#ffff00":"#ffffff")));
 }
}
async function proveGrants(p,read,wait,touch,rows,ready,ground){
 const J="Numpad1",U="Numpad4",up="ArrowUp",down="ArrowDown";
 const press=key=>p.keyboard.down(key),release=key=>p.keyboard.up(key);
 const paths=[
  [161,J,down,302],[161,U,null,null],[182,J,up,235],
  [205,U,null,366],[205,U,up,478],[205,J,up,272],[205,J,null,null],
  [257,J,null,272],[257,J,up,272],[257,U,null,366],[257,U,up,478],
  [282,U,up,478],[347,U,null,366],[353,U,null,null],
  [11,U,null,366],[11,J,up,235],[11,U,up,478],[11,J,down,null]
 ];
 const reach=async f=>wait(w=>w.f.p2.frame===f,"F"+f);
 for(const [from,key,dir,to] of paths){
  await ground();
  // U and W+U can carry the attacker onto a roof or into a wall. Walk back
  // onto the main floor for each independent ground-grant example.
  const old=(await read()).f.p2;
  if(old.x<465||old.x>535){
   const back=old.x<465?"ArrowRight":"ArrowLeft";
   await press(back);await wait(w=>w.f.p2.x>=485&&w.f.p2.x<=515,"recenter attacker");
   await release(back);await wait(ready,"central rest");
  }
  const prior=(await read()).f,face=prior.p2.x>prior.p1.x?1:-1;
  const walk=face===1?"ArrowRight":"ArrowLeft";
  if(Math.abs(prior.p2.x-prior.p1.x)<410){
   const away=face===1?"KeyA":"KeyD";
   await press(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>=410,"separate");await release(away);
   await wait(ready,"grounded");
  }
  if(from!==11){
   await press(walk);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===face,"turn away");
   await release(walk);await wait(ready,"reverse stand");
  }
  const began=(await read()).f.tick;
  if(from===11){
   await press(walk);await reach(11);
  }else if(from<235){
   await press(J);await reach(from);await release(J);
  }else{
   const d=from>=302?down:up;
   await press(d);await press(J);await reach(d===up?235:302);await release(J);await release(d);
   if(from===282){await reach(257);await press(J);await wait(w=>[272,273,274].includes(w.f.p2.frame),"WJ22 entry");await release(J);}
   await reach(from);
  }
  const tick=(await read()).f.tick;
  if(dir)await press(dir);
  await touch(key,true);
  if(to){
   // The grant is immediate. Inspect a short sequence instead of letting a held
   // attack re-enter later and mistake that unrelated action for a grant.
   await p.clock.runFor(75);
   const firstTicks=(await rows(tick)).slice(0,8).map(r=>[r.p2.frame,r.p2.active,r.p2.y,r.p2.j]);
   assert(firstTicks.some(([f,active])=>f===to&&active==="ikkaku-direction"),
    "immediate grant "+JSON.stringify({from,to,firstTicks}));
  }else await p.clock.runFor(44);
  await touch(key,false);
  if(dir)await release(dir);
  if(from===11)await release(walk);
  await wait(ready,"return after "+from);
  const hist=await rows(tick);
  const first=hist.findIndex(r=>r.p2.active==="ikkaku-direction"&&r.p2.frame===to);
  if(to){
   assert(first>0,"no direct entry "+from+"→"+to);
   assert([from,from+1].includes(hist[first-1].p2.frame),JSON.stringify([from,to,hist[first-1].p2]));
  }else assert(!hist.some(r=>r.p2.frame===302||r.p2.frame===272||r.p2.frame===366||r.p2.frame===153));
  assert(!(await rows(began)).some(r=>r.contacts.length));
  console.log(JSON.stringify({from,key,dir,to,first}));
 }
}
