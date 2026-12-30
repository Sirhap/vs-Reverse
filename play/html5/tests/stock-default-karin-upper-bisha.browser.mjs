import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 const missing=process.env.BVN_KARIN_UPPER_MISSING;let blocked=0;
 if(missing)await c.route("**/assets/"+missing,r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const fill=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(...a){if(this.canvas.id==="duel"&&this.fillStyle==="#adfafd"&&this.globalCompositeOperation==="lighter")window.karinObserved.color++;return fill.apply(this,a);};
  const m=window.karinObserved={sounds:[],formats:[],actor:0,ink:0,face:0,attacker:0,screen:0,color:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===192&&image.height===4823){m.actor++;if(this.globalCompositeOperation==="screen")m.screen++;}if(image.width===170&&image.height===120)m.face++;if(image.width===197&&image.height===1773)m.ink++;}return orig.call(this,image,...args);};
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
  w=await wait(w=>w.s?.loading?.phase==="failed","missing signed upper WI");
  assert(blocked>0&&w.s.loading.completed===1);assert(w.s.events.some(e=>e.type==="load-failed"&&e.job.id==="karin"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);assert.equal(await p.evaluate(()=>karinObserved.actor),0);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const ready=()=>wait(idle,"ready");
 if(process.env.BVN_KARIN_UPPER_GRANT==="j"){
  const before=(await ready()).f,start=before.tick;assert(Math.abs(before.p2.x-before.p1.x)>100);
  await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");
  await wait(w=>w.f.karinUpperClock?.frame===668||w.f.karinUpperClock?.frame===669,"remote native WI");await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");
  await wait(w=>w.f.karinUpperClock?.frame===730,"pre-F744");
  await p.keyboard.down("Numpad1");await p.clock.runFor(55);await p.keyboard.up("Numpad1");
  w=await read();assert(w.f.karinUpperClock&&!w.f.karinUpperClock.free);
  w=await wait(w=>w.f.karinUpperClock?.free&&w.f.karinUpperClock.frame>=744,"actual F744 free permit");const grant=w.f;
  await p.keyboard.down("Numpad1");w=await wait(w=>w.f.p2.active==="candidate-j"&&[165,166].includes(w.f.p2.frame),"F744 to native J1");await p.keyboard.up("Numpad1");
  assert.equal(w.f.karinUpperClock,null);await ready();
  const rows=(await trace()).filter(r=>r.tick>=start);
  assert(rows.some(r=>r.karinUpperClock?.free&&r.karinUpperClock.frame>=744));
  assert(rows.some(r=>r.p2.active==="candidate-j"&&r.p2.frame>=165&&r.p2.frame<179));
  assert(rows.every(r=>!(r.contacts??[]).some(h=>h.attacker==="p2")));
  console.log(JSON.stringify({grant:grant.karinUpperClock.frame,nativeJ:true,earlyDenied:true,remoteWhiff:true}));
 }else{
 let rest=(await ready()).f;
 const dir=rest.p1.x<rest.p2.x?"d":"a";
 await p.keyboard.down(dir);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=29,"real melee",8);await p.keyboard.up(dir);await ready();
 // Damage from the real opposing player; start WI before TrainingCtrler's
 // separate HP recovery can fill the deficit.
 await p.keyboard.down("j");w=await wait(w=>w.f.p2.hp===960,"P1 native 40");await p.keyboard.up("j");
 w=await ready();assert.equal(w.f.p2.hp,960);const start=w.f.tick,beforeQi=w.f.p2.qi;
 await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");
 w=await wait(w=>w.f.karinUpperClock?.frame===668||w.f.karinUpperClock?.frame===669,"native WI");
 await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");assert.equal(w.f.p2.qi,beforeQi-100);
 const frozen=(await wait(w=>w.f.karinUpperClock?.casterOnly,"F670 cut")).f;
 await wait(w=>w.f.karinUpperClock?.frame===718,"F718 release");
 const rowsCut=(await trace()).filter(r=>r.tick>=frozen.tick&&r.karinUpperClock?.casterOnly);
 assert.deepEqual([...new Set(rowsCut.map(r=>r.karinUpperClock.frame))],Array.from({length:48},(_,i)=>670+i));
 assert(rowsCut.every(r=>r.world===frozen.world&&r.p1.x===frozen.p1.x&&r.p1.y===frozen.p1.y));
 await wait(w=>w.f.p1.hp===900,"F721 authentic sbs contact");
 await wait(w=>w.f.karinUpperClock?.loops===0&&w.f.karinUpperClock.frame>=736,"first F736 heal recorded");
 const firstHeal=(await trace()).find(r=>r.tick>=start&&r.karinHeal?.loop===0);
 assert.deepEqual(firstHeal?.karinHeal,{frame:736,loop:0,before:960,requested:30,after:990,delta:30});assert.equal(firstHeal.p2.hp,990);
 // Keep no input; all ten loops must actually run and reach idle.
 await wait(w=>idle(w)&&w.f.p1.hp===1000&&w.f.karinUpperClock===null,"tenth loop complete");
 const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2"),
  heals=[...new Map(rows.filter(r=>r.karinHeal).map(r=>[r.karinHeal.loop,r.karinHeal])).values()];
 const proof=await p.evaluate(()=>karinObserved);
 console.log(JSON.stringify({hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hitType]),heals,loops:[...new Set(rows.filter(r=>r.karinUpperClock?.frame===729).map(r=>r.karinUpperClock.loops))],pcm:proof.sounds,draws:proof.actor,screen:proof.screen,color:proof.color,face:proof.face,cut:rowsCut.length}));
 assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hitType]),[["sbs",721,900,5]]);
 assert.deepEqual(heals.map(h=>[h.loop,h.frame,h.requested]),Array.from({length:10},(_,i)=>[i,736,30]));assert(heals.every(h=>h.after===Math.min(1000,h.before+30)&&h.delta===h.after-h.before));
 assert.deepEqual([...new Set(rows.filter(r=>r.karinUpperClock?.frame===729).map(r=>r.karinUpperClock.loops))],Array.from({length:10},(_,i)=>i));
 assert(proof.actor>100&&proof.screen>0&&proof.color>0&&proof.face>0);
 for(const [n,count] of [[13248,1],[33979,1],[17897,1],[21376,10]])assert.equal(proof.sounds.filter(q=>q===n).length,count);
 // A separate WI at real distance has no hit, and may not be canceled before
 // F744. Touch I at the actual all-act grant must consume the signed receipt.
 await wait(w=>idle(w)&&w.f.p2.qi===300,"real Qi");rest=(await ready()).f;
 const away=rest.p2.x>rest.p1.x?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>200,"remote separation");await p.keyboard.up(away);await ready();
 const farStart=(await read()).f.tick;
 await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");await wait(w=>w.f.karinUpperClock?.frame===668||w.f.karinUpperClock?.frame===669,"remote WI");await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");
 await wait(w=>w.f.karinUpperClock?.frame===730,"pre-grant upper");
 await p.keyboard.down("Numpad1");await p.clock.runFor(80);await p.keyboard.up("Numpad1");w=await read();assert(w.f.karinUpperClock&&!w.f.karinUpperClock.free);
 await wait(w=>w.f.karinUpperClock?.free&&w.f.karinUpperClock.frame>=744,"signed F744 grant");
 const cdp=await c.newCDPSession(p),box=await p.locator('#local-duel-controls [data-key="Numpad5"]').boundingBox();assert(box?.width);
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2,id:1}]});
 await wait(w=>w.f.karinNeutralClock?.frame===578||w.f.karinNeutralClock?.frame===579,"F744 to native I");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(w=>w.f.p1.hp===770,"neutral after healing cancel");await ready();
 const far=(await trace()).filter(r=>r.tick>=farStart),fh=far.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2");
 assert.deepEqual(fh.map(h=>[h.id,h.sourceFrame,h.hpAfter]),[["bs",627,770]]);
 assert(far.some(r=>r.karinUpperClock?.free&&r.karinUpperClock.frame>=744));assert(!far.some(r=>r.p2.active==="candidate-j"));
 console.log(JSON.stringify({remoteWhiff:true,earlyJDenied:true,grantedNeutralTouch:true,hits:fh.map(h=>[h.id,h.hpAfter])}));
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 console.log(JSON.stringify({retired:true}));
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
