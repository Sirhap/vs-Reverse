import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_URYUU_ASSIST_MISSING,parts={portal:"kon-effects/portal.png",portalAudio:"kon-audio/kon-portal.wav",actor:"stock-uryuu-assist/actor.png",face:"stock-uryuu-assist/uryuu-b.png",voice:"stock-uryuu-assist/sound-10.wav",voice2:"stock-uryuu-assist/sound-35.wav",voice3:"stock-uryuu-assist/sound-36.wav",impact:"garra-effects/hit-type5.png",hitAudio:"garra-hit-audio/garra-type5-hit.wav",hurt:"ko-victim-voices/naruto-death.wav"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.uryuuObserved={portal:0,sounds:[],actor:0,arrow:0,impact:0,shines:[]},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===435&&image.height===268&&this.globalCompositeOperation==="source-over")m.portal++;if(this.canvas.id==="duel"){
   if(image.width===510&&image.height===6236){m.actor++;const t=this.getTransform();if(Math.abs(t.b)>0&&Math.abs(t.c)>0)m.arrow++;}
   if(image.width===756&&image.height===756)m.impact++;
  }return orig.call(this,image,...a);};
  CanvasRenderingContext2D.prototype.fillRect=function(...a){if(this.canvas.id==="duel"&&(this.globalCompositeOperation==="darken"||this.globalCompositeOperation==="lighter"))m.shines.push([this.globalCompositeOperation,this.fillStyle,this.globalAlpha]);return fill.apply(this,a);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label){for(let i=0;i<850;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading?.phase,notice:w.notice,t:w.t?.phase,f:w.f?.tick}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const titleGeneration=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"stock practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");await tap(750,125);
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(275,145);
 await wait(w=>w.s.seats[0].slot===3,"uryuu focus");
 if(!(await read()).s.seats[0].frame)await tap(275,145);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Uryuu selection");assert.equal(w.s.seats[0].id,"uryuu");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["uryuu","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Uryuu asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="uryuu"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.uryuuObserved);assert.equal(paints.arrow+paints.actor,0);
  assert(!paints.sounds.includes(9792));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","uryuu","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 await p.keyboard.down("o");w=await wait(w=>w.f?.uryuu?.actor,"P1 real O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f.uryuu.actor?.frame>=17&&w.f.uryuu.actor?.frame<20,"source F17 move target");
 assert.equal((await read()).f.uryuu.actor.direct,-1);
 await wait(w=>w.f.uryuu.actor?.frame===20&&w.f.uryuu.actor.cinematic,"source F20 bisha");
 await wait(w=>w.f.uryuu.actor?.frame>=39&&!w.f.uryuu.actor.cinematic,"F39 original restore");
 await p.keyboard.down("o");await p.clock.runFor(180);await p.keyboard.up("o");
 await wait(w=>w.f.p2.hp===920&&w.f.p2.active==="uryuu-assist-hurt","real Type5 ordinary hit");
 if(process.env.BVN_URYUU_ASSIST_SCREENSHOT)await p.screenshot({path:process.env.BVN_URYUU_ASSIST_SCREENSHOT});
 await wait(w=>w.f.uryuu.actor===null&&w.f.p2.active==="move","F62 and source ordinary recovery");
 const d=await p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.uryuu?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="uryuu-assist"),observed:window.uryuuObserved,hud:f.hud,frames:[...new Set(f.rows.map(r=>r.p2.frame))],pauseRows:f.rows.filter(r=>r.uryuu?.actor?.cinematic).map(r=>r.world)};});
 assert.deepEqual(d.contacts.map(h=>[h.sourceFrame,h.id,h.hpBefore,h.hpAfter]),[[42,"atm1",1000,920]]);
 assert.deepEqual(d.contacts[0].hurtVelocity,{x:-3,y:10});assert.equal(d.contacts[0].hitVO.hurtType,0);
 assert(d.events.some(e=>e.type==="move-target"&&e.frame===17&&e.direct===-1&&e.y===470&&e.x===e.targetX));
 assert(d.events.some(e=>e.type==="retire"&&e.frame===62));assert.equal(d.hud.assists[0].id,"uryuu");
 assert.equal(d.events.filter(e=>e.type==="call").length,1);assert(d.observed.actor>100&&d.observed.impact>8&&d.observed.arrow>5&&d.pauseRows.length>=36);
 assert(d.observed.shines.some(x=>x[0]==="darken"&&x[1]==="#6fd7ff"&&x[2]>.1));
 assert(d.observed.portal>0&&!d.observed.sounds.includes(8992),"Original comicType0 portal presentation");
 for(const n of [17952,13248,9792,17280,4130,9216])assert(d.observed.sounds.includes(n),"Missing original PCM "+n);
 assert([1033,1034,1035,1036,1037,1038,1039,1040,1].every(f=>d.frames.includes(f)));
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge/heal");
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{
  const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 };
 const beforeMiss=await p.evaluate(()=>window.uryuuObserved.impact);
 await touch("KeyO",110);await wait(w=>w.f.uryuu.actor!==null,"touch source O");
 await wait(w=>w.f.uryuu.actor?.frame>=15&&w.f.uryuu.actor?.frame<17,"evade timing");await p.keyboard.down("ArrowRight");await p.clock.runFor(2000);await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.uryuu.actor===null&&w.f.uryuu.effects.length===0,"walk miss F62 cleanup");assert.equal((await read()).f.p2.hp,1000,JSON.stringify(await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.filter(r=>[17,18,19,20,39,40,41,42,43].includes(r.uryuu?.actor?.frame)).slice(-95).map(r=>({f:r.uryuu.actor.frame,x:r.uryuu.actor.x,p2:r.p2.x,phase:r.p2.active,world:r.world,keys:r.keys})))));
 assert.equal(await p.evaluate(()=>window.uryuuObserved.impact),beforeMiss);
 await wait(w=>w.f.p1.fzqi===100,"recharge again");
 await p.keyboard.down("o");await wait(w=>w.f.uryuu.actor!==null,"call before exiting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Uryuu");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Uryuu");
 const samples=()=>p.evaluate(()=>{const m=window.uryuuObserved;return [m.actor,m.arrow,m.sounds.filter(n=>[9792,17280,4130,9216,17952,13248].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);
 assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({hits:d.contacts.map(h=>[h.sourceFrame,h.id,h.hpBefore,h.hpAfter]),observed:d.observed,frames:d.frames,retire:62,miss:62,pauseRows:d.pauseRows,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
}finally{await b.close();}
