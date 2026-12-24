import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_ORIHIME_ASSIST_MISSING,parts={portal:"kon-effects/portal.png",portalAudio:"kon-audio/kon-portal.wav",actor:"stock-orihime-assist/actor.png",voice:"stock-orihime-assist/sound-17.wav",face:"stock-orihime-assist/orihime.png",bigFace:"stock-orihime-assist/orihime-b.png",voice2:"stock-orihime-assist/sound-20.wav"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.orihimeObserved={portal:0,sounds:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===435&&image.height===268&&this.globalCompositeOperation==="source-over")m.portal++;if(image.width===102&&image.height===1599&&this.canvas.id==="duel"){m.actor++;if(this.globalAlpha>0&&this.globalAlpha<1)m.ink++;}return orig.call(this,image,...a);};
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(110,125);
 await wait(w=>w.s.seats[0].slot===1,"orihime focus");
 if(!(await read()).s.seats[0].frame)await tap(110,125);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Orihime selection");assert.equal(w.s.seats[0].id,"orihime");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["orihime","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Orihime asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="orihime"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.orihimeObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(4130));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","orihime","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 // Real Naruto J wounds the actual owner; no HP fixture or fake restore.
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<36,"Naruto approach");await p.keyboard.up("ArrowLeft");
 let held=false;
 for(let i=0;i<260;i++){
  w=await read();if(w.f.p1.hp<=960&&w.f.p1.active==="move"&&w.f.p2.active==="move")break;
  const push=w.f.p1.hp>960&&w.f.p2.active==="move";
  if(push&&!held){await p.keyboard.down("Numpad1");held=true;}else if(!push&&held){await p.keyboard.up("Numpad1");held=false;}
  await p.clock.runFor(22);
 }
 if(held)await p.keyboard.up("Numpad1");
 const wounded=w.f.p1.hp;assert(wounded<1000&&w.f.p1.active==="move","actual wound "+JSON.stringify(w.f));
 await p.keyboard.down("o");w=await wait(w=>w.f?.orihime?.actor,"P1 O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await p.keyboard.down("o");await p.clock.runFor(80);await p.keyboard.up("o");
 await wait(w=>w.f?.orihime?.actor?.frame>=68,"ten original owner callback frames");
 if(process.env.BVN_ORIHIME_ASSIST_SCREENSHOT)await p.screenshot({path:process.env.BVN_ORIHIME_ASSIST_SCREENSHOT});
 await wait(w=>w.f?.orihime?.actor===null&&w.f.orihime.effects.length===0,"F77 retire");
 const d=await p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.orihime?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="orihime"),observed:window.orihimeObserved,hud:f.hud,cinematic:f.rows.filter(r=>r.orihime?.actor?.cinematic).map(r=>({tick:r.tick,world:r.world}))};});
 const heal=d.events.filter(e=>e.type==="heal");
 assert.deepEqual(heal.map(e=>e.frame),[50,52,54,56,58,60,62,64,66,68]);
 assert(heal.some(e=>e.hpAfter-e.hpBefore===10),JSON.stringify(heal));assert(heal.at(-1).hpAfter===1000);
 assert.deepEqual(d.contacts,[]);assert.equal((await read()).f.p2.hp,1000);
 assert(d.events.some(e=>e.type==="move"&&e.frame===11)&&d.events.some(e=>e.type==="move"&&e.frame===21));
 assert(d.events.some(e=>e.type==="retire"&&e.frame===77));assert.equal(d.hud.assists[0].id,"orihime");
 assert.equal(d.events.filter(e=>e.type==="call").length,1);assert(d.observed.actor>100&&d.observed.ink>20&&d.cinematic.length>=44);
 assert(d.observed.portal>0&&!d.observed.sounds.includes(8992),"Original comicType0 portal presentation");
 for(const n of [17952,13248,4130,51264])assert(d.observed.sounds.includes(n),"Missing original PCM "+n);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge/heal");
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{
  const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 };
 await touch("KeyO",110);await wait(w=>w.f.orihime.actor!==null,"touch call");
 await p.keyboard.down("a");await p.clock.runFor(1300);await p.keyboard.up("a");
 await wait(w=>w.f.orihime.actor===null&&w.f.orihime.effects.length===0,"healing miss F77 cleanup");
 const misses=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.flatMap(r=>r.orihime?.events??[]).filter(e=>e.type==="heal-miss"));assert(misses.length>=1);
 assert.equal((await read()).f.p2.hp,1000);
 await wait(w=>w.f.p1.fzqi===100,"recharge again");
 await p.keyboard.down("o");await wait(w=>w.f.orihime.actor!==null,"call before exiting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Orihime");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Orihime");
 const samples=()=>p.evaluate(()=>{const m=window.orihimeObserved;return [m.actor,m.ink,m.sounds.filter(n=>[4130,51264,13248,17952].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);
 assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({wounded,contacts:d.contacts,observed:d.observed,cinematic:d.cinematic,retire:77,miss:misses,heal,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
}finally{await b.close();}
