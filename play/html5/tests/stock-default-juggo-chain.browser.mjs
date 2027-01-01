import {verifyJuggoThrowBuffer} from "./juggo-throw-buffer-evidence.mjs";
import {verifyJuggoThrows} from "./juggo-throws-evidence.mjs";
import {verifyJuggoAirDash} from "./juggo-air-dash-evidence.mjs";
import {verifyJuggoAirHurt} from "./juggo-air-hurt-evidence.mjs";
import {verifyJuggoAirU} from "./juggo-air-u-evidence.mjs";
import {verifyJuggoAirJ} from "./juggo-air-j-evidence.mjs";
import {verifyJuggoLandingJ} from "./juggo-landing-j-evidence.mjs";
import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_JUGGO_CHAIN_MISSING,parts={manifest:"stock-juggo-chain/manifest.json",atlas:"stock-juggo-chain/actor.png",voice:"stock-juggo-chain/sound-66.wav",air:"stock-juggo-air/manifest.json","dash-fx":"stock-air-dash-fx/air.png","dash-art":"candidate-dash/juggo/dash.png","throw-art":"stock-juggo-throws/actor.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.juggoObserved={motion:0,first:0,sounds:[],formats:[],actor:0,tint:0,air:0,throws:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
   if(this.canvas.id==="duel"&&image.width===82&&image.height===959)m.throws++;
   if(this.canvas.id==="duel"&&image.width===222&&image.height===1992)m.air++;
   if(this.canvas.id==="duel"&&image.width===49&&image.height===885)m.motion++;
   if(this.canvas.id==="duel"&&image.width===55&&image.height===157)m.first++;
   if(this.canvas.id==="duel"&&image.width===84&&image.height===1364){m.actor++;const t=this.getTransform();if(Math.abs(t.b)>.1&&Math.abs(t.c)>.1)m.tint++;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label,stepMs=22){for(let i=0;i<1450;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(stepMs);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const titleGeneration=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 if(missing==="dash-fx"){
  const fail=await wait(w=>w.notice?.includes("暂时无法进入练习"),"common air-dash cold refusal");
  assert(blocked>0&&!fail.s&&!fail.admitted&&!fail.f);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  assert((await p.evaluate(()=>juggoObserved.actor))===0);
  console.log(JSON.stringify({missing,blocked,admitted:false,phase:"practice-package",notice:fail.notice}));
 }else{
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好"),"stock practice package");
 if(!w.s)await mid(w.t.rows.find(r=>r.key==="training"));
 await wait(w=>w.s?.stage==="fighter"&&w.s.inputReady,"fighters");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1");
 await tap(617,194);await wait(w=>w.s.seats[1].slot===17,"P2 original Juggo focus");
 if(!(await read()).s.seats[1].frame)await tap(617,194);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","juggo"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Juggo asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="juggo"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.juggoObserved);assert.equal(paints.actor,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const cdp=await c.newCDPSession(p),rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 async function touch(down,key="Numpad1"){if(!down)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const q=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();assert(q?.width);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:q.x+q.width/2,y:q.y+q.height/2}]});}
 const mirror=process.env.BVN_JUGGO_MIRROR==="1";
 if(mirror){
  await wait(ready,"mirror birth");
  await p.keyboard.down("KeyD");await wait(w=>w.f.p2.x-w.f.p1.x<60&&w.f.p2.x>w.f.p1.x,"approach target by P1 real walk",4);
  await p.keyboard.down("KeyK");await wait(w=>w.f.p1.x>w.f.p2.x+45&&w.f.p1.pose==="jump","P1 real cross jump",4);await p.keyboard.up("KeyD");await p.keyboard.up("KeyK");
  await wait(ready,"actual opposite-side landing");
  await p.keyboard.down("KeyA");await wait(w=>w.f.p1.facing===-1&&w.f.p1.pose==="walk","P1 face back",4);await p.keyboard.up("KeyA");await wait(ready,"mirrored stand");
  const now=(await read()).f;assert(now.p1.x>now.p2.x&&now.p1.facing===-1&&now.p1.y===now.p2.y);
 }
 if(process.env.BVN_JUGGO_THROW_BUFFER){assert(!mirror&&!missing);await verifyJuggoThrowBuffer({p,wait,read,rows,ready,age:Number(process.env.BVN_JUGGO_THROW_BUFFER)});}
 else if(process.env.BVN_JUGGO_THROWS)await verifyJuggoThrows({p,wait,read,rows,ready,mirror,touch});
 else if(process.env.BVN_JUGGO_AIR_DASH)await verifyJuggoAirDash({p,wait,read,rows,ready,mirror,route:process.env.BVN_JUGGO_AIR_DASH,touch});
 else if(process.env.BVN_JUGGO_AIR_HURT)await verifyJuggoAirHurt({p,read,wait,ready,rows,route:process.env.BVN_JUGGO_AIR_HURT,touch});
 else if(process.env.BVN_JUGGO_AIR_U)await verifyJuggoAirU({p,read,wait,ready,rows,mirror,touch});
 else if(process.env.BVN_JUGGO_AIR_J)await verifyJuggoAirJ({p,read,wait,ready,rows,mirror,touch});
 else if(process.env.BVN_JUGGO_LANDING_J)await verifyJuggoLandingJ({p,read,wait,ready,rows,mirror});
 else for(const near of mirror?[true]:[false,true]){
  await wait(ready,"ready");let w=await read(),inward=w.f.p2.x>w.f.p1.x?"ArrowLeft":"ArrowRight",away=inward==="ArrowLeft"?"ArrowRight":"ArrowLeft",gap=Math.abs(w.f.p2.x-w.f.p1.x);
  if(near){await p.keyboard.down(inward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<=29&&z.f.p2.facing===(inward==="ArrowLeft"?-1:1),"near actual walk",4);await p.keyboard.up(inward);}
  else {await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>240&&z.f.p2.facing===(away==="ArrowLeft"?-1:1),"remote reverse",4);await p.keyboard.up(away);}
  await wait(ready,"real stand");
  const pre=(await read()).f,t=pre.tick,media0=await p.evaluate(()=>({draws:juggoObserved.actor,tints:juggoObserved.tint,sounds:juggoObserved.formats.length}));
  await p.keyboard.down("Numpad1");await wait(z=>[120,121].includes(z.f.p2.frame),"J1 true start",4);await p.keyboard.up("Numpad1");
  for(const [grant,start,tapInput] of [[126,138,false],[147,162,true]]){
   await wait(z=>z.f.p2.frame===grant,"source grant "+grant,4);
   if(tapInput)await touch(true);else await p.keyboard.down("Numpad1");
   await wait(z=>[start,start+1].includes(z.f.p2.frame),"actual direct "+start,4);
   if(tapInput)await touch(false);else await p.keyboard.up("Numpad1");
  }
  await wait(z=>z.f.p2.frame===174,"source J3 opens no fourth-J grant",4);
  await p.keyboard.down("Numpad1");await wait(z=>z.f.p2.frame===184,"held J remains in original J3",4);await p.keyboard.up("Numpad1");
  await wait(ready,"source F186 and victim recover");const h=await rows(t),hit=h.flatMap(z=>z.contacts).filter(q=>q.attacker==="p2"),media=await p.evaluate(m=>({draws:juggoObserved.actor-m.draws,tints:juggoObserved.tint-m.tints,sounds:juggoObserved.formats.slice(m.sounds)}),media0);
  for(const [grant,start] of [[126,138],[147,162]]){
   const i=h.findIndex(z=>[start,start+1].includes(z.p2.frame));assert(i>0&&h[i-1].p2.frame>=grant&&h[i-1].p2.frame<=grant+1);}
  const starts=h.filter((r,i)=>r.p2.active==="candidate-j"&&(i===0||h[i-1].p2.active!=="candidate-j"));assert.equal(starts.length,1);
  const contacts=hit.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter,q.hurtVelocity]),effects=[...new Set(h.flatMap(z=>z.juggoChainFx?.effects?.map(e=>e.source)??[]))];
  if(near&&mirror)assert(hit.every(q=>q.hurtVelocity.x===({k1:2,k2:6,k3:3})[q.id]));
  console.log(JSON.stringify({near,mirror,contacts,effects,media,ends:h.filter(z=>[121,140,167,174,179].includes(z.p2.frame)&&z.worldRan).map(z=>[z.p2.frame,z.p1.x,z.p1.y,z.p2.x,z.p2.vecX])}));
  assert(media.draws>40&&media.tints>0);assert(h.some(z=>z.p2.frame===179&&z.p2.actionState===40));assert(h.filter(z=>z.p2.active==="candidate-j").every(z=>z.p2.energy===pre.p2.energy&&z.p2.qi===pre.p2.qi&&z.p2.frame<=186));
  for(const [len,hz,count] of [[8064,44100,2],[5787,11025,1],[4130,11025,1]])assert.equal(media.sounds.filter(x=>x.join()===[len,hz,1].join()).length,count,JSON.stringify({cue:[len,hz],sounds:media.sounds}));
  assert.deepEqual(hit.map(q=>[q.id,q.hitType,q.hpAfter]),near?[["k1",2,960],["k2",2,920],["k3",3,840]]:[]);
  if(near){const stopped=h.filter(z=>z.contacts.some(q=>q.attacker==="p2")).map(z=>{let n=0;while(h.some(r=>r.tick===z.tick+n+1&&!r.worldRan))n++;return n;});console.log(JSON.stringify({nativeHitstop:stopped}));assert.deepEqual(stopped,[2,2,23]);assert(h.some(z=>z.p1.y<570)&&effects.includes(651));assert(h.some(z=>z.juggoChainFx?.cues?.includes(9)));assert.equal(media.sounds.filter(x=>x.join()==="8064,11025,1").length,1);assert.equal(hit.at(-1).hurtVelocity.y,-14);}else assert(!effects.includes(651));

 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause.titleConfirm.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({juggoChain:!missing,retired:true}));
 }
 }
}finally{await b.close();}
