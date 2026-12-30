import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 const missing=process.env.BVN_KARIN_NEUTRAL_MISSING;let blocked=0;
 if(missing)await c.route("**/assets/"+missing,r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.karinObserved={sounds:[],formats:[],actor:0,ink:0,face:0,attacker:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===113&&image.height===896){m.actor++;if(this.globalCompositeOperation==="lighten")m.attacker++;}if(image.width===170&&image.height===120)m.face++;if(image.width===197&&image.height===1773)m.ink++;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label,stepMs=22){for(let i=0;i<650;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(stepMs);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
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
  w=await wait(w=>w.s?.loading?.phase==="failed","missing signed neutral I");
  assert(blocked>0&&w.s.loading.completed===1);assert(w.s.events.some(e=>e.type==="load-failed"&&e.job.id==="karin"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);assert.equal(await p.evaluate(()=>karinObserved.actor),0);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze&&w.f.p1.hp===1000;
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const ready=()=>wait(idle,"ready");
 const initial=(await ready()).f;assert.equal(initial.p2.qi,300);assert(Math.abs(initial.p2.x-initial.p1.x)>100);
 await p.keyboard.down("Numpad5");w=await wait(w=>w.f.karinNeutralClock?.frame===578||w.f.karinNeutralClock?.frame===579,"native I");await p.keyboard.up("Numpad5");
 assert.equal(w.f.p2.qi,200);
 w=await wait(w=>w.f.karinNeutralClock?.casterOnly,"F580 cut-in");const freeze=w.f;
 await p.keyboard.down("d");await wait(w=>w.f.karinNeutralClock?.casterOnly&&w.f.karinNeutralClock.frame>=610,"caster-only 610");await p.keyboard.up("d");
 w=await wait(w=>w.f.karinNeutralClock?.frame===623,"end cut-in");
 const rowsCut=(await trace()).filter(r=>r.tick>=freeze.tick&&r.karinNeutralClock?.casterOnly);
 assert(rowsCut.length>0&&rowsCut.every(r=>r.p1.x===freeze.p1.x&&r.p1.y===freeze.p1.y&&r.p1.hp===1000&&r.world===freeze.world));
 const endCut=(await trace()).find(r=>r.tick>=freeze.tick&&r.karinNeutralClock?.frame===623);assert.equal(endCut.world,freeze.world);assert.deepEqual([...new Set(rowsCut.map(r=>r.karinNeutralClock.frame))],Array.from({length:43},(_,i)=>580+i));
 await wait(w=>w.f.p1.hp===770,"actual detached Type5 hit");
 await ready();
 const rows=(await trace()).filter(r=>r.tick>=initial.tick),hits=rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2");
 const spawned=rows.find(r=>r.karinNeutralShots?.length),proof=await p.evaluate(()=>karinObserved);
 console.log(JSON.stringify({hits:hits.map(h=>[h.id,h.sourceFrame,h.detachedSymbol,h.hpBefore,h.hpAfter,h.hitType]),spawn:spawned.karinNeutralShots,frame:spawned.p2.frame,pcm:proof.sounds,draws:proof.actor,cut:rowsCut.length,worlds:[freeze.world,w.f.world],effects:[...new Set(rows.flatMap(r=>r.karinGround?.effects??[]).map(q=>q.source))]}));
 assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.detachedSymbol,h.hpAfter,h.hitType]),[["bs",627,230,770,5]]);
 assert.equal(spawned.karinNeutralShots[0].x,spawned.p1.x);assert(Math.abs(spawned.karinNeutralShots[0].y-spawned.p1.y+8.7)<1e-7);
 assert(rows.some(r=>r.karinGround?.effects.some(q=>q.source===679)));
 assert(proof.actor>10&&proof.face>0&&proof.attacker>0);
 for(const n of [13248,31805,15866])assert.equal(proof.sounds.filter(q=>q===n).length,1);
 assert.deepEqual([...new Set(rows.filter(r=>r.karinNeutralClock).map(r=>r.karinNeutralClock.frame))],Array.from({length:75},(_,i)=>578+i));
 // True remote chain grant, followed by a touch I and a moving target.
 let rest=(await ready()).f;await wait(w=>idle(w)&&w.f.p2.qi===300,"real Qi restored");rest=(await read()).f;
 const away=rest.p2.x>rest.p1.x?"ArrowRight":"ArrowLeft";
 if(Math.abs(rest.p2.x-rest.p1.x)<180){await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>200,"remote separation");await p.keyboard.up(away);await ready();}
 const cancelStart=(await read()).f.tick;
 await p.keyboard.down("Numpad1");w=await wait(w=>w.f.p2.frame>=226&&w.f.p2.frame<234,"native J3 grant");await p.keyboard.up("Numpad1");
 const cdp=await c.newCDPSession(p),box=await p.locator('#local-duel-controls [data-key="Numpad5"]').boundingBox();assert(box?.width);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}]});
 await wait(w=>w.f.karinNeutralClock?.frame===578||w.f.karinNeutralClock?.frame===579,"true J3 to I");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(w=>w.f.karinNeutralClock?.frame===623,"second cut-in ended");
 await p.keyboard.down("k");await p.keyboard.down("d");await wait(w=>w.f.p1.y<560,"real jump away");await p.keyboard.up("k");
 await wait(w=>w.f.karinNeutralClock?.frame>=641&&!w.f.karinNeutralShots?.length,"child retired");await p.keyboard.up("d");await ready();
 const after=(await trace()).filter(r=>r.tick>=cancelStart),shots=after.filter(r=>r.karinNeutralShots?.length),h2=after.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2"&&h.detachedSymbol===230);
 console.log(JSON.stringify({cancel:true,hits:h2.map(h=>[h.id,h.hpAfter]),trajectory:shots.filter(r=>r.worldRan).map(r=>[r.p2.frame,r.karinNeutralShots[0].frame,r.karinNeutralShots[0].x,r.karinNeutralShots[0].y,r.p1.x,r.p1.y,r.p1.frame,r.p1.active,r.p1.cachedBodyFrame])}));
 assert(shots.length>0&&shots.every(r=>r.karinNeutralShots[0].x===shots[0].karinNeutralShots[0].x&&r.karinNeutralShots[0].y===shots[0].karinNeutralShots[0].y));
 assert(shots.some(r=>r.p1.y!==shots[0].p1.y));
 assert.deepEqual(h2.map(h=>[h.id,h.hpAfter,h.hitType]),[["bs",770,5]]);assert(shots.some(r=>r.p1.frame>=54&&r.p1.frame<=78&&r.p1.cachedBodyFrame===r.p1.frame));
 // A third cast through the original J4 grant sees the true defender
 // state during the detached active rows, not an invented target.
 await wait(w=>idle(w)&&w.f.p2.qi===300,"full Qi");rest=(await read()).f;
 if(rest.p1.y!==570){const k=rest.p1.x<500?"d":"a";await p.keyboard.down(k);await wait(w=>w.f.p1.y===570,"real P1 roof descent");await p.keyboard.up(k);await ready();}
 rest=(await read()).f;if(rest.p2.y!==570){const k=rest.p2.x<500?"ArrowRight":"ArrowLeft";await p.keyboard.down(k);await wait(w=>w.f.p2.y===570,"real P2 roof descent");await p.keyboard.up(k);await ready();}
 rest=(await read()).f;assert.equal(rest.p1.y,570);assert.equal(rest.p2.y,570);
 const close=rest.p2.x>rest.p1.x?"ArrowLeft":"ArrowRight";
 await p.keyboard.down(close);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=30,"real close");await p.keyboard.up(close);await ready();
 const thirdStart=(await read()).f.tick;await p.keyboard.down("Numpad1");
 await wait(w=>w.f.p2.frame>=257&&w.f.p2.frame<263,"true J4 grant");await p.keyboard.up("Numpad1");
 await p.keyboard.down("Numpad5");await wait(w=>w.f.karinNeutralClock?.frame===578||w.f.karinNeutralClock?.frame===579,"true J4 to I");await p.keyboard.up("Numpad5");
 await wait(w=>w.f.karinNeutralClock?.frame>=641&&!w.f.karinNeutralShots?.length,"third child retired");await ready();
 const third=(await trace()).filter(r=>r.tick>=thirdStart),thirdHits=third.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2");
 const thirdShots=third.filter(r=>r.karinNeutralShots?.length);
 console.log(JSON.stringify({thirdHits:thirdHits.map(h=>[h.id,h.hpAfter,h.hitType]),thirdShots:thirdShots.filter(r=>r.worldRan).map(r=>[r.karinNeutralShots[0].frame,r.karinNeutralShots[0].x,r.karinNeutralShots[0].y,r.p1.x,r.p1.y,r.p1.active,r.p1.frame,r.p1.cachedBodyFrame,r.p1.canBeHit,r.p1.isAllowBeHit,r.p1.hitGap])}));
 assert(thirdShots.length>0);assert.deepEqual(thirdHits.map(h=>[h.id,h.hpAfter]),[["k1",980],["k2",950],["k3",880],["k4",790]]);
 // Signed source Ichigo #642 F790–851 never carries BDMN (see
 // verify-stock-ichigo-jump-body.py). This is an actual no-target result,
 // not a guessed generic body or an assertion that the markers missed on X/Y.
 const activeRows=thirdShots.filter(r=>r.worldRan&&[3,4,5].includes(r.karinNeutralShots[0].frame));
 assert.deepEqual([...new Set(activeRows.map(r=>r.karinNeutralShots[0].frame))],[3,4,5]);
 assert(activeRows.every(r=>r.p1.active==="zhao3-fly"&&r.p1.frame>=790&&r.p1.frame<=851&&r.p1.cachedBodyFrame===r.p1.frame&&r.p1.canBeHit&&r.p1.isAllowBeHit&&r.p1.hitGap===0));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 console.log(JSON.stringify({retired:true}));
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
