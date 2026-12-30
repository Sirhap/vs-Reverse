import {recordDidalaInputs,saveDidalaFailure,startDidalaContext} from "./helpers/didala-evidence.mjs";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname)&&!url.search&&!url.hash);
const evidence=process.env.BVN_EVIDENCE_DIR,requests=[];
const {browser,context:c}=await startDidalaContext(
 ()=>chromium.launch({executablePath:process.env.CHROMIUM_PATH}),
 {viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}
);
let page;
try{
 if(evidence)console.log("creating page");
 const p=await c.newPage();
 if(evidence){
  page=p;
  p.on("crash",()=>{
   console.error("Chrome renderer crashed");
   void browser.close().catch(console.error);
  });
  await recordDidalaInputs(p);
  p.on("requestfailed",r=>requests.push([r.url(),r.failure()?.errorText]));
  p.on("response",r=>{if(r.status()>=400)requests.push([r.url(),r.status()]);});
 }
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(external.push(r.request().url()),r.abort()));
 const missing=process.env.BVN_DIDALA_GROUND_MISSING;let blocked=0;
 if(missing)await c.route("**/assets/"+missing,async r=>{if(missing.startsWith("stock-naruto-replacement/")){const job=await p.evaluate(()=>window.bvnCharacterSelectEvidence?.loading?.activeJob??null);if(job?.id!=="didala"||job?.seat!==2)return r.continue();}blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.didalaObserved={ichigoGuard:0,fireGuard:0,throw1:0,throw2:0,airU:0,airJ:0,skill:0,chain:0,j1:0,heavy:0,direction:0,shadow:0,type6:0,reactions:0,bishaAtlas:0,upperAtlas:0,superAtlas:0,superFlash:0,bishaFace:0,bishaBanner:0,bishaFlash:0,hit662:0,fire825:0,fire73:0,replacementPaint:0,garraActor:0,garraChild:0,pcm:[]};
  const draw=CanvasRenderingContext2D.prototype.drawImage,play=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"){
   if(im.width===64&&im.height===119)m.ichigoGuard++;
   if(im.width===939&&im.height===423)m.fireGuard++;
   if(im.width===102&&im.height===506)m.airJ++;
   if(im.width===102&&im.height===984)m.airU++;
   if(im.width===102&&im.height===405)m.throw1++;
   if(im.width===306&&im.height===5194)m.throw2++;
   if(im.width===302&&im.height===4441)m.skill++;
   if(im.width===102&&im.height===1415)m.chain++;if(im.width===327&&im.height===4743)m.direction++;if(im.width===768&&im.height===512&&this.globalAlpha<1)m.shadow++;
   if(im.width===102&&im.height===304)m.j1++;
   if(im.width===102&&im.height===4647)m.reactions++;
   if(this.globalCompositeOperation==="lighter"&&im.width===197&&im.height===1773)m.heavy++;
   if(im.width===3963&&im.height===602)m.bishaAtlas++;
   if(im.width===4057&&im.height===602)m.upperAtlas++;
   if(im.width===4025&&im.height===3684)m.superAtlas++;
   if(im.width===941&&im.height===1166)m.superFlash++;
   if(im.width===992&&im.height===132)m.replacementPaint++;
   if(im.width===62&&im.height===1513)m.garraActor++;
   if(im.width===108&&im.height===802)m.garraChild++;
   if(im.width===169&&im.height===120)m.bishaFace++;
   if(im.width===800&&im.height===669)m.bishaBanner++;
   if(im.width===738&&im.height===424)m.bishaFlash++;
   if(this.globalCompositeOperation==="lighter"){
    if(im.width===59&&im.height===184)m.hit662++;
    if(im.width===209&&im.height===1773)m.fire825++;
    if(im.width===78&&im.height===1235)m.fire73++;
   }
  }return draw.apply(this,[im,...a]);};
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.pcm.push([this.buffer.sampleRate,this.buffer.numberOfChannels,this.buffer.length]);return play.apply(this,a);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(pred,label,max=450){if(evidence)console.log("waiting",label);for(let i=0;i<max;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(pred(w))return w;await p.clock.runFor(22);await sleep(2);}throw Error(label+" "+JSON.stringify(await read()));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);},mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 if(evidence)console.log("opening",url.href);
 const start=Date.UTC(2026,0,1);await p.clock.install({time:start});await p.clock.pauseAt(start+1000);await p.goto(url.href);
 // Allow actual signed-module downloads to finish before spending the virtual title clock.
 await p.waitForLoadState("networkidle",{timeout:90000});
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"update");await mid(w.t.boot.button);
 const generation=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Ichigo");
 await tap(455,217);await wait(w=>w.s.seats[1].slot===15,"original Didala 15");if(!(await read()).s.seats[1].frame)await tap(455,217);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","didala"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","city");await p.clock.runFor(900);await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  w=await wait(w=>w.s?.loading?.phase==="failed","cold missing source",1200);assert(blocked>0&&w.s.loading.completed===1);assert(w.s.events.some(e=>e.type==="load-failed"&&e.job.id==="didala"&&e.job.seat===2));await p.clock.runFor(3500);assert(!(await read()).admitted);assert.equal((await p.evaluate(()=>didalaObserved)).chain,0);console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
  w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"six signed jobs",1200);assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","didala","kon","garra","xianshi",null]);
  assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"didala",url:"assets/bgm/naruto.mp3",rate:.7});
  w=await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"true battle");assert.equal(w.f.p2.id,"didala");
  if(evidence)console.log("route",process.env.BVN_DIDALA_GROUND_ROUTE??"left");
  if(process.env.BVN_DIDALA_GROUND_ROUTE==="touch"){
   const {exerciseDidalaTouch}=await import("./helpers/didala-touch.mjs");
   await exerciseDidalaTouch({p,c});
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="air-u"){
   const {exerciseDidalaAirU}=await import("./helpers/didala-air-u.mjs");
   await exerciseDidalaAirU({p,c});
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="jump"){
   const {exerciseDidalaJump}=await import("./helpers/didala-jump.mjs");
   await exerciseDidalaJump({p,c});
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="air-dash"){
   const {exerciseDidalaAirDash}=await import("./helpers/didala-air-dash.mjs");
   await exerciseDidalaAirDash({p,c});
  }else if(["guard-opponent-j","guard-opponent-rear","guard-opponent-si","guard-opponent-bomb"].includes(process.env.BVN_DIDALA_GROUND_ROUTE)){
   const {exerciseDidalaOpponentGuard}=await import("./helpers/didala-opponent-guard.mjs");
   await exerciseDidalaOpponentGuard(p,process.env.BVN_DIDALA_GROUND_ROUTE);
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="dash-energy-brake"){
   const {exerciseDidalaDashEnergyBrake}=await import("./helpers/didala-dash-energy-brake.mjs");
   await exerciseDidalaDashEnergyBrake(p);
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="guard-roof-drop"){
   const {exerciseDidalaGuardRoofDrop}=await import("./helpers/didala-guard-roof-drop.mjs");
   await exerciseDidalaGuardRoofDrop(p);
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="guard"){
   const {exerciseDidalaGuard}=await import("./helpers/didala-guard.mjs");
   await exerciseDidalaGuard({p,c});
  }else if(["throws","throws-keyboard"].includes(process.env.BVN_DIDALA_GROUND_ROUTE)){
   const {exerciseDidalaThrows}=await import("./helpers/didala-throws.mjs");
   await exerciseDidalaThrows({p,c,keyboard:process.env.BVN_DIDALA_GROUND_ROUTE==="throws-keyboard"});
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="air-j"){
   const {exerciseDidalaAir}=await import("./helpers/didala-air.mjs");
   await exerciseDidalaAir(p);
  }else if(["bomb","up-u"].includes(process.env.BVN_DIDALA_GROUND_ROUTE)){
   const {exerciseDidalaBomb}=await import("./helpers/didala-bomb.mjs");
   await exerciseDidalaBomb(p,process.env.BVN_DIDALA_GROUND_ROUTE==="up-u");
  }else if(["replacement-energy","replacement-qi","replacement-overdraw"].includes(process.env.BVN_DIDALA_GROUND_ROUTE)){
   const {exerciseDidalaReplacementBounds}=await import("./helpers/didala-replacement-bounds.mjs");
   await exerciseDidalaReplacementBounds(p,process.env.BVN_DIDALA_GROUND_ROUTE.split("-").at(-1));
  }else if(["replacement","replacement-reverse","assist","assist-held"].includes(process.env.BVN_DIDALA_GROUND_ROUTE)){
   const {proveSasukeReplacement,proveSasukeAssist,proveSasukeAssistHeld}=await import("./stock-sasuke-o-proof.mjs");
   const route=process.env.BVN_DIDALA_GROUND_ROUTE,observe=()=>({...didalaObserved,sounds:didalaObserved.pcm.map(x=>x[2]),formats:didalaObserved.pcm.map(x=>[x[2],x[0],x[1]])});
   if(route==="assist")await proveSasukeAssist(p,c,read,wait,{guardFrame:886,guardActive:"didala-guard",observe});
   else if(route==="assist-held")await proveSasukeAssistHeld(p,read,wait,{startFrame:127,requireContact:false});
   else await proveSasukeReplacement(p,c,read,wait,{observe,reverse:route==="replacement-reverse"});
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="absent-special-labels"){
   const {exerciseDidalaAbsentSpecialLabels}=await import("./helpers/didala-absent-special-labels.mjs");
   await exerciseDidalaAbsentSpecialLabels(p);
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="bisha-grant-boundaries"){
   const {exerciseDidalaBishaGrantBoundaries}=await import("./helpers/didala-bisha-grant-boundaries.mjs");
   await exerciseDidalaBishaGrantBoundaries({p,c});
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="bisha-grants"){
   const {exerciseDidalaBishaGrants}=await import("./helpers/didala-bisha-grants.mjs");
   await exerciseDidalaBishaGrants({p,c});
  }else if(["super-bisha","super-bisha-boundary"].includes(process.env.BVN_DIDALA_GROUND_ROUTE)){
   const {exerciseDidalaSuper}=await import("./helpers/didala-super-bisha.mjs");
   await exerciseDidalaSuper({p,c,boundaries:process.env.BVN_DIDALA_GROUND_ROUTE==="super-bisha-boundary"});
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="upper-bisha"){
   const {exerciseDidalaUpper}=await import("./helpers/didala-upper-bisha.mjs");
   await exerciseDidalaUpper({p,c});
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="bisha"){
   const {exerciseDidalaBisha}=await import("./helpers/didala-bisha.mjs");
   await exerciseDidalaBisha({p,c});
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="down-u"){
   const {exerciseDidalaDownU}=await import("./helpers/didala-down-u.mjs");
   await exerciseDidalaDownU(p);
  }else if(process.env.BVN_DIDALA_GROUND_ROUTE==="grants"){const {exerciseDidalaDirectionGrants}=await import("./helpers/didala-direction-grants.mjs");await exerciseDidalaDirectionGrants({p,c});}else if(process.env.BVN_DIDALA_GROUND_ROUTE==="direction"){const {exerciseDidalaDirectionJ}=await import("./helpers/didala-direction-j.mjs");await exerciseDidalaDirectionJ({p,c});}else{const {exerciseDidalaGroundChain}=await import("./helpers/didala-ground-chain.mjs");await exerciseDidalaGroundChain({p,c});}
  await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
  const title=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(title(w));w=await wait(w=>w.pause.paint.focus==="game-title","title focus");await mid(title(w));
  const yes=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yes(w));w=await wait(w=>w.pause.titleConfirm.paint.focus==="yes","yes focus");await mid(yes(w));
  const out=await wait(w=>w.t?.generation===generation+1&&w.returned&&!w.admitted,"returned");await p.clock.runFor(3500);assert.equal((await read()).f.tick,out.f.tick);assert(await p.locator("#local-duel-controls").isHidden());console.log("authentic title returned");
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}catch(error){
 if(page)await saveDidalaFailure(page,evidence,requests).catch(e=>console.error("保存现场失败",e));
 throw error;
}finally{await browser.close();}
