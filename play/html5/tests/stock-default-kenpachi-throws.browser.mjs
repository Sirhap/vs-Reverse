import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_KENPACHI_THROW_MISSING,parts={manifest:"stock-kenpachi-throw1/manifest.json",atlas:"stock-kenpachi-throw2/actor.png",voice:"stock-kenpachi-throw2/sound-278.wav"};

if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.chadObserved={sounds:[],formats:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===152&&[605,5844].includes(image.height))m.actor++;if(image.width===142&&image.height===3213)m.ink++;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label){for(let i=0;i<650;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const titleGeneration=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"stock practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");
 await tap(40,198);await wait(w=>w.s.seats[1].slot===10,"P2 Kenpachi focus");
 if(!(await read()).s.seats[1].frame)await tap(40,198);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","kenpachi"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Kenpachi asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="kenpachi"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.chadObserved);assert.equal(paints.actor,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");

 const ready=w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze;
 const cdp=await c.newCDPSession(p),trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 async function close(){await wait(ready,"real recovery");if((await read()).f.p1.y!==570){const key=(await read()).f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(key);await wait(w=>w.f.p1.y===570,"real roof descent");await p.keyboard.up(key);await wait(ready,"ground rest");}if((await read()).f.p2.y!==570){const key=(await read()).f.p2.x<500?"ArrowRight":"ArrowLeft";await p.keyboard.down(key);await wait(w=>w.f.p2.y===570,"real p2 descent");await p.keyboard.up(key);await wait(ready,"ground rest");}
 let f=(await read()).f;const outside=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";if(Math.abs(f.p2.x-f.p1.x)<55){await p.keyboard.down(outside);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>73,"outward source setup");await p.keyboard.up(outside);await wait(ready,"outward rest");}
 f=(await read()).f;const key=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(key);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=62&&Math.abs(w.f.p2.x-w.f.p1.x)>=40&&w.f.p2.facing===(w.f.p2.x>w.f.p1.x?-1:1),"actual approach");await p.keyboard.up(key);await wait(ready,"near rest");}
 const toward=async()=>{const {f}=await read();return f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";};
 async function far(){await wait(ready,"rest");if((await read()).f.p1.y!==570||(await read()).f.p2.y!==570)await close();const w=(await read()).f;if(w.p1.x<250||w.p1.x>750){const d=w.p1.x<250?"KeyD":"KeyA";await p.keyboard.down(d);await wait(w=>w.f.p1.x>280&&w.f.p1.x<720,"center target");await p.keyboard.up(d);await wait(ready,"center rest");}let k=(await toward())==="ArrowLeft"?"ArrowRight":"ArrowLeft";await p.keyboard.down(k);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>150,"remote walk");await p.keyboard.up(k);await wait(ready,"remote rest");}
 await far();let k=await toward(),start=(await read()).f.tick;await p.keyboard.down(k);await p.keyboard.down("Numpad1");await p.clock.runFor(88);await p.keyboard.up("Numpad1");await p.keyboard.up(k);await wait(ready,"remote rejected");const miss=(await trace()).filter(r=>r.tick>=start);assert(!miss.some(r=>r.p2.active==="kenpachi-throw"||r.contacts?.some(h=>h.id.startsWith("sh"))));assert(miss.some(r=>r.p2.frame===137&&r.p2.active==="candidate-j"));
 for(const kind of process.env.BVN_KENPACHI_THROW_KIND?[Number(process.env.BVN_KENPACHI_THROW_KIND)]:[1,2]){
  if(kind===2&&((await read()).f.p2.x>(await read()).f.p1.x)){
   await close();await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<535,"actual jump for reverse physical side");await p.keyboard.up("Numpad2");
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x<w.f.p1.x-45,"true airborne crossover");await p.keyboard.up("ArrowLeft");await wait(ready,"reverse side recovery");
  }
  await far();k=await toward();start=(await read()).f.tick;const face=k==="ArrowLeft"?-1:1,obs=await p.evaluate(()=>({audio:chadObserved.formats.length,actor:chadObserved.actor}));
  // A crossed player may return from the roof on either side. Require the actual signed contact
  // direction below; both facing directions are independently checked by the contact suite.
  await p.keyboard.down(k);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<=31,"true near body");
  if(kind===1)await p.keyboard.down("Numpad1");else{const box=await p.locator('[data-key="Numpad4"]').boundingBox();assert(box);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:box.x+box.width/2,y:box.y+box.height/2}]});}
  await wait(w=>w.f.p2.active==="kenpachi-throw"&&w.f.p2.frame>=(kind===1?490:512)&&w.f.p2.frame<=(kind===1?503:572),"original throw"+kind);if(kind===1)await p.keyboard.up("Numpad1");else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await p.keyboard.up(k);
  await wait(w=>w.f.contacts?.some(h=>h.id===(kind===1?"sh12":"sh23"))||w.f.p1.hp===(kind===1?950:840),"true finisher "+kind);await wait(ready,"complete recovery");
  const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2"),a=rows.findIndex(r=>r.contacts?.some(h=>h.id==="sh"+kind)),z=rows.findIndex(r=>r.contacts?.some(h=>h.id===(kind===1?"sh12":"sh23"))),witness=await p.evaluate(o=>({audio:chadObserved.formats.slice(o.audio),actor:chadObserved.actor-o.actor}),obs);
  const summary=hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity.x+0]);console.log(JSON.stringify({kind,face,summary,witness,freeze:rows.slice(a+1).findIndex(r=>r.worldRan),stop:rows.slice(a,z).map(r=>r.p1.frame)}));
  assert.deepEqual(summary,kind===1?[["sh1",491,1000,1000,11,0],["sh12",496,1000,950,3,5*face]]:[["sh2",513,1000,1000,11,0],["sh22",519,1000,970,1,0],["sh22",524,970,940,1,0],["sh23",535,940,840,5,15*face]]);
  assert.equal(rows[a].p1.frame,777);assert.equal(rows.slice(a+1).findIndex(r=>r.worldRan),23);assert(witness.actor>10);for(const n of [5344,...(kind===1?[6912]:[12096,4130,14023,9216])])assert(witness.audio.some(x=>x[0]===n),String(n));
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({throws:true,retired:true}));
 }
}finally{await b.close();}
