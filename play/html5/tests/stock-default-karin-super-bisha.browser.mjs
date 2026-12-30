import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 const missing=process.env.BVN_KARIN_SUPER_MISSING;let blocked=0;
 if(missing)await c.route("**/assets/"+missing,r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const fill=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(...a){if(this.canvas.id==="duel"&&this.fillStyle==="#adfafd"&&this.globalCompositeOperation==="lighter")window.karinObserved.color++;return fill.apply(this,a);};
  const m=window.karinObserved={sounds:[],formats:[],actor:0,ink:0,face:0,attacker:0,screen:0,color:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===636&&image.height===12838){m.actor++;if(this.globalCompositeOperation==="screen")m.screen++;}if(image.width===170&&image.height===120)m.face++;if(image.width===941&&image.height===1166)m.ink++;}return orig.call(this,image,...args);};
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
  w=await wait(w=>w.s?.loading?.phase==="failed","missing signed super SI");
  assert(blocked>0&&w.s.loading.completed===1);assert(w.s.events.some(e=>e.type==="load-failed"&&e.job.id==="karin"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);assert.equal(await p.evaluate(()=>karinObserved.actor),0);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const before=(await wait(idle,"ready")).f,start=before.tick,whiff=process.env.BVN_KARIN_SUPER_WHIFF==="1",reverse=process.env.BVN_KARIN_SUPER_REVERSE==="1";
 if(whiff){
  await p.keyboard.down("a");await wait(w=>w.f.p1.x<245,"walk beneath original left roof");await p.keyboard.up("a");
  await wait(idle,"rest beneath roof");await p.keyboard.down("k");await wait(w=>w.f.p1.y<530,"real jump");await p.keyboard.up("k");
  await wait(w=>idle(w)&&w.f.p1.y<500,"land on original left roof");
 }
 if(reverse){
  const away=before.p2.x>before.p1.x?"ArrowRight":"ArrowLeft";
  await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>220,"face away");await p.keyboard.up(away);
  const rest=(await wait(idle,"reverse rest")).f;assert.equal(rest.p2.facing,Math.sign(rest.p2.x-rest.p1.x));
 }
 assert.equal(before.p2.qi,300);
 const press=async()=>{await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");const w=await wait(w=>[804,805].includes(w.f.karinSuperClock?.frame),"source SI");await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");return w;};
 w=await press();assert.equal(w.f.p2.qi,0);
 const freeze=(await wait(w=>w.f.karinSuperClock?.casterOnly,"F806 cut")).f;
 await wait(w=>w.f.karinSuperClock?.frame===864,"F864 release");
 const cut=(await trace()).filter(r=>r.tick>=freeze.tick&&r.karinSuperClock?.casterOnly);
 assert.deepEqual([...new Set(cut.map(r=>r.karinSuperClock.frame))],Array.from({length:58},(_,i)=>806+i));
 assert(cut.every(r=>r.world===freeze.world&&r.p1.x===freeze.p1.x&&r.p1.y===freeze.p1.y&&r.karinBisha.zoom===3.5));
 if(whiff){
  await wait(w=>idle(w)&&w.f.karinSuperClock===null,"first-stage whiff ends");
  const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2");
  assert.deepEqual(hits,[]);assert(rows.some(r=>r.karinSuperClock?.frame===873));assert(!rows.some(r=>r.karinSuperClock?.followed||r.karinSuperShots?.some(q=>q.symbol===377)));
  assert(rows.some(r=>r.karinSuperShots?.some(q=>q.symbol===309)&&r.p1.y<500));assert(rows.every(r=>r.p1.hp===1000));
  const proof=await p.evaluate(()=>karinObserved);for(const n of [16871,17897,32576])assert(!proof.sounds.includes(n));
  console.log(JSON.stringify({whiff:true,source873:true,targetY:rows.filter(r=>r.karinSuperShots?.some(q=>q.symbol===309)).map(r=>r.p1.y),pcm:proof.sounds}));
 }else{
 await wait(w=>w.f.p1.hp===950,"original first #309 50");
 await wait(w=>w.f.karinSuperClock?.followed&&w.f.karinSuperClock.frame===884,"actual cbs1 confirmation F873");
 if(reverse){
  await wait(w=>w.f.karinSuperShots?.some(q=>q.symbol===377&&q.stopped&&q.frame===4),"authentic checker stop at F4");
  const begin=(await read()).f.karinSuperShots.find(q=>q.symbol===377);
  await p.clock.runFor(160);w=await read();const end=w.f.karinSuperShots.find(q=>q.symbol===377);
  assert.equal(end.frame,4);assert.equal(end.stopped,true);assert.equal(end.vecX,25*begin.facing);assert(Math.sign(end.x-begin.x)===begin.facing);
  const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2");
  assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),[["cbs1",866,950]]);
  console.log(JSON.stringify({reverse:true,checkerFrame:4,startX:begin.x,endX:end.x,velocity:end.vecX,firstHit:true,secondContact:false}));
 }else{
 await wait(w=>w.f.p1.hp===900,"original second #377 50");
 await wait(w=>w.f.p1.hp===550,"original final #377 350");
 await wait(w=>idle(w)&&w.f.karinSuperClock===null,"source complete");
 const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2"),proof=await p.evaluate(()=>karinObserved);
 console.log(JSON.stringify({hits:hits.map(h=>[h.id,h.sourceFrame,h.detachedSymbol,h.hpAfter,h.hitType]),child:[...new Set(rows.flatMap(r=>r.karinSuperShots?.map(q=>q.symbol)??[]))],pcm:proof.sounds,draws:proof.actor,flash:proof.ink,face:proof.face,cut:cut.length,zoom:cut.at(-1).karinBisha.zoom}));
 assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.detachedSymbol,h.hpAfter,h.hitType]),[["cbs1",866,309,950,5],["cbs2",897,377,900,6],["cbs",897,377,550,7]]);
 assert(rows.some(r=>r.karinSuperHurtId==="cbs1"&&r.karinSuperClock?.followed));
 assert(rows.some(r=>r.karinSuperShots?.some(q=>q.symbol===377&&q.frame===5&&q.vecX===0)));
 assert(proof.actor>100&&proof.ink>0&&proof.face>0);
 for(const n of [29952,38017,15866,16871,17897,32576])assert.equal(proof.sounds.filter(q=>q===n).length,1);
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
