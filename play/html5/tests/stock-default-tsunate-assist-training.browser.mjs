import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_TSUNATE_ASSIST_MISSING,parts={actor:"stock-tsunate-assist/actor.png",voice:"stock-tsunate-assist/sound-39.wav",face:"stock-tsunate-assist/tsunate.png",magic:"garra-hit-audio/garra-type5-hit.wav",fly:"stock-naruto-ground-u-extra/naruto.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.tsunateObserved={sounds:[],actor:0,ink:0,fly:0,magic:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(image.width===103&&image.height===2321&&this.canvas.id==="duel"){m.actor++;if(this.globalCompositeOperation==="lighter")m.ink++;}if(image.width===101&&[433,454].includes(image.height)&&this.canvas.id==="duel")m.fly++;if(image.width===59&&image.height===185&&this.canvas.id==="duel")m.magic++;return orig.call(this,image,...a);};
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(690,213);
 await wait(w=>w.s.seats[0].slot===18,"tsunate focus");
 if(!(await read()).s.seats[0].frame)await tap(690,213);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Tsunate selection");assert.equal(w.s.seats[0].id,"tsunate");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["tsunate","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Tsunate asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="tsunate"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.tsunateObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(10542));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","tsunate","garra","xianshi",null]);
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
 await p.keyboard.down("o");w=await wait(w=>w.f?.tsunate?.actor,"P1 O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await p.keyboard.down("o");await p.clock.runFor(80);await p.keyboard.up("o");
 await wait(w=>w.f?.tsunate?.actor?.frame>=28,"eight source heal callbacks");
 if(process.env.BVN_TSUNATE_ASSIST_SCREENSHOT)await p.screenshot({path:process.env.BVN_TSUNATE_ASSIST_SCREENSHOT});
 await wait(w=>w.f?.p2.hp===950&&w.f.p2.frame===1046,"real Naruto fly");
 await wait(w=>w.f?.tsunate?.actor===null&&w.f.p2.active==="move","F78 retire and original Naruto recovery");
 const d=await p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.tsunate?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="tsunate"),observed:window.tsunateObserved,hud:f.hud,frames:[...new Set(f.rows.map(r=>r.p2.frame))],fly:f.rows.at(-1).tsunateFlyFx};});
 const heal=d.events.filter(e=>e.type==="heal");
 assert.deepEqual(heal.map(e=>e.frame),[7,10,13,16,19,22,25,28]);
 assert.equal(heal[0].hpBefore,wounded);assert(heal.at(-1).hpAfter===1000&&heal.some(e=>e.hpAfter-e.hpBefore===5));
 assert.deepEqual(d.contacts.map(h=>[h.sourceFrame,h.id,h.hpBefore,h.hpAfter]),[[46,"atm1",1000,950]]);
 assert(d.events.some(e=>e.type==="move-target"&&e.frame===39&&e.x===e.targetX-50*e.direct));
 assert(d.events.some(e=>e.type==="retire"&&e.frame===78));assert.equal(d.hud.assists[0].id,"tsunate");
 assert.equal(d.events.filter(e=>e.type==="call").length,1);assert(d.observed.actor>100&&d.observed.fly>0&&d.observed.ink>0);
 for(const n of [8992,10542,8064,3332,4130,9216,10944,26262,15296])assert(d.observed.sounds.includes(n),"Missing original PCM "+n);
 assert([1046,1051,1061,1070,1079,1085,1].every(f=>d.frames.includes(f)));
 assert.deepEqual(d.fly.cues.slice(-3),[6,16,22]);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge/heal");
 // Real touch O, then jump evade during authored move-to-target strike.
 const cdp=await c.newCDPSession(p),touch=async(key,ms)=>{
  const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 };
 await touch("KeyO",110);await wait(w=>w.f.tsunate.actor!==null,"touch call");
 await wait(w=>w.f.tsunate.actor?.frame===34,"air evade timing");await p.keyboard.down("Numpad2");await p.clock.runFor(66);await p.keyboard.up("Numpad2");
 await wait(w=>w.f.tsunate.actor===null&&w.f.tsunate.effects.length===0,"no-hit F78 cleanup");
 assert.equal((await read()).f.p2.hp,1000);
 await wait(w=>w.f.p1.fzqi===100,"recharge again");
 await p.keyboard.down("o");await wait(w=>w.f.tsunate.actor!==null,"call before exiting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Tsunate");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Tsunate");
 const samples=()=>p.evaluate(()=>{const m=window.tsunateObserved;return [m.actor,m.fly,m.sounds.filter(n=>[10542,8064,3332,4130,9216,8992].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);
 assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({hits:d.contacts.map(h=>[h.sourceFrame,h.id,h.hpBefore,h.hpAfter]),observed:d.observed,fly:d.fly,frames:d.frames,retire:78,miss:78,heal,lowGaugeDenied:true,touch:true,title:true,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
}finally{await b.close();}
