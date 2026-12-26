import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_SASUKE_MISSING,parts={capture:"stock-sasuke-throw1/capture.png",contact:"stock-catch-hit/catch-hit.wav"};
const reverse=process.env.BVN_SASUKE_REVERSED==="1",second=process.env.BVN_SASUKE_THROW==="2",key=second?"Numpad4":"Numpad1";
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
  CanvasRenderingContext2D.prototype.drawImage=function(im,...a){if(this.canvas.id==="duel"){
   if(im.width===70&&im.height===82)m.actor++;if(im.width===134&&im.height===630)m.ink++;
   if(this.globalCompositeOperation==="hard-light")m.shock=(m.shock??0)+1;
  }return orig.call(this,im,...a);};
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
 // A distant direction + J/U does not latch a future point-blank capture.
 await p.keyboard.down("ArrowLeft");await p.keyboard.down(key);await p.clock.runFor(170);assert(Math.abs((await read()).f.p2.x-(await read()).f.p1.x)>60);
 await p.keyboard.up(key);await p.keyboard.up("ArrowLeft");await wait(w=>w.f.p2.pose==="idle","far recovery");
 assert(!(await p.evaluate(()=>bvnStockTrainingFightEvidence.rows.some(r=>["sasuke-throw1","sasuke-throw2"].includes(r.p2.active)))));
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p1.hp===1000,"native post-action refill");
 const startSide=(await read()).f;
 if((startSide.p1.x>startSide.p2.x)!==reverse){
  const towards=reverse?"ArrowLeft":"ArrowRight",cross=reverse?"d":"a",d=reverse?1:-1;
  if(Math.abs(startSide.p1.x-startSide.p2.x)>55){await p.keyboard.down(towards);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<55,"near cross");await p.keyboard.up(towards);}
  await p.keyboard.down(cross);await p.keyboard.down("k");await wait(w=>(w.f.p1.x-w.f.p2.x)*d>52,"genuine jump over opponent");
  await p.keyboard.up(cross);await p.keyboard.up("k");await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.facing===d,"landing opposite side");
 }
 const dir=reverse?"ArrowRight":"ArrowLeft",cdp=await c.newCDPSession(p);
 async function points(keys){return Promise.all(keys.map(async(key,i)=>{const rect=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();assert(rect,key);return {id:i+1,x:rect.x+rect.width/2,y:rect.y+rect.height/2};}));}
 async function press(keys){await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:await points(keys)});}
 // Handled by the real guard host: block is active when sh1 catches, not a manufactured standing target.
 await p.keyboard.down("s");await wait(w=>w.f.p1.frame===756&&w.f.p1.guarding,"guard");
 if(reverse)await press([dir]);else await p.keyboard.down(dir);
 // Read the actual two facing source body edges after the pending 4px walk;
 // teleport-U can leave the defenders planted at a different angle than J.
 await wait(w=>{const a=w.f.p2,b=w.f.p1,aw=1319*21529/65536/20,bw=1319*23976/65536/20,
  ax=a.x+a.vecX*.5+(a.facing===1?-11.35:11.35-aw),bx=b.x+(b.facing===1?4.7:-4.7-bw);
  return a.active==="move"&&a.pose==="walk"&&b.frame===756&&(a.facing===1?ax<bx&&bx-ax-aw<1:ax>=bx&&ax-bx-bw<1);
 },"approach live native body perimeter, no guessed delay");
 const catchTick=(await read()).f.tick;await p.evaluate(()=>{sasukeObserved.sounds=[];});
 if(reverse)await press([dir,key]);else await p.keyboard.down(key);
 await wait(w=>w.f.p2.active===(second?"sasuke-throw2":"sasuke-throw1"),"direction+J near native #548 catch");
 if(reverse)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 else{await p.keyboard.up(dir);await p.keyboard.up(key);}
 await wait(w=>w.f.p1.active==="hurt"&&w.f.p1.frame===777,"stopped #642 original held");
 await p.keyboard.up("s");await wait(w=>w.f.p1.hp===(second?850:950),"independently overlapping sh12");
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","natural 2 recoveries");
 const d=await p.evaluate(t=>({rows:bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>t),obs:sasukeObserved}),catchTick),hits=d.rows.flatMap(r=>r.contacts??[]);
 console.log(JSON.stringify({hits,obs:d.obs,casts:d.rows.filter(r=>r.worldRan&&["sasuke-throw1","sasuke-throw2"].includes(r.p2.active)).map(r=>[r.tick,r.p2.frame,r.p1.frame,r.p1.hp,r.p1.hitGap])}));
 assert.deepEqual(hits.map(h=>[h.id,h.hitType,h.sourceFrame,h.hpAfter]),second?[["sh2",11,508,1000],["sh22",9,515,850]]:[["sh1",11,488,1000],["sh12",6,493,950]]);
 assert(hits[1].hurtVelocity.x===(second?0:reverse?5:-5));assert.equal(hits[1].hurtVelocity.y,second?-11:0);
 for(const event of hits){const index=d.rows.findIndex(r=>r.contacts?.some(h=>h.id===event.id));let count=0;while(d.rows[index+1+count]?.worldRan===false)count++;assert.equal(count,23,"24-count original hitstop "+event.id);}
 assert(d.rows.some(r=>r.p1.frame===777&&r.p2.frame===(second?514:492)&&r.p1.hitGap===0));
 if(second){assert(d.rows.some(r=>r.p1.actionState===22&&r.p1.y<570&&r.p1.hp===850));assert(d.rows.some(r=>r.sasukeDownJ.shadow.some(s=>s.action==="sasuke-throw2")));assert(d.obs.shock>0);}else assert(d.rows.some(r=>r.p1.frame===784&&r.p1.hp===950));assert(d.rows.some(r=>r.sasukeJ3?.effects?.some(e=>e.source===397)));
 assert(d.rows.some(r=>second?r.sasukeDownJ.shock.effects.some(e=>e.source===701):r.sasukeJ3?.effects?.some(e=>e.source===507)));assert(d.obs.ink>0&&d.obs.actor>0);
 for(const length of second?[8261,5344,23040,17792]:[8261,5344,9024])assert.equal(d.obs.sounds.filter(n=>n===length).length,1,"one original source sound "+length);
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert(await p.locator("#local-duel-controls [data-key=ArrowUp]").evaluate(e=>e.hidden));
 await p.clock.runFor(3500);assert.equal((await read()).f.tick,exited.f.tick);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({source:548,mode:40,reverse,second,contacts:hits.map(h=>h.id),catchDraws:d.obs.ink,castDraws:d.obs.actor,title:true}));
 }
}finally{await b.close();}
