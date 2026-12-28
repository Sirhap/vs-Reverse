import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_ULQUIORRA_GUARD_MISSING,parts={manifest:"stock-heavy-slash-guard/manifest.json",atlas:"stock-heavy-slash-guard/guard.png",voice:"stock-heavy-slash-guard/guard.wav"};

if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.chadObserved={sounds:[],formats:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if([[263,2192]].some(([w,h])=>image.width===w&&image.height===h))m.actor++;if(image.width===197&&image.height===1773)m.ink++;}return orig.call(this,image,...args);};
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
 await tap(110,418);await wait(w=>w.s.seats[1].slot===41,"P2 Ulquiorra focus");
 if(!(await read()).s.seats[1].frame)await tap(110,418);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","ulquiorra"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Ulquiorra Bisha asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="ulquiorra"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.chadObserved);assert.equal(paints.actor,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const ready=w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&!w.f.freeze;
 const cdp=await c.newCDPSession(p),trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 async function close(){await wait(ready,"real recovery");if((await read()).f.p1.y!==570){const key=(await read()).f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(key);await wait(w=>w.f.p1.y===570,"real roof descent");await p.keyboard.up(key);await wait(ready,"ground rest");}if((await read()).f.p2.y!==570){const key=(await read()).f.p2.x<500?"ArrowRight":"ArrowLeft";await p.keyboard.down(key);await wait(w=>w.f.p2.y===570,"real p2 descent");await p.keyboard.up(key);await wait(ready,"ground rest");}
 let f=(await read()).f;const outside=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";if(Math.abs(f.p2.x-f.p1.x)<55){await p.keyboard.down(outside);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>73,"outward source setup");await p.keyboard.up(outside);await wait(ready,"outward rest");}
 f=(await read()).f;const key=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(key);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=62&&Math.abs(w.f.p2.x-w.f.p1.x)>=40&&w.f.p2.facing===(w.f.p2.x>w.f.p1.x?-1:1),"actual approach");await p.keyboard.up(key);await wait(ready,"near rest");}
 await close();let f=(await read()).f;const p1dir=f.p2.x>f.p1.x?"KeyD":"KeyA";await p.keyboard.down(p1dir);await p.clock.runFor(45);await p.keyboard.up(p1dir);await wait(ready,"P1 direction");
 const start=(await read()).f.tick,guardAudioStart=await p.evaluate(()=>chadObserved.formats.length);await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.ulquiorraGuard?.active&&w.f.p2.frame===819,"actual guard819");
 await p.keyboard.down("KeyJ");await wait(w=>w.f.contacts?.some(h=>h.target==="p2"&&h.kind==="block"),"front guard");await p.keyboard.up("KeyJ");const blocked=(await read()).f.contacts.find(h=>h.target==="p2");assert.equal(blocked.hpAfter,998);assert.equal(blocked.energyAfter,92);await wait(w=>w.f.p2.ulquiorraGuard?.active&&!w.f.p2.ulquiorraGuard?.hiting&&w.f.p1.pose==="idle","guard hold ends");await p.keyboard.up("ArrowDown");await wait(w=>w.f.p2.pose==="idle","guard recovery");await p.clock.runFor(1000);await wait(ready,"HP restore");const r=(await trace()).filter(r=>r.tick>=start);assert(r.some(q=>q.ulquiorraGround.effects?.some(e=>e.source===571)));const guardAudio=await p.evaluate(n=>chadObserved.formats.slice(n),guardAudioStart);assert(guardAudio.some(a=>a[0]===13824)&&!guardAudio.some(a=>a[0]===7423));console.log(JSON.stringify({guard:blocked,guardAudio,frames:[...new Set(r.filter(q=>q.p2.ulquiorraGuard).map(q=>q.p2.frame))]}));
 await close();f=(await read()).f;await p.keyboard.down(f.p2.x>f.p1.x?"KeyD":"KeyA");await p.clock.runFor(45);await p.keyboard.up(f.p2.x>f.p1.x?"KeyD":"KeyA");await wait(ready,"front Ichigo");
 await p.keyboard.down("KeyS");await wait(w=>w.f.p1.frame===756,"real Ichigo guard");const t=(await read()).f.tick;await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");let h=null;for(let n=0;n<400&&!h;n++){h=(await trace()).filter(r=>r.tick>=t).flatMap(r=>r.contacts??[]).find(h=>h.hitType===6&&h.kind==="block");if(!h){await p.clock.runFor(10);await sleep(3);}}assert(h,"native Type6 guard receipt");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");await p.keyboard.up("KeyS");await wait(ready,"guard return");const rs=(await trace()).filter(r=>r.tick>=t);assert.equal(h.hpAfter,995);assert.equal(h.energyAfter,80);assert(rs.some(q=>q.ulquiorraGround.effects?.some(e=>e.source===602)));assert(await p.evaluate(()=>chadObserved.formats.some(a=>a[0]===29951&&a[1]===22050)));assert(await p.evaluate(()=>chadObserved.actor)>0);console.log(JSON.stringify({guard6:h}));
 const grants=[];for(const [key,frame] of [["Numpad1",183],["Numpad4",307],["Numpad5",674]]){await close();await wait(w=>ready(w)&&w.f.p2.qi===300,"ready qi");await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===819&&w.f.p2.ulquiorraGuard?.active,"actual guard grant");await p.keyboard.down(key);await wait(w=>key==="Numpad5"?w.f.ulquiorraSuperBishaClock!=null:w.f.ulquiorraClock?.group===(key==="Numpad1"?"down-j":"down-u"),"real derived "+key);await p.keyboard.up(key);await p.keyboard.up("ArrowDown");await wait(ready,"derived recovery");grants.push(frame);}
 console.log(JSON.stringify({grants}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({guard:true,retired:true}));
 }
}finally{await b.close();}
