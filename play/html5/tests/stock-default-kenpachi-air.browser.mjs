import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_KENPACHI_AIR_MISSING,parts={manifest:"stock-kenpachi-air-j/manifest.json",atlas:"stock-kenpachi-air-u/actor.png",voice:"stock-kenpachi-air-u/sound-105.wav"};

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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===122&&image.height===582)m.actor++;if(image.width===142&&image.height===3213)m.ink++;}return orig.call(this,image,...args);};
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

 const ready=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000&&!w.f.freeze;
 const cdp=await c.newCDPSession(p),trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 async function low(near){await wait(ready,"idle");if(near){const f=(await read()).f;if(Math.abs(f.p2.x-f.p1.x)>45){const key=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(key);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=38,"close");await p.keyboard.up(key);await wait(ready,"rest");}}await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<566&&w.f.p2.y>=530,"jump");await p.keyboard.up("Numpad2");}
 if(process.env.BVN_KENPACHI_AIR_ROUTE==="mobility")await (await import("./stock-kenpachi-mobility-proof.mjs")).proveKenpachiMobility(p,c,read,wait);else{
 const witness=[];
 for(const route of ["farJ","farU","nearJ","nearU","chain"]){
  await low(route.startsWith("near")||route==="chain");const t=(await read()).f.tick,mark=await p.evaluate(()=>chadObserved.formats.length);
  const cancel=route==="chain";
  if(route.endsWith("J")||cancel){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="kenpachi-air"&&w.f.p2.frame>=80,"air J");await p.keyboard.up("Numpad1");}
  if(cancel)await wait(w=>w.f.p2.frame===87,"F87 grant");
  if(route.endsWith("U")||cancel){const box=await p.locator('[data-key="Numpad4"]').boundingBox();await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:box.x+box.width/2,y:box.y+box.height/2}]});await wait(w=>w.f.p2.active==="kenpachi-air"&&w.f.p2.frame>=98,"air U");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
  await wait(ready,"settled");const rs=(await trace()).filter(r=>r.tick>=t),hits=rs.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2"),formats=await p.evaluate(i=>chadObserved.formats.slice(i),mark),ph=[...new Set(rs.map(r=>r.p2.frame))];console.log(route,JSON.stringify({hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),formats,ph,active:[...new Set(rs.map(r=>r.p1.active))],fx:[...new Set(rs.flatMap(r=>r.kenpachiHeavy?.effects??[]).map(e=>e.source))]}));
  const proof=await p.evaluate(()=>({j:chadObserved.actor,u:chadObserved.ink}));
  if(route.startsWith("far"))assert.equal(hits.length,0);
  if(route.endsWith("J")||cancel){assert(ph.includes(83));assert.equal(formats.filter(q=>q.join()==="5286,44100,1").length,1);assert(proof.j>0);}
  if(route.endsWith("U")||cancel){assert(ph.includes(105)&&ph.includes(117)&&proof.u>0);for(const q of ["6912,11025,1","4130,11025,2","8116,11025,2"])assert.equal(formats.filter(v=>v.join()===q).length,1,q);assert(rs.some(r=>r.kenpachiDirection.captures>0));}
  if(route==="nearJ")assert.deepEqual(hits.map(h=>[h.id,h.hpAfter]),[["tk",930]]);
  if(route==="nearU"){assert.deepEqual(hits.map(h=>[h.id,h.hpAfter]),[["tz1",980],["tz",850]]);for(const sym of [690,679,543,261])assert(rs.some(r=>r.kenpachiHeavy?.effects?.some(e=>e.source===sym)));}
  if(route==="nearU"||cancel)assert(hits.some(h=>h.id==="tz"&&h.hitType===5&&h.hpBefore-h.hpAfter===130));
  witness.push({route,hits:hits.map(h=>[h.id,h.hpAfter]),proof});
 }
 console.log(JSON.stringify(witness));}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }
}finally{await b.close()}
