import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 const missing=process.env.BVN_KARIN_REPLACEMENT_MISSING;let blocked=0;
 if(missing)await c.route("**/assets/"+missing,async r=>{const job=await p.evaluate(()=>window.bvnCharacterSelectEvidence?.loading?.activeJob??null);if(job?.id!=="karin"||job?.seat!==2)return r.continue();blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.karinObserved={sounds:[],formats:[],replacementPaint:0,garraActor:0,garraChild:0,actor:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===70&&image.height===1588)m.actor++;if(image.width===992&&image.height===132)m.replacementPaint++;if(image.width===62&&image.height===1513)m.garraActor++;if(image.width===108&&image.height===802)m.garraChild++;}return orig.call(this,image,...args);};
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
  w=await wait(w=>w.s?.loading?.phase==="failed","missing signed Naruto replacement");
  assert(blocked>0&&w.s.loading.completed===1);assert(w.s.events.some(e=>e.type==="load-failed"&&e.job.id==="karin"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);assert.equal(await p.evaluate(()=>karinObserved.actor),0);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const variant=process.env.BVN_KARIN_REPLACEMENT_VARIANT,observe=()=>karinObserved,
  {proveSasukeReplacement,proveSasukeAssist,proveSasukeAssistHeld}=await import("./stock-sasuke-o-proof.mjs");
 if(variant==="assist")await proveSasukeAssist(p,c,read,wait,{guardFrame:968,guardActive:"karin-guard",observe});
 else if(variant==="held")await proveSasukeAssistHeld(p,read,wait,{requireContact:false});
 else if(variant==="energy"||variant==="qi"){
  const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle";
  let w=await wait(ready,"real ready");
  if(variant==="energy"){
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>=990,"native right wall");await p.keyboard.up("ArrowRight");await wait(ready,"wall idle");
   await p.keyboard.down("d");await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<30,"real J range",8);await p.keyboard.up("d");await wait(ready,"P1 warm");
   const energy=[];
   for(let i=0;i<4;i++){
    await p.clock.runFor(20);await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad3");w=await wait(w=>[22,23].includes(w.f.karinDash?.frame),"actual F22 debit",4);
    energy.push(w.f.p2.energy);await p.keyboard.up("Numpad3");await p.keyboard.up("ArrowRight");await wait(ready,"dash idle");
   }
   assert.deepEqual(energy,[80,60,40,20]);await p.keyboard.down("j");w=await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960,"real low-energy hurt",4);await p.keyboard.up("j");
   assert(w.f.p2.energy<50&&w.f.p2.qi>=100);
  }else{
   for(let i=0;i<3;i++){
    w=await wait(ready,"native ready "+i);const dir=w.f.p1.x<w.f.p2.x?"d":"a";
    await p.keyboard.down(dir);await wait(q=>q.f.p1.facing===(dir==="d"?1:-1)&&Math.abs(q.f.p2.x-q.f.p1.x)<=29,"face and melee",8);await p.keyboard.up(dir);w=await wait(ready,"rest");
    const before=w.f.p2.qi;
    await p.keyboard.down("j");w=await wait(q=>q.f.p1.active==="attack"&&q.f.p1.frame===130,"real F130",4);await p.keyboard.up("j");
    const middle=w.f.world;await wait(q=>q.f.p1.frame===130&&q.f.world===middle+1,"intervening callback",4);
    await p.keyboard.down("Numpad5");w=await wait(q=>q.f.p2.active==="candidate-hurt","real interrupt",4);await p.keyboard.up("Numpad5");
    assert(Math.abs(w.f.p2.qi-(before-100+3.2))<1e-7);
   }
   assert(w.f.p2.qi<100&&w.f.p2.energy>=50);
  }
  const hurt=w.f,start=hurt.tick;
  await p.keyboard.down("Numpad6");await wait(w=>w.f.tick>=start+12&&w.f.p2.active==="candidate-hurt","real held O denied",4);await p.keyboard.up("Numpad6");
  await wait(ready,"natural hurt rest");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),start),proof=await p.evaluate(observe);
  assert(!rows.some(r=>r.p2.narutoReplacement||r.p2.burst||r.garra?.events?.some(e=>e.type==="garra-summon")));
  assert(!proof.replacementPaint&&!proof.sounds.includes(8992));console.log(JSON.stringify({variant,qi:hurt.p2.qi,energy:hurt.p2.energy,denied:true}));
 }else await proveSasukeReplacement(p,c,read,wait,{observe,reverse:variant==="reverse"});
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 console.log(JSON.stringify({retired:true}));
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
