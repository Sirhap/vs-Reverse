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
 const missing=process.env.BVN_ITACHI_GROUND_MISSING;let blocked=0;
 if(missing)await c.route("**/assets/"+missing,async r=>{const job=await p.evaluate(()=>window.bvnCharacterSelectEvidence?.loading?.activeJob??null);if(job?.id!=="itachi"||job?.seat!==2)return r.continue();blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.itachiGroundObserved={chain:0,diveArt:[],airArt:[],airTouch:0,jumpArt:[],jumpDraws:[0,0,0],hurtArt:[],dashArt:0,dashTouch:0,tint:0,pcm:[],fx:[],u:0,fire:0,touch:0,downJ:0,clone:0,cloneRotated:0,cloneDim:0,cloneBlack:0,cloneFire:0,cloneTouch:0,downU:0,downUTint:0,cloneU:0,cloneUFlip:0,cloneUTint:0,cloneUTouch:0,upU:0,upUShot:0,upUTouch:0,follow:0,followFx:0,segments:[],upJTouch:0,stance:0,masks:0};
  document.addEventListener("touchstart",e=>{if(e.isTrusted&&e.target.closest?.('[data-key="Numpad3"]'))m.dashTouch++;if(e.isTrusted&&e.target.closest?.('[data-key="Numpad1"]'))m.airTouch++;if(e.isTrusted&&e.target.closest?.('[data-key="Numpad4"]'))m.touch++;if(e.isTrusted)m.cloneTouch+=[...e.changedTouches].filter(t=>t.target.closest?.('[data-key="ArrowDown"],[data-key="Numpad1"]')).length;if(e.isTrusted)m.cloneUTouch+=[...e.changedTouches].filter(t=>t.target.closest?.('[data-key="ArrowDown"],[data-key="Numpad4"]')).length;if(e.isTrusted)m.upJTouch+=[...e.changedTouches].filter(t=>t.target.closest?.('[data-key="ArrowUp"],[data-key="Numpad1"]')).length;if(e.isTrusted)m.upUTouch+=[...e.changedTouches].filter(t=>t.target.closest?.('[data-key="ArrowUp"],[data-key="Numpad4"]')).length;},true);
  const draw=CanvasRenderingContext2D.prototype.drawImage,play=AudioBufferSourceNode.prototype.start,fill=CanvasRenderingContext2D.prototype.fillRect;
  CanvasRenderingContext2D.prototype.fillRect=function(...a){if(this.canvas.id==="duel"&&this.globalCompositeOperation==="darken"&&this.fillStyle==="#000000"&&this.globalAlpha>0)m.cloneBlack++;return fill.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"){
   if(im.width===69&&im.height===1028)m.dashArt++;
   if(im.width===166&&im.height===2551&&a[0]===1&&a[2]===80&&a[3]===80&&[1296,1377].includes(a[1]))m.hurtArt.push(a[1]);
   if(im.width===342&&im.height===22)m.jumpDraws[0]++;if(im.width===111&&im.height===101&&this.globalCompositeOperation==="lighter")m.jumpDraws[1]++;if(im.width===333&&im.height===17)m.jumpDraws[2]++;
   if(im.width===166&&im.height===932&&a[0]===1)m.diveArt.push([a[1],this.globalAlpha]);
   if(im.width===82&&im.height===567&&a[0]===1)m.airArt.push(a[1]);
   if(im.width===102&&im.height===1701&&a[0]===1&&a[2]===80&&a[3]===80&&[891,972,1134].includes(a[1]))m.jumpArt.push(a[1]);
   if(im.width===102&&im.height===1879){
    if([405,456,497].includes(a[1]))m.fire++;else m.u++;
   }
   if(im.width===301&&im.height===1235){if(this.filter==="brightness(0.5)")m.stance++;if(a[1]===1173&&this.filter==="brightness(0)")m.masks++;}
   if(im.width===152&&im.height===1846){if(a[2]===80)m.follow++;if(a[2]===150)m.followFx++;}
   if(im.width===82&&im.height===332){if([163,209].includes(a[1]))m.upUShot++;else if([1,82,251].includes(a[1]))m.upU++;}
   if(im.width===102&&im.height===1821){if(a[1]>=487&&a[1]<=730){m.downU++;if(this.filter==="brightness(0.59765625)")m.downUTint++;}else{m.cloneU++;if(this.filter!=="none")m.cloneUTint++;const t=this.getTransform();if(t.d<0||Math.abs(t.b)>.1&&Math.abs(t.c)>.1)m.cloneUFlip++;}}
   if(im.width===130&&im.height===1753){if(a[1]<244)m.downJ++;else{m.clone++;if(this.filter==="brightness(0.5)")m.cloneDim++;const t=this.getTransform();if(Math.abs(t.b)>.1&&Math.abs(t.c)>.1)m.cloneRotated++;}}
   if(this.globalCompositeOperation==="lighter"&&im.width===78&&im.height===1235)m.cloneFire++;
   if(im.width===102&&im.height===1822){m.chain++;if(this.filter==="brightness(0.5)")m.tint++;}
   if(this.globalCompositeOperation==="lighter")m.fx.push([im.width,im.height]);
  }return draw.apply(this,[im,...a]);};
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer?.length===16416&&this.buffer.sampleRate===11025)m.segments.push(a);if(this.buffer&&!this.loop)m.pcm.push([this.buffer.sampleRate,this.buffer.numberOfChannels,this.buffer.length]);return play.apply(this,a);};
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
 await tap(522,198);await wait(w=>w.s.seats[1].slot===16,"original Itachi 16");if(!(await read()).s.seats[1].frame)await tap(522,198);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","itachi"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","city");await p.clock.runFor(900);await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  w=await wait(w=>w.s?.loading?.phase==="failed","cold missing source",1200);assert(blocked>0&&w.s.loading.completed===1);assert(w.s.events.some(e=>e.type==="load-failed"&&e.job.id==="itachi"&&e.job.seat===2));await p.clock.runFor(3500);assert(!(await read()).admitted);assert.equal((await p.evaluate(()=>itachiGroundObserved)).chain,0);console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
  w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"six signed jobs",1200);assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","itachi","kon","garra","xianshi",null]);
  assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"itachi",url:"assets/bgm/sasuke.mp3",rate:.7});
  w=await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"true battle");assert.equal(w.f.p2.id,"itachi");
  if(process.env.BVN_ITACHI_INTERRUPT){const {practiceItachiInterrupt}=await import("./helpers/itachi-air-interrupt.mjs");await practiceItachiInterrupt(p,process.env.BVN_ITACHI_INTERRUPT);}
  else if(process.env.BVN_ITACHI_BRAKE_HURT){const {practiceItachiBrakeHurt}=await import("./helpers/itachi-brake-hurt.mjs");await practiceItachiBrakeHurt(p);}
  else if(process.env.BVN_ITACHI_AIR_HURT){const {practiceItachiAirHurt}=await import("./helpers/itachi-air-hurt.mjs");await practiceItachiAirHurt(p,process.env.BVN_ITACHI_AIR_HURT);}
  else if(process.env.BVN_ITACHI_AIR_DASH){const {practiceItachiDash}=await import("./helpers/itachi-dash-movement.mjs");await practiceItachiDash(p,process.env.BVN_ITACHI_AIR_DASH);}
  else if(process.env.BVN_ITACHI_AIR_MOVEMENT){const {exerciseItachiAirMovement}=await import("./helpers/itachi-air-movement.mjs");await exerciseItachiAirMovement({p,route:process.env.BVN_ITACHI_AIR_MOVEMENT});}
  else if(process.env.BVN_ITACHI_AIR_U){const {exerciseItachiAirU}=await import("./helpers/itachi-air-u.mjs");await exerciseItachiAirU({p,route:process.env.BVN_ITACHI_AIR_U});}
  else if(process.env.BVN_ITACHI_AIR_J){const {exerciseItachiAirJ}=await import("./helpers/itachi-air-j.mjs");await exerciseItachiAirJ({p,route:process.env.BVN_ITACHI_AIR_J});}
  else if(process.env.BVN_ITACHI_INPUT){const {exerciseItachiInput}=await import("./helpers/itachi-input.mjs");await exerciseItachiInput({p,c,route:process.env.BVN_ITACHI_INPUT});}
  else if(process.env.BVN_ITACHI_DOWN_J){const {exerciseItachiDownJ}=await import("./helpers/itachi-down-j.mjs");await exerciseItachiDownJ({p,c,route:process.env.BVN_ITACHI_DOWN_J});}
  else if(process.env.BVN_ITACHI_DOWN_U){const {exerciseItachiDownU}=await import("./helpers/itachi-down-u.mjs");await exerciseItachiDownU({p,c,route:process.env.BVN_ITACHI_DOWN_U});}
  else if(process.env.BVN_ITACHI_UP_J){const {exerciseItachiUpJ}=await import("./helpers/itachi-up-j.mjs");await exerciseItachiUpJ({p,c,route:process.env.BVN_ITACHI_UP_J});}
  else if(process.env.BVN_ITACHI_FOLLOW){const {exerciseItachiFollow}=await import("./helpers/itachi-up-u-follow.mjs");await exerciseItachiFollow({p,c,route:process.env.BVN_ITACHI_FOLLOW});}
  else if(process.env.BVN_ITACHI_UP_U){const {exerciseItachiUpU}=await import("./helpers/itachi-up-u.mjs");await exerciseItachiUpU({p,c,route:process.env.BVN_ITACHI_UP_U});}
  else if(process.env.BVN_ITACHI_U){
   const {exerciseItachiU}=await import("./helpers/itachi-neutral-u.mjs");
   await exerciseItachiU({p,c,route:process.env.BVN_ITACHI_U});
  }else{
  const {exerciseItachiGroundChain}=await import("./helpers/itachi-ground-chain.mjs");await exerciseItachiGroundChain({p,c});
  }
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
