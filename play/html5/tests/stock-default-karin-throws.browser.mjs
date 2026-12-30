import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 const missing=process.env.BVN_KARIN_THROW_MISSING;let blocked=0;
 if(missing)await c.route("**/assets/"+missing,r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.karinObserved={sounds:[],formats:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===252&&image.height===1146)m.actor++;if(image.width===197&&image.height===1773)m.ink++;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label){for(let i=0;i<650;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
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
   w=await wait(w=>w.s?.loading?.phase==="failed","cold missing Karin throw source");assert(blocked>0&&w.s.loading.completed===1);
   assert(w.s.events.some(e=>e.type==="load-failed"&&e.job.id==="karin"&&e.job.seat===2));
   await p.clock.runFor(3500);assert(!(await read()).admitted);assert.equal(await p.evaluate(()=>karinObserved.actor),0);
   console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000;
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const ready=()=>wait(idle,"idle restored");
 let initial=(await ready()).f;assert(Math.abs(initial.p2.x-initial.p1.x)>100);
 const initialDir=initial.p2.x>initial.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(initialDir);await p.keyboard.down("Numpad1");
 await wait(w=>w.f.p2.active==="candidate-j","distant ordinary J, no catch");
 await p.keyboard.up("Numpad1");await p.keyboard.up(initialDir);await ready();
 let rows=(await trace()).filter(r=>r.tick>=initial.tick);assert(!rows.some(r=>r.karinThrow||r.contacts?.some(h=>h.attacker==="p2")));
 const cdp=await c.newCDPSession(p);
 async function press(keys,pred,touch){
  if(!touch){for(const k of keys)await p.keyboard.down(k);try{return await wait(pred,keys.join("+"));}finally{for(const k of [...keys].reverse())await p.keyboard.up(k);}}
  const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox()));assert(boxes.every(x=>x?.width));
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:boxes.map((z,id)=>({x:z.x+z.width/2,y:z.y+z.height/2,id}))});
  try{return await wait(pred,keys.join("+"));}finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
 }
 for(const [key,first,finish,hp,effect,counts,touch] of [
  ["Numpad1",530,536,950,651,[5071,8261],false],["Numpad4",550,557,850,507,[16871,8261],true]
 ]){
  const start=await ready(),dir=start.f.p2.x>start.f.p1.x?"ArrowLeft":"ArrowRight";
  if(Math.abs(start.f.p2.x-start.f.p1.x)>31)await press([dir],w=>Math.abs(w.f.p2.x-w.f.p1.x)<=31,false);
  const before=await ready(),pcmStart=await p.evaluate(()=>window.karinObserved.sounds.length),drawStart=await p.evaluate(()=>window.karinObserved.actor);
  await p.clock.runFor(100);
  await press([dir,key],w=>w.f.karinThrow?.frame>=first&&w.f.karinThrow.frame<=first+1,touch);
  await wait(w=>w.f.p1.hp===hp,"throw damage "+first);await ready();
  rows=(await trace()).filter(r=>r.tick>=before.f.tick);const hits=rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2");
  const proof=await p.evaluate(()=>window.karinObserved);
  console.log(JSON.stringify({first,touch,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hitType]),sounds:proof.sounds.slice(pcmStart),draws:proof.actor-drawStart,effects:[...new Set(rows.flatMap(r=>r.karinGround?.effects??[]).map(q=>q.source))]}));
  assert.deepEqual(hits.map(h=>[h.sourceFrame,h.hpAfter]),[[first+1,1000],[finish,hp]]);
  // Enter can occur on an animation tick, which advances the authored clock
  // from its cold entry to capture immediately; later frames cannot be skipped.
  const frames=[...new Set(rows.filter(r=>r.karinThrow).map(r=>r.karinThrow.frame))];
  assert([first,first+1].includes(frames[0]));
  assert.deepEqual(frames,Array.from({length:(first===530?544:569)-frames[0]},(_,i)=>frames[0]+i));
  assert(rows.some(r=>r.karinThrow?.frame===first+1&&r.karinThrow.qiDelta===(first===530?10:20)));
  assert(proof.actor>drawStart);
  for(const symbol of [397,effect])assert(rows.some(r=>r.karinGround?.effects.some(q=>q.source===symbol)));
  for(const count of counts)assert.equal(proof.sounds.slice(pcmStart).filter(n=>n===count).length,1);
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 console.log(JSON.stringify({touch:true,miss:true,retired:true}));
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
