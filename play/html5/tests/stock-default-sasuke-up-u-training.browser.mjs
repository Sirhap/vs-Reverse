import {readIchigoNarutoJ1TargetBody} from "../core/stock-naruto-j.mjs";
import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_SASUKE_MISSING,parts={manifest:"stock-sasuke-up-u/manifest.json",atlas:"stock-sasuke-up-u/up-u.png",fullClip:"stock-sasuke-up-u/sound-62.wav",swing:"stock-sasuke-up-j/sound-155.wav"};
 const reverse=process.env.BVN_SASUKE_REVERSED==="1",chain=process.env.BVN_SASUKE_CHAIN==="1",walking=process.env.BVN_SASUKE_WALK==="1";assert([reverse,chain,walking].filter(Boolean).length<=1);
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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(image.width===59&&image.height===1110&&this.canvas.id==="duel")m.actor++;if(image.width===152&&image.height===1442&&this.canvas.id==="duel")m.upU=(m.upU??0)+1;if(this.canvas.id==="duel"&&this.globalCompositeOperation==="hard-light")m.impact=(m.impact??0)+1;if(image.width===102&&image.height===64&&this.canvas.width===110)m.portrait=true;return orig.call(this,image,...a);};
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
 // Walk to original source marker range, not a fake teleport.
 const gap=Number(process.env.BVN_SASUKE_GAP??80);
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<gap,"approach original W+U range");await p.keyboard.up("ArrowLeft");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&w.f.p2.facing===-1&&w.f.p1.facing===1,"near standing");
 if(reverse){
  await p.keyboard.down("d");await p.keyboard.down("k");
  await wait(w=>w.f.p1.x>w.f.p2.x+45,"reverse cross");await p.keyboard.up("d");await p.keyboard.up("k");
  await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.facing===1&&w.f.p1.x>w.f.p2.x+20,"reverse land");
  const before=(await read()).f.p1.x-(await read()).f.p2.x;
  await p.keyboard.down(before>gap?"ArrowRight":"ArrowLeft");await wait(w=>Math.abs(w.f.p1.x-w.f.p2.x-gap)<4,"reverse W+U range");await p.keyboard.up(before>gap?"ArrowRight":"ArrowLeft");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===1,"reverse near");
 }
 if(chain){
  await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="sasuke-ground-u","original U");await p.keyboard.up("Numpad4");
  await wait(w=>w.f.p2.frame===384&&w.f.p2.active==="sasuke-ground-u","original U F384 grant");
  await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");
 }else if(reverse){
  const points=[];for(const [id,key] of [[3,"ArrowUp"],[4,"Numpad4"]]){
   const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(r);points.push({x:r.x+r.width/2,y:r.y+r.height/2,id});
  }
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
 }else {if(walking){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk","actual source walking");}await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");}
 await wait(w=>w.f.p2.active==="sasuke-up-u","original W+U start");
 if(reverse)await touchUp();else {await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");if(walking)await p.keyboard.up("ArrowLeft");}
 await wait(w=>w.f.p2.frame>=468&&w.f.p2.frame<=476,"W+U last marker");
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","original fall and landing");
 const d=await p.evaluate(()=>({rows:bvnStockTrainingFightEvidence.rows,hud:bvnStockTrainingFightEvidence.hud,obs:window.sasukeObserved}));
 const contacts=d.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2");
 console.log(JSON.stringify({reverse,chain,walking,gap,contacts,source:d.rows.filter(r=>r.p2.active==="sasuke-up-u").map(r=>[r.tick,r.p2.frame,r.p2.sasukeUpUSource,r.p2.x,r.p2.y,r.p1.x,r.p1.y,r.p1.hp]),victim:[...new Set(d.rows.map(r=>r.p1.frame))],obs:d.obs}));
 assert(d.obs.upU>0);
 assert(d.obs.sounds.filter(n=>n===31104).length===1&&d.obs.sounds.includes(19584)&&d.obs.sounds.filter(n=>n===8064).length>=2);
 assert(d.rows.some(r=>r.p2.sasukeUpUSource?.qiDelta===5)&&d.rows.some(r=>r.p2.sasukeUpUSource?.shadow)&&d.rows.some(r=>r.sasukeDownJ.shadow.length));
 assert(d.rows.some(r=>r.p2.frame===67||r.p2.frame===73||r.p2.frame===74));
 const own=contacts.filter(c=>["zh3","zh31"].includes(c.id));
 if(!chain){assert.deepEqual(own.map(h=>[h.sourceFrame,h.hpAfter,h.hitVO.hurtType]),[[460,950,0],[468,890,1]]);
  assert.deepEqual(own.map(h=>h.hurtVelocity.y),[-13,-8]);
 }
 if(chain){assert(d.rows.some(r=>r.p2.sasukeUSource?.frame===384));assert.deepEqual(contacts.map(h=>[h.sourceFrame,h.hpAfter]),[[373,960],[380,890]]);
  for(const f of [460,461,468,469]){const r=d.rows.filter(r=>r.p2.active==="sasuke-up-u"&&r.p2.frame===f&&r.worldRan);assert(r.length&&r.every(r=>r.p1.active==="zhao3-fly"&&!readIchigoNarutoJ1TargetBody(r.p1.frame)));}
 }
 for(const h of own){const hit=d.rows.findIndex(r=>r.contacts?.includes(h)||r.contacts?.some(c=>c.id===h.id&&c.sourceFrame===h.sourceFrame));
  assert(d.rows.slice(hit+1,hit+24).every(r=>!r.worldRan&&r.p2.frame===h.sourceFrame));
 }
 if(own.length)assert(d.rows.some(r=>r.sasukeDownJ.effects.some(e=>e.source===651)));
 assert(own.every(h=>h.hitType===3&&Math.sign(h.hurtVelocity.x)===(reverse?1:-1)));
 await p.keyboard.down(reverse?"ArrowLeft":"ArrowRight");await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>330,"far standing");await p.keyboard.up(reverse?"ArrowLeft":"ArrowRight");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===(reverse?1:-1),"far source-facing idle");
 const tick=(await read()).f.tick;await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");
 await wait(w=>w.f.p2.active==="sasuke-up-u","far W+U");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowUp");
 await wait(w=>w.f.p2.pose==="idle","far W+U returns");
 const far=await p.evaluate(tick=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>tick),tick);
 assert(far.some(r=>r.p2.frame===468));assert(!far.some(r=>r.contacts?.length));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert(await p.locator("#local-duel-controls [data-key=ArrowUp]").evaluate(e=>e.hidden));
 await p.clock.runFor(3500);assert.equal((await read()).f.tick,exited.f.tick);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({fighter:"sasuke",source:548,frames:[...new Set(d.rows.map(r=>r.p2.frame))],contacts:d.rows.flatMap(r=>r.contacts),paint:d.obs.upU,impact:d.obs.impact,voices:d.obs.sounds,portrait:true,title:true}));
 }
}finally{await b.close();}
