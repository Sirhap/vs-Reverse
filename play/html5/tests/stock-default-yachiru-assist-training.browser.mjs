import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_YACHIRU_ASSIST_MISSING,parts={portal:"kon-effects/portal.png",portalAudio:"kon-audio/kon-portal.wav",actor:"stock-yachiru-assist/actor.png",shadow:"stock-yachiru-assist/shadow.png",face:"stock-yachiru-assist/yachiru-b.png",voice:"stock-yachiru-assist/sound-26.wav",impact:"stock-heavy-hit-effects/heavy-hit.png",hitAudio:"stock-rukia-j3-impact-audio/impact.wav",hurt:"stock-rukia-j3-impact-audio/naruto-hurt.wav"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.yachiruObserved={portal:0,sounds:[],actor:0,shadow:0,impact:0,shines:[]},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage,fill=CanvasRenderingContext2D.prototype.fillRect;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===435&&image.height===268&&this.globalCompositeOperation==="source-over")m.portal++;if(this.canvas.id==="duel"){
   if(image.width===58&&image.height===576){m.actor++;if(this.globalAlpha>0&&this.globalAlpha<1)m.shadow++;}
   if(image.width===197&&image.height===1773)m.impact++;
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(110,213);
 await wait(w=>w.s.seats[0].slot===11,"yachiru focus");
 if(!(await read()).s.seats[0].frame)await tap(110,213);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Yachiru selection");assert.equal(w.s.seats[0].id,"yachiru");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["yachiru","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Yachiru asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="yachiru"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.yachiruObserved);assert.equal(paints.shadow+paints.actor,0);
  assert(!paints.sounds.includes(4130));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","yachiru","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 await p.keyboard.down("o");w=await wait(w=>w.f?.yachiru?.actor,"P1 real O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f.yachiru.actor?.frame===20&&w.f.yachiru.actor.cinematic,"source F20 bisha");
 await wait(w=>w.f.yachiru.actor?.frame>=36&&!w.f.yachiru.actor.cinematic,"F36 original restore");
 await p.keyboard.down("o");await p.clock.runFor(180);await p.keyboard.up("o");
 await wait(w=>w.f.p2.hp===950&&w.f.p2.active==="yachiru-assist-hurt","real Type3 ordinary launch");
 if(process.env.BVN_YACHIRU_ASSIST_SCREENSHOT)await p.screenshot({path:process.env.BVN_YACHIRU_ASSIST_SCREENSHOT});
 await wait(w=>w.f.yachiru.actor===null&&w.f.p2.active==="move"&&w.f.yachiru.stamps.length===0,"F97 and ordinary recovery");
 const d=await p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.yachiru?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="yachiru-assist"),observed:window.yachiruObserved,hud:f.hud,frames:[...new Set(f.rows.map(r=>r.p2.frame))],pauseRows:f.rows.filter(r=>r.yachiru?.actor?.cinematic).map(r=>r.world),minY:Math.min(...f.rows.map(r=>r.p2.y))};});
 assert.deepEqual(d.contacts.map(h=>[h.sourceFrame,h.id,h.hpBefore,h.hpAfter]),[[67,"atm1",1000,950]]);
 assert.deepEqual(d.contacts[0].hurtVelocity,{x:5,y:-8});assert.equal(d.contacts[0].hitVO.hurtType,0);assert(d.minY<560);
 assert(d.events.some(e=>e.type==="target-branch"&&e.from>=37&&e.from<=51&&e.frame===62));
 assert(d.events.some(e=>e.type==="retire"&&e.frame===97)&&d.events.some(e=>e.type==="shadow-stop"&&e.frame===74));assert.equal(d.hud.assists[0].id,"yachiru");
 assert.equal(d.events.filter(e=>e.type==="call").length,1);assert(d.observed.actor>100&&d.observed.impact>8&&d.observed.shadow>20&&d.pauseRows.length>=30);
 assert(d.observed.shines.some(x=>x[0]==="lighter"&&x[1]==="#906068"&&x[2]>.1));
 assert(d.observed.portal>0&&!d.observed.sounds.includes(8992),"Original comicType0 portal presentation");
 for(const n of [17952,13248,4130,8064])assert(d.observed.sounds.includes(n),"Missing original PCM "+n);
 assert([1033,1034,1035,1036,1037,1038,1039,1040,1].every(f=>d.frames.includes(f)));
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge/heal");
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{
  const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 };
 const beforeMiss=await p.evaluate(()=>window.yachiruObserved.impact);
 await touch("KeyO",110);await wait(w=>w.f.yachiru.actor!==null,"touch source O");
 await p.keyboard.down("ArrowRight");await p.clock.runFor(3300);await p.keyboard.up("ArrowRight");
 await wait(w=>w.f.yachiru.actor===null&&w.f.yachiru.effects.length===0&&w.f.yachiru.stamps.length===0,"walk miss F58 cleanup");assert.equal((await read()).f.p2.hp,1000);
 assert.equal(await p.evaluate(()=>window.yachiruObserved.impact),beforeMiss);
 const missEvents=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.flatMap(r=>r.yachiru?.events??[]));assert(missEvents.some(e=>e.type==="retire"&&e.frame===58));
 await wait(w=>w.f.p1.fzqi===100,"recharge again");
 await p.keyboard.down("o");await wait(w=>w.f.yachiru.actor!==null,"call before exiting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Yachiru");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Yachiru");
 const samples=()=>p.evaluate(()=>{const m=window.yachiruObserved;return [m.actor,m.shadow,m.sounds.filter(n=>[4130,8064,17952,13248].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);
 assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({hits:d.contacts.map(h=>[h.sourceFrame,h.id,h.hpBefore,h.hpAfter]),observed:d.observed,frames:d.frames,minY:d.minY,retire:97,miss:58,pauseRows:d.pauseRows,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
}finally{await b.close();}
