import {verifyChadDash} from "./verify-chad-dash.mjs";
import {verifyChadDefense} from "./verify-chad-defense.mjs";
import {verifyChadGuard} from "./verify-chad-guard.mjs";
import {verifyChadGroundGrants} from "./verify-chad-ground-grants.mjs";
import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_CHAD_DU_MISSING,parts={dashShadow:"stock-chad-dash/shadow.png",guard:"zhao3-contact-fx/guard-554.png",manifest:"stock-chad-down-u/manifest.json",atlas:"stock-chad-down-u/actor.png",shadow:"stock-chad-down-u/shadow.png",cue:"stock-chad-down-u/sound-197.wav"};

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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(image.width===82&&image.height===567&&this.canvas.id==="duel"){const k=this.globalAlpha<1?"dashShadow":"dashActor";m[k]=(m[k]??0)+1;}if(image.width===110&&image.height===538&&this.canvas.id==="duel")m.dashInk=(m.dashInk??0)+1;if(image.width===52&&image.height===462&&this.canvas.id==="duel")m.chadGuardSpark=(m.chadGuardSpark??0)+1;if(image.width===152&&image.height===3170&&this.canvas.id==="duel")m.chadDefender=(m.chadDefender??0)+1;if(image.width===64&&image.height===119&&this.canvas.id==="duel")m.guardDraws=(m.guardDraws??0)+1;if(image.width===220&&image.height===1051&&this.canvas.id==="duel")m.guard554=(m.guard554??0)+1;if(image.width===257&&image.height===3356&&this.canvas.id==="duel"){if(this.globalAlpha<1)m.stamps=(m.stamps??0)+1;else m.actor++;}if(image.width===197&&image.height===1773&&this.canvas.id==="duel")m.ink++;if(image.width===102&&image.height===64&&this.canvas.width===110)m.portrait=true;return orig.call(this,image,...a);};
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
 await tap(275,217);await wait(w=>w.s.seats[1].slot===13,"P2 Chad focus");
 if(!(await read()).s.seats[1].frame)await tap(275,217);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","chad"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Chad asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="chad"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.chadObserved);assert.equal(paints.ink+paints.actor,0);
  assert(!paints.sounds.includes(16232));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 await wait(idle,"initial rest");const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<=128,"real close");await p.keyboard.up("ArrowLeft");await wait(idle,"close settled");
 const initial=(await read()).f,start=initial.tick;
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.frame>=375&&w.f.p2.frame<=380,"upper attack");await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");
 await wait(w=>idle(w)&&w.f.p1.hp===1000,"real recovery");
 const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2");
 console.log(JSON.stringify({hits:hits.map(h=>[h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType]),frames:[...new Set(rows.map(r=>r.p2.frame))],samples:await p.evaluate(()=>window.chadObserved.sounds),fx:rows.flatMap(r=>r.chadJ4?.effects??[]).map(x=>x.source).slice(0,20)}));
 assert.deepEqual(hits.map(h=>[h.id,h.hpBefore,h.hpAfter]),[["zh2",1000,920]]);
 assert(rows.some(r=>r.chadJ4?.effects.some(x=>x.source===651)));
 const proof=await p.evaluate(()=>window.chadObserved);console.log("observed",JSON.stringify(proof));assert(proof.formats.some(x=>x.join()==="16232,22050,2")&&proof.formats.some(x=>x.join()==="8064,11025,1")&&proof.formats.some(x=>x.join()==="17280,44100,1")&&proof.actor>20&&proof.ink>5&&proof.stamps>0&&[3990].every(n=>proof.sounds.includes(n)));
 assert(rows.some(r=>r.p1.frame>=777&&r.p1.frame<=784&&r.p1.y<540)&&rows.some(r=>r.p2.frame===369)&&rows.some(r=>r.chadDownJ?.gold===20));
 const finalQi=rows.find(r=>r.contacts?.some(h=>h.id==="zh2")).p2.qi;assert(finalQi>=initial.p2.qi&&finalQi<=300);
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>280,"reverse remote");await p.keyboard.up("ArrowRight");await wait(idle,"reverse idle");
 const farStart=(await read()).f.tick,cdp=await c.newCDPSession(p),box=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox();assert(box?.width);
 const up=await p.locator('#local-duel-controls [data-key="ArrowDown"]').boundingBox();assert(up);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:box.x+box.width/2,y:box.y+box.height/2},{id:8,x:up.x+up.width/2,y:up.y+up.height/2}]});
 await wait(w=>w.f.p2.frame>=373&&w.f.p2.frame<=381,"real reversed touch S+U");await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(idle,"reverse exits");
 const misses=(await trace()).filter(r=>r.tick>farStart);assert(misses.some(r=>r.p2.frame===369)&&misses.some(r=>r.p2.frame===372)&&!misses.some(r=>r.contacts?.length));
 if(process.env.BVN_CHAD_DASH==="1")await verifyChadDash({p,c,read,wait,trace});
 if(process.env.BVN_CHAD_DEFENSE==="1")await verifyChadDefense({p,read,wait,trace});
 if(process.env.BVN_CHAD_VERIFY_GUARD==="1")await verifyChadGuard({p,read,wait,idle,trace});
 if(process.env.BVN_CHAD_VERIFY_GRANTS==="1")await verifyChadGroundGrants({p,read,wait,idle,trace});
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert(await p.locator('#local-duel-controls [data-key="ArrowDown"]').isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({draws:[proof.actor,proof.ink],formats:proof.formats,qi:[initial.p2.qi,finalQi],touch:true,miss:true,retired:true}));
 }
}finally{await b.close();}
