import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {readStockFirstJFrame} from "../core/stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "../core/stock-second-j.mjs";
import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_SASUKE_MISSING,parts={manifest:"stock-sasuke-air-j/manifest.json",atlas:"stock-sasuke-air-j/air-j.png",fullClip:"stock-sasuke-air-j/sound-53.wav",swing:"stock-sasuke-first-j/sound-50.wav"};
 const reverse=process.env.BVN_SASUKE_REVERSED==="1",counter=false,walking=false;
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.sasukeObserved={sounds:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(image.width===59&&image.height===1110&&this.canvas.id==="duel")m.actor++;if(image.width===67&&image.height===556&&this.canvas.id==="duel")m.airJ=(m.airJ??0)+1;if(this.canvas.id==="duel"&&this.globalCompositeOperation==="hard-light")m.impact=(m.impact??0)+1;if(image.width===102&&image.height===64&&this.canvas.width===110)m.portrait=true;return orig.call(this,image,...a);};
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
 await tap(620,125);await wait(w=>w.s.seats[1].slot===7,"P2 Sasuke focus");
 if(!(await read()).s.seats[1].frame)await tap(620,125);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","sasuke"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Sasuke asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="sasuke"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.sasukeObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(8064));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"six source packages");
 assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","sasuke","kon","garra","xianshi",null]);
 w=await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"original training");assert.equal(w.f.p2.id,"sasuke");assert.equal(w.f.p2.frame,1);
 assert(await p.locator('#local-duel-controls [data-key="Numpad3"]').isHidden());assert.equal(await p.evaluate(()=>bvnStockTrainingFightEvidence.groundDash),undefined);
 const cdp=await c.newCDPSession(p),touchDown=async(key)=>{
  const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});
 };
 const touchUp=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 // At original standing gap, face toward the rival and press J through the F169 grant.
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<38,"approach original J1 range");await p.keyboard.up("ArrowLeft");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p2.facing===-1&&w.f.p1.facing===1,"near standing");
 if(reverse){ // Physically move P1 over stationary Sasuke, then approach in reverse.
  await p.keyboard.down("d");await p.keyboard.down("k");
  await wait(w=>w.f.p1.x>w.f.p2.x+45,"reverse cross");await p.keyboard.up("d");await p.keyboard.up("k");
  await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.facing===1&&w.f.p1.x>w.f.p2.x+20,"reverse land");
  if((await read()).f.p1.x-(await read()).f.p2.x>37){await p.keyboard.down("ArrowRight");await wait(w=>w.f.p1.x-w.f.p2.x<38&&w.f.p1.x>w.f.p2.x+10,"reverse J range");await p.keyboard.up("ArrowRight");}
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===1&&w.f.p1.x-w.f.p2.x>15&&w.f.p1.x-w.f.p2.x<40,"reverse near");
 }
 // Both fighters actually jump. Verify source attack against true airborne body.
 await p.keyboard.down("k");await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<558&&w.f.p2.y>520&&w.f.p1.y<558,"two actual jump launches");await p.keyboard.up("Numpad2");await p.keyboard.up("k");
 if(reverse){await touchDown("Numpad1");}else await p.keyboard.down("Numpad1");
 await wait(w=>w.f.p2.active==="sasuke-air-j","source airborne J entry");
 if(reverse)await touchUp();else await p.keyboard.up("Numpad1");
 await wait(w=>w.f.p2.frame===91||w.f.p2.frame===92,"source second airborne marker");
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","actual source hurt and landing");
 const d=await p.evaluate(()=>({rows:bvnStockTrainingFightEvidence.rows,hud:bvnStockTrainingFightEvidence.hud,obs:window.sasukeObserved}));
 const contacts=d.rows.flatMap(r=>r.contacts??[]);
 console.log(JSON.stringify({reverse,contacts,source:d.rows.filter(r=>r.p2.active==="sasuke-air-j").map(r=>[r.tick,r.p2.frame,r.p2.sasukeAirJSource,r.p2.x,r.p2.y,r.p1.x,r.p1.y,r.p1.hp]),victim:[...new Set(d.rows.map(r=>r.p1.frame))],obs:d.obs}));
 assert(d.obs.airJ>0&&d.obs.sounds.includes(11520)&&d.obs.sounds.includes(5286)&&d.obs.sounds.includes(16128));
 assert.equal(contacts.length,1);const hit=contacts[0];assert.equal(hit.id,"tk");assert([89,90].includes(hit.sourceFrame));assert.equal(hit.hpAfter,960);assert.equal(hit.hitVO.hurtType,0);assert.equal(hit.hurtVelocity.x,reverse?3:-3);assert.equal(hit.hurtVelocity.y,3);
 const at=d.rows.findIndex(r=>r.contacts?.some(c=>c.id==="tk"));assert(at>0);const target=d.rows[at-1].p1;assert(target.pose==="jump"&&target.y<570&&target.frame>=54&&target.frame<=78);
 const marker={x:(-11-703)/20,y:(-454-1046*65582/65536)/20,width:63578*1319/65536/20,height:47533*810*65582/65536**2/20};
 const overlap=stockSecondJIntersection(stockSecondJWorldRect(marker,d.rows[at].p2),stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,d.rows[at].p1));
 assert.deepEqual(overlap,hit.hitRect);
 assert(d.rows.some(r=>r.p2.active==="sasuke-air-j"&&r.p2.sasukeAirJSource.gravity&&r.p2.sasukeAirJSource.airHitTimes===0&&r.p2.sasukeAirJSource.jumpTimes===0));
 assert(d.rows.some(r=>r.p2.frame===93&&r.p2.sasukeAirJSource.airSkill));
 assert(d.rows.some(r=>r.p2.frame===73||r.p2.frame===74));
 await p.keyboard.down(reverse?"ArrowLeft":"ArrowRight");await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>330,"far standing");await p.keyboard.up(reverse?"ArrowLeft":"ArrowRight");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===(reverse?1:-1),"far source-facing idle");
 const tick=(await read()).f.tick;await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<520,"far real jump");await p.keyboard.up("Numpad2");
 await p.keyboard.down("Numpad1");const start=(await wait(w=>w.f.p2.active==="sasuke-air-j","far air J")).f.p2;await p.keyboard.up("Numpad1");
 const airMove=reverse?"ArrowRight":"ArrowLeft";await p.keyboard.down(airMove);const translated=(await wait(w=>w.f.p2.frame===88&&w.f.p2.active==="sasuke-air-j","source air movement")).f.p2;await p.keyboard.up(airMove);
 assert((translated.x-start.x)*(reverse?1:-1)>8&&translated.facing===start.facing);
 await wait(w=>w.f.p2.active==="move"&&w.f.p2.pose==="jump"&&w.f.p2.sasukeAirJSpent,"source returned to air, one charge used");
 await p.keyboard.down("Numpad1");await p.clock.runFor(100);await p.keyboard.up("Numpad1");
 await wait(w=>w.f.p2.pose==="idle","far landing");
 const far=await p.evaluate(tick=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>tick),tick),entries=far.filter((r,i)=>r.p2.active==="sasuke-air-j"&&far[i-1]?.p2.active!=="sasuke-air-j");
 assert.equal(entries.length,1);assert(!far.some(r=>r.contacts?.length));assert.equal(far.at(-1).p2.sasukeAirJSpent,false);
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert(await p.locator("#local-duel-controls [data-key=ArrowUp]").evaluate(e=>e.hidden));
 await p.clock.runFor(3500);assert.equal((await read()).f.tick,exited.f.tick);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({fighter:"sasuke",source:548,frames:[...new Set(d.rows.map(r=>r.p2.frame))],contacts:d.rows.flatMap(r=>r.contacts),paint:d.obs.airJ,impact:d.obs.impact,voices:d.obs.sounds,portrait:true,title:true}));
 }
}finally{await b.close();}
