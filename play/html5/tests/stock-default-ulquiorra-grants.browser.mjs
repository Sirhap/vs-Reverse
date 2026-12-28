import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_ULQUIORRA_DIRECTION_MISSING,parts={manifest:"stock-ulquiorra-down-j/manifest.json",atlas:"stock-ulquiorra-down-j/actor.png",heavy:"stock-heavy-hit-effects/heavy-hit.png"};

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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if([[306,2360],[307,534],[344,520],[162,4879],[344,465]].some(([w,h])=>image.width===w&&image.height===h))m.actor++;if(image.width===197&&image.height===1773)m.ink++;}return orig.call(this,image,...args);};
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
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Chad asset admitted");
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
 const grants=[];
 async function firstJ(frame){await close();await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=frame&&w.f.p2.frame<frame+2,"native J window "+frame);await p.keyboard.up("Numpad1");}
 async function firstDirection(group,frame,dir,key){await close();if(dir)await p.keyboard.down(dir);await p.keyboard.down(key);await wait(w=>w.f.ulquiorraClock?.group===group&&w.f.p2.frame>=frame&&w.f.p2.frame<frame+2,"direction window "+frame);await p.keyboard.up(key);if(dir)await p.keyboard.up(dir);}
 async function derived(from,group,dir,key){const initial=(await read()).f,t=initial.tick;if(dir)await p.keyboard.down(dir);await p.keyboard.down(key);await wait(w=>w.f.ulquiorraClock?.group===group,"native "+from+" -> "+group);await p.keyboard.up(key);if(dir)await p.keyboard.up(dir);await wait(w=>w.f.p2.pose==="idle"&&!w.f.ulquiorraClock,"native action idle");await wait(ready,"recover");const rows=(await trace()).filter(r=>r.tick>=t),first=rows.find(r=>r.ulquiorraClock?.group===group);assert(first);if(from==="walk")assert(Math.abs(first.p2.x-initial.p2.x-initial.p2.vecX*.5)<1e-6);grants.push([from,initial.p2.frame,group,first.p2.frame]);}
 await firstJ(122);await derived("J1","u",null,"Numpad4");
 await firstJ(141);await derived("J2","up-j","ArrowUp","Numpad1");
 await firstJ(157);await derived("J3","down-j","ArrowDown","Numpad1");
 await firstJ(157);await derived("J3","u",null,"Numpad4");
 await firstDirection("up-j",226,"ArrowUp","Numpad1");await derived("W+J","up-u","ArrowUp","Numpad4");
 await firstDirection("down-u",332,"ArrowDown","Numpad4");await derived("S+U","up-j","ArrowUp","Numpad1");
 await firstDirection("down-u",332,"ArrowDown","Numpad4");await derived("S+U","up-u","ArrowUp","Numpad4");
 async function walk(){await close();const initial=(await read()).f,key=initial.p2.x>initial.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.vecX)===12,"original walking grant");await p.keyboard.up(key);}
 await walk();await derived("walk","u",null,"Numpad4");
 await walk();await derived("walk","up-j","ArrowUp","Numpad1");
 await walk();await derived("walk","up-u","ArrowUp","Numpad4");
 const denied=[];
 async function reject(from,dir,key){const initial=(await read()).f,t=initial.tick,old=initial.ulquiorraClock?.group??null;if(dir)await p.keyboard.down(dir);await p.keyboard.down(key);await p.clock.runFor(35);await p.keyboard.up(key);if(dir)await p.keyboard.up(dir);const rows=(await trace()).filter(r=>r.tick>=t);assert(!rows.some(r=>r.ulquiorraClock&&r.ulquiorraClock.group!==old),from);denied.push([from,initial.p2.frame]);await wait(ready,"reject returns idle");}
 await firstJ(122);await reject("J1 upper not granted","ArrowUp","Numpad1");
 await firstJ(141);await reject("J2 U not granted",null,"Numpad4");
 await firstJ(157);await reject("J3 upper not granted","ArrowUp","Numpad1");
 await firstDirection("up-j",226,"ArrowUp","Numpad1");await wait(w=>w.f.p2.frame===236,"W+J ended");await reject("late W+J upper U","ArrowUp","Numpad4");
 await firstDirection("down-u",332,"ArrowDown","Numpad4");await wait(w=>w.f.p2.frame===339,"S+U ended");await reject("late S+U upper J","ArrowUp","Numpad1");
 console.log(JSON.stringify({grants,denied}));assert.equal(grants.length,10);assert.equal(denied.length,5);
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({direction:true,retired:true}));
 }
}finally{await b.close();}
