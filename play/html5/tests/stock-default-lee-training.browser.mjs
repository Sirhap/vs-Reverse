import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const offline=process.env.BVN_LEE_OFFLINE==="1";
const missing=process.env.BVN_LEE_MISSING,parts={actor:"stock-lee-motion/actor.png",voice:"stock-lee-j1/sound-70.wav",face:"stock-lee-motion/lee-m.png"};
if(missing)assert(Object.hasOwn(parts,missing)&&!offline);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:offline?"allow":"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 if(!offline)await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.leeObserved={sounds:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(image.width===59&&image.height===1137&&this.canvas.id==="duel")m.actor++;if(image.width===102&&image.height===64&&this.canvas.width===110)m.portrait=true;return orig.call(this,image,...a);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label){for(let i=0;i<650;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 if(offline){
  assert((await p.goto(url.href)).ok());await p.locator("[data-offline-download]").click();
  await p.waitForFunction(()=>document.querySelector("#offline-panel")?.dataset.ready==="true",{},{timeout:120000});
  await p.reload();await p.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  await c.setOffline(true);
 }
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const titleGeneration=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"stock practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");
 await tap(689,267);await wait(w=>w.s.seats[1].slot===28,"P2 Lee focus");
 if(!(await read()).s.seats[1].frame)await tap(689,267);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","lee"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Lee asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="lee"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.leeObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(8064));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"six source packages");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","lee","kon","garra","xianshi",null]);
 w=await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"original training");assert.equal(w.f.p2.id,"lee");assert.equal(w.f.p2.frame,1);
 assert(await p.locator('#local-duel-controls [data-key="Numpad3"]').isHidden());assert.equal(await p.evaluate(()=>bvnStockTrainingFightEvidence.groundDash),undefined);
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f?.p2.pose==="walk","keyboard Lee walk");await p.keyboard.up("ArrowLeft");
 await wait(w=>w.f.p2.pose==="idle","settled after walk");
 const start=(await read()).f.p2.x;
 const cdp=await c.newCDPSession(p),hold=async(key,ms)=>{
  const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});
  await p.clock.runFor(ms);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 };
 await hold("ArrowLeft",300);await wait(w=>w.f.p2.pose==="idle","touch walk");assert((await read()).f.p2.x<start);
 await hold("Numpad2",120);await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<570,"touch jump");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"Lee land");
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<26,"approach");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.x-w.f.p1.x<29,"near standing");
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j","keyboard real J");await p.keyboard.up("Numpad1");
 await wait(w=>w.f.contacts?.some(c=>c.attacker==="p2"&&c.hitVO.power===20)&&w.f.p1.hp===980,"real Lee hit");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","J source return and Ichigo recover");
 if((await read()).f.p2.x-(await read()).f.p1.x>39){await p.keyboard.down("d");await wait(w=>w.f.p2.x-w.f.p1.x<39,"P1 close enough");await p.keyboard.up("d");await wait(w=>w.f.p1.pose==="idle","P1 settles");}
 await p.keyboard.down("j");await wait(w=>w.f.p1.pose==="attack","P1 response");await p.keyboard.up("j");
 await wait(w=>w.f.contacts?.some(c=>c.attacker==="p1"&&c.hitVO.power===40)&&w.f.p2.hp===960,"real Ichigo hit on Lee");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","Lee source hurt recovery");
 const d=await p.evaluate(()=>({rows:window.bvnStockTrainingFightEvidence.rows,hud:window.bvnStockTrainingFightEvidence.hud,obs:window.leeObserved}));
 assert(d.hud.draws.some(r=>r.id==="portrait-lee"&&r.seat==="p2"));assert(d.obs.actor>0);assert(d.obs.sounds.includes(2048)&&d.obs.sounds.includes(8064));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 await p.clock.runFor(3500);assert.equal((await read()).f.tick,exited.f.tick);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 if(offline)assert.equal(await p.evaluate(()=>navigator.onLine),false);
 console.log(JSON.stringify({offline,fighter:"lee",source:472,frames:[...new Set(d.rows.map(r=>r.p2.frame))],contacts:d.rows.flatMap(r=>r.contacts),paint:d.obs.actor,voices:d.obs.sounds,portrait:true,title:true}));
 }
}finally{await b.close();}
