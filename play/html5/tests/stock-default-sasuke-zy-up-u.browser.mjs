import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const reverse=process.env.BVN_ZY_UPU_REVERSE==="1",grant=Number(process.env.BVN_ZY_UPU_CANCEL??0),missing=process.env.BVN_ZY_UPU_MISSING,parts={manifest:"stock-sasuke-zy-upu/manifest.json",atlas:"stock-sasuke-zy-upu/actor.png",heavy:"stock-heavy-hit-effects/heavy-hit.png"};

if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.zyObserved={sounds:[],formats:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===195&&image.height===778)m.actor++;if(image.width===197&&image.height===1773)m.ink++;}return orig.call(this,image,...args);};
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
 await tap(455,145);await wait(w=>w.s.seats[1].slot===5,"P2 Cursed Sasuke focus");
 if(!(await read()).s.seats[1].frame)await tap(455,145);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","sasuke_zy"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Cursed Sasuke chain admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="sasuke_zy"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.zyObserved);assert.equal(paints.actor,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 await wait(idle,"initial rest");const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 if(reverse){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<80,"near crossing");await p.keyboard.up("ArrowLeft");await wait(idle,"rest before cross");await p.keyboard.down("d");await p.keyboard.down("k");await wait(w=>w.f.p1.x>w.f.p2.x+50,"actual players cross");await p.keyboard.up("d");await p.keyboard.up("k");await wait(w=>idle(w)&&w.f.p1.y===570,"ground reverse rest");}
 const toward=reverse?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(toward);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<=(grant?31:160),"real close");await p.keyboard.up(toward);await wait(idle,"close settled");
 const start=(await read()).f.tick,cdp=await c.newCDPSession(p),box=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox(),up=await p.locator('#local-duel-controls [data-key="ArrowUp"]').boundingBox();assert(box?.width&&up?.width);
 const touchDown=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:box.x+box.width/2,y:box.y+box.height/2},{id:8,x:up.x+up.width/2,y:up.y+up.height/2}]}),touchUp=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 if(grant===230){await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="zy-up-j","native WJ source");await p.keyboard.up("ArrowUp");await p.keyboard.up("Numpad1");await wait(w=>w.f.p2.frame>=230&&w.f.p2.frame<239,"WJ→WU grant");}
 if(grant===193){for(const [start,end,grantEnd] of [[132,139,144],[150,160,167],[181,193,201]]){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=start&&w.f.p2.frame<end,"native J chain startup");await p.keyboard.up("Numpad1");await wait(w=>w.f.p2.frame>=end&&w.f.p2.frame<grantEnd,"native J chain grant");}}
 const grantTick=(await read()).f.tick;
 if(reverse)await touchDown();else{await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");}
 const direct=await wait(w=>w.f.p2.active==="zy-up-u","native upper U producer");if(grant)assert(direct.f.tick-grantTick<8,"direct grant without idle");if(reverse)await touchUp();else{await p.keyboard.up("ArrowUp");await p.keyboard.up("Numpad4");}
 const launch=await wait(w=>w.f.p2.zyUpUChildren?.length,"actual detached F430 #764");assert.equal(launch.f.p2.zyUpUChildren[0].symbol,764);
 await wait(w=>idle(w)&&!w.f.p2.zyUpUChildren?.length&&w.f.p1.hp===1000,"actual projectile disposal + training recover");
 const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2"),shotHits=hits.filter(h=>h.detachedSymbol===764);
 assert(shotHits.length===(grant===230?0:1)&&shotHits.every(h=>h.hitVO.power===100&&h.hitType===6&&h.hurtVelocity.x===(reverse?-8:8)&&h.hurtVelocity.y===-13));assert(rows.some(r=>r.p2.zyUpUChildren?.some(q=>q.id===launch.f.p2.zyUpUChildren[0].id)));
 const proof=await p.evaluate(()=>window.zyObserved);assert(proof.actor>10&&proof.formats.some(x=>x.join()==="8064,44100,1")&&proof.formats.some(x=>x.join()==="8261,22050,2"));
 console.log(JSON.stringify({reverse,grant,launch:launch.f.p2.zyUpUChildren[0],hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.detachedSymbol,h.sourceQi]),actorAndBullet:proof.actor,pcm:proof.sounds}));
 if(process.env.BVN_ZY_UPU_AIR_MISS==="1"){
 // Native target snapshot is not a directed projectile: a distant grounded target still receives the child; an airborne target above the rectangle is a true miss.
 await p.keyboard.down("k");await wait(w=>w.f.p1.y<530,"target actually airborne");await p.keyboard.up("k");await p.keyboard.down("k");await wait(w=>w.f.p1.y<475,"native second jump");await p.keyboard.up("k");
 const far=(await read()).f.tick;await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="zy-up-u","remote snapshot startup");await p.keyboard.up("ArrowUp");await p.keyboard.up("Numpad4");
 await wait(w=>w.f.p2.zyUpUChildren?.length,"remote snapshot child");await p.keyboard.down("k");await p.clock.runFor(70);await p.keyboard.up("k");
 await wait(w=>idle(w)&&!w.f.p2.zyUpUChildren?.length,"child disposal");
 const misses=(await trace()).filter(r=>r.tick>far);assert(misses.some(r=>r.p2.zyUpUChildren?.length));assert(!misses.some(r=>r.contacts?.length));console.log("air target misses");
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }
}finally{await b.close();}
