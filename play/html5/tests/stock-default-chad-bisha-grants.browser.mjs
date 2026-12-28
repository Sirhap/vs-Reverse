import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_CHAD_SUPER_MISSING,parts={manifest:"stock-chad-super-bisha/manifest.json",atlas:"stock-chad-super-bisha/actor.png"};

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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===241&&image.height===5277)m.actor++;if(image.width===134&&image.height===630)m.ink++;if(image.width===197&&image.height===1773)m.heavy=(m.heavy??0)+1;if(image.width===101&&image.height===649)m.fly=(m.fly??0)+1;}return orig.call(this,image,...args);};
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
 await tap(275,217);await wait(w=>w.s.seats[1].slot===13,"P2 Chad focus");
 if(!(await read()).s.seats[1].frame)await tap(275,217);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","chad"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Chad asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="chad"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.chadObserved);assert.equal(paints.ink+paints.actor,0);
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
  if(Math.abs(f.p2.x-f.p1.x)>54){await p.keyboard.down(k);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=50,"approach 50");await p.keyboard.up(k);await wait(ready,"close rest");}
 }
 const grants=[];
 async function cast(previous,kind,direction){
  const prior=(await read()).f,from=prior.p2.frame,tick=prior.tick;
  if(direction)await p.keyboard.down(direction);await p.keyboard.down("Numpad5");
  await wait(w=>w.f.p2[kind]?.casterOnly,previous+"->"+kind);await p.keyboard.up("Numpad5");if(direction)await p.keyboard.up(direction);if(previous==="up+down+jump"){await p.keyboard.up("ArrowUp");await p.keyboard.up("Numpad2");}
  await wait(w=>w.f.p2.pose==="idle"&&!w.f.p2[kind],previous+" finish");await wait(ready,previous+" recover");
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),tick);
  const admitted=rows.find(r=>r.p2[kind]);assert(admitted);assert.equal(admitted.p2.qi,kind==="chadSuperBisha"?0:200);if(previous==="walk")assert(Math.abs(admitted.p2.x-prior.p2.x-prior.p2.vecX*.5)<1e-6);
  grants.push({previous,from,to:kind,first:admitted.p2.frame,qi:admitted.p2.qi});
 }
 async function jChain(frame){await close();await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=frame&&w.f.p2.frame<frame+2,"J grant "+frame);await p.keyboard.up("Numpad1");}
 async function downJ(){await close();await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=280&&w.f.p2.frame<283,"original S+J grant");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");}
 async function dash(){await close();await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.frame>=33&&w.f.p2.frame<35&&w.f.p2.active==="dash","original dash grant");await p.keyboard.up("Numpad3");}
 await jChain(187);await cast("J2","chadNeutralBisha");
 await jChain(231);await cast("J4","chadNeutralBisha");
 await jChain(231);await cast("J4","chadSuperBisha","ArrowDown");
 await downJ();await cast("S+J","chadNeutralBisha");
 await downJ();await cast("S+J","chadSuperBisha","ArrowDown");
 await dash();await cast("dash","chadNeutralBisha");
 await dash();await cast("dash","chadUpperBisha","ArrowUp");
 await dash();await cast("dash","chadSuperBisha","ArrowDown");
 async function walk(){await close();const f=(await read()).f,key=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.vecX!==0,"original walking grant");await p.keyboard.up(key);}
 await walk();await cast("walk","chadNeutralBisha");
 await walk();await cast("walk","chadUpperBisha","ArrowUp");
 // Source priority: SUPER is tested before UP, neutral and jump. Simultaneous
 // direction keys on the standing 300-qi actor select only the original S+I.
 await close();await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad2");
 await cast("up+down+jump","chadSuperBisha","ArrowDown");await p.keyboard.up("ArrowUp");await p.keyboard.up("Numpad2");
 await close();await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===838&&w.f.p2.active==="chad-guard","warm original guard");
 await cast("guard","chadSuperBisha","ArrowDown");
 await close();await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===838,"guard warm recovery");await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.p2.frame===841&&w.f.p2.active==="chad-guard","original recovery grant");await cast("guard recovery","chadSuperBisha","ArrowDown");
 const denied=[];
 async function reject(from,direction){const before=(await read()).f,tick=before.tick;if(direction)await p.keyboard.down(direction);await p.keyboard.down("Numpad5");await p.clock.runFor(35);await p.keyboard.up("Numpad5");if(direction)await p.keyboard.up(direction);
  const rows=await p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),tick);assert(!rows.some(r=>r.p2.chadNeutralBisha||r.p2.chadUpperBisha||r.p2.chadSuperBisha));assert.equal(rows.at(-1).p2.qi,300);denied.push([from,before.p2.frame]);await wait(ready,"denied idle");
 }
 await jChain(187);await reject("J2 upper not granted","ArrowUp");
 await jChain(231);await reject("J4 upper not granted","ArrowUp");
 await downJ();await reject("down-J upper not granted","ArrowUp");
 await jChain(187);await wait(w=>w.f.p2.frame===191,"J2 ended");await reject("late J2 neutral",null);
 await close();await p.keyboard.down("Numpad3");await wait(w=>w.f.p2.frame===44,"dashStop");await p.keyboard.up("Numpad3");await reject("late dash super","ArrowDown");
 console.log(JSON.stringify({grants,denied}));assert.equal(grants.length,13);assert.equal(denied.length,5);
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({grants:true,title:true}));
 }
}finally{await b.close();}
