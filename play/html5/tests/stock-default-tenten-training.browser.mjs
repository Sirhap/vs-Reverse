import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_TENTEN_MISSING,parts={actor:"stock-tenten/actor.png",voice:"stock-tenten/sound-17.wav",face:"stock-tenten/tenten.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.tentenObserved={sounds:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(image.width===103&&image.height===894&&this.canvas.id==="duel"){m.actor++;}return orig.call(this,image,...a);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label){for(let i=0;i<650;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading?.phase,notice:w.notice,t:w.t?.phase,f:w.f?.tick}));}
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(525,143);
 await wait(w=>w.s.seats[0].slot===6,"tenten focus");
 if(!(await read()).s.seats[0].frame)await tap(525,143);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Tenten selection");assert.equal(w.s.seats[0].id,"tenten");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["tenten","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Tenten asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="tenten"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.tentenObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(6888));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","tenten","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 await p.keyboard.down("o");w=await wait(w=>w.f?.tenten?.actor,"P1 O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);assert.equal(w.f.tenten.actor.x,w.f.p1.x-30*w.f.p1.facing);
 await p.clock.runFor(45);await p.keyboard.down("o");await p.clock.runFor(90);await p.keyboard.up("o");assert((await read()).f.p1.fzqi<100);
 await wait(w=>w.f?.tenten?.actor?.frame===16,"F16 stop");
 await wait(w=>w.f?.tenten?.actor?.frame>=38,"F38 thaw");
 await wait(w=>w.f?.contacts?.some(c=>c.attacker==="tenten"),"actual original small projectile hit");
 const shot=await read();assert(shot.f.p2.hp<1000);
 // The source type-6 overlap is not yet a signed hurt-fly route.
 // Record the unsupported overlap explicitly rather than count it as a miss.
 await wait(w=>w.f?.tenten?.actor===null&&w.f.tenten.bullets.length===0,"actor and bullets retire");
 const d=await p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.tenten?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="tenten"),observed:window.tentenObserved,hud:f.hud};});
 assert.deepEqual(d.events.filter(e=>e.type==="fire").map(e=>[e.frame,e.kind]),[[40,"atm1"],[46,"atm1"],[52,"atm1"],[58,"atm1"],[64,"atm1"],[78,"atm2"]]);assert.deepEqual(d.contacts.map(c=>[c.hpBefore,c.hpAfter]),[[1000,990],[990,980],[980,970],[970,960],[960,950]]);assert(d.events.some(e=>e.type==="unsupported-contact"&&e.kind==="atm2"));assert(d.events.some(e=>e.type==="unresolved-exit"&&e.id===6));
 assert(d.events.filter(e=>e.type==="call").length===1);assert(d.observed.actor>0);assert.deepEqual(d.hud.assists.map(a=>a.id),["tenten","garra"]);
 for(const n of [6888,2352,6216,7423])assert(d.observed.sounds.includes(n));
 await wait(w=>w.f.p1.fzqi===100,"recharge");
 await p.keyboard.down("o");w=await wait(w=>w.f.tenten.actor?.frame<=4&&w.f.p1.fzqi<1,"second call");await p.keyboard.up("o");
 await wait(w=>w.f.tenten.bullets.length>0,"second shot live");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Tenten");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Tenten");
 const samples=()=>p.evaluate(()=>{const m=window.tentenObserved;return [m.actor,m.sounds.filter(n=>[6888,2352,6216,7423].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);
 assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({lowBarDenied:true,secondCall:true,disposed:true,events:d.events.filter(e=>["fire","retire","miss","unsupported-contact","unresolved-exit"].includes(e.type)),contacts:d.contacts.map(c=>[c.hpBefore,c.hpAfter]),paint:d.observed.actor,sounds:d.observed.sounds}));
 }
}finally{await b.close();}
