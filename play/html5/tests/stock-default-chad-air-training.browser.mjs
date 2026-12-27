import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_CHAD_AIR_MISSING,parts={manifest:"stock-chad-air/manifest.json",atlas:"stock-chad-air/actor.png",shadow:"stock-chad-air/shadow.png",cue:"stock-chad-air/sound-93.wav"};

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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(image.width===332&&image.height===3193&&this.canvas.id==="duel"){if(this.globalAlpha<1)m.stamps=(m.stamps??0)+1;else m.actor++;}if(this.canvas.id==="duel"){if(image.width===756&&image.height===756)m.ink++;if(image.width===59&&image.height===185)m.magic=(m.magic??0)+1;if(image.width===197&&image.height===1773)m.heavy=(m.heavy??0)+1;}if(image.width===102&&image.height===64&&this.canvas.width===110)m.portrait=true;return orig.call(this,image,...a);};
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
  assert(!paints.sounds.includes(22932));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 await wait(idle,"initial rest");const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<=35,"real close");await p.keyboard.up("ArrowLeft");await wait(idle,"close settled");
 const initial=(await read()).f,start=initial.tick;
 const launch=async()=>{await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===57,"authentic jump F57");await p.keyboard.up("Numpad2");};
 await launch();await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===86,"source J active");await p.keyboard.up("Numpad1");
 await wait(w=>idle(w)&&w.f.p1.hp===1000,"source J returns");
 const j=(await trace()).filter(r=>r.tick>=start),hits=j.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2");
 console.log("J",JSON.stringify({hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType]),frames:[...new Set(j.map(r=>r.p2.frame))],range:j.filter(r=>r.p2.frame===86).map(r=>[r.p2.x,r.p2.y,r.p1.x,r.p1.y])}));
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<=25,"close again");await p.keyboard.up("ArrowLeft");await wait(idle,"settled");
 const uStart=(await read()).f.tick;await launch();await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.frame>=113&&w.f.p2.frame<=119,"real U dive");await p.keyboard.up("Numpad4");
 await wait(w=>idle(w)&&w.f.p1.hp===1000,"source U returns");
 const u=(await trace()).filter(r=>r.tick>=uStart),uh=u.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2");
 console.log("U",JSON.stringify({hits:uh.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType]),frames:[...new Set(u.map(r=>r.p2.frame))],touchFloor:u.filter(r=>r.chadAir?.event==="floor-impact").map(r=>[r.p2.x,r.p2.y,r.p2.frame]),fx:u.flatMap(r=>r.chadType5?.effects??[]).map(e=>e.source).slice(0,30)}));
 assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType]),[["tk",86,1000,930,3]]);
 assert.deepEqual(uh.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType]),[["tz1",113,1000,980,4],["tz",123,980,900,5]]);
 assert(u.some(r=>r.chadType5?.effects.some(e=>e.source===690))&&u.some(r=>r.chadType5?.effects.some(e=>e.source===679)));
 assert(u.some(r=>r.chadAir?.event==="floor-impact"&&r.p2.y===576)&&u.some(r=>r.p2.frame===122&&r.p2.y===570));
 const f=u.findIndex(r=>r.contacts?.some(c=>c.id==="tz"));assert(f>=0&&u.slice(f+1,f+24).every(r=>!r.worldRan)&&u[f+24].worldRan);
 const proof=await p.evaluate(()=>window.chadObserved);console.log("observed",JSON.stringify(proof));assert(proof.magic>5&&proof.heavy>5);
 assert(j.some(r=>r.p2.frame===86)&&j.some(r=>r.p2.frame===67));assert(u.some(r=>r.p2.frame===121)&&u.some(r=>r.p2.frame===123)&&u.some(r=>r.p2.frame===146));
 assert(proof.formats.some(x=>x.join()==="8064,44100,1")&&proof.formats.some(x=>x.join()==="8261,22050,2")&&proof.formats.some(x=>x.join()==="9216,11025,2")&&proof.actor>20&&proof.stamps>0);
 // Reverse facing a distant opponent: actual air J grants touch U only at F90+.
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.x-w.f.p1.x>250,"reverse remote");await p.keyboard.up("ArrowRight");await wait(idle,"remote idle");
 const reverse=(await read()).f.tick;await launch();
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===90,"actual air J grants U");await p.keyboard.up("Numpad1");
 const cdp=await c.newCDPSession(p),box=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox();assert(box?.width);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:box.x+box.width/2,y:box.y+box.height/2}]});
 await wait(w=>w.f.chadAir?.phase==="air-u","trusted touch air skill");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(idle,"reverse U ends");const missed=(await trace()).filter(r=>r.tick>=reverse);
 assert(missed.some(r=>r.p2.frame===90)&&missed.some(r=>r.p2.frame===113)&&missed.some(r=>r.p2.frame===121)&&!missed.some(r=>r.contacts?.length));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert(await p.locator('#local-duel-controls [data-key="ArrowUp"]').isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({observed:proof,touch:true,title:true}));
 }
}finally{await b.close();}
