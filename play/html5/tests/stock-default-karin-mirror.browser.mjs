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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if([[102,1263],[65,483],[252,1270],[108,1024]].some(([w,h])=>image.width===w&&image.height===h))m.actor++;if(image.width===197&&image.height===1773)m.ink++;}return orig.call(this,image,...args);};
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
 async function close(max=60,min=Math.max(25,max-28)){
  await wait(idle,"reset");let f=(await read()).f;
  if(f.p1.y!==570){const k=f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(k);await wait(w=>w.f.p1.y===570,"real P1 roof descent");await p.keyboard.up(k);await wait(idle,"ground rest P1");}f=(await read()).f;
  if(f.p2.y!==570){const k=f.p2.x<500?"ArrowRight":"ArrowLeft";await p.keyboard.down(k);await wait(w=>w.f.p2.y===570,"real P2 roof descent");await p.keyboard.up(k);await wait(idle,"ground rest P2");}f=(await read()).f;
  let gap=Math.abs(f.p2.x-f.p1.x);
  if(gap<=max+16){
   const out=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(out);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>max+25,"physical away");await p.keyboard.up(out);await wait(idle,"out settled");
  }
  f=(await read()).f;const direction=f.p2.x>f.p1.x?-1:1,key=direction===1?"ArrowRight":"ArrowLeft";
  await p.keyboard.down(key);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===direction&&Math.abs(w.f.p2.x-w.f.p1.x)<=max&&Math.abs(w.f.p2.x-w.f.p1.x)>=min,"actual near");await p.keyboard.up(key);await wait(idle,"close settled");
 }
 // Initial right-facing-left Karin teleports across to the other side by original S+J.
 async function teleport(expectedFacing){
  const start=(await read()).f.tick;await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");await wait(w=>w.f.karinClock?.route==="down-j","real down J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");await wait(idle,"down J recovery");
  const rows=(await trace()).filter(r=>r.tick>=start),tele=rows.find(r=>r.karinClock?.frame===302);
  assert(tele&&tele.p2.facing===expectedFacing&&rows.some(r=>r.karinSlow?.left>0));
  assert.deepEqual(rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2").map(h=>h.id),["kj1","kj1","k2"]);
  console.log(JSON.stringify({teleport:expectedFacing,x:tele.p2.x,hit:[20,20,30]}));
 }
 await teleport(1);await close(100);assert.equal((await read()).f.p2.facing,1);
 const begin=(await read()).f.tick;
 await p.keyboard.down("Numpad4");await wait(w=>w.f.karinClock?.route==="u","neutral U");await p.keyboard.up("Numpad4");
 await wait(w=>idle(w)&&!w.f.karinShots?.length,"neutral recovery");let rows=(await trace()).filter(r=>r.tick>=begin),hits=rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2");
 console.log(JSON.stringify({neutral:hits.map(h=>[h.id,h.detachedSymbol,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.sourceQi]),shots:[...new Set(rows.flatMap(r=>(r.karinShots??[]).map(q=>q.sourceFrame)))],frames:[...new Set(rows.map(r=>r.p2.frame))]}));
 assert.deepEqual([...new Set(rows.flatMap(r=>(r.karinShots??[]).map(q=>q.sourceFrame)))],[404,407,410]);assert(hits.some(h=>h.detachedSymbol===169&&h.hitType===4&&h.hpAfter===950));
 // Correct physical orientation after the fire-induced victim movement.
 if((await read()).f.p2.x>(await read()).f.p1.x){await p.keyboard.down("KeyD");await wait(w=>w.f.p1.x-w.f.p2.x>60,"P1 passes to the right");await p.keyboard.up("KeyD");await wait(idle,"new actual side");}
 await close(48);assert.equal((await read()).f.p2.facing,1);let start=(await read()).f.tick;
 await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");await wait(w=>w.f.karinClock?.route==="up-u","upper U");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");
 await wait(w=>idle(w)&&!w.f.karinShots?.length,"upper recovery");rows=(await trace()).filter(r=>r.tick>=start);hits=rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2");
 console.log(JSON.stringify({upper:hits.map(h=>[h.id,h.detachedSymbol,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.sourceQi]),shots:[...new Set(rows.flatMap(r=>(r.karinShots??[]).map(q=>q.sourceFrame)))],frames:[...new Set(rows.map(r=>r.p2.frame))]}));
 assert(rows.some(r=>r.karinShots?.some(q=>q.symbol===68&&q.vy<0)));assert(hits.some(h=>h.detachedSymbol===68&&h.hitType===6&&h.hpAfter===840));
 // Source S+J also mirrors to the target’s right; choose a real forward approach from the left.
 if((await read()).f.p2.x>(await read()).f.p1.x){await p.keyboard.down("KeyD");await wait(w=>w.f.p1.x-w.f.p2.x>100,"place target right");await p.keyboard.up("KeyD");await wait(idle,"mirror direction ready");}
 await close(100);assert.equal((await read()).f.p2.facing,1);await teleport(-1);
 const observed=await p.evaluate(()=>window.karinObserved);
 assert(observed.actor>80&&observed.formats.some(x=>x.join()==="11520,11025,1")&&observed.formats.some(x=>x.join()==="12691,22050,1")&&observed.formats.some(x=>x.join()==="14772,22050,1"));
 console.log(JSON.stringify({actorDraws:observed.actor,originalPCM:observed.formats.filter(x=>[11520,12691,14772,16807].includes(x[0]))}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true}));
}finally{await b.close();}
