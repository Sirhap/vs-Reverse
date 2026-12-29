import {exerciseUryuuBurst} from "./helpers/uryuu-burst-route.mjs";
import {exerciseUryuuGuard} from "./helpers/uryuu-guard-route.mjs";
import {exerciseUryuuBishaGrants} from "./helpers/uryuu-bisha-grants.mjs";
import {exerciseUryuuSuper} from "./helpers/uryuu-super-route.mjs";
import {exerciseUryuuDash} from "./helpers/uryuu-dash-route.mjs";
import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const bishaGround=process.env.BVN_URYUU_TRAIN_BISHA_GROUND==="1",bishaAir=process.env.BVN_URYUU_TRAIN_BISHA_AIR==="1",airChain=process.env.BVN_URYUU_TRAIN_AIR_CHAIN==="1",airDirect=process.env.BVN_URYUU_TRAIN_AIR_DIRECT==="1",airThird=process.env.BVN_URYUU_TRAIN_AIR_THIRD==="1",airGrants=process.env.BVN_URYUU_TRAIN_AIR_GRANTS==="1",airCounter=process.env.BVN_URYUU_TRAIN_AIR_COUNTER==="1",walkGates=process.env.BVN_URYUU_TRAIN_WALK_GATES==="1",rain=process.env.BVN_URYUU_TRAIN_RAIN==="1",rainWhiff=process.env.BVN_URYUU_TRAIN_RAIN_WHIFF==="1",downJ=process.env.BVN_URYUU_TRAIN_DOWN_J==="1",downJReverse=process.env.BVN_URYUU_TRAIN_DOWN_J_REVERSE==="1",downJWhiff=process.env.BVN_URYUU_TRAIN_DOWN_J_WHIFF==="1",downJCancel=process.env.BVN_URYUU_TRAIN_DOWN_J_CANCEL==="1",upJCancel=process.env.BVN_URYUU_TRAIN_UP_J_CANCEL==="1",upJ=process.env.BVN_URYUU_TRAIN_UP_J==="1",groundU=process.env.BVN_URYUU_TRAIN_GROUND_U==="1",groundCancel=process.env.BVN_URYUU_TRAIN_GROUND_U_CANCEL==="1",upper=process.env.BVN_URYUU_TRAIN_UP_U==="1",upperCancel=process.env.BVN_URYUU_TRAIN_UP_U_CANCEL==="1",nearThird=process.env.BVN_URYUU_TRAIN_THIRD_NEAR==="1",third=nearThird||process.env.BVN_URYUU_TRAIN_THIRD==="1",chain=third||process.env.BVN_URYUU_TRAIN_CHAIN==="1",missing=process.env.BVN_URYUU_TRAIN_MISSING,parts={guard:"guard/naruto-guard-contact.wav*",burst:"stock-energy-burst/snd_baoqi.wav*",super:"stock-uryuu-super-bisha/super-face.png",bisha:"stock-uryuu-air-bisha/sound-252.wav",airJ:"stock-uryuu-air-j/actor.png",airU:"stock-uryuu-air-u/actor.png",rain:"stock-uryuu-rain-arrow/manifest.json",downJ:"stock-uryuu-down-j/actor.png",upJ:"stock-uryuu-up-j/actor.png",arrow:"stock-uryuu-arrow/actor.png",impact:"stock-light-magic-hit-effects/light-magic-hit.png",voice:"stock-uryuu-j1/sound-73.wav",face:"stock-uryuu-motion/uryuu-m.png",dash:"candidate-dash/uryuu/shadow.png",hurt:"stock-uryuu-encounter/sound-3.wav",j2:"stock-uryuu-j2/actor.png",arrow2:"stock-uryuu-arrow2/manifest.json",j2voice:"stock-uryuu-j2/sound-98.wav",j3:"stock-uryuu-j3/actor.png",upU:"stock-uryuu-up-u/actor.png",groundU:"stock-uryuu-ground-u/actor.png",arrowU:"stock-uryuu-arrow-u/manifest.json"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],async r=>{if(missing==="guard"&&!(await p.evaluate(()=>window.bvnCharacterSelectEvidence?.loading?.completed===1)))return r.continue();blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.uryuuObserved={guardArt:0,guardFx:0,superActor:0,superFace:0,superFx:0,dashActor:0,dashShadow:0,sounds:[],actor:0,j1:0,arrow:0,impact:0,projectiveCells:[],jumpCells:[],rotatedArrows:[],portrait:0,upJ:0,upJMirror:0,downJShadowPaint:0,downJShadowBlue:0,rainGlow:0,bishaFace:0,bishaActor:0};
  const src=AudioBufferSourceNode.prototype.start,draw=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push([this.buffer.sampleRate,this.buffer.numberOfChannels,this.buffer.length]);return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){
   if(this.canvas.id==="duel"){
    if(im.width===512&&im.height===120)m.guardArt++;if(im.width===52&&im.height===462&&this.globalCompositeOperation==="lighter")m.guardFx++;
    if(im.width===1024&&im.height===3001)m.superActor++;if(im.width===169&&im.height===120)m.superFace++;if(im.width===941&&im.height===1166)m.superFx++;
    if(im.width===61&&im.height===156){if(this.globalAlpha<1)m.dashShadow++;else m.dashActor++;}
    if(im.width===169&&im.height===120)m.bishaFace++;if(im.width===512&&[711,1319].includes(im.height))m.bishaActor++;
    if(a[2]===44&&a[3]===13)m.rainGlow++;
    if(im instanceof HTMLCanvasElement&&im.width===512&&im.height===512){m.downJShadowPaint++;if(!m.downJShadowBlue){const a=im.getContext("2d").getImageData(0,0,512,512).data;for(let i=0;i<a.length;i+=4)if(a[i+3]>128&&a[i+2]>248&&a[i+1]>145)m.downJShadowBlue++;}}
    if(im.width===512&&im.height===344){m.upJ++;if(this.getTransform().d<0)m.upJMirror++;}
    if(im.width===512&&im.height===108){m.actor++;m.jumpCells.push(a.slice(0,4).join());}
    if(im.width===512&&im.height===64)m.j1++;
    if(im.width===512&&im.height===22){m.arrow++;m.projectiveCells.push(a.slice(0,4).join());const q=this.getTransform();if(Math.abs(q.b)>.01)m.rotatedArrows.push([Math.sign(q.a),Math.round(Math.atan2(Math.abs(q.b),Math.abs(q.a))*180/Math.PI)]);}
    if(im.width===59&&im.height===185&&this.globalCompositeOperation==="lighter")m.impact++;
   }
   if(im.width===102&&im.height===64&&this.canvas.width===110)m.portrait++;
   return draw.apply(this,[im,...a]);
  };
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),rows:window.bvnStockTrainingFightEvidence?.rows??[],pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label){for(let i=0;i<750;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({phase:w.s?.stage,loading:w.s?.loading,notice:w.notice,f:w.f}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);},mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const start=Date.UTC(2026,0,1);await p.clock.install({time:start});await p.clock.pauseAt(start+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"update");await mid(w.t.boot.button);
 const titleGeneration=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Ichigo");
 await tap(342,215);await wait(w=>w.s.seats[1].slot===14,"original Uryuu slot14");
 if(!(await read()).s.seats[1].frame)await tap(342,215);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","uryuu"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Uryuu source admitted");
  assert(blocked>0&&fail.s.loading.completed===1,JSON.stringify({blocked,loading:fail.s.loading,events:fail.s.events.filter(e=>e.type==="load-failed")}));assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="uryuu"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const ink=await p.evaluate(()=>uryuuObserved);assert.equal(ink.actor+ink.j1+ink.arrow+ink.impact,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
  w=await wait(w=>w.s?.loading?.phase==="ready-boundary"&&w.s.loading.completed===6,"six source packages");
  assert.deepEqual(w.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","uryuu","kon","garra","xianshi",null]);
  assert.deepEqual(w.s.events.find(e=>e.type==="load-complete"&&e.job.kind==="fight-bgm").job.tracks[1],{id:"uryuu",url:"assets/bgm/bleach.mp3",rate:.7});
  w=await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"normal training");
  assert.equal(w.f.p2.id,"uryuu");assert.equal(w.f.p2.frame,1);assert.equal(w.f.p2.energy,150);assert.equal(w.f.p2.energyMax,150);
  if(process.env.BVN_URYUU_TRAIN_I_GRANTS){await exerciseUryuuBishaGrants({p,c,wait,read});}else if(process.env.BVN_URYUU_TRAIN_GUARD){await exerciseUryuuGuard({p,c,read,wait});}else if(process.env.BVN_URYUU_TRAIN_BURST){await exerciseUryuuBurst({p,c,wait,read});}else if(process.env.BVN_URYUU_TRAIN_SUPER){await exerciseUryuuSuper({p,c,read,wait,route:process.env.BVN_URYUU_TRAIN_SUPER});}else if(process.env.BVN_URYUU_TRAIN_DASH==="1"){await exerciseUryuuDash({p,c,wait,read});}else{
  await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk","source keyboard move");await p.keyboard.up("ArrowLeft");
  await wait(w=>w.f.p2.pose==="idle","source stop");const x0=(await read()).f.p2.x;
  const cdp=await c.newCDPSession(p),hold=async(key,ms)=>{
   const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:4}]});await p.clock.runFor(ms);
   await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  };
  await hold("ArrowLeft",300);await wait(w=>w.f.p2.pose==="idle","source touch move");assert((await read()).f.p2.x<x0);
  await hold("Numpad2",120);await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<570,"real touch K");await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.y===570,"real original land");
  const motionProof=(await read()).rows;assert(motionProof.some(r=>r.p2.frame===16&&r.p2.vecX===-10));assert(motionProof.some(r=>r.p2.frame===53&&r.p2.vecY===-15));
  const gap=w=>w.f.p2.x-w.f.p1.x;
  if(gap(await read())>120){await p.keyboard.down("ArrowLeft");await wait(w=>gap(w)<=120,"source standing arrow range");await p.keyboard.up("ArrowLeft");}
  w=await wait(w=>w.f.p2.pose==="idle"&&gap(w)>80&&gap(w)<165&&w.f.p2.facing===-1,"ranged neutral");
  const before=w.f.tick;
  await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j","real key J");await p.keyboard.up("Numpad1");
  w=await wait(w=>w.f.uryuuArrow?.arrows?.some(a=>a.phase==="flight"),"original detached arrow");
  assert(w.f.p2.frame>=149&&w.f.p2.frame<167);
  if(process.env.BVN_URYUU_TRAIN_SCREENSHOT)await p.screenshot({path:process.env.BVN_URYUU_TRAIN_SCREENSHOT});
  w=await wait(w=>w.rows.some(r=>r.tick>=before&&r.contacts.some(h=>h.detachedArrow&&h.hpBefore===1000&&h.hpAfter===980)),"actual ranged hit");
  const hitRow=w.rows.find(r=>r.tick>=before&&r.contacts.some(h=>h.detachedArrow)),hit=hitRow.contacts[0];
  assert(hitRow.p2.x-hitRow.p1.x>70);assert.equal(hit.sourceFrame,149);assert.equal(hit.hitType,4);assert.equal(hitRow.uryuuArrow.effects[0].source,690);assert.equal(hitRow.p2.qi,300); // Practice restores full Qi; isolated source test proves +2.
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.uryuuArrow.arrows.length&&w.f.p1.hp===1000,"ranged recovery and restoration");
  const originalJ1Proof=(await read()).rows;assert(originalJ1Proof.some(r=>r.p2.frame===161));
  if(chain){
   const from=(await read()).f.tick;
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===171&&w.f.p2.vecX===-15,"real source F155 follow-on to F171");await p.keyboard.up("Numpad1");
   const shot=await wait(w=>w.f.uryuuArrow.arrows.some(a=>a.kind==="k2"&&a.phase==="flight"),"distinct original F180 #99 arrow");
   const k2=shot.f.uryuuArrow.arrows.find(a=>a.kind==="k2");assert.equal(k2.hpMax,100);assert(k2.hold<=30&&k2.hold>0);
   const result=await wait(w=>w.rows.some(r=>r.tick>=from&&r.contacts.some(h=>h.id==="k2"&&h.detachedArrow)),"true second projectile contact");
   const hits=result.rows.filter(r=>r.tick>=from).flatMap(r=>r.contacts.filter(h=>h.detachedArrow));
   console.log("actual J2 route",JSON.stringify({hits,source:shot.f.p2,raw:result.rows.filter(r=>r.tick>=from&&r.p2.frame===171).map(r=>r.p2.vecX),k2}));
   assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity.x]),[["k1",149,1000,980,-4],["k2",180,980,940,-6]]);
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.uryuuArrow.arrows.length&&w.f.p1.hp===1000,"actual second arrow recover");
   const observed=await p.evaluate(()=>uryuuObserved);assert(observed.sounds.some(a=>a.join()===[22050,1,10054].join()));
  }
  if(third){
   const g=gap(await read());if(g>165){await p.keyboard.down("ArrowLeft");await wait(w=>gap(w)<155,"actual third approach to source range");await p.keyboard.up("ArrowLeft");}
   await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.facing===-1,"actual J3 neutral range");
   const from=(await read()).f.tick,pcm0=(await p.evaluate(()=>uryuuObserved.sounds)).length;
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===204&&w.f.p2.vecX===5&&w.f.p2.vecY===-8,"authored F185 third J launches backwards");await p.keyboard.up("Numpad1");
   const launch=await wait(w=>w.f.uryuuArrow.arrows.filter(a=>a.kind?.startsWith("k3")).length===3,"three real F214 arrows");
   const emitted=launch.rows.find(r=>r.tick>=from&&r.uryuuArrow.arrows.filter(a=>a.kind?.startsWith("k3")).length===3);assert.equal(emitted.p2.frame,214);assert([537.8,539].includes(emitted.p2.y));assert.deepEqual(emitted.uryuuArrow.arrows.filter(a=>a.kind?.startsWith("k3")).map(a=>[a.kind,a.vecX,a.vecY,a.hp]),[["k3",-15,5,50],["k31",-18,2,50],["k32",-12,8,50]]);
   const land=await wait(w=>w.f.p2.frame===229&&w.f.p2.y===570,"actual source landing label F229");
   const end=await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000&&!w.f.uryuuArrow.arrows.length,"original third J and detached shots recover");
   const trace=end.rows.filter(r=>r.tick>=from),hits=trace.flatMap(r=>r.contacts.filter(h=>h.detachedArrow)),thirdHits=hits.filter(h=>h.id.startsWith("k3"));
   console.log("actual J3 route",JSON.stringify({launch:emitted.p2,arrows:emitted.uryuuArrow.arrows,land:land.f.p2,fx:land.f.narutoJump,minimum:Math.min(...trace.map(r=>r.p2.y)),hits,pcm:(await p.evaluate(()=>uryuuObserved.sounds)).slice(pcm0)}));
   assert(thirdHits.length>0&&thirdHits.every(h=>h.sourceFrame===214&&h.hitVO.power===30&&h.hurtVelocity.x===-7));assert.equal(Math.min(...trace.map(r=>r.p2.y)),536);assert(!trace.some(r=>r.p2.frame===219));assert(land.f.narutoJump.fx.some(e=>e.key==="land"));
   const pcm=(await p.evaluate(()=>uryuuObserved.sounds)).slice(pcm0);assert(pcm.some(a=>a.join()===[22050,1,14288].join())&&pcm.some(a=>a[2]===3990));
  }
  if(nearThird){
   if(gap(await read())>82){await p.keyboard.down("ArrowLeft");await wait(w=>gap(w)<78,"actual nearby short steep arrow range");await p.keyboard.up("ArrowLeft");}
   const close=await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.facing===-1,"near third neutral source");
   const from=close.f.tick;await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===204,"near native third J");await p.keyboard.up("Numpad1");
   await wait(w=>w.f.uryuuArrow.arrows.filter(a=>a.kind?.startsWith("k3")).length===3,"near three native arrows");
   const end=await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000&&!w.f.uryuuArrow.arrows.length,"near native third recovery");
   const trace=end.rows.filter(r=>r.tick>=from),hits=trace.flatMap(r=>r.contacts.filter(h=>h.detachedArrow));
   console.log("actual near J3",JSON.stringify({gap:gap(close),hits:hits.map(h=>[h.id,h.hpBefore,h.hpAfter,h.sourceDistance]),floor:trace.filter(r=>r.uryuuArrow.arrows.some(a=>a.floorEvent)).map(r=>r.uryuuArrow.arrows.filter(a=>a.floorEvent).map(a=>a.kind))}));
   assert(hits.some(h=>h.id==="k32"&&h.sourceFrame===214&&h.hitVO.power===30));
  }
  if(groundCancel){
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","actual reverse neutral U cancel isolation");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","original reverse stance");
   for(const second of [false,true]){
    const from=(await read()).f.tick;
    await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===(second?171:155),"actual source prior J grant");await p.keyboard.up("Numpad1");
    const grant=await wait(w=>w.f.p2.frame===(second?185:155),"exact original neutral U grant");
    if(second){const r=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox();assert(r);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:4,x:r.x+r.width/2,y:r.y+r.height/2}]});}
    else await p.keyboard.down("Numpad4");
    const cast=await wait(w=>w.f.p2.active==="uryuu-ground-u","actual native neutral U cancel");if(second)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad4");
    await wait(w=>w.f.uryuuArrow.arrows.some(a=>a.kind==="zh1"),"genuine cancel independent #88 arrow");
    const done=await wait(w=>w.f.p2.pose==="idle"&&!w.f.uryuuArrow.arrows.length,"original cancel returns and clears all arrows");
    const between=done.rows.filter(r=>r.tick>=grant.f.tick&&r.tick<cast.f.tick);assert(between.length>0&&between.every(r=>r.p2.frame!==1));assert(!done.rows.some(r=>r.tick>=from&&r.contacts.length));
    console.log(JSON.stringify({groundUCancel:second?"F185":"F155",touch:second,source:grant.f.p2.frame,entered:cast.f.p2.frame,worlds:between.length}));
   }
  }
  if(groundU){
   await p.keyboard.down("ArrowRight");await wait(w=>gap(w)>300,"actual distant ranged U position");await p.keyboard.up("ArrowRight");
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.facing===-1&&w.f.p2.pose==="walk","U faces distant target");await p.keyboard.up("ArrowLeft");
   const stance=await wait(w=>w.f.p2.pose==="idle"&&gap(w)>270&&w.f.p1.hp===1000,"native distant U stance"),from=stance.f.tick,pcm0=(await p.evaluate(()=>uryuuObserved.sounds)).length;
   await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="uryuu-ground-u","original neutral U entry");await p.keyboard.up("Numpad4");
   const shot=await wait(w=>w.f.uryuuArrow.arrows.some(a=>a.kind==="zh1"&&a.phase==="flight"),"original independent #88 arrow");const a=shot.f.uryuuArrow.arrows.find(a=>a.kind==="zh1");assert.equal(a.hpMax,100);assert.equal(a.vecX,-30);assert(a.hold<=60&&a.hold>0);
   const hurt=await wait(w=>w.rows.some(r=>r.tick>=from&&r.contacts.some(h=>h.id==="zh1"&&h.detachedArrow)),"true distant F336 source collision");
   const hit=hurt.rows.filter(r=>r.tick>=from).flatMap(r=>r.contacts).find(h=>h.id==="zh1");assert.deepEqual([hit.sourceFrame,hit.hpBefore,hit.hpAfter,hit.hitType,hit.hurtVelocity.x,hit.hurtVelocity.y],[336,1000,870,5,-10,0]);assert(hit.sourceDistance>200);
   await wait(w=>w.f.p1.frame===790,"source neutral U true fly");await wait(w=>w.f.p1.frame===795,"source neutral U true land");
   const end=await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000&&!w.f.uryuuArrow.arrows.length,"native U after return"),pcm=(await p.evaluate(()=>uryuuObserved.sounds)).slice(pcm0);
   assert(pcm.some(a=>a[2]===16934)&&pcm.some(a=>a[2]===27078));console.log("actual neutral U",JSON.stringify({shot:a,hit,land:end.f.p1.y,pcm}));
   if(end.f.p1.y<570){await p.keyboard.down("d");await wait(w=>w.f.p1.y===570,"P1 actually walks off roof");await p.keyboard.up("d");await wait(w=>w.f.p1.pose==="idle","P1 main floor");}
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","reverse neutral U face");await p.keyboard.up("ArrowRight");const rev=(await wait(w=>w.f.p2.pose==="idle","reverse neutral U source")).f.tick;
   await hold("Numpad4",100);await wait(w=>w.f.uryuuArrow.arrows.some(a=>a.kind==="zh1"&&a.facing===1),"real reverse touch shoots #88");
   const done=await wait(w=>w.f.p2.pose==="idle"&&!w.f.uryuuArrow.arrows.length,"reverse neutral U timeout/outside map");assert(!done.rows.some(r=>r.tick>=rev&&r.contacts.length));
  }
  if(upperCancel){
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","actual reverse for cancel isolation");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","original reverse stance");
   for(const landing of [false,true]){
    const from=(await read()).f.tick;
    await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===(landing?204:171),"source prior actual J entry");await p.keyboard.up("Numpad1");
    const grant=await wait(w=>w.f.p2.frame===(landing?230:185),"tight authentic upper U grant");
    if(landing){
     const points=await Promise.all(["ArrowUp","Numpad4"].map(async(k,i)=>{const r=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(r);return {id:i+1,x:r.x+r.width/2,y:r.y+r.height/2};}));
     await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
    }else{await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");}
    const cast=await wait(w=>w.f.p2.active==="uryuu-up-u","true upper U cancel, no fabricated stand");
    if(landing)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else{await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");}
    const done=await wait(w=>w.f.p2.pose==="idle"&&!w.f.uryuuArrow.arrows.length,"canceled source returns and clears all prior arrows");
    const between=done.rows.filter(r=>r.tick>=grant.f.tick&&r.tick<cast.f.tick);
    assert(between.length>0&&between.every(r=>r.p2.frame!==1));assert(!done.rows.some(r=>r.tick>=from&&r.contacts.length));
    if(landing)assert(done.rows.some(r=>r.tick>=from&&r.p2.frame===229&&r.p2.y===570));
    console.log(JSON.stringify({upperCancel:landing?"F230":"F185",touch:landing,source:grant.f.p2.frame,entered:cast.f.p2.frame,worlds:between.length}));
   }
  }
  if(upJCancel){
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&gap(w)>120,"actual reverse W+J cancel isolation");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","cancel stance");
   for(const target of [185,230]){
    const start=(await read()).f.tick;
    await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===(target===185?171:204),"native J chain entry");await p.keyboard.up("Numpad1");
    const old=await wait(w=>w.f.p2.frame===target,"J chain real grant "+target);
    if(target===185){await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");}else{
     const points=await Promise.all(["ArrowUp","Numpad1"].map(async(k,i)=>{const r=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(r);return {id:i+1,x:r.x+r.width/2,y:r.y+r.height/2};}));
     await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
    }
    const next=await wait(w=>w.f.p2.active==="uryuu-up-j","native W+J grant "+target);
    if(target===185){await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");}else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    assert(next.f.tick-old.f.tick<=2);
    const done=await wait(w=>w.f.p2.pose==="idle"&&!w.f.uryuuArrow.arrows.length,"native W+J cancel recovery");
    assert(!done.rows.some(r=>r.tick>old.f.tick&&r.tick<next.f.tick&&r.p2.frame===1));assert(done.rows.some(r=>r.tick>=start&&r.p2.frame===68));assert(!done.rows.some(r=>r.tick>=start&&r.contacts.length));
    console.log("actual W+J cancel",JSON.stringify({target,old:old.f.tick,next:next.f.tick,landing:done.f.p2.y}));
   }
  }
  if(airChain||airDirect){
   await p.keyboard.down("ArrowRight");await wait(w=>gap(w)>205&&w.f.p2.facing===1,"true air projectile range");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","air spacing ready");
   if(airChain){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.facing===-1&&w.f.p2.pose==="walk","air forward direction");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","true air standing");}
   const from=(await read()).f.tick,pcm0=(await p.evaluate(()=>uryuuObserved.sounds)).length;
   if(airChain){await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<470,"real key K rising");await p.keyboard.up("Numpad2");}
   else await hold("Numpad2",120);
   await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<480,"source actual airborne");
   if(airChain){
    await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="uryuu-air"&&w.f.uryuuAir.phase==="air-j","real key air J");await p.keyboard.up("Numpad1");
    const grant=await wait(w=>w.f.uryuuAir?.skillGrant===true,"native F98 air-U grant");await p.keyboard.down("Numpad4");const cast=await wait(w=>w.f.uryuuAir?.phase==="air-u","real native air J→U");await p.keyboard.up("Numpad4");
    assert(cast.f.tick-grant.f.tick<=2);assert.equal(cast.f.uryuuAir.from,"跳砍");
   }else{await hold("Numpad4",120);await wait(w=>w.f.uryuuAir?.phase==="air-u","true touch direct air U");}
   const end=await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000&&!w.f.uryuuArrow.arrows.length,"source air return and independent arrows clean");
   const trace=end.rows.filter(r=>r.tick>=from),hits=trace.flatMap(r=>r.contacts).filter(c=>["tk","tz"].includes(c.id)),shots=trace.flatMap(r=>r.uryuuArrow.arrows).filter(a=>["tk","tz"].includes(a.kind)),pcm=(await p.evaluate(()=>uryuuObserved.sounds)).slice(pcm0);
   console.log("actual Uryuu air route",JSON.stringify({chain:airChain,hits,shots:[...new Set(shots.map(a=>a.sourceFrame))],raw:shots.filter(a=>a.hold>=27).slice(0,10).map(a=>[a.kind,a.sourceFrame,a.hold,a.vecX,a.vecY,a.render?.[2]]),frames:[...new Set(trace.map(r=>r.p2.frame))],pcm,actor:end.f.p2,victim:end.f.p1}));
   if(airChain){assert.deepEqual([...new Set(shots.map(a=>a.sourceFrame))],[86,91,96,119]);assert(shots.filter(a=>a.kind==="tk").every(a=>a.render[2]===40&&a.vecY===13));assert(hits.some(h=>h.id==="tk")&&hits.some(h=>h.id==="tz"));}
   else{assert.deepEqual([...new Set(shots.map(a=>a.sourceFrame))],[119]);assert.equal(hits.length,0);}
   assert(shots.some(a=>a.kind==="tz"&&a.render[2]===0&&a.vecY===10));assert(trace.some(r=>r.p2.frame===63)&&trace.some(r=>r.p2.frame===68));assert(pcm.some(a=>a[2]===12172)&&pcm.some(a=>a[2]===18897));
  }
  if(airThird){
   const from=(await read()).f.tick,pcm0=(await p.evaluate(()=>uryuuObserved.sounds)).length;
   await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.pose==="jump"&&w.f.p2.y<470,"real closer K");await p.keyboard.up("Numpad2");
   await hold("Numpad1",120);await wait(w=>w.f.uryuuAir?.phase==="air-j","true third-arrow independent touch");
   const end=await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000&&!w.f.uryuuArrow.arrows.length,"third-arrow real recovery"),trace=end.rows.filter(r=>r.tick>=from),hits=trace.flatMap(r=>r.contacts).filter(c=>c.id==="tk"),shots=trace.flatMap(r=>r.uryuuArrow.arrows).filter(a=>a.kind==="tk");
   console.log("actual closer air J",JSON.stringify({hits,shots:[...new Set(shots.map(a=>a.sourceFrame))],starts:[86,91,96].map(f=>{const a=shots.find(a=>a.sourceFrame===f);return [f,a?.x,a?.y,a?.hold];}),pcm:(await p.evaluate(()=>uryuuObserved.sounds)).slice(pcm0)}));
   assert.deepEqual([...new Set(shots.map(a=>a.sourceFrame))],[86,91,96]);assert(hits.some(h=>h.sourceFrame===96&&h.hitVO.power===20));assert(trace.some(r=>r.p2.frame===68));
  }
  if(bishaGround||bishaAir){
   const from=(await read()).f.tick,obs=await p.evaluate(()=>({pcm:uryuuObserved.sounds.length,face:uryuuObserved.bishaFace,actor:uryuuObserved.bishaActor}));
   if(bishaAir){await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===53&&w.f.p2.y<570,"true K launch before air I");await p.keyboard.up("Numpad2");await hold("Numpad5",105);}else{await p.keyboard.down("Numpad5");await wait(w=>w.f.uryuuBishaClock?.kind==="ground","actual ground I");await p.keyboard.up("Numpad5");}
   const cast=await wait(w=>w.f.uryuuBishaClock?.kind===(bishaAir?"air":"ground"),"native written bisha entry");assert.equal(cast.f.uryuuBishaClock.from,bishaAir?"jump":"idle");
   const end=await wait(w=>w.rows.some(r=>r.tick>=from&&r.contacts.some(h=>h.id===(bishaAir?"sbs":"bs")))&&w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p1.y===570&&w.f.p2.y===570,"real native I hit and true recoveries"),trace=end.rows.filter(r=>r.tick>=from),hits=trace.flatMap(r=>r.contacts.filter(h=>h.attacker==="p2")),media=await p.evaluate(o=>({pcm:uryuuObserved.sounds.slice(o.pcm),face:uryuuObserved.bishaFace-o.face,actor:uryuuObserved.bishaActor-o.actor}),obs);
   console.log("actual Uryuu I",JSON.stringify({air:bishaAir,hits,media,only:trace.filter(r=>r.uryuuBishaClock?.only).length,floor:trace.filter(r=>r.uryuuArrow?.effects?.some(x=>x.source===280||x.source===543||x.source===261)).map(r=>r.uryuuArrow.effects.map(x=>x.source)).slice(0,12)}));
   assert.equal(hits.length,1);assert.equal(hits[0].hpAfter,bishaAir?720:700);assert.equal(hits[0].hurtVelocity.y,bishaAir?10:0);assert.equal(hits[0].hurtVelocity.x,bishaAir?-10:-20);assert(media.face>0&&media.actor>20);for(const n of bishaAir?[9792,21697,27078]:[15346,27078])assert(media.pcm.some(x=>x[2]===n));assert(trace.some(r=>r.uryuuBishaClock?.only));assert(trace.some(r=>r.uryuuArrow?.effects?.some(x=>x.source===(bishaAir?280:543))));
  }
  if(airGrants){
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1,"isolated reverse air grants");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","native stance");
   for(const [upper,skill] of [[true,false],[true,true],[false,true]]){
    const from=(await read()).f.tick;
    if(upper){await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="uryuu-up-j","native W+J launch");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");}
    else{await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===204,"original J1→J2→J3");await p.keyboard.up("Numpad1");}
    const grant=await wait(w=>w.f.p2.frame===(upper?371:217),"actual ground-to-air source grant");
    if(skill)await hold("Numpad4",100);else{await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="uryuu-air","real upper J air J");await p.keyboard.up("Numpad1");}
    const cast=await wait(w=>w.f.p2.active==="uryuu-air"&&w.f.uryuuAir?.phase===(skill?"air-u":"air-j"),"native actual air follow-up");
    assert.equal(cast.f.uryuuAir.from,upper?"砍技2":"砍3");
    const done=await wait(w=>w.f.p2.pose==="idle"&&!w.f.uryuuArrow.arrows.length,"original independent arrows and air follow-up recover"),trace=done.rows.filter(r=>r.tick>=from);
    assert(!trace.some(r=>r.tick>grant.f.tick&&r.tick<cast.f.tick&&r.p2.frame===1));assert(!trace.some(r=>r.contacts.length));
    assert(trace.some(r=>r.p2.frame===63)&&trace.some(r=>r.p2.frame>=68&&r.p2.frame<=70&&r.p2.y===570));
    console.log("actual ground-to-air grant",JSON.stringify({upper,skill,origin:grant.f.p2.frame,entry:cast.f.uryuuAir.from,frame:cast.f.p2.frame,landing:done.f.p2.y,landingFrames:[...new Set(trace.filter(r=>r.p2.frame>=68&&r.p2.frame<=70).map(r=>r.p2.frame))]}));
   }
  }
  if(airCounter){
   await p.keyboard.down("ArrowLeft");await wait(w=>gap(w)<35,"actual near source counter");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","counter ready");
   const from=(await read()).f.tick;
   await p.keyboard.down("j");await wait(w=>w.f.p1.frame===128,"P1 real original ground J");await p.keyboard.up("j");
   await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.frame===48&&w.f.p2.pose==="jump","actual source K windup before counter overlap");await p.keyboard.up("Numpad2");await p.keyboard.down("ArrowDown");
   await wait(w=>w.f.p1.frame>=133&&w.f.p1.frame<=140,"actual counter window finishes");await p.keyboard.up("ArrowDown");const got=await read(),window=got.rows.filter(r=>r.tick>=from),hit=window.flatMap(r=>r.contacts).find(h=>h.attacker==="p1");
   console.log("actual counter window",JSON.stringify(window.filter(r=>r.p1.frame>=128&&r.p1.frame<=133).map(r=>[r.tick,r.p1.frame,r.p2.frame,r.p1.x,r.p2.x,r.p2.y,r.p2.pose,r.contacts])));assert(hit,"actual overlap hit");
   console.log("actual Uryuu air counter",JSON.stringify(hit));
   assert.equal(hit.kind,"hit");assert.equal(hit.hurtVelocity.y,-3);
   const end=await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.hp===1000,"air hurt and actual landing recovery");const trace=end.rows.filter(r=>r.tick>=from);
   assert(trace.some(r=>r.p2.frame===985)&&trace.some(r=>r.p2.frame===992));assert(trace.some(r=>r.p2.frame>=985&&r.p2.frame<=992&&r.p2.y===570));assert.equal(end.f.p2.y,570);assert(!trace.some(r=>r.p2.pose==="guard"||r.p2.frame===68));
  }
  if(walkGates){
   for(const [label,key,up,active,first] of [["砍1","Numpad1",false,"candidate-j",144],["招1","Numpad4",false,"uryuu-ground-u",328],["招3","Numpad4",true,"uryuu-up-u",292],["砍技2","Numpad1",true,"uryuu-up-j",361]]){
    await p.keyboard.down("ArrowRight");
    const walking=await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.vecX===10&&w.f.p2.facing===1,"original walk grants "+label),old=walking.f;
    await p.keyboard.up("ArrowRight");if(up)await p.keyboard.down("ArrowUp");await p.keyboard.down(key);
    const cast=await wait(w=>w.f.p2.active===active,"true original walking route "+label);
    await p.keyboard.up(key);if(up)await p.keyboard.up("ArrowUp");
    const done=await wait(w=>w.f.p2.pose==="idle"&&!w.f.uryuuArrow.arrows.length,"real walking route returns "+label),trace=done.rows.filter(r=>r.tick>old.tick&&r.tick<=cast.f.tick);
    assert(trace.length>0&&trace.every(r=>r.p2.frame!==1));assert(cast.f.tick-old.tick<=2);assert([first,first+1].includes(cast.f.p2.frame));
    assert(!done.rows.some(r=>r.tick>old.tick&&r.contacts.length));console.log("actual walking grant",JSON.stringify({label,old:old.p2.frame,cast:cast.f.p2.frame,worlds:cast.f.tick-old.tick}));
   }
  }
  if(rain||rainWhiff){
   if(rainWhiff){await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1,"reverse rain setup");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","rain reverse idle");}
   const from=(await read()).f.tick,pcm0=(await p.evaluate(()=>uryuuObserved.sounds)).length;
   if(rain){await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad4");}else{
    const points=await Promise.all(["ArrowDown","Numpad4"].map(async(k,i)=>{const r=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(r);return {id:i+1,x:r.x+r.width/2,y:r.y+r.height/2};}));
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
   }
   await wait(w=>w.f.p2.active==="uryuu-down-u","true S+U entry");
   if(rain){await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");}else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   const spawn=await wait(w=>w.f.uryuuArrow.rain?.some(a=>a.symbolId===207),"F434 independent #207 source"),child=spawn.f.uryuuArrow.rain[0];
   console.log("actual rain spawn",JSON.stringify({owner:spawn.f.p2,target:spawn.f.p1,child}));
   assert.equal(child.x,spawn.f.p1.x);assert(child.y>=spawn.f.p1.y-500&&child.y<spawn.f.p1.y-495);assert.equal(child.facing,spawn.f.p2.facing);
   if(rainWhiff)await p.keyboard.down("a");
   const floor=await wait(w=>w.rows.some(r=>r.tick>=from&&r.uryuuArrow.rain?.some(a=>a.event==="land-shake")),"real source floor triggers F7");
   const floorRow=floor.rows.find(r=>r.tick>=from&&r.uryuuArrow.rain?.some(a=>a.event==="land-shake"));
   if(rainWhiff){await wait(w=>w.f.p2.pose==="idle"&&!w.f.uryuuArrow.rain?.length,"physical miss independent timeout");await p.keyboard.up("a");}
   const done=await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000&&!w.f.uryuuArrow.rain?.length,"rain owner and child cleanly end + source target restores");
   const trace=done.rows.filter(r=>r.tick>=from),hits=trace.flatMap(r=>r.contacts).filter(c=>c.detachedSymbol===207),pcm=(await p.evaluate(()=>uryuuObserved.sounds)).slice(pcm0),frames=trace.flatMap(r=>r.uryuuArrow.rain??[]);
   console.log("actual rain result",JSON.stringify({hits,floor:floorRow.uryuuArrow.rain[0],frames:[...new Set(frames.map(a=>a.frame))],paused:frames.filter(a=>a.frame===6).map(a=>a.y),pcm,glow:await p.evaluate(()=>uryuuObserved.rainGlow),victim:done.f.p1}));
   assert(frames.filter(a=>a.frame===6).length>15&&frames.some(a=>a.frame===30&&!a.attacking));assert.equal(floorRow.uryuuArrow.rain[0].y,585);assert(frames.every(a=>a.x===child.x));assert(await p.evaluate(()=>uryuuObserved.rainGlow)>0);for(const n of [21168,14576,18897,24768])assert(pcm.some(a=>a[2]===n));
   if(rain){assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter,h.hitType,h.hurtVelocity.y,h.hitVO.hurtType,h.hitVO.isBreakDef]),[["zh21",1000,950,6,20,0,false],["zh2",950,850,5,-14,0,true]]);assert(!trace.some(r=>r.p1.frame===790));}
   else{assert.equal(hits.length,0);assert(Math.abs(floorRow.p1.x-child.x)>50);}
  }
  if(downJ||downJReverse||downJWhiff||downJCancel){
   if(downJReverse||downJWhiff||downJCancel){await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1,"true reverse S+J setup");await p.keyboard.up("ArrowRight");await wait(w=>w.f.p2.pose==="idle","source reverse idle");}
   let from=(await read()).f.tick,grant=null;
   if(downJCancel){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===171,"source J2");await p.keyboard.up("Numpad1");grant=await wait(w=>w.f.p2.frame===185,"source S+J native F185");from=grant.f.tick;}
   const pcm0=(await p.evaluate(()=>uryuuObserved.sounds)).length;
   if(downJ){await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");}else{
    const points=await Promise.all(["ArrowDown","Numpad1"].map(async(k,i)=>{const r=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(r);return {id:i+1,x:r.x+r.width/2,y:r.y+r.height/2};}));
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
   }
   const cast=await wait(w=>w.f.p2.active==="uryuu-down-j","true S+J entry");
   if(downJ){await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");}else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   if(grant)assert(cast.f.tick-grant.f.tick<=2);
   if(downJWhiff){await wait(w=>w.f.p2.frame===252,"source first slow before target snapshot");await p.keyboard.down("k");}
   const moved=await wait(w=>w.f.uryuuDownJ?.event==="target-step"||w.rows.some(r=>r.tick>=from&&r.uryuuDownJ?.event==="target-step"),"original F254 target-based reposition"),step=moved.rows.find(r=>r.tick>=from&&r.uryuuDownJ?.event==="target-step");
   console.log("actual S+J target",JSON.stringify({p1:step.p1,p2:step.p2,slow:step.uryuuSlow,cast:cast.f.p2}));
   assert(Math.abs(Math.abs(step.p2.x-step.p1.x)-100)<.01&&Math.abs(step.p2.y-step.p1.y+40)<.01);
   if(downJWhiff){await wait(w=>w.f.p1.pose==="jump"&&w.f.p1.y<step.p1.y,"true opponent jump away from source target snapshot");await p.keyboard.up("k");}
   const end=await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000&&!w.f.uryuuArrow.arrows.length,"original S+J natural recovery"),trace=end.rows.filter(r=>r.tick>=from),hits=trace.flatMap(r=>r.contacts).filter(c=>c.id==="kj1"),pcm=(await p.evaluate(()=>uryuuObserved.sounds)).slice(pcm0);
   console.log("actual S+J result",JSON.stringify({hits,trace:trace.filter(r=>r.contacts.length).map(r=>({p1:r.p1,p2:r.p2})),slow:[...new Set(trace.map(r=>r.uryuuSlow?.left))],shadow:trace.filter(r=>r.uryuuArrow.shadows?.length).map(r=>r.uryuuArrow.shadows.length).slice(0,20),pcm,actor:end.f.p2,victim:end.f.p1}));
   assert(trace.some(r=>r.uryuuSlow?.left===30&&r.uryuuSlow.speedPlus===1/3)&&trace.some(r=>r.uryuuSlow?.left===0&&r.uryuuSlow.speedPlus===.5));
   assert(trace.some(r=>r.uryuuArrow.shadows?.length)&&trace.some(r=>r.uryuuArrow.effects?.some(e=>e.source===386)));
   assert(pcm.some(a=>a[2]===16934)&&pcm.some(a=>a[2]===27078));
   const blue=await p.evaluate(()=>({paint:uryuuObserved.downJShadowPaint,pixels:uryuuObserved.downJShadowBlue}));assert(blue.paint>0&&blue.pixels>0,JSON.stringify(blue));console.log("actual blue source shadow",JSON.stringify(blue));
   if(downJ)assert.deepEqual(hits.map(c=>[c.hpBefore,c.hpAfter,c.hitType,c.hurtVelocity.x,c.hurtVelocity.y]),[[1000,870,5,8,-8]]);
   if(downJReverse||downJCancel)assert.deepEqual(hits.map(c=>[c.hpBefore,c.hpAfter,c.hitType,c.hurtVelocity.x,c.hurtVelocity.y]),[[1000,870,5,-8,-8]]);
   if(downJWhiff){assert.equal(hits.length,0);const active=trace.filter(r=>[265,266,267].includes(r.p2.frame));assert(active.length>0&&active.every(r=>r.p1.y<r.p2.y-44.3),JSON.stringify(active.map(r=>[r.p2.frame,r.p1.y,r.p2.y])));}
   if(downJCancel)assert(!trace.some(r=>r.tick>grant.f.tick&&r.tick<cast.f.tick&&r.p2.frame===1));
  }
  if(upJ){
   await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk"&&gap(w)>60,"reverse W+J direction and separation");await p.keyboard.up("ArrowRight");
   const rev=(await wait(w=>w.f.p2.pose==="idle","reverse W+J stance")).f.tick;
   const points=await Promise.all(["ArrowUp","Numpad1"].map(async(k,i)=>{const r=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(r);return {id:i+1,x:r.x+r.width/2,y:r.y+r.height/2};}));
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});await wait(w=>w.f.p2.active==="uryuu-up-j","true reverse touch W+J");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   const ended=await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"reverse W+J natural return");assert(!ended.rows.some(r=>r.tick>=rev&&r.contacts.length),JSON.stringify(ended.rows.filter(r=>r.tick>=rev&&r.contacts.length)));assert(ended.rows.some(r=>r.tick>=rev&&r.p2.frame===366));
   await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===-1,"original reface after reverse W+J");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","neutral before true positive W+J");
   if(gap(await read())>60){await p.keyboard.down("ArrowLeft");await wait(w=>gap(w)<55,"physical upper J contact distance");await p.keyboard.up("ArrowLeft");}
   const stance=await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===-1&&w.f.p1.hp===1000,"true upper J stance"),from=stance.f.tick,pcm0=(await p.evaluate(()=>uryuuObserved.sounds)).length;
   await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="uryuu-up-j","original W+J source entry");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowUp");
   const h=await wait(w=>w.rows.some(r=>r.tick>=from&&r.contacts.some(c=>c.id==="kj2"&&c.attacker==="p2")),"true F366/367 attached hit");
   const hit=h.rows.filter(r=>r.tick>=from).flatMap(r=>r.contacts).find(c=>c.id==="kj2");console.log("actual upper J hit",JSON.stringify(hit));
   assert.deepEqual([hit.hpBefore,hit.hpAfter,hit.hitVO.power,hit.hitType,hit.hurtVelocity.x,hit.hurtVelocity.y],[1000,920,80,3,-10,-14]);
   const recover=await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"original W+J natural actor + victim recovery"),trace=recover.rows.filter(r=>r.tick>=from),pcm=(await p.evaluate(()=>uryuuObserved.sounds)).slice(pcm0);
   console.log("actual upper J landing",JSON.stringify({actor:recover.f.p2,victim:recover.f.p1,frames:[...new Set(trace.map(r=>r.p2.frame))],victimFrames:[...new Set(trace.map(r=>r.p1.frame))],pcm,ink:await p.evaluate(()=>uryuuObserved.upJMirror)}));
   assert(trace.some(r=>r.p2.frame===63)&&trace.some(r=>r.p2.frame===68)&&trace.some(r=>r.p2.frame===379&&r.p2.actionState===40));assert(trace.some(r=>r.p1.frame>=777&&r.p1.frame<=784)&&!trace.some(r=>r.p1.frame===790));
   assert(pcm.some(a=>a[2]===16405)&&pcm.some(a=>a[2]===8261)&&pcm.some(a=>a[2]===3990));assert(await p.evaluate(()=>uryuuObserved.upJMirror)>0);

  }
  if(upper){
   if(gap(await read())>90){await p.keyboard.down("ArrowLeft");await wait(w=>gap(w)<85,"physical upper U contact distance");await p.keyboard.up("ArrowLeft");}
   const stance=await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===-1&&w.f.p1.hp===1000,"true upper U stance");
   const from=stance.f.tick,pcm0=(await p.evaluate(()=>uryuuObserved.sounds)).length;
   await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.frame>=292&&w.f.p2.frame<303&&w.f.p2.active==="uryuu-up-u","original W+U source entry");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");
   const h=await wait(w=>w.rows.some(r=>r.tick>=from&&r.contacts.some(c=>c.id==="zh3"&&c.attacker==="p2")),"true F303/304 original attached HitVO");
   const hit=h.rows.filter(r=>r.tick>=from).flatMap(r=>r.contacts).find(c=>c.id==="zh3");assert.deepEqual([hit.hpBefore,hit.hpAfter,hit.hitVO.power,hit.hitType,hit.hurtVelocity.x,hit.hurtVelocity.y],[1000,850,150,5,-10,-16]);
   await wait(w=>w.f.p1.frame===790,"source Ichigo true F790 fly");
   await wait(w=>w.f.p1.frame===795,"source Ichigo true F795 land");
   const recover=await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"original W+U natural recovery");
   const trace=recover.rows.filter(r=>r.tick>=from),pcm=(await p.evaluate(()=>uryuuObserved.sounds)).slice(pcm0);
   assert(trace.some(r=>r.p2.frame===311&&r.p2.actionState===40));assert(trace.some(r=>r.uryuuArrow.gray===20));assert(pcm.some(a=>a[2]===14818)&&pcm.some(a=>a[2]===27078));
   console.log("actual upper U",JSON.stringify({hit,land:recover.f.p1.y,gray:trace.some(r=>r.uryuuArrow.gray===20),pcm}));
   if(recover.f.p1.y<570){await p.keyboard.down("d");await wait(w=>w.f.p1.y===570,"P1 actually walks off source roof before next route");await p.keyboard.up("d");await wait(w=>w.f.p1.pose==="idle","P1 floor ready");}
   if(gap(await read())<45){await p.keyboard.down("ArrowRight");await wait(w=>gap(w)>80&&w.f.p2.facing===1,"P2 turns away at range");await p.keyboard.up("ArrowRight");}
   else{await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.facing===1&&w.f.p2.pose==="walk","P2 turns reverse");await p.keyboard.up("ArrowRight");}
   const neutral=await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===1,"reverse W+U neutral"),rev=neutral.f.tick;
   const points=await Promise.all(["ArrowUp","Numpad4"].map(async(k,i)=>{const r=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(r);return {id:i+1,x:r.x+r.width/2,y:r.y+r.height/2};}));
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});await wait(w=>w.f.p2.active==="uryuu-up-u","true reverse touch W+U");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   const ended=await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.frame===1,"reverse W+U returns");assert(!ended.rows.some(r=>r.tick>=rev&&r.contacts.length));assert(ended.rows.some(r=>r.tick>=rev&&r.p2.frame===303));
  }
  if(!upJ&&!downJ&&!downJReverse&&!downJWhiff&&!downJCancel&&!rain&&!rainWhiff&&!walkGates&&!airChain&&!airDirect&&!airCounter&&!airThird&&!airGrants){
  await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1,"reverse physical direction");await p.keyboard.up("ArrowRight");
  w=await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===1,"reverse stand");const reverse=w.f.tick;
  if(chain){const b=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2,id:4}]});await wait(w=>third?w.f.p2.frame===204&&w.f.p2.vecX===-5:w.f.p2.frame===171&&w.f.p2.vecX===15,"reverse real touch original follow-on");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
  else await hold("Numpad1",100);
  await wait(w=>w.f.uryuuArrow.arrows.some(a=>a.facing===1&&a.phase==="flight"),"reverse touched J launches real arrow");
  w=await wait(w=>w.f.p2.pose==="idle"&&!w.f.uryuuArrow.arrows.length,"reverse arrow timeout and return");
  assert(!w.rows.some(r=>r.tick>=reverse&&r.contacts.length));assert(w.rows.some(r=>r.tick>=reverse&&r.p2.frame===149));
  assert(w.rows.some(r=>r.tick>=reverse&&r.uryuuArrow.arrows.some(a=>a.facing===1&&a.hold===1)));if(chain)assert(w.rows.some(r=>r.tick>=reverse&&r.uryuuArrow.arrows.some(a=>a.kind==="k2"&&a.facing===1&&a.hold===1)));if(third)assert(w.rows.some(r=>r.tick>=reverse&&r.uryuuArrow.arrows.filter(a=>a.kind?.startsWith("k3")&&a.facing===1).length===3));
  await p.keyboard.down("ArrowLeft");await wait(w=>gap(w)<31,"close Ichigo response");await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","close ready");
  await p.keyboard.down("j");await wait(w=>w.f.p1.pose==="attack","P1 key J");await p.keyboard.up("j");
  w=await wait(w=>w.rows.some(r=>r.contacts.some(h=>h.attacker==="p1"&&h.sourceFrame===131&&h.hpAfter===960)),"source P1 retaliation");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","reaction return");
  }
  const d=await p.evaluate(()=>({rows:bvnStockTrainingFightEvidence.rows,hud:bvnStockTrainingFightEvidence.hud,obs:uryuuObserved}));
  assert(d.hud.draws.some(r=>r.id==="portrait-uryuu"&&r.seat==="p2"));assert(d.rows.every(r=>r.p2.energy===150&&r.p2.energyMax===150));if(d.hud.energy)assert.deepEqual([d.hud.energy[1].energy,d.hud.energy[1].energyMax],[150,150]);assert(d.obs.actor&&d.obs.j1&&d.obs.arrow&&d.obs.impact);
  assert(new Set(d.obs.projectiveCells).size>=4);
  if(!upJ&&!downJ&&!downJReverse&&!downJWhiff&&!downJCancel&&!rain&&!rainWhiff&&!walkGates&&!airChain&&!airDirect&&!airCounter&&!airThird&&!airGrants)assert(d.rows.some(r=>r.p2.frame===985));if(third)for(const face of [-1,1])for(const angle of [7,25,46])assert(d.obs.rotatedArrows.some(v=>v[0]===face&&v[1]===angle),"actual rotated arrow "+face+"/"+angle);
  if(!upJ&&!downJ&&!downJReverse&&!downJWhiff&&!downJCancel&&!rain&&!rainWhiff&&!walkGates&&!airChain&&!airDirect&&!airCounter&&!airThird&&!airGrants)for(const fmt of [[22050,1,9868],[22050,1,16128],[22050,1,7423]])assert(d.obs.sounds.some(a=>a.join()===fmt.join()),"missing source sound "+fmt);
  if(!upJ&&!downJ&&!downJReverse&&!downJWhiff&&!downJCancel&&!rain&&!rainWhiff&&!walkGates&&!airChain&&!airDirect&&!airCounter&&!airThird&&!airGrants)assert(d.obs.sounds.some(f=>f[0]===44100&&f[1]===2&&[13824,16128].includes(f[2])));
  console.log(JSON.stringify({fighter:"uryuu",slot:14,energy:[d.rows.at(-1).p2.energy,d.rows.at(-1).p2.energyMax],ranged:hit,range:hitRow.p2.x-hitRow.p1.x,reverseWhiff:true,retaliation:d.rows.flatMap(r=>r.contacts).find(h=>h.attacker==="p1"),paint:{actor:d.obs.actor,j1:d.obs.j1,arrow:d.obs.arrow,impact:d.obs.impact},sounds:d.obs.sounds}));
  }
  await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
  const title=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
  await mid(title(w));w=await wait(w=>w.pause.paint.focus==="game-title","title focus");await mid(title(w));
  const yes=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yes(w));
  w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yes(w));
  const out=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"title returned");
  await p.clock.runFor(3500);assert.equal((await read()).f.tick,out.f.tick);assert(await p.locator("#local-duel-controls").isHidden());
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);

 }
}finally{await b.close();}
