import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_CHAD_THROW2_MISSING,parts={manifest:"stock-chad-throw2/manifest.json",atlas:"stock-chad-throw2/actor.png"};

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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===152&&image.height===506)m.actor++;if(image.width===134&&image.height===630)m.ink++;if(image.width===197&&image.height===1773)m.heavy=(m.heavy??0)+1;if(image.width===101&&image.height===649)m.fly=(m.fly??0)+1;}return orig.call(this,image,...args);};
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
 await tap(275,217);await wait(w=>w.s.seats[1].slot===13,"P2 Chad focus");
 if(!(await read()).s.seats[1].frame)await tap(275,217);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","chad"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Chad asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="chad"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.chadObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(5344));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze,recovered=w=>idle(w)&&w.f.p1.hp===1000;
 await wait(recovered,"initial rest");const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),rowsSince=async t=>(await trace()).filter(r=>r.tick>=t);
 const toward=async()=>{const {f}=await read();return f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";};
 const away=async()=>await toward()==="ArrowLeft"?"ArrowRight":"ArrowLeft";
 const far=async(min=172)=>{const k=await away();await p.keyboard.down(k);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p1.x-w.f.p2.x)>min,"remote walk");await p.keyboard.up(k);await wait(recovered,"remote rest");};
 await far(285);let k=await toward(),start=(await read()).f.tick;
 await p.keyboard.down(k);await p.keyboard.down("Numpad4");await p.clock.runFor(88);await p.keyboard.up("Numpad4");await p.keyboard.up(k);await wait(recovered,"remote attempt ends");
 const miss=await rowsSince(start);assert(!miss.some(r=>r.p2.active==="chad-throw"||r.contacts.some(c=>c.id==="sh2"||c.id==="sh22")));assert(miss.some(r=>r.p2.frame===320&&r.p2.active==="chad-ground-u"),"failed catch falls through to the original neutral U");
 const cdp=await c.newCDPSession(p),button=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox();assert(button?.width);
 for(const guard of [false,true]){
  await far();if((await read()).f.p1.y<569){const move=(await read()).f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(move);await wait(w=>w.f.p1.y===570&&Math.abs(w.f.p1.x-500)<130,"descend to same original floor");await p.keyboard.up(move);await wait(recovered,"same floor rest");}
  if(guard){await p.keyboard.down("KeyS");await wait(w=>w.f.p1.frame===756,"real Ichigo guard");}
  k=await toward();start=(await read()).f.tick;const face=k==="ArrowLeft"?-1:1,before=(await read()).f,obs=await p.evaluate(()=>({...chadObserved,formats:chadObserved.formats.length}));
  await p.keyboard.down(k);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<=(guard?39:22),"actual close body");
  if(guard)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:9,x:button.x+button.width/2,y:button.y+button.height/2}]});else await p.keyboard.down("Numpad4");
  await wait(w=>w.f.p2.active==="chad-throw","original 摔2");
  if(guard)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad4");await p.keyboard.up(k);
  await wait(w=>w.f.p1.active==="zhao3-fly","original fly release");if(guard)await p.keyboard.up("KeyS");await wait(recovered,"both recover");
  const rows=await rowsSince(start),hitRows=rows.filter(r=>r.contacts.some(c=>c.attacker==="p2")),hits=hitRows.flatMap(r=>r.contacts).filter(c=>c.attacker==="p2"),summary=hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.kind]);
  const a=rows.findIndex(r=>r.contacts.some(h=>h.id==="sh2")),z=rows.findIndex(r=>r.contacts.some(h=>h.id==="sh22"));
  const witness=await p.evaluate(obs=>({actor:chadObserved.actor-obs.actor,catch:chadObserved.ink-obs.ink,heavy:(chadObserved.heavy??0)-(obs.heavy??0),fly:(chadObserved.fly??0)-(obs.fly??0),audio:chadObserved.formats.slice(obs.formats)}),obs);
  const frames=[...new Set(rows.slice(z).map(r=>r.p1.frame))],effects=[...new Set(rows.flatMap(r=>(r.chadType5?.effects??[]).map(e=>e.source)))],yMin=Math.min(...rows.slice(z).map(r=>r.p1.y));
  console.log(JSON.stringify({guard,summary,qi:hitRows.map(r=>[r.p2.qi,r.p1.qi]),stop:rows.slice(a,z).map(r=>r.p1.frame),frames,effects,yMin,end:rows.at(-1).p1.y,witness}));
  assert.deepEqual(summary,[["sh2",531,1000,1000,"hit"],["sh22",536,1000,850,"hit"]]);assert(rows.slice(a,z).every(r=>r.p1.frame===777));
  assert.equal(rows.slice(a+1).findIndex(r=>r.worldRan),23);assert.equal(rows.slice(z+1).findIndex(r=>r.worldRan),0);
  assert.equal(hits[1].hurtVelocity.x,-5*face);assert.equal(hits[1].hurtVelocity.y,-16);assert.deepEqual(hitRows.map(r=>[r.p2.qi,r.p1.qi]),[[Math.min(300,before.p2.qi+20),before.p1.qi],[Math.min(300,before.p2.qi+35),Math.min(300,before.p1.qi+12)]]);
  assert(witness.actor>5&&witness.catch>2&&witness.fly>5&&witness.heavy===0);for(const fmt of ["5344,22050,1","8064,44100,1","8261,22050,2","11635,22050,1","26262,22050,1","15296,22050,1"])assert(witness.audio.some(x=>x.join()===fmt),fmt);
  const formats=witness.audio.map(x=>x.join());assert(formats.indexOf("8064,44100,1")<formats.indexOf("8261,22050,2"));for(const cue of ["8064,44100,1","8261,22050,2"])assert.equal(formats.filter(x=>x===cue).length,1);
  assert(!formats.includes("8064,11025,1"));for(const f of [777,790,795,805,814,823,1])assert(frames.includes(f),String(f));assert(yMin<500&&effects.includes(543)&&effects.includes(261));
  if(guard)assert.equal(hitRows[0].p1.energy,before.p1.energy);
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({remoteRejected:true,touch:true,title:true}));
 }
}finally{await b.close();}
