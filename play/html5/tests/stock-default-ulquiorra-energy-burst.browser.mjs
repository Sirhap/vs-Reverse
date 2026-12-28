import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_CHAD_SUPER_MISSING,parts={manifest:"stock-ulquiorra-super-bisha/manifest.json",atlas:"stock-ulquiorra-super-bisha/actor.png"};

if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.ulquiorraObserved={sounds:[],formats:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===966&&image.height===2433)m.actor++;if(image.width===134&&image.height===630)m.ink++;if(image.width===197&&image.height===1773)m.heavy=(m.heavy??0)+1;if(image.width===101&&image.height===649)m.fly=(m.fly??0)+1;}return orig.call(this,image,...args);};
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
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Ulquiorra asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="ulquiorra"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.ulquiorraObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(5344));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const ready=w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p2.qi===300;
 const cdp=await c.newCDPSession(p);
 async function close(){
  await wait(ready,"ready Qi");
  if((await read()).f.p1.y!==570){const key=(await read()).f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(key);await wait(w=>w.f.p1.y===570&&Math.abs(w.f.p1.x-500)<180,"original roof descent");await p.keyboard.up(key);await wait(ready,"ground rest");}
  const f=(await read()).f,k=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";
  if(Math.abs(f.p2.x-f.p1.x)>34){await p.keyboard.down(k);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=30,"approach 50");await p.keyboard.up(k);await wait(ready,"close rest");}
 }
 const point=async(k,id)=>{const z=await p.locator('[data-key="'+k+'"]').boundingBox();assert(z);return {id,x:z.x+z.width/2,y:z.y+z.height/2};};
 async function rowsAfter(t){return p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);}
 async function assist(guard){await close();if(guard){await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.ulquiorraGuard?.active&&w.f.p2.frame===819,"authentic Ulquiorra guard");}
  const from=(await read()).f.tick;
  await p.keyboard.down("Numpad6");await wait(w=>w.f.garra?.events?.some(x=>x.type==="garra-summon")||w.f.p2.fzqi===0,"ordinary Garra O");await p.keyboard.up("Numpad6");if(guard)await p.keyboard.up("ArrowDown");
  await wait(w=>w.f.garra?.hit?.kind==="hit"||w.f.p1.hp===950,"native detached Garra hit");await wait(w=>w.f.p1.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.fzqi===100,"Garra exit and restore");
  const rows=await rowsAfter(from);assert(rows.some(r=>r.garra?.events?.some(x=>x.type==="garra-summon")));assert(!rows.some(r=>r.p2.burst));console.log(JSON.stringify({assist:guard?"guard":"stand",frames:[...new Set(rows.flatMap(r=>r.garra?.events?.map(e=>e.type)??[]))]}));
 }
 await assist(false);await assist(true);
 await close();const from=(await read()).f.tick;
 await p.keyboard.down("KeyJ");await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960,"authentic original hurt");await p.keyboard.up("KeyJ");
 const box=await point("Numpad6",7);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[box]});
 await wait(w=>w.f.p2.burst?.hold>30,"trusted O true hurt break");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(w=>w.f.p1.hp===950,"native burst hit");await wait(w=>!w.f.p2.burst&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","burst restore");
 const rows=await rowsAfter(from),holds=rows.filter(r=>r.p2.burst?.hold>0),hit=rows.flatMap(r=>r.contacts).find(h=>h.attacker==="p2"&&h.hitVO.power===50),formats=await p.evaluate(()=>ulquiorraObserved.formats);
 assert.equal(holds.length,42);assert.equal(holds[0].p2.qi,200);assert.equal(holds[0].p2.fzqi,100);assert.equal(holds[0].p2.energy,0);assert.equal(hit.hpAfter,950);assert(rows.some(r=>r.p2.burst?.steel===1));assert(!rows.some(r=>r.garra?.events?.some(x=>x.type==="garra-summon")));for(const n of [21572,31505])assert(formats.some(x=>x[0]===n));console.log(JSON.stringify({burst:holds.length,hit,formats:formats.filter(x=>[21572,31505].includes(x[0])),paints:await p.evaluate(()=>ulquiorraObserved.actor)}));
 // Real low-Qi interruption: source super pays 300 on its body-warm
 // first frames; original Ichigo J1 can interrupt before super steel.
 await close();await wait(w=>w.f.p2.energy>=50,"energy sufficient to isolate Qi");
 const deniedFrom=(await read()).f.tick;await p.keyboard.down("KeyJ");
 await wait(w=>w.f.p1.frame===130,"Ichigo J1 startup");
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");
 const interrupted=await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960&&w.f.p2.qi<100,"paid S+I interrupted before yellow steel");
 await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");await p.keyboard.up("KeyJ");
 await p.keyboard.down("Numpad6");await wait(w=>w.f.p2.pose==="idle","low Qi O rejected");await p.keyboard.up("Numpad6");
 const deniedRows=await rowsAfter(deniedFrom);assert.equal(interrupted.f.p2.qi,3.2);assert(deniedRows.some(r=>r.contacts.some(h=>h.sourceFrame===131&&h.target==="p2"&&h.hpAfter===960)));assert(!deniedRows.some(r=>r.p2.burst||r.garra?.events?.some(x=>x.type==="garra-summon")));console.log(JSON.stringify({lowQi:interrupted.f.p2.qi,energy:interrupted.f.p2.energy,denied:true}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({burst:true,normalAssist:true,title:true}));
 }
}finally{await b.close();}
