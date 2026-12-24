import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_SHIKAMARU_MISSING,parts={actor:"stock-shikamaru/actor.png",voice:"stock-shikamaru/sound-21.wav",face:"stock-shikamaru/shikamaru.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.shikamaruObserved={sounds:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(image.width===267&&image.height===844&&this.canvas.id==="duel"){m.actor++;}return orig.call(this,image,...a);};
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(525,318);
 await wait(w=>w.s.seats[0].slot===26,"shikamaru focus");
 if(!(await read()).s.seats[0].frame)await tap(525,318);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Shikamaru selection");assert.equal(w.s.seats[0].id,"shikamaru");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["shikamaru","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Shikamaru asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="shikamaru"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.shikamaruObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(6336));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","shikamaru","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 await p.keyboard.down("ArrowLeft");await p.clock.runFor(570);await p.keyboard.up("ArrowLeft");await p.clock.runFor(160);
 w=await read();console.log("position",JSON.stringify([w.f.p1,w.f.p2]));
 await p.keyboard.down("o");w=await wait(w=>w.f?.shikamaru?.actor,"P1 O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f?.shikamaru?.actor?.frame===16,"F16 stop");
 await wait(w=>w.f?.shikamaru?.actor?.frame>=38,"F38 thaw");
 await wait(w=>w.f?.p2.hp===990,"actual detached shadow hit");
 const shot=await read();assert.equal(shot.f.p2.frame,1033);assert.equal(shot.f.p2.active,"shikamaru-bind");
 if(process.env.BVN_SHIKAMARU_SCREENSHOT)await p.screenshot({path:process.env.BVN_SHIKAMARU_SCREENSHOT});
 // A second actual press while the meter is empty must not summon.
 await p.keyboard.down("o");await p.clock.runFor(110);await p.keyboard.up("o");
 await wait(w=>w.f?.shikamaru?.actor===null&&w.f.shikamaru.child===null,"actor and child retire");
 const d=await p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.shikamaru?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="shikamaru"),observed:window.shikamaruObserved,hud:f.hud};});
 assert.equal(d.contacts.length,1);assert.equal(d.contacts[0].hitType,11);assert.equal(d.contacts[0].sourceFrame,4);
 assert(d.events.some(e=>e.type==="child-retire"&&e.frame===65));assert(d.events.some(e=>e.type==="retire"&&e.frame===149));assert.equal(d.hud.assists[0].id,"shikamaru");
 assert(d.events.some(e=>e.type==="shadow-check"&&e.frame>=40&&e.frame<=52));
 assert.equal(d.events.filter(e=>e.type==="call").length,1);assert(d.observed.actor>0);
 for(const n of [8992,13248,6336,8820,5344,11232])assert(d.observed.sounds.includes(n));
 const rows=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
 const begin=rows.find(r=>r.contacts.some(c=>c.attacker==="shikamaru"));
 const end=rows.find(r=>r.tick>begin.tick&&r.p2.active==="move");
 assert(end&&end.tick>begin.tick);assert.equal(rows.filter(r=>r.tick>=begin.tick&&r.tick<begin.tick+24&&r.p2.frame===1033).length,24);
 const bindHolds=rows.filter(r=>r.tick>=begin.tick&&r.tick<end.tick).map(r=>r.p2.bindHold);
 assert(bindHolds.includes(63)&&bindHolds.includes(0));
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native recharge/heal");
 // Move the original opponent outside the maximum F46 shadow reach.
 await p.keyboard.down("ArrowRight");await p.clock.runFor(1700);await p.keyboard.up("ArrowRight");await p.clock.runFor(200);
 w=await read();assert(w.f.p2.x-w.f.p1.x>300);
 await p.keyboard.down("o");await wait(w=>w.f.shikamaru.actor!==null,"miss call");await p.keyboard.up("o");
 await wait(w=>w.f.shikamaru.actor===null,"miss retire");
 const miss=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows.flatMap(r=>r.shikamaru?.events??[]));
 assert(miss.some(e=>e.type==="retire"&&e.frame===75));assert(!(await read()).f.shikamaru.child);assert.equal((await read()).f.p2.hp,1000);
 await wait(w=>w.f.p1.fzqi===100,"recharge again");
 await p.keyboard.down("o");await wait(w=>w.f.shikamaru.actor!==null,"call before exiting");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Shikamaru");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Shikamaru");
 const samples=()=>p.evaluate(()=>{const m=window.shikamaruObserved;return [m.actor,m.sounds.filter(n=>[6336,8820,5344,11232,8992,13248].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);
 assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({hit:[1000,990],contact:d.contacts[0],bindCallbacks:end.tick-begin.tick,hitFreeze:24,lowBarDenied:true,retire:[65,149],miss:75,disposed:true,observed:d.observed,events:d.events.map(e=>[e.type,e.frame??null])}));
 }
}finally{await b.close();}
