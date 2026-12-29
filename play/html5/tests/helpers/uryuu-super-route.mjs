import assert from "node:assert/strict";
// Black-back animation continues independently of the stopped fight, so count source root frames instead of wall time.
export async function exerciseUryuuSuper({p,c,wait,read,route="idle"}){
 const dash=route==="dash",land=route==="landing";
 const pcm0=(await p.evaluate(()=>uryuuObserved.sounds)).length;
 if(land){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","turn away for the original empty J chain");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","face away");
  await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===204,"third original arrow");await p.keyboard.up("Numpad1");
  const g=await wait(w=>w.f.p2.frame===230,"landed J3 super grant");assert(g.rows.some(r=>r.p2.frame===229&&r.p2.y===570));
 }
 if(dash){
  await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.active==="dash"&&w.f.p2.frame===32,"authored super grant");
  await p.keyboard.up("ArrowRight");await p.keyboard.up("Numpad3");
 }
 await p.keyboard.down("ArrowDown");const cdp=await c.newCDPSession(p),z=await p.locator('[data-key="Numpad5"]').boundingBox();assert(z);
 if(dash)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:z.x+z.width/2,y:z.y+z.height/2,id:5}]});else await p.keyboard.down("Numpad5");
 const opened=await wait(w=>w.f.uryuuBishaClock?.kind==="super","original S+I entry");
 if(dash)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad5");
 await p.keyboard.up("ArrowDown");assert(opened.f.p2.frame>=697&&opened.f.p2.frame<700);
 assert.equal(opened.f.p2.qi,0);assert.equal(opened.f.uryuuBishaClock.from,dash?"瞬步":land?"砍32":"idle");
 const facing=opened.f.p2.facing,trace=[];
 // Take short disjoint samples from the actual presentation stream; no injected scene or actor mutation.
 let last=-1;
 for(let step=0;step<100;step++){
  await p.clock.runFor(250);
  const rs=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows.map(r=>({wall:r.tick,tick:r.world,frame:r.p2.frame,from:r.uryuuBishaClock?.from,kind:r.uryuuBishaClock?.kind,focus:r.uryuuBishaClock?.focus,zoom:r.uryuuBishaClock?.zoom,only:r.uryuuBishaClock?.only,x:r.p2.x,y:r.p2.y,face:r.p2.facing,otherX:r.p1.x,otherY:r.p1.y,hp:r.p1.hp,hits:r.contacts.filter(h=>h.attacker==="p2").map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity]),freeze:r.freeze,starts:r.uryuuBisha?.starts})));
  for(const r of rs){if(r.wall>last){trace.push(r);last=r.wall;}}
  if(trace.some(r=>r.frame===943)&&rs.at(-1).kind==null)break;
 }
 assert(trace.some(r=>r.frame===943),"super reached final recovery");
 const casts=trace.filter(r=>r.kind==="super"),at=f=>casts.find(r=>r.frame===f);
 const hits=casts.flatMap(r=>r.hits).filter(h=>["cbs1","cbs2","cbs"].includes(h[0]));
 console.log("original super route ",JSON.stringify({from:opened.f.uryuuBishaClock.from,facing,hits,focus:[at(700),at(753),at(801),at(860)].map(r=>r&&[r.frame,r.tick,r.only,r.focus,r.zoom,r.x,r.otherX]),final:casts.at(-1)?.frame}));
 for(const [f,end] of [[700,765],[801,859]]){
  const r=at(f),e=at(end);assert(r&&e&&r.only&&e.only&&r.tick===e.tick);assert.equal(r.focus,f===700);
 }
 assert(!at(766).only&&!at(860).only);assert(at(753).x===at(753).otherX&&at(753).y===at(753).otherY&&at(753).face===facing);
 if(route==="idle")assert.deepEqual(hits.map(h=>[h[0],h[1],h[3]]),[["cbs1",770,870],["cbs2",861,810],["cbs2",865,750],["cbs2",869,690],["cbs2",873,630],["cbs2",877,570],["cbs2",881,510],["cbs",885,450]]);
 assert(hits.some(h=>h[0]==="cbs1"&&h[1]>=770&&h[1]<=771&&h[2]-h[3]===130&&h[4]===5));
 assert(hits.some(h=>h[0]==="cbs2"&&h[1]>=861&&h[1]<=881&&h[2]-h[3]===60&&h[4]===4));
 assert(hits.some(h=>h[0]==="cbs"&&h[1]>=885&&h[1]<=887&&h[2]-h[3]===60&&h[4]===5));
 const obs=await p.evaluate(()=>uryuuObserved);assert(obs.superActor>0&&obs.superFace>0&&obs.superFx>0);
 const pcm=obs.sounds.slice(pcm0).map(([hz,chan,n])=>[hz,chan,n].join());for(const [hz,n] of [[22050,29952],[22050,40219],[22050,14576],[11025,9792],[22050,18897],[22050,32810],[22050,70798]])assert(pcm.includes([hz,1,n].join()),"original voice "+n);
 assert.equal(pcm.filter(k=>k==="11025,1,9792").length,2);
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"training true HP and poses restored");
}
