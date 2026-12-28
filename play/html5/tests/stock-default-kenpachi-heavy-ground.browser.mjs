import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_KENPACHI_GROUND_MISSING,parts={manifest:"stock-kenpachi-down-j/manifest.json",atlas:"stock-kenpachi-down-j/actor.png",voice:"stock-kenpachi-down-j/sound-186.wav",fire:"stock-rukia-fire/manifest.json",neutral:"stock-kenpachi-u/manifest.json"};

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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===206&&image.height===1299)m.actor++;if(image.width===203&&image.height===949)m.ink++;}return orig.call(this,image,...args);};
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
 await tap(40,198);await wait(w=>w.s.seats[1].slot===10,"P2 Kenpachi focus");
 if(!(await read()).s.seats[1].frame)await tap(40,198);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","kenpachi"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Kenpachi asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="kenpachi"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.chadObserved);assert.equal(paints.actor,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 await wait(idle,"initial rest");const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<=31,"real close");await p.keyboard.up("ArrowLeft");await wait(idle,"close settled");
 const initial=(await read()).f,start=initial.tick,cdp=await c.newCDPSession(p);
 const keybox=async k=>{const x=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(x?.width,k);return x;};
 const touch=(id,b)=>({id,x:b.x+b.width/2,y:b.y+b.height/2});
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[touch(7,await keybox("ArrowDown")),touch(8,await keybox("Numpad1"))]});
 await wait(w=>w.f.p2.frame>=210&&w.f.p2.frame<216,"true S+J start");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 await wait(w=>idle(w)&&w.f.p1.hp===1000,"down-J real recovery");let rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2");
 console.log("down-j",JSON.stringify({hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),frames:[...new Set(rows.map(r=>r.p1.frame))],fx:rows.flatMap(r=>r.kenpachiHeavy?.effects??[]).map(x=>x.source).slice(0,30)}));
 assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["kj11",1000,960],["kj11",960,920],["kj1",920,860]]);
 assert.deepEqual(hits.map(h=>h.sourceFrame),[217,221,225]);
 assert(rows.some(r=>r.kenpachiHeavy?.effects.some(x=>x.source===825))&&rows.some(r=>r.kenpachiHeavy?.attached?.tinted)&&rows.some(r=>r.kenpachiHeavy?.flashes.some(x=>x.color===0)));
 const away=(await read()).f.p2.x>(await read()).f.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(away);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>220,"reverse away");await p.keyboard.up(away);await wait(idle,"far");
 const miss=(await read()).f.tick;await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=210&&w.f.p2.frame<216,"reverse S+J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");await wait(idle,"empty");assert(!(await trace()).filter(r=>r.tick>=miss).some(r=>r.contacts?.length));
 let near=(await read()).f,dir=near.p2.x>near.p1.x?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<=31&&w.f.p2.pose==="walk","U close");await p.keyboard.up(dir);await wait(idle,"near settled");near=(await read()).f;
 await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.frame>=333&&w.f.p2.frame<338,"neutral U");await p.keyboard.up("Numpad4");await wait(w=>idle(w)&&w.f.p1.hp===1000,"U recovery");
 rows=(await trace()).filter(r=>r.tick>=near.tick);hits=rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2");console.log("u",JSON.stringify({hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter]),frames:[...new Set(rows.map(r=>r.p1.frame))],steel:rows.filter(r=>r.p2.kenpachiGround?.steel).length,fx:rows.flatMap(r=>r.kenpachiHeavy?.effects??[]).map(x=>x.source).slice(0,30)}));assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["zh1",1000,880]]);assert(rows.some(r=>r.p2.frame===338&&r.p2.kenpachiGround.steel)&&rows.some(r=>r.p2.frame===348&&!r.p2.kenpachiGround.steel));
 assert(rows.some(r=>r.kenpachiHeavy?.effects.some(x=>x.source===679)));
 const proof=await p.evaluate(()=>window.chadObserved),finalQi=rows.find(r=>r.contacts?.some(h=>h.id==="zh1")).p2.qi;
 assert(proof.formats.some(x=>x.join()==="51350,22050,1")&&proof.formats.some(x=>x.join()==="8625,11025,1")&&proof.formats.some(x=>x.join()==="11466,11025,1"));console.log("media",JSON.stringify(proof));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({draws:[proof.actor,proof.ink],formats:proof.formats,qi:[initial.p2.qi,finalQi],touch:true,fire:true,neutral:true,retired:true}));
 }
}finally{await b.close();}
