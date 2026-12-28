import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_SASUKE_MISSING,parts={ownGuard:"stock-sasuke-guard/guard.png",slashGuard:"zhao3-contact-fx/sound-2.wav",superShade:"stock-sasuke-super-success/shadow.png",superParent:"stock-sasuke-super-success/actor.png",superChild:"stock-sasuke-super-huo/huo.png",curse:"stock-sasuke-wankai/actor.png",curseForm:"stock-sasuke-zy-motion/manifest.json",upBisha:"stock-sasuke-up-bisha/actor.png",upFace:"stock-sasuke-bisha-face1/face.png",bisha:"stock-sasuke-ground-bisha/manifest.json",airDash:"stock-air-dash-fx/air.png",manifest:"stock-sasuke-air-u/manifest.json",atlas:"stock-sasuke-air-u/air-u.png",fullClip:"stock-sasuke-air-u/sound-65.wav",swing:"stock-sasuke-air-u/sound-70.wav"};
 const reverse=process.env.BVN_SASUKE_REVERSED==="1",counter=false,walking=false,chain=process.env.BVN_SASUKE_CHAIN==="1";assert(!reverse||!chain);
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0,armAssetFailure=missing!=="airDash";if(missing)await c.route("**/assets/"+parts[missing],r=>{if(!armAssetFailure)return r.fallback();blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.sasukeObserved={sounds:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"&&image.width===992&&image.height===132)m.replacementPaint=(m.replacementPaint??0)+1;if(this.canvas.id==="duel"&&image.width===62&&image.height===1513)m.garraActor=(m.garraActor??0)+1;if(this.canvas.id==="duel"&&image.width===108&&image.height===802)m.garraChild=(m.garraChild??0)+1;if(this.canvas.id==="duel"&&image.width===87&&image.height===1438)m.superParent=(m.superParent??0)+1;if(this.canvas.id==="duel"&&image.width===195&&image.height===1881)m.transformPaint=(m.transformPaint??0)+1;if(this.canvas.id==="duel"&&image.width===195&&image.height===6784)m.cursePaint=(m.cursePaint??0)+1;if(this.canvas.id==="duel"&&image.width===120&&image.height===370)m.curseJ=(m.curseJ??0)+1;if(this.canvas.id==="duel"&&image.width===182&&image.height===1947)m.upperActor=(m.upperActor??0)+1;if(this.canvas.id==="duel"&&image.width===230&&image.height===1827)m.bishaActor=(m.bishaActor??0)+1;if(this.canvas.id==="duel"&&image.width===800&&image.height===669)m.bishaFace=(m.bishaFace??0)+1;if(this.canvas.id==="duel"&&image.width===738&&image.height===424)m.bishaFlash=(m.bishaFlash??0)+1;if(this.canvas.id==="duel"&&image.width===69&&image.height===1028)m.airDust=(m.airDust??0)+1;if(this.canvas.id==="duel"&&image.width===52&&image.height===140)m.dashBody=(m.dashBody??0)+1;if(image.width===59&&image.height===1110&&this.canvas.id==="duel")m.actor++;if(image.width===72&&image.height===828&&this.canvas.id==="duel")m.airU=(m.airU??0)+1;if(image.width===333&&image.height===17&&this.canvas.id==="duel")m.floor=(m.floor??0)+1;if(this.canvas.id==="duel"&&this.globalCompositeOperation==="hard-light")m.impact=(m.impact??0)+1;if(image.width===102&&image.height===64&&this.canvas.width===110)m.portrait=true;return orig.call(this,image,...a);};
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
 // Shared #365 is also used by the common practice bootstrap. Drop it only for this load session.
 armAssetFailure=true;await mid(w.s.mapPaint.hitZones.center);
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
 assert(await p.locator('#local-duel-controls [data-key="Numpad3"]').isVisible());assert.equal(await p.evaluate(()=>bvnStockTrainingFightEvidence.groundDash),undefined);
 async function exitToTitle(){
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert(await p.locator("#local-duel-controls [data-key=ArrowUp]").evaluate(e=>e.hidden));
 await p.clock.runFor(3500);assert.equal((await read()).f.tick,exited.f.tick);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }
 if(process.env.BVN_SASUKE_REPLACEMENT){const o=await import("./stock-sasuke-o-proof.mjs");if(process.env.BVN_SASUKE_REPLACEMENT==="bounds")await o.proveSasukeReplacementBounds(p,read,wait);else await o.proveSasukeReplacement(p,c,read,wait);await exitToTitle();
 }else if(process.env.BVN_SASUKE_ASSIST){const o=await import("./stock-sasuke-o-proof.mjs");if(process.env.BVN_SASUKE_ASSIST==="hold")await o.proveSasukeAssistHeld(p,read,wait);else await o.proveSasukeAssist(p,c,read,wait);await exitToTitle();
 }else if(process.env.BVN_SASUKE_GUARD_BREAK==="1"){await (await import("./stock-sasuke-own-guard-proof.mjs")).proveSasukeGuardBreak(p,read,wait);await exitToTitle();console.log(JSON.stringify({guardBreakExit:true}));
 }else if(process.env.BVN_SASUKE_GUARD_REAR==="1"){await (await import("./stock-sasuke-own-guard-proof.mjs")).proveSasukeGuardRear(p,read,wait);await exitToTitle();console.log(JSON.stringify({guardRearExit:true}));
 }else if(process.env.BVN_SASUKE_GUARD_DROP==="1"){await (await import("./stock-sasuke-own-guard-proof.mjs")).proveSasukeGuardDrop(p,read,wait);await exitToTitle();console.log(JSON.stringify({guardDropExit:true}));
 }else if(process.env.BVN_SASUKE_GUARD_DERIVE==="1"){await (await import("./stock-sasuke-own-guard-proof.mjs")).proveSasukeGuardDerive(p,read,wait);await exitToTitle();console.log(JSON.stringify({guardDeriveExit:true}));
 }else if(process.env.BVN_SASUKE_OWN_GUARD==="1"){await (await import("./stock-sasuke-own-guard-proof.mjs")).proveOwnSasukeGuard(p,read,wait);await exitToTitle();console.log(JSON.stringify({ownGuardExit:true}));
 }else if(process.env.BVN_SASUKE_SUPER_STEEL==="1"){await (await import("./stock-sasuke-super-proof.mjs")).proveSasukeSuperSteel(p,read,wait);await exitToTitle();console.log(JSON.stringify({superSteelExit:true}));
 }else if(process.env.BVN_SASUKE_DASH_BISHA){await (await import("./stock-sasuke-super-proof.mjs")).proveSasukeDashBisha(p,read,wait);await exitToTitle();console.log(JSON.stringify({dashBishaExit:true}));
 }else if(process.env.BVN_SASUKE_J2_SUPER==="1"){await (await import("./stock-sasuke-super-proof.mjs")).proveSasukeJ2Super(p,read,wait);await exitToTitle();console.log(JSON.stringify({j2SuperExit:true}));
 }else if(process.env.BVN_SASUKE_SUPER==="1"){await (await import("./stock-sasuke-super-proof.mjs")).proveSasukeSuper(p,c,read,wait);await exitToTitle();console.log(JSON.stringify({superExit:true}));
 }else if(process.env.BVN_SASUKE_CURSE==="1"){await (await import("./stock-sasuke-curse-proof.mjs")).proveSasukeCurse(p,c,read,wait);await exitToTitle();console.log(JSON.stringify({curseExit:true}));
 }else if(process.env.BVN_SASUKE_UP_BISHA==="1"){await (await import("./stock-sasuke-up-bisha-proof.mjs")).proveSasukeUpper(p,c,read,wait);await exitToTitle();console.log(JSON.stringify({upperExit:true}));
 }else if(process.env.BVN_SASUKE_I_CANCEL){await (await import("./stock-sasuke-bisha-proof.mjs")).proveSasukeBishaCancel(p,c,read,wait);await exitToTitle();
 }else if(process.env.BVN_SASUKE_BISHA==="1"){await (await import("./stock-sasuke-bisha-proof.mjs")).proveSasukeBisha(p,c,read,wait);await exitToTitle();
 }else if(process.env.BVN_SASUKE_AIR_DASH==="1"){await (await import("./stock-sasuke-air-dash-proof.mjs")).proveSasukeAirDash(p,c,read,wait);await exitToTitle();console.log(JSON.stringify({airDashExit:true}));
 }else if(process.env.BVN_SASUKE_HIGH==="1"){
  const {proveSasukeAirHighLoop}=await import("./stock-sasuke-air-high-proof.mjs");
  await proveSasukeAirHighLoop(p,read,wait);
 }else if(process.env.BVN_SASUKE_ROOF==="1"){
  const {proveSasukeRoof}=await import("./stock-sasuke-roof-proof.mjs");
  await proveSasukeRoof(p,read,wait);
 }else{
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
 // Real source jump then U. Optional chain spends original air J's F93 grant.
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<497,"actual high jump");await p.keyboard.up("Numpad2");
 if(chain){
  await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="sasuke-air-j","real airborne J");await p.keyboard.up("Numpad1");
  await wait(w=>w.f.p2.frame===93&&w.f.p2.sasukeAirJSource?.airSkill,"actual J F93 air-U grant");
 }
 if(reverse)await touchDown("Numpad4");else await p.keyboard.down("Numpad4");
 await wait(w=>w.f.p2.active==="sasuke-air-u","original diving U entry");
 if(reverse)await touchUp();else await p.keyboard.up("Numpad4");
 await wait(w=>w.f.p2.sasukeAirUSource?.phase==="land","actual floor callback F126/127");
 await wait(w=>w.f.p2.frame===133&&w.f.p2.sasukeAirUSource?.phase==="land","original ground J grant");
 await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j"&&w.f.p2.sasukeAirULandedJ,"actual landing J continuation");await p.keyboard.up("Numpad1");
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","original landing action and J recovery");
 const d=await p.evaluate(()=>({rows:bvnStockTrainingFightEvidence.rows,hud:bvnStockTrainingFightEvidence.hud,obs:window.sasukeObserved}));
 const contacts=d.rows.flatMap(r=>r.contacts??[]);
 console.log(JSON.stringify({reverse,chain,contacts,source:d.rows.filter(r=>r.p2.active==="sasuke-air-u").map(r=>[r.tick,r.p2.frame,r.p2.sasukeAirUSource,r.p2.x,r.p2.y,r.p1.x,r.p1.y,r.p1.hp]),victim:[...new Set(d.rows.map(r=>r.p1.frame))],obs:d.obs}));
 assert(d.obs.airU>0&&d.obs.floor>0&&d.obs.sounds.includes(31104)&&d.obs.sounds.includes(8064)&&d.obs.sounds.includes(9216)&&d.obs.sounds.includes(3990));
 assert(d.rows.some(r=>r.p2.sasukeAirUSource?.motion?.y===12));
 assert(d.rows.some(r=>r.p2.sasukeAirUSource?.enteredFloor&&r.p2.sasukeAirUSource?.airHitTimes===1));
 assert(d.rows.some(r=>r.p2.sasukeAirULandedJ&&r.p2.frame===167));
 assert(d.rows.some(r=>r.p2.sasukeAirUSource?.shadow));
 if(chain){assert(!d.rows.some(r=>r.p2.sasukeAirUSource?.frame===115)&&!d.rows.some(r=>r.sasukeDownJ.cues.includes("air-u-65")));}
 else {assert(d.rows.some(r=>r.sasukeDownJ.shadow.length)&&d.rows.some(r=>r.sasukeDownJ.cues.includes("air-u-65")));}
 assert.deepEqual(contacts.map(h=>[h.sourceFrame,h.id,h.hpAfter]),[[127,"tz",950],[167,"k1",930]]);
 const own=contacts.filter(h=>h.id==="tz");assert(own.length&&own.every(h=>h.hitVO.power===50&&h.hitVO.hitType===1&&h.hurtVelocity.x===(reverse?1:-1)&&h.hurtVelocity.y===10));assert(d.obs.sounds.includes(7423));
 if(chain)assert(d.rows.some(r=>r.p2.sasukeAirJSource?.frame===93));
 assert(d.rows.some(r=>r.narutoJump?.fx?.some(e=>e.key==="land"&&e.seat===2)));assert.equal(d.obs.sounds.filter(n=>n===3990).length,1);
 await p.keyboard.down(reverse?"ArrowLeft":"ArrowRight");await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>330,"far standing");await p.keyboard.up(reverse?"ArrowLeft":"ArrowRight");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===(reverse?1:-1),"far source-facing idle");
 const tick=(await read()).f.tick;await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<497,"far real jump");await p.keyboard.up("Numpad2");
 await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="sasuke-air-u","far air U");await p.keyboard.up("Numpad4");
 await wait(w=>w.f.p2.sasukeAirUSource?.phase==="land","far actual floor");
 await wait(w=>w.f.p2.pose==="idle","far native stand");
 const far=await p.evaluate(tick=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>tick),tick);
 assert(far.some(r=>r.p2.frame===133)&&far.some(r=>r.p2.frame===140)&&far.some(r=>r.p2.frame===146));assert(!far.some(r=>r.contacts?.length));
 await exitToTitle();
 console.log(JSON.stringify({fighter:"sasuke",source:548,frames:[...new Set(d.rows.map(r=>r.p2.frame))],contacts:d.rows.flatMap(r=>r.contacts),paint:d.obs.airU,impact:d.obs.impact,voices:d.obs.sounds,portrait:true,title:true}));
 }
 }
}finally{await b.close();}
