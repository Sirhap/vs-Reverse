import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_KENPACHI_SUPER_MISSING,parts={manifest:"stock-kenpachi-super-opening/manifest.json",atlas:"stock-kenpachi-super-hit/actor.png",voice:"stock-kenpachi-super-opening/face.png"};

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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===907&&image.height===303)m.actor++;if(image.width===1021&&image.height===3135)m.ink++;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>{
  // The ordinary fight keeps only the newest 540–720 display walls; this long
  // super exceeds that bound. Observe each historical wall once as it appears.
  const a=window.chadObserved?.superArchive,rows=window.bvnStockTrainingFightEvidence?.rows;
  if(a&&rows?.length){const last=a.at(-1)?.tick??window.chadObserved.superBegin??-1;for(let i=rows.length-1;i>=0;i--){if(rows[i].tick<=last){for(const r of rows.slice(i+1))a.push({tick:r.tick,p2:{active:r.p2.active,frame:r.p2.frame,qi:r.p2.qi},contacts:r.contacts,kenpachiBisha:r.kenpachiBisha});break;}}}
  return {t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent};});
 async function wait(fn,label){for(let i=0;i<1450;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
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
 const cdp=await c.newCDPSession(p),trace=()=>p.evaluate(()=>chadObserved.superArchive);
 async function close(){await wait(ready,"real recovery");if((await read()).f.p1.y!==570){const key=(await read()).f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(key);await wait(w=>w.f.p1.y===570,"real roof descent");await p.keyboard.up(key);await wait(ready,"ground rest");}if((await read()).f.p2.y!==570){const key=(await read()).f.p2.x<500?"ArrowRight":"ArrowLeft";await p.keyboard.down(key);await wait(w=>w.f.p2.y===570,"real p2 descent");await p.keyboard.up(key);await wait(ready,"ground rest");}
 let f=(await read()).f;const outside=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";if(Math.abs(f.p2.x-f.p1.x)<55){await p.keyboard.down(outside);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>73,"outward source setup");await p.keyboard.up(outside);await wait(ready,"outward rest");}
 f=(await read()).f;const key=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(key);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=62&&Math.abs(w.f.p2.x-w.f.p1.x)>=40&&w.f.p2.facing===(w.f.p2.x>w.f.p1.x?-1:1),"actual approach");await p.keyboard.up(key);await wait(ready,"near rest");}
 const toward=async()=>{const {f}=await read();return f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";};
 async function far(){await wait(ready,"rest");if((await read()).f.p1.y!==570||(await read()).f.p2.y!==570)await close();const w=(await read()).f;if(w.p1.x<250||w.p1.x>750){const d=w.p1.x<250?"KeyD":"KeyA";await p.keyboard.down(d);await wait(w=>w.f.p1.x>280&&w.f.p1.x<720,"center target");await p.keyboard.up(d);await wait(ready,"center rest");}let k=(await toward())==="ArrowLeft"?"ArrowRight":"ArrowLeft";await p.keyboard.down(k);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>150,"remote walk");await p.keyboard.up(k);await wait(ready,"remote rest");}
 if(process.env.BVN_KENPACHI_SUPER_ROUTE==="boundaries"){await (await import("./stock-kenpachi-special-boundaries-proof.mjs")).proveKenpachiSpecialBoundaries(p,c,read,wait);}else if(process.env.BVN_KENPACHI_SUPER_ROUTE==="burst"){await (await import("./stock-kenpachi-burst-proof.mjs")).proveKenpachiBurst(p,c,read,wait);}else if(process.env.BVN_KENPACHI_SUPER_ROUTE==="armor"){await (await import("./stock-kenpachi-armor-proof.mjs")).proveKenpachiArmor(p,read,wait);}else if(process.env.BVN_KENPACHI_SUPER_ROUTE==="grants"){await (await import("./stock-kenpachi-bisha-grants-proof.mjs")).proveKenpachiBishaGrants(p,c,read,wait);}else if(process.env.BVN_KENPACHI_SUPER_ROUTE==="guard"){await (await import("./stock-kenpachi-guard-proof.mjs")).proveKenpachiGuard(p,c,read,wait);}else for(const route of (process.env.BVN_KENPACHI_SUPER_ROUTE?[process.env.BVN_KENPACHI_SUPER_ROUTE]:["remote","near"])){
  if(route==="remote")await far();else await close();await wait(w=>ready(w)&&w.f.p2.qi===300,"300 original Qi");
  const begin=(await read()).f.tick,obs=await p.evaluate(()=>({cue:chadObserved.formats.length,opening:chadObserved.actor,confirm:chadObserved.ink}));await p.evaluate(t=>{chadObserved.superArchive=[];chadObserved.superBegin=t;},begin);await p.keyboard.down("ArrowDown");
  const box=await p.locator('[data-key="Numpad5"]').boundingBox();if(route==="near")await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:box.x+box.width/2,y:box.y+box.height/2}]});else await p.keyboard.down("Numpad5");
  await wait(w=>w.f.p2.active==="kenpachi-bisha"&&w.f.p2.frame>=760&&w.f.kenpachiBisha?.cut!==null,"ordinary super cut-in");
  if(route==="near")await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");await wait(ready,"normal training resume");
  const rows=(await trace()).filter(r=>r.tick>=begin),hits=rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2"),att=rows.filter(r=>r.p2.active==="kenpachi-bisha"),w=await p.evaluate(o=>({cue:chadObserved.formats.slice(o.cue).map(x=>x[0]),opening:chadObserved.actor-o.opening,confirm:chadObserved.ink-o.confirm}),obs);console.log(JSON.stringify({route,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),att:att.length,cut:att.filter(r=>r.kenpachiBisha.cut!==null).length,first:att[0]?.p2.qi,w}));
  assert.equal(att[0].p2.qi,0);assert(att.some(r=>r.kenpachiBisha.flash===0));assert(att.filter(r=>r.kenpachiBisha.cut!==null).length>=80);assert(w.opening>50);for(const n of [29952,13536,6624,4130])assert(w.cue.includes(n));if(route==="remote"){assert.equal(hits.length,0);assert.equal(w.confirm,0);assert(!att.some(r=>r.p2.frame>=830));}else{assert(w.confirm>100);assert(hits.some(h=>h.id==="cbs1"&&h.sourceFrame===808));assert(hits.some(h=>h.id==="cbs"&&h.sourceFrame>=992&&h.sourceFrame<=996));assert(att.some(r=>r.p2.frame===830));for(const n of [8064,6912,21888,12960,18228])assert(w.cue.includes(n));}
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({bisha:true,retired:true}));
 }
}finally{await b.close();}
