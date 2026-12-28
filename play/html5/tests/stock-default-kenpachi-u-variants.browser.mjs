import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_KENPACHI_VARIANT_MISSING,parts={manifest:"stock-kenpachi-down-u/manifest.json",counter:"stock-kenpachi-down-u-21/actor.png",voice:"stock-kenpachi-down-u-21/sound-278.wav",upper:"stock-kenpachi-up-u/manifest.json"};

if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.chadObserved={sounds:[],formats:[],actor:0,ink:0,segments:[]},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);if(a.length>1)m.segments.push([this.buffer.length,...a]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===150&&image.height===4431)m.actor++;if(image.width===306&&image.height===2873)m.ink++;}return orig.call(this,image,...args);};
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
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 await wait(idle,"initial rest");const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<=31,"real close");await p.keyboard.up("ArrowLeft");await wait(idle,"close settled");
 const initial=(await read()).f,capture=async()=> (await read()).f,lines=async t=>(await trace()).filter(r=>r.tick>=t),contacts=rows=>rows.flatMap(r=>r.contacts??[]);
 const near=async()=>{let f=await capture();if(Math.abs(f.p2.x-f.p1.x)>31){const dir=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=31,"near target");await p.keyboard.up(dir);await wait(idle,"near rest");}return capture();};
 const press=async(dir,btn,lo,hi)=>{await p.keyboard.down(dir);await p.keyboard.down(btn);await wait(w=>w.f.p2.frame>=lo&&w.f.p2.frame<hi,"original source start "+lo);await p.keyboard.up(btn);await p.keyboard.up(dir);};
 const start=initial.tick;await press("ArrowDown","Numpad4",371,374);await wait(w=>w.f.p2.frame>=374&&w.f.p2.frame<392&&w.f.p2.actionState===16,"counter stance");await wait(idle,"empty stance exits");
 let rows=await lines(start);assert(!contacts(rows).length&&!rows.some(r=>r.p2.frame>=407&&r.p2.frame<435));
 let begin=await near();await press("ArrowDown","Numpad4",371,374);await wait(w=>w.f.p2.actionState===16&&w.f.p2.frame>=374,"live counter grant");
 await p.keyboard.down("KeyJ");await wait(w=>w.f.p2.frame>=407&&w.f.p2.frame<409,"true hit counter entry");await p.keyboard.up("KeyJ");
 await wait(w=>idle(w)&&w.f.p1.hp===1000,"counter recovery");
 rows=await lines(begin.tick);let hits=contacts(rows);console.log("counter",JSON.stringify(hits.map(h=>[h.id,h.kind,h.sourceFrame,h.hpBefore,h.hpAfter,h.kenpachiCounterFrame])));
 assert.deepEqual(hits.map(h=>[h.id,h.kind,h.hpBefore,h.hpAfter]),[["k1","counter",1000,1000],["zh2","hit",1000,800]]);
 const parry=rows.find(r=>r.contacts?.some(h=>h.kind==="counter"));console.log("parry",JSON.stringify({p2:parry.p2,freeze:parry.hitstop?.counter}));assert(parry.p2.actionState===16&&parry.p2.hp===1000&&(parry.hitstop?.counter??0)===0&&!parry.p2.kenpachiVariant.bodyWarm);
 assert(rows.some(r=>r.kenpachiHeavy?.shock.effects.some(x=>x.source===701)));
 begin=await near();await p.keyboard.down("KeyJ");await wait(w=>w.f.p1.frame>=129&&w.f.p1.frame<131,"incoming before counter");await p.keyboard.up("KeyJ");
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.hp<1000||w.f.p2.frame>=371&&w.f.p2.frame<374,"early stance");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");
 await wait(w=>idle(w)&&w.f.p2.hp===1000,"early hit recovery");rows=await lines(begin.tick);hits=contacts(rows);
 console.log("early",JSON.stringify(hits.map(h=>[h.id,h.kind,h.sourceFrame,h.hpBefore,h.hpAfter])));
 assert(hits.some(h=>h.id==="k1"&&h.kind==="hit"&&h.target==="p2"&&h.hpAfter===960));assert(!hits.some(h=>h.kind==="counter"));
 begin=await near();await press("ArrowUp","Numpad4",458,462);await wait(w=>idle(w)&&w.f.p1.hp===1000,"rising U normal recovery");rows=await lines(begin.tick);hits=contacts(rows);
 console.log("upper",JSON.stringify({hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity]),minY:Math.min(...rows.map(r=>r.p2.y)),frames:[...new Set(rows.map(r=>r.p2.frame))],end:rows.at(-1).p2}));
 assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["zh3",1000,870]]);assert(rows.some(r=>r.p2.frame===462&&r.p2.kenpachiVariant.raw[1]===-20));const endY=rows.at(-1).p2.y;if(endY===570)assert(rows.some(r=>r.p2.frame===58)&&rows.some(r=>r.p2.frame===63&&r.p2.y===570));else assert([493.2,492.2].some(y=>Math.abs(y-endY)<1e-6));assert(rows.some(r=>r.kenpachiHeavy?.shock.effects.some(x=>x.source===701)));
 const far=await capture(),center=far.p1.x<500?620:380,away=far.p2.x<center?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-center)<14,"central floor route");await p.keyboard.up(away);await wait(w=>idle(w)&&w.f.p2.y===570,"far main floor rest");begin=await capture();assert(Math.abs(begin.p2.x-begin.p1.x)>110);
 await press("ArrowUp","Numpad4",458,462);await wait(w=>w.f.p2.frame>=64&&w.f.p2.frame<68&&w.f.p2.kenpachiVariant.phase==="land","landing J grant");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=136&&w.f.p2.frame<142,"landing real J");await p.keyboard.up("Numpad1");await wait(idle,"remote empty");
 rows=await lines(begin.tick);assert(!contacts(rows).length&&rows.some(r=>r.p2.frame===136));assert(rows.some(r=>r.p2.frame===58)&&rows.some(r=>r.p2.frame===63&&r.p2.y===570));
 const proof=await p.evaluate(()=>window.chadObserved),finalQi=(await capture()).p2.qi;
 assert(proof.formats.some(x=>x.join()==="21888,11025,1")&&proof.formats.some(x=>x.join()==="14023,11025,1")&&proof.formats.some(x=>x[0]===3990));
 assert(proof.segments.some(x=>x[0]===9792&&Math.abs(x[2]-153/44100)<1e-9));console.log("media",JSON.stringify(proof));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({draws:[proof.actor,proof.ink],formats:proof.formats,qi:[initial.p2.qi,finalQi],counter:true,early:true,upper:true,landingJ:true,retired:true}));
 }
}finally{await b.close();}
