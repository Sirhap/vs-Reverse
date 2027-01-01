import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_JUGGO_CHAIN_MISSING,parts={manifest:"stock-juggo-chain/manifest.json",atlas:"stock-juggo-chain/actor.png",voice:"stock-juggo-chain/sound-66.wav",air:"stock-juggo-air/manifest.json","dash-fx":"stock-air-dash-fx/air.png","dash-art":"candidate-dash/juggo/dash.png","throw-art":"stock-juggo-throws/actor.png"};
assert(!missing,"capture lifecycle fixture is not a missing-asset route");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.juggoObserved={motion:0,first:0,sounds:[],formats:[],playbacks:[],actor:0,tint:0,air:0,throws:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){const res=src.apply(this,a);if(this.buffer&&!this.loop){const fmt=[this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels];m.sounds.push(this.buffer.length);m.formats.push(fmt);m.playbacks.push({fmt,state:this.context.state});}return res;};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(this.canvas.id==="duel"&&image.width===82&&image.height===959)m.throws++;
   if(this.canvas.id==="duel"&&image.width===222&&image.height===1992)m.air++;
   if(this.canvas.id==="duel"&&image.width===49&&image.height===885)m.motion++;
   if(this.canvas.id==="duel"&&image.width===55&&image.height===157)m.first++;
   if(this.canvas.id==="duel"&&image.width===84&&image.height===1364){m.actor++;const t=this.getTransform();if(Math.abs(t.b)>.1&&Math.abs(t.c)>.1)m.tint++;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label,stepMs=22){for(let i=0;i<1450;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(stepMs);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const titleGeneration=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 if(missing==="dash-fx"){
  const fail=await wait(w=>w.notice?.includes("暂时无法进入练习"),"common air-dash cold refusal");
  assert(blocked>0&&!fail.s&&!fail.admitted&&!fail.f);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  assert((await p.evaluate(()=>juggoObserved.actor))===0);
  console.log(JSON.stringify({missing,blocked,admitted:false,phase:"practice-package",notice:fail.notice}));
 }else{
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"stock practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");
 await tap(617,194);await wait(w=>w.s.seats[1].slot===17,"P2 original Juggo focus");
 if(!(await read()).s.seats[1].frame)await tap(617,194);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","juggo"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Juggo asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="juggo"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.juggoObserved);assert.equal(paints.actor,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const cdp=await c.newCDPSession(p),rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 async function touch(down,key="Numpad1"){if(!down)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const q=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(q?.width);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:q.x+q.width/2,y:q.y+q.height/2}]});}

 // P0-02c capture-owner boundary only. No complete repeat of existing doubles.
 // Defaults and first menu/input/Canvas hooks above are reused verbatim from
 // stock-default-juggo-chain.browser.mjs at bb2c8733.
 const gen=()=>p.evaluate(()=>bvnStockTrainingFightEvidence?.generation);
 const sourceAudio=x=>x.join()==="5344,22050,1"; // signed common Type11 #25/#397.
 const oldLateCue=x=>["5787,11025,1","4130,11025,1","6345,11025,1"].includes(x.join());
 const media=()=>p.evaluate(()=>({draw:juggoObserved.throws,formats:juggoObserved.formats.slice(),playbacks:juggoObserved.playbacks.slice()}));
 async function nearCapture(useTouch){
  await wait(ready,"fresh idle for real capture");
  if(Math.abs((await read()).f.p2.x-(await read()).f.p1.x)>22.5){
   await p.keyboard.down("ArrowLeft");
   try{await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=22.5,"real signed body-edge approach",4);}
   finally{await p.keyboard.up("ArrowLeft");}
  }
  await wait(ready,"warm signed bodies");await p.clock.runFor(100);
  const pre=(await read()).f,seen=await media();
  assert(pre.p2.x>pre.p1.x&&pre.p2.facing===-1&&!pre.p1.juggoThrowHold&&!pre.p2.juggoThrow);
  const accepted=w=>w.f?.contacts?.some(q=>q.attacker==="p2"&&q.target==="p1"&&q.kind==="hit"&&q.id==="sh1"&&q.hitType===11);
  await p.keyboard.down("ArrowLeft");
  if(useTouch)await touch(true,"Numpad1");else await p.keyboard.down("Numpad1");
  let captured;
  try{captured=(await wait(accepted,"genuine signed Type11 capture",4)).f;}
  finally{
   if(useTouch)await touch(false,"Numpad1");else await p.keyboard.up("Numpad1");
   await p.keyboard.up("ArrowLeft");
  }
  const hit=captured.contacts.find(q=>q.attacker==="p2"&&q.target==="p1"&&q.id==="sh1");
  assert.deepEqual([hit.hitType,hit.sourceFrame,hit.hpBefore,hit.hpAfter],[11,496,1000,1000]);
  assert(hit.hitRect?.width>0&&hit.hitRect?.height>0);
  assert(hit.hurtVelocity?.x===0&&hit.hurtVelocity?.y===0,"Type11 has zero velocity");
  assert.equal(captured.p1.frame,777);assert(captured.p1.juggoThrowHold!=null);
  assert.equal(captured.p2.active,"juggo-throw");
  return {pre,captured,seen};
 }
 async function interruptCapture(at,expectedTitleGeneration){
  // Escape is edge-triggered. Open pause after the real capture freeze
  // releases, while the first hold is still active and before F501.
  const thawed=await wait(w=>w.f?.worldRan&&w.f.world>at.captured.world,"capture freeze released and next world ran",4);
  assert(!thawed.pause?.open&&thawed.f.p1.juggoThrowHold!=null&&thawed.f.p1.frame===777&&
    thawed.f.p2.active==="juggo-throw"&&thawed.f.p2.frame<501,"capture no longer interruptible after thaw");
  console.log(JSON.stringify({phase:"capture-thawed",oldWorld:at.captured.world,newWorld:thawed.f.world,hold:thawed.f.p1.frame,attacker:thawed.f.p2.frame}));
  await p.keyboard.down("Escape");
  let paused;
  try{paused=await wait(w=>w.pause?.open,"press Escape after freeze and before F501",4);}
  finally{await p.keyboard.up("Escape");}
  assert(paused.f.p1.juggoThrowHold!=null&&paused.f.p1.frame===777,
    "pause failed to preserve the live capture hold");
  assert(paused.f.p2.active==="juggo-throw"&&paused.f.p2.frame<501,
    "late second marker already started; not an interrupted first capture");
  const trace=await rows(at.pre.tick);
  const hits=trace.flatMap(r=>r.contacts).filter(q=>q.attacker==="p2");
  assert.deepEqual(hits.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter]),[["sh1",496,11,1000]]);
  assert(trace.some(r=>r.juggoChainFx?.effects?.some(e=>e.source===397)));
  assert(trace.every(r=>r.p1.hp===1000&&r.p2.hp===1000));
  const painted=await media(),pcm=painted.formats.slice(at.seen.formats.length);
  assert(painted.draw>at.seen.draw);
  assert.equal(pcm.filter(sourceAudio).length,1,"one signed #25 capture cue");
  assert.deepEqual(painted.playbacks.slice(at.seen.playbacks.length).filter(x=>sourceAudio(x.fmt)).map(x=>x.state),["running"]);
  assert(!pcm.some(oldLateCue),"no F500/F501 role release or impact cue before abort");
  const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
  await mid(tr(paused));paused=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");
  await mid(tr(paused));
  const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
  paused=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");
  await mid(yr(paused));paused=await wait(w=>w.pause.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(paused));
  const retired=await wait(w=>w.t?.generation===expectedTitleGeneration&&w.returned&&!w.admitted,"returned while holding signed capture");
  assert(await p.locator("#local-duel-controls").isHidden());
  assert(retired.f.p1.hp===1000&&retired.f.p2.hp===1000);
  return {draw:painted.draw-at.seen.draw,pcm,source:at.captured.p2.frame,pausedAt:trace.at(-1).p2.frame};
 }
 async function reopenSameTraining(nextTitle,nextSelector){
  await wait(w=>w.t?.generation===nextTitle&&w.t.titleInput&&w.t.rootFrame===50,"fresh title unlock");
  await tap(396,300);let w=await wait(w=>w.t?.generation===nextTitle&&w.t.menuInput,"new title menu");
  let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);
  row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
  const fresh=w=>w.s?.generation===nextSelector&&w.s.stage==="fighter";
  w=await wait(w=>fresh(w)||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"second practice package");
  if(!fresh(w))await mid(w.t.rows.find(r=>r.key==="training"));
  await wait(w=>fresh(w)&&w.s.inputReady,"fresh fighters");
  await tap(40,125);await wait(w=>w.s?.generation===nextSelector&&w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"new Ichigo");
  await tap(617,194);await wait(w=>w.s.seats[1].slot===17,"new Juggo focus");
  if(!(await read()).s.seats[1].frame)await tap(617,194);
  await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"new assists");
  await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"new Kon");await tap(750,125);
  w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"new map");
  assert.deepEqual(w.s.fighters,["ichigo","juggo"]);assert.deepEqual(w.s.assists,["kon","garra"]);
  await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","new city map");await p.clock.runFor(900);
  await mid(w.s.mapPaint.hitZones.center);
  return await wait(w=>w.admitted&&!w.returned&&w.f?.actionEnabled&&w.f.overlayFrame===null&&ready(w),"new actual fight admitted");
 }
 const initialGen=await gen(),initialSelect=(await read()).s.generation;
 const oldCapture=await nearCapture(false);
 const oldProof=await interruptCapture(oldCapture,titleGeneration+1);
 const atRetirement=await media();
 const newGame=await reopenSameTraining(titleGeneration+1,initialSelect+1);
 assert.equal(await gen(),initialGen+1);
 assert.deepEqual([newGame.f.p1.hp,newGame.f.p2.hp,newGame.f.p1.qi,newGame.f.p2.qi],[1000,1000,300,300]);
 const freshWorld=newGame.f.world;
 await wait(w=>w.admitted&&w.f?.worldRan&&w.f.world>=freshWorld+125,"125 new worlds after old capture",16);
 const clean=await rows(newGame.f.tick),idleMedia=await media();
 assert(clean.length>=125);
 assert(clean.every(r=>r.p1.hp===1000&&r.p2.hp===1000&&r.p1.frame===1&&r.p2.frame===1&&
   !r.p1.juggoThrowHold&&!r.p2.juggoThrow&&!r.contacts.length&&!r.p1.j&&!r.p2.j&&!r.p2.u&&
   !r.juggoChainFx?.effects?.some(e=>e.source===397||e.source===651)),
   "old capture/hold/marker/effect escaped to new fight");
 assert(!clean.some(r=>r.restore?.patches?.some(p=>p.key==="hp")));
 assert.equal(idleMedia.draw,atRetirement.draw,"old throw actor drew after owner retirement");
 assert(!idleMedia.formats.slice(atRetirement.formats.length).some(x=>oldLateCue(x)||sourceAudio(x)));
 // Prove new owner is not simply disabled: a fresh physical touch J after
 // actual near-range movement must independently accept exactly one Type11.
 const fresh=await nearCapture(true);
 const newProof=await interruptCapture(fresh,titleGeneration+2);
 assert.equal(await gen(),initialGen+1);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({fixture:"default-juggo-capture-round-scope",initialGen,newGen:initialGen+1,
  old:oldProof,fresh:newProof,cleanWorlds:clean.at(-1).world-freshWorld,oldOwnerRetired:true,
  newGesture:"trusted touch Numpad1 + ArrowLeft",notRepeatedCompleteThrows:true}));
 }
 }
}finally{await b.close();}
