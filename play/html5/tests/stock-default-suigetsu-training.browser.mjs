import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_SUIGETSU_MISSING,parts={actor:"stock-suigetsu/actor.png",voice:"stock-suigetsu/sound-15.wav",face:"stock-suigetsu/suigetsu.png",hit:"stock-type6-impact/type6-impact.wav"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.suigetsuObserved={sounds:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(image.width===158&&image.height===2096&&this.canvas.id==="duel"){m.actor++;}return orig.call(this,image,...a);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label){for(let i=0;i<850;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}const w=await read();console.log(await p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return f?.rows?.flatMap(r=>r.suigetsu?.events??[])}));throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading?.phase,notice:w.notice,t:w.t?.phase,f:w.f?.tick}));}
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
 await wait(w=>w.s.stage==="assist"&&w.s.inputReady,"assist");await tap(750,299);
 await wait(w=>w.s.seats[0].slot===29,"suigetsu focus");
 if(!(await read()).s.seats[0].frame)await tap(750,299);
 w=await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Suigetsu selection");assert.equal(w.s.seats[0].id,"suigetsu");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["suigetsu","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Suigetsu asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,2);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="suigetsu"&&e.job.seat===1));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.suigetsuObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(4130));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:2,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"original loading boundary");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto","suigetsu","garra","xianshi",null]);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"training");
 await p.keyboard.down("o");w=await wait(w=>w.f?.suigetsu?.actor,"P1 O");await p.keyboard.up("o");assert(w.f.p1.fzqi<1);
 await wait(w=>w.f?.suigetsu?.actor?.frame===13,"F13 stop");
 await wait(w=>w.f?.suigetsu?.actor?.frame>=28,"F28 thaw");
 await p.keyboard.down("o");await p.clock.runFor(100);await p.keyboard.up("o");
 const walk=process.env.BVN_SUIGETSU_SLOW_WALK==="1";
 if(walk){
  await wait(w=>w.f.suigetsu.slow>0,"slow start");
  await p.keyboard.down("d");await wait(w=>w.f.suigetsu.slow===0,"slow resume");await p.keyboard.up("d");
 }
 await wait(w=>w.f.p2.hp<=980,"first sword");
 await wait(w=>w.f.p2.hp<=930,"second sword");
 if(process.env.BVN_SUIGETSU_SCREENSHOT)await p.screenshot({path:process.env.BVN_SUIGETSU_SCREENSHOT});
 await wait(w=>w.f.suigetsu.actor===null,"F75 retire");
 const d=await p.evaluate(()=>{const f=window.bvnStockTrainingFightEvidence;return {events:f.rows.flatMap(r=>r.suigetsu?.events??[]),contacts:f.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="suigetsu"),observed:window.suigetsuObserved,hud:f.hud.assists,rows:f.rows.filter(r=>r.suigetsu?.slow>0).map(r=>[r.tick,r.suigetsu.slow,r.worldRan,r.suigetsu.speedPlus,r.suigetsu.actor?.frame])};});
 assert.deepEqual(d.contacts.map(c=>[c.hpBefore,c.hpAfter,c.hitType]),[[1000,980,1],[980,930,6]]);
 assert(d.events.some(e=>e.type==="move-to-target"&&e.frame===35));assert(d.events.some(e=>e.type==="retire"&&e.frame===75));
 assert(d.observed.actor>0);assert.equal(d.hud[0].id,"suigetsu");
 assert.deepEqual(d.contacts.map(c=>[c.sourceFrame,c.hurtVelocity.x,c.hurtVelocity.y,c.hitVO.hurtType,c.freeze]),[[45,-3,0,0,3],[54,-5,-11,0,24]]);
 assert.equal(d.rows.length,30);assert.deepEqual(d.rows.map(r=>r[1]),Array.from({length:30},(_,i)=>30-i));
 assert(d.rows.slice(1).every(r=>r[3]===1/3));assert(d.events.some(e=>e.type==="slow-resume"&&e.fps===30));
 const tp=d.events.find(e=>e.type==="move-to-target");assert.equal(tp.x,tp.targetX+80);assert.equal(tp.direct,-1);
 assert.equal(d.observed.sounds.filter(n=>n===4130).length,2);
 for(const len of [8992,13248,7423,9024])assert(d.observed.sounds.includes(len));
 const after=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
 if(walk){
  const deltas=after.filter(r=>r.suigetsu?.slow>0&&r.p1.pose==="walk"&&r.p1.right).map(r=>[r.tick,r.p1.x]);
  const steps=deltas.slice(1).map((r,i)=>r[1]-deltas[i][1]);assert(steps.length>=10&&steps.slice(2).every(x=>Math.abs(x-2)<1e-6));
  console.log(JSON.stringify({slowWalkWalls:steps.length,deltaX:steps.slice(2)[0]}));
 }
 const heavy=after.find(r=>r.contacts.some(c=>c.hitType===6&&c.attacker==="suigetsu"));
 assert(heavy&&heavy.p2.active==="suigetsu-hurt"&&heavy.p2.frame===1033);
 const voice=heavy.suigetsuHeavyFx.voiceDecision;assert(voice&&voice.played===(voice.roll<=.5));assert.equal(d.observed.sounds.includes(10944),voice.played);
 console.log(JSON.stringify({originalHeavyVoice:voice}));
 assert(after.some(r=>r.tick>heavy.tick&&r.p2.y<550&&r.p2.actionState===21&&r.p2.active==="suigetsu-hurt"));
 console.log(JSON.stringify({events:d.events.map(e=>[e.type,e.frame??null]),contacts:d.contacts,observed:d.observed,slowCount:d.rows.length,airMin:Math.min(...after.filter(r=>r.tick>=heavy.tick).map(r=>r.p2.y))}));
 assert.equal(d.events.filter(e=>e.type==="call").length,1);
 await wait(w=>w.f.p1.fzqi===100&&w.f.p2.hp===1000&&w.f.p2.active==="move","native heal");
 await p.keyboard.down("o");await wait(w=>w.f.suigetsu.actor!==null,"second call");await p.keyboard.up("o");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause live Suigetsu");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"retire active Suigetsu");
 const samples=()=>p.evaluate(()=>{const m=window.suigetsuObserved;return [m.actor,m.sounds.filter(n=>[4130,9024,8992,13248].includes(n)).length];});
 const retired=await samples();await p.clock.runFor(3500);assert.deepEqual(await samples(),retired);assert.equal((await read()).f.tick,exited.f.tick);
 assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({lowBarDenied:true,secondCall:true,disposed:true}));
 }
}finally{await b.close();}
