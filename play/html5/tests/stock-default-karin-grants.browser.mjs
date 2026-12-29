import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await c.addInitScript(()=>{
  const m=window.karinObserved={sounds:[],formats:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if([724,450,1000].includes(image.height))m.actor++;if(image.width===197&&image.height===1773)m.ink++;}return orig.call(this,image,...args);};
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
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000;
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 // Remain far and face away so every grant is a real empty-swing test.
 const startActor=(await read()).f;
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x-w.f.p1.x>310&&w.f.p2.facing===1,"far reversed position");await p.keyboard.up("ArrowRight");await wait(idle,"far rest");
 const range=(f,lo,hi)=>f>=lo&&f<hi;
 const rowsFor=async t=>(await trace()).filter(r=>r.tick>=t);
 async function source(kind,lo,hi){
  if(kind==="chain"){await p.keyboard.down("Numpad1");await wait(w=>range(w.f.p2.frame,lo,hi)&&!w.f.karinClock,"source chain grant");await p.keyboard.up("Numpad1");}
  else{const dir=kind==="up-j"?"ArrowUp":"ArrowDown",key=kind==="up-j"?"Numpad1":"Numpad4";
   await p.keyboard.down(dir);await p.keyboard.down(key);await wait(w=>w.f.karinClock?.route===kind,"source original direction");await p.keyboard.up(key);await p.keyboard.up(dir);
   await wait(w=>w.f.karinClock?.route===kind&&range(w.f.p2.frame,lo,hi),"direction source grant");}
 }
 async function target(kind,key,dir){
  if(dir)await p.keyboard.down(dir);await p.keyboard.down(key);
  await wait(w=>kind==="dash"?w.f.karinDash?.frame>=22&&w.f.karinDash?.frame<36:kind==="jump"?w.f.p2.frame>=49&&w.f.p2.frame<74:w.f.karinClock?.route===kind,"target "+kind);
  await p.keyboard.up(key);if(dir)await p.keyboard.up(dir);
 }
 const cases=[
 ["chain",196,201,"up-j","Numpad1","ArrowUp"],
 ["chain",226,234,"up-j21","Numpad1","ArrowUp"],
 ["chain",226,234,"down-u","Numpad4","ArrowDown"],
 ["chain",226,234,"u","Numpad4",null],
 ["chain",257,263,"u","Numpad4",null],
 ["up-j",368,375,"up-u","Numpad4","ArrowUp"],
 ["down-u",465,471,"up-u","Numpad4","ArrowUp"],
 ["up-j",368,375,"jump","Numpad2",null],
 ["chain",171,176,"dash","Numpad3",null],
 ["chain",226,234,"dash","Numpad3",null]
 ];
 const proof=[];
 for(const [from,lo,hi,to,key,dir] of cases){
  await wait(w=>idle(w)&&!w.f.karinShots?.length,"released previous route");
  const began=(await read()).f.tick;await source(from,lo,hi);const grant=(await read()).f;
  await target(to,key,dir);
  await wait(w=>idle(w)&&!w.f.karinShots?.length,"recover "+to);
  const rows=await rowsFor(grant.tick),at=rows.findIndex(r=>r.tick>grant.tick&&(to==="dash"?r.karinDash?.frame>=22&&r.karinDash?.frame<36:to==="jump"?r.p2.frame>=49&&r.p2.frame<74:r.karinClock?.route===to));
  if(at<0)throw Error("missing target "+to);
  const previous=rows.slice(Math.max(0,at-3),at),adjacent=previous.some(r=>range(r.p2.frame,lo,hi));
  assert(adjacent,from+" "+to+" must directly follow original grant: "+JSON.stringify({source:grant.p2.frame,previous:previous.map(r=>r.p2.frame),dest:rows[at].p2.frame}));
  assert(!rows.some(r=>r.contacts?.some(h=>h.attacker==="p2")),"far actual route unexpectedly contacted");
  if(to==="dash"){const launch=rows.find(r=>r.karinDash?.frame===25),stop=rows.find(r=>r.karinDash?.frame===32);assert.equal(Math.abs(launch.karinDash.raw),30);assert.equal(stop.karinDash.raw,0);assert(launch.karinDash.energy<=grant.p2.energy);}
  const item=[from,grant.p2.frame,to,previous.map(r=>r.p2.frame),rows[at].p2.frame];proof.push(item);console.log(JSON.stringify({verified:item}));
 }
 // Original setMoveAction grants WJ, U and WU, not S+J/S+U.
 const walks=[];
 for(const [route,key,dir] of [["up-j","Numpad1","ArrowUp"],["u","Numpad4",null],["up-u","Numpad4","ArrowUp"]]){
  await wait(w=>idle(w)&&!w.f.karinShots?.length,"walk ready");await p.keyboard.down("ArrowRight");
  let w=await wait(w=>w.f.p2.pose==="walk","actual walking"),t=w.f.tick;
  if(dir)await p.keyboard.down(dir);await p.keyboard.down(key);await wait(w=>w.f.karinClock?.route===route,"walk grant "+route);
  await p.keyboard.up(key);if(dir)await p.keyboard.up(dir);await p.keyboard.up("ArrowRight");
  await wait(w=>idle(w)&&!w.f.karinShots?.length,"walk grant recover");const rows=await rowsFor(t),at=rows.findIndex(r=>r.karinClock?.route===route);
  assert(at>0&&rows.slice(Math.max(0,at-3),at).some(r=>r.p2.pose==="walk"));walks.push([route,rows[at].p2.frame]);
 }
 for(const key of ["Numpad1","Numpad4"]){
  await p.keyboard.down("ArrowRight");const before=await wait(w=>w.f.p2.pose==="walk","negative walk ready");await p.keyboard.down("ArrowDown");await p.keyboard.down(key);
  await p.clock.runFor(100);await p.keyboard.up(key);await p.keyboard.up("ArrowDown");await p.keyboard.up("ArrowRight");
  await wait(idle,"negative released");const rows=await rowsFor(before.f.tick);
  assert(!rows.some(r=>["down-j","down-u"].includes(r.karinClock?.route)),"forged walk down permission");
 }
 console.log(JSON.stringify({proof,walks,forbidden:2,far:true}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true}));
}finally{await b.close();}
