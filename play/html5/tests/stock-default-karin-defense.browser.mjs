import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 const missing=process.env.BVN_KARIN_GUARD_MISSING;let blocked=0;
 const guardRequests=[];
 if(missing)await c.route("**/assets/"+missing,async r=>{
  const job=await p.evaluate(()=>window.bvnCharacterSelectEvidence?.loading?.activeJob??null);
  guardRequests.push(job);
  if(job?.id!=="karin"||job?.seat!==2)return r.continue();
  blocked++;return r.abort();
 });
 await c.addInitScript(()=>{
  const fill=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(...a){if(this.canvas.id==="duel"&&this.fillStyle==="#adfafd"&&this.globalCompositeOperation==="lighter")window.karinObserved.color++;return fill.apply(this,a);};
  const m=window.karinObserved={sounds:[],formats:[],actor:0,ink:0,face:0,attacker:0,screen:0,color:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===93&&image.height===1208){m.actor++;if(this.globalCompositeOperation==="screen")m.screen++;}if(image.width===170&&image.height===120)m.face++;if(image.width===52&&image.height===462)m.ink++;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label,stepMs=22){for(let i=0;i<1450;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(stepMs);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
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
 await tap(690,198);await wait(w=>w.s.seats[1].slot===18,"P2 Karin focus");
 if(!(await read()).s.seats[1].frame)await tap(690,198);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","karin"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  w=await wait(w=>w.s?.loading?.phase==="failed","missing signed guard");
  console.log(JSON.stringify({guardRequests,blocked,loading:w.s.loading,failed:w.s.events.filter(e=>e.type==="load-failed")}));
  assert(blocked>0&&w.s.loading.completed===1);assert(w.s.events.some(e=>e.type==="load-failed"&&e.job.id==="karin"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);assert.equal(await p.evaluate(()=>karinObserved.actor),0);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const ready=()=>wait(idle,"ready");
 let before=(await ready()).f,variant=process.env.BVN_KARIN_DEFENSE_VARIANT;
 if(variant==="roof"){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>765,"walk below original right roof");await p.keyboard.up("ArrowRight");await ready();
  await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<530,"true roof jump");await p.keyboard.up("Numpad2");
  const roof=(await wait(w=>idle(w)&&w.f.p2.y<550,"real roof rest")).f.p2.y;
  await p.keyboard.down("ArrowDown");await wait(w=>w.f.karinGuard?.defenseActive,"roof guard ready");
  await p.keyboard.down("Numpad2");w=await wait(w=>w.f.p2.frame===64&&w.f.p2.active==="move"&&w.f.karinGuard===null,"native roof drop F64",8);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
  await wait(w=>idle(w)&&w.f.p2.y===570,"real bottom land");
  console.log(JSON.stringify({roof,drop:64,land:570,guardReleased:true}));
 }else{
 const toward=before.p1.x<before.p2.x?"d":"a";await p.keyboard.down(toward);
 await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=29,"authentic front distance",8);await p.keyboard.up(toward);before=(await ready()).f;
 assert.equal(before.p1.facing,-before.p2.facing);
 const start=before.tick;
 if(variant==="rear"){
  const away=before.p2.x>before.p1.x?"ArrowRight":"ArrowLeft";
  await p.keyboard.down("ArrowDown");await p.keyboard.down(away);
  await wait(w=>w.f.karinGuard?.defenseActive&&w.f.p2.facing===w.f.p1.facing,"real rear-facing guard");
  await p.keyboard.up(away);await p.keyboard.down("j");
  w=await wait(w=>w.f.contacts.some(h=>h.kind==="hit"&&h.target==="p2"),"native rear J unblocked",4);await p.keyboard.up("j");await p.keyboard.up("ArrowDown");
  const rear=w.f.contacts.find(h=>h.kind==="hit");assert.equal(w.f.karinGuard,null);await ready();
  const hits=(await trace()).filter(r=>r.tick>=start).flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p1");
  console.log(JSON.stringify({rear:true,hits:hits.map(h=>[h.id,h.kind,h.sourceFrame,h.hpBefore,h.hpAfter]),guardReleased:true}));
  assert.deepEqual(hits.map(h=>[h.id,h.kind,h.sourceFrame,h.hpBefore,h.hpAfter]),[["k1","hit",131,1000,960]]);
 }else if(variant==="break"){
  await p.keyboard.down("ArrowDown");await wait(w=>w.f.karinGuard?.defenseActive,"closed guard");
  const hits=[];let breakTick=null;
  for(let i=0;i<35;i++){
   await wait(w=>w.f.p1.pose==="idle"&&w.f.karinGuard?.defenseActive,"new real strike "+i);
   await p.keyboard.down("j");w=await wait(w=>w.f.contacts.some(h=>h.target==="p2"&&["block","break"].includes(h.kind)),"real guard chip "+i,4);await p.keyboard.up("j");
   const h=w.f.contacts.find(h=>h.target==="p2");hits.push([h.kind,h.energyBefore,h.energyAfter,h.hpBefore,h.hpAfter]);
   if(h.kind==="break"){
    const stop=w.f;breakTick=stop.tick;assert.equal(stop.p2.active,"karin-guard-break");assert.equal(stop.p2.energyOverLoad,false);
    await p.keyboard.up("ArrowDown");
    await wait(w=>w.f.world>stop.world,"native break_def world resumes",4);
    const frames=(await trace()).filter(r=>r.tick>stop.tick),first=frames.find(r=>r.world>stop.world);
    assert.equal(first.tick-stop.tick,30);assert(frames.filter(r=>r.tick<first.tick).every(r=>r.world===stop.world&&!r.worldRan));
    console.log(JSON.stringify({breakFreezeCallbacks:first.tick-stop.tick,frozenWorld:stop.world}));
    break;
   }
   await p.clock.runFor(18);
  }
  console.log(JSON.stringify({hits}));
  assert(hits.length>10&&hits.at(-1)[0]==="break"&&hits.at(-1)[1]<8&&hits.at(-1)[2]===0&&hits.at(-1)[3]-hits.at(-1)[4]===6);
  await p.keyboard.up("ArrowDown");await ready();
  const recovery=(await trace()).filter(r=>r.tick>=breakTick),at=recovery.findIndex(r=>r.p2.active==="move"&&r.p2.pose==="idle");assert(at>0);
  const prev=recovery[at-1].p2,next=recovery[at].p2;assert(prev.energy<100&&next.energy<100&&next.energy-prev.energy<=2);
  console.log(JSON.stringify({hits,originalBreak:true,energyRecovery:[prev.energy,next.energy]}));
 }else{
 await p.keyboard.down("ArrowDown");
 w=await wait(w=>w.f.p2.active==="karin-guard"&&w.f.karinGuard?.defenseActive,"native settled guard");
 assert([965,966,967,968].includes(w.f.karinGuard.frame));
 await p.keyboard.down("j");
 w=await wait(w=>w.f.contacts.some(h=>h.kind==="block"&&h.target==="p2"),"native first J guarded");
 await p.keyboard.up("j");
 const block=w.f.contacts.find(h=>h.kind==="block"),blockedTick=w.f.tick;
 assert.deepEqual([block.id,block.sourceFrame,block.hpBefore,block.hpAfter,block.energyCost,block.effectType],["k1",131,1000,998,8,2]);
 assert.equal(w.f.karinGuard.hiting,true);
 await p.keyboard.down("Numpad1");await p.clock.runFor(20);await p.keyboard.up("Numpad1");
 const denied=(await trace()).filter(r=>r.tick>=blockedTick);
 assert(denied.some(r=>r.p2.j&&r.karinGuard?.hiting));
 assert(!denied.some(r=>r.karinClock?.route==="down-j"));
 await wait(w=>w.f.karinGuard?.defenseActive&&!w.f.karinGuard.hiting&&w.f.p1.pose==="idle","real release of guard stun");
 const grant=(await read()).f;
 await p.keyboard.down("Numpad1");w=await wait(w=>w.f.karinClock?.route==="down-j","native guarded S+J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");
 assert([287,288].includes(w.f.karinClock.frame));assert.equal(w.f.karinGuard,null);
 await ready();
 for(const [key,route,frame] of [["Numpad4","down-u",444],["Numpad5","super",804]]){
  await wait(w=>idle(w)&&w.f.p2.qi===300,"source Qi");
  await p.keyboard.down("ArrowDown");await wait(w=>w.f.karinGuard?.defenseActive,"settled guard");
  await p.keyboard.down(key);w=await wait(w=>route==="super"?[804,805].includes(w.f.karinSuperClock?.frame):w.f.karinClock?.route===route,"native guarded "+route);
  await p.keyboard.up(key);await p.keyboard.up("ArrowDown");
  assert([frame,frame+1].includes(route==="super"?w.f.karinSuperClock.frame:w.f.karinClock.frame));assert.equal(w.f.karinGuard,null);
  await ready();
 }
 const rows=(await trace()).filter(r=>r.tick>=start),proof=await p.evaluate(()=>karinObserved);
 console.log(JSON.stringify({block:[block.id,block.hpAfter,block.energyBefore,block.energyAfter],grant:grant.karinGuard.frame,denied:true,draws:proof.actor,pcm:proof.sounds,
  route:[...new Set(rows.map(r=>r.karinClock?.route).filter(Boolean))],super:rows.some(r=>r.karinSuperClock?.frame===804),fx:rows.some(r=>r.karinGround?.effects?.some(h=>h.source===571))}));
 assert(proof.actor>10&&proof.ink>0);assert.equal(proof.formats.filter(a=>a.join()==="13824,22050,1").length,1);
 assert(rows.some(r=>r.karinGround?.effects?.some(h=>h.source===571)));
 }
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 console.log(JSON.stringify({retired:true}));
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
