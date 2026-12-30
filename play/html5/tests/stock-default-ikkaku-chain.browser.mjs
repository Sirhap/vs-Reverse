import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const proof=process.env.BVN_IKKAKU_PROOF;
const missing=process.env.BVN_IKKAKU_CHAIN_MISSING,parts={manifest:"stock-ikkaku-chain/manifest.json",atlas:"stock-ikkaku-chain/actor.png",voice:"stock-ikkaku-chain/sound-108.wav",
 jManifest:"stock-ikkaku-direction-j/manifest.json",jAtlas:"stock-ikkaku-direction-j/actor.png",jVoice:"stock-ikkaku-direction-j/sound-108.wav",
 uManifest:"stock-ikkaku-direction-u/manifest.json",uAtlas:"stock-ikkaku-direction-u/actor.png",uVoice:"stock-ikkaku-direction-u/sound-188.wav",
 airManifest:"stock-ikkaku-air/manifest.json",airAtlas:"stock-ikkaku-air/actor.png",airVoice:"stock-ikkaku-air/sound-62.wav",throwManifest:"stock-ikkaku-throws/manifest.json",throwAtlas:"stock-ikkaku-throws/actor.png",bishaManifest:"stock-ikkaku-ground-bisha/manifest.json",bishaAtlas:"stock-ikkaku-ground-bisha/actor.png",bishaFace:"stock-ikkaku-ground-bisha/bsface1.png",bishaVoice:"stock-ikkaku-ground-bisha/sound-289.wav",upperAtlas:"stock-ikkaku-upper-bisha/actor.png",upperVoice:"stock-ikkaku-upper-bisha/sound-307.wav",superAtlas:"stock-ikkaku-super-bisha/actor.png",superVoice2:"stock-ikkaku-super-bisha/sound-365.wav",guardFx:"zhao3-contact-fx/guard-603.png",burstFx:"stock-energy-burst/effects.png"};

if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.chadObserved={sounds:[],formats:[],actor:0,ink:0,bisha:0,upper:0,super:0,burstFx:0,face:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===100&&image.height===626)m.actor++;if(image.width===428&&image.height===1962)m.bisha++;if(image.width===202&&image.height===3735)m.upper++;if(image.width===467&&image.height===5794)m.super++;if(image.width===966&&image.height===2433)m.burstFx++;if(image.width===169&&image.height===120)m.face++;if(image.width===134&&image.height===177)m.ink++;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>{
  return {t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent};});
 async function wait(fn,label,stepMs=22){for(let i=0;i<1450;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(stepMs);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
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
 await tap(113,198);await wait(w=>w.s.seats[1].slot===11,"P2 Ikkaku focus");
 if(!(await read()).s.seats[1].frame)await tap(113,198);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","ikkaku"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Ikkaku asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="ikkaku"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.chadObserved);assert.equal(paints.actor,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");

 if(proof){
  assert(["direction","grants","steel","roof-grant","air","air-boundaries","air-roof-loop","air-dash","throws","ground-bisha","ground-bisha-low-qi","upper-bisha","upper-bisha-roof","super-bisha","super-bisha-low-qi","guard","bisha-grants","energy-burst","burst-contact","ground-dash","ground-dash-resource","ground-guard-break","guard-roof","guard-hit-o","dash-brake","burst-overdraw"].includes(proof));
  if(proof==="burst-overdraw"){
   const {proveIkkakuBurstOverdraw}=await import("./stock-ikkaku-energy-overdraw-proof.mjs");
   await proveIkkakuBurstOverdraw(p,c,read,wait);
  }else if(proof==="dash-brake"){
   const {proveDashBrake}=await import("./stock-ikkaku-ground-dash-brake-proof.mjs");
   await proveDashBrake(p,c,read,wait);
  }else if(proof==="guard-roof"||proof==="guard-hit-o"){
   const {proveGuardRoofAssist}=await import("./stock-ikkaku-guard-roof-assist-proof.mjs");
   await proveGuardRoofAssist(p,c,read,wait,{roof:proof==="guard-roof"});
  }else if(proof==="ground-dash"){
   const {proveIkkakuGroundDash}=await import("./stock-ikkaku-ground-dash-proof.mjs");
   await proveIkkakuGroundDash(p,c,read,wait);
  }else if(proof==="ground-dash-resource"||proof==="ground-guard-break"){
   const {proveGroundDashResources}=await import("./stock-ikkaku-ground-dash-resource-proof.mjs");
   await proveGroundDashResources(p,c,read,wait,{guardBreak:proof==="ground-guard-break"});
  }else if(proof==="energy-burst"||proof==="burst-contact"){
   const {proveIkkakuEnergyBurst}=await import("./stock-ikkaku-energy-burst-proof.mjs");
   await proveIkkakuEnergyBurst(p,c,read,wait,{contactOnly:proof==="burst-contact"});
  }else if(proof==="bisha-grants"){
   const {proveIkkakuBishaGrants}=await import("./stock-ikkaku-bisha-grants-proof.mjs");
   await proveIkkakuBishaGrants(p,c,read,wait);
  }else if(proof==="guard"){
   const {proveIkkakuGuard}=await import("./stock-ikkaku-guard-proof.mjs");
   await proveIkkakuGuard(p,c,read,wait);
  }else if(proof==="super-bisha"||proof==="super-bisha-low-qi"){
   const {proveIkkakuSuperBisha}=await import("./stock-ikkaku-super-bisha-proof.mjs");
   await proveIkkakuSuperBisha(p,c,read,wait,{lowQiOnly:proof==="super-bisha-low-qi"});
  }else if(proof==="upper-bisha"||proof==="upper-bisha-roof"){
   const {proveIkkakuUpperBisha}=await import("./stock-ikkaku-upper-bisha-proof.mjs");
   await proveIkkakuUpperBisha(p,c,read,wait,{roofOnly:proof==="upper-bisha-roof"});
  }else if(proof==="ground-bisha-low-qi"){
   const {proveIkkakuGroundBishaLowQi}=await import("./stock-ikkaku-ground-bisha-low-qi-proof.mjs");
   await proveIkkakuGroundBishaLowQi(p,c,read,wait);
  }else if(proof==="ground-bisha"){
   const {proveIkkakuGroundBisha}=await import("./stock-ikkaku-ground-bisha-proof.mjs");
   await proveIkkakuGroundBisha(p,c,read,wait);
  }else if(proof==="throws"){
   const {proveIkkakuThrows}=await import("./stock-ikkaku-throws-proof.mjs");
   await proveIkkakuThrows(p,c,read,wait);
  }else if(proof==="air-dash"){
   const {proveIkkakuAirDash}=await import("./stock-ikkaku-air-dash-proof.mjs");
   await proveIkkakuAirDash(p,c,read,wait);
  }else if(proof==="air-roof-loop"){
   const {proveRoofLoop}=await import("./stock-ikkaku-air-boundaries.mjs");
   await proveRoofLoop(p,c,read,wait);
  }else if(proof==="air-boundaries"){
   const {proveAirBoundaries}=await import("./stock-ikkaku-air-boundaries.mjs");
   await proveAirBoundaries(p,c,read,wait);
  }else if(proof==="air"){
   const {proveIkkakuAir}=await import("./stock-ikkaku-air-proof.mjs");
   await proveIkkakuAir(p,c,read,wait);
  }else{
   const {proveIkkakuDirection}=await import("./stock-ikkaku-direction-proof.mjs");
   await proveIkkakuDirection(p,c,read,wait,proof);
  }
 }else{
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&!w.f.freeze;
 const cdp=await c.newCDPSession(p),rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 const touch=async(down)=>{if(!down)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const q=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(q);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:q.x+q.width/2,y:q.y+q.height/2}]});};
 for(const near of [false,true]){
  await wait(ready,"idle");const w=await read(),inward=w.f.p2.x>w.f.p1.x?"ArrowLeft":"ArrowRight",outward=inward==="ArrowLeft"?"ArrowRight":"ArrowLeft",distance=Math.abs(w.f.p2.x-w.f.p1.x);
  if(near&&distance>30||!near&&distance<240){const key=near?inward:outward;await p.keyboard.down(key);await wait(z=>near?Math.abs(z.f.p2.x-z.f.p1.x)<=29:Math.abs(z.f.p2.x-z.f.p1.x)>240,"true position");await p.keyboard.up(key);await wait(ready,"stand");}
  if(!near){const a=await read();const key=a.f.p2.x>a.f.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(key);await p.clock.runFor(25);await p.keyboard.up(key);await wait(ready,"reversed empty swing");}
  const t=(await read()).f.tick,mark=await p.evaluate(()=>({sounds:chadObserved.formats.length,draws:chadObserved.actor}));
  // Release each initiating input before its grant. Holding J while polling
  // a single callback can auto-chain a second swing before the next press.
  await p.keyboard.down("Numpad1");await wait(w=>[153,154].includes(w.f.p2.frame),"J1 entry");await p.keyboard.up("Numpad1");
  await wait(w=>w.f.p2.frame===161,"F161");await touch(true);
  await wait(w=>[171,172,173].includes(w.f.p2.frame),"J2 entry");await touch(false);
  await wait(w=>w.f.p2.frame===182,"F182");
  await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=192&&w.f.p2.frame<=193,"F192");await p.keyboard.up("Numpad1");
  await wait(ready,"chain recovery");const hist=await rows(t),hit=hist.flatMap(r=>r.contacts??[]),media=await p.evaluate(m=>({draws:chadObserved.actor-m.draws,sounds:chadObserved.formats.slice(m.sounds)}),mark);
  const first=hist.findIndex(r=>r.p2.frame===171||r.p2.frame===172),last=hist.findIndex(r=>r.p2.frame===192||r.p2.frame===193);assert(first>0&&last>0&&[161,162].includes(hist[first-1].p2.frame)&&[182,183].includes(hist[last-1].p2.frame));assert(media.draws>30);for(const fmt of [[2778,44100,1],[4428,22050,1],[8261,22050,2]])assert(media.sounds.some(a=>a.join()===fmt.join()));
  const starts=hist.filter((r,i)=>i===0||r.p2.active!==hist[i-1].p2.active||r.p2.frame<hist[i-1].p2.frame).filter(r=>r.p2.active==="candidate-j");
  assert.equal(starts.length,1,"one player-triggered chain per attempt");
  const contacts=hist.filter(r=>r.contacts?.length).map(r=>[r.tick,r.p1.active,r.p2.frame,r.contacts.map(x=>[x.id,x.sourceFrame,x.hpAfter])]);
  assert.deepEqual(hit.map(x=>[x.id,x.hitType,x.hpAfter]),near?[["k1",1,950],["k2",2,900],["k3",6,820]]:[],JSON.stringify(contacts));if(near){assert(media.sounds.some(x=>x[0]===16128));assert(media.sounds.some(x=>x[0]===9024));}
  console.log(JSON.stringify({near,hit:hit.map(x=>[x.sourceFrame,x.hpAfter,x.hitType]),...media}));
 }
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({chain:!proof,proof,retired:true}));
 }
}finally{await b.close();}
