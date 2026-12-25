import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_SASUKE_MISSING,parts={manifest:"stock-sasuke-down-j/manifest.json",atlas:"stock-sasuke-down-j/down-j.png",clip:"stock-sasuke-down-j/sound-115.wav",shock:"stock-shock-impact/manifest.json",fly:"ichigo-zhao3-hurt/ichigo.png",steel:"zhao3-contact-fx/sound-31.wav"};
 const reverse=process.env.BVN_SASUKE_REVERSED==="1",chain=process.env.BVN_SASUKE_CHAIN==="1",steel=process.env.BVN_SASUKE_STEEL==="1",early=process.env.BVN_SASUKE_EARLY==="1";assert([reverse,chain,steel,early].filter(Boolean).length<=1);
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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(image.width===59&&image.height===1110&&this.canvas.id==="duel")m.actor++;if(image.width===132&&image.height===550&&this.canvas.id==="duel")m.downJ=(m.downJ??0)+1;if(this.canvas.id==="duel"&&this.globalCompositeOperation==="hard-light")m.impact=(m.impact??0)+1;if(image.width===102&&image.height===64&&this.canvas.width===110)m.portrait=true;return orig.call(this,image,...a);};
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
 // For opposite-facing test press genuine two-finger chord on the original direction/J buttons.
 if(chain){
  await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame===233&&w.f.p2.active==="candidate-j","J3 actual F233 grant");
  await p.keyboard.down("ArrowDown");
 }else if(reverse){
  assert(await p.locator('#local-duel-controls [data-key="ArrowDown"]').isVisible());
  const points=[];for(const [id,key] of [[3,"ArrowDown"],[4,"Numpad1"]]){
   const r=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();points.push({x:r.x+r.width/2,y:r.y+r.height/2,id});
  }
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
 }else {await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");}
 await wait(w=>w.f.p2.active==="sasuke-down-j","original S+J start");
 if(reverse)await touchUp();else {await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");}
 if(steel||early){
  await wait(w=>w.f.p2.frame===(early?270:273),"S+J windup timed counter");
  await p.keyboard.down("j");await wait(w=>w.f.p1.active==="attack","P1 counter");await p.keyboard.up("j");
 }
 if(early){
  await wait(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960,"pre-steel ordinary interruption");
  await wait(w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle","interruption recovery");
  const earlyRows=await p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
  const h=earlyRows.find(r=>r.contacts?.some(c=>c.target==="p2"&&c.kind==="hit"&&c.sourceFrame===131));
  assert(h&&h.p2.energy===100&&h.p2.hp===960);
  assert(!earlyRows.some(r=>r.contacts?.some(c=>c.id==="kj1")||r.p2.frame===277));
  assert(earlyRows.some(r=>r.p2.frame===805));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({early:true,source:h.contacts,p2:h.p2}));
 }else{
 await wait(w=>w.f.p2.frame>=279&&w.f.p2.frame<=299,"S+J marker");
 await wait(w=>w.f.p1.active==="zhao3-fly"&&w.f.p1.hp===(chain?730:890),"real original type9 hit");
 await wait(w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle","ground fly/bounce/getup");
 const d=await p.evaluate(()=>({rows:bvnStockTrainingFightEvidence.rows,hud:bvnStockTrainingFightEvidence.hud,obs:window.sasukeObserved}));
 const contacts=d.rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2");
 console.log(JSON.stringify({reverse,chain,steel,contacts,allContacts:d.rows.flatMap(r=>r.contacts??[]),source:d.rows.filter(r=>r.p2.active==="sasuke-down-j").map(r=>[r.tick,r.p2.frame,r.p2.sasukeSource,r.p2.energy,r.p2.steelBody]),victim:[...new Set(d.rows.map(r=>r.p1.frame))],media:d.rows.filter(r=>r.sasukeDownJ?.shock?.effects?.length||r.sasukeDownJ?.shadow?.length||r.sasukeDownJ?.effects?.length).map(r=>[r.tick,r.sasukeDownJ]),obs:d.obs}));
 assert.equal(contacts.length,chain?5:1);const last=contacts.at(-1);assert.equal(last.hitVO.id,"kj1");assert.equal(last.hitVO.power,110);assert.equal(last.hurtVelocity.x,reverse?6:-6);
 if(chain)assert.deepEqual(contacts.map(h=>[h.sourceFrame,h.hpAfter]),[[167,980],[192,950],[198,920],[230,840],[279,730]]);
 if(steel){const h=d.rows.find(r=>r.contacts?.some(c=>c.kind==="steel"&&c.target==="p2"));
  assert(h&&h.p2.active==="sasuke-down-j"&&h.p2.steelBody&&h.p2.hp===974&&h.p2.energy===84);assert(d.obs.sounds.includes(30848));assert(d.rows.some(r=>r.sasukeDownJ.cues.includes(31)));}

 assert(d.obs.downJ>0&&d.obs.impact>0);
 assert(d.obs.sounds.includes(20700)&&d.obs.sounds.includes(8261)&&d.obs.sounds.includes(11635));
 assert(d.rows.some(r=>r.p2.frame===277&&r.p2.steelBody&&r.p2.sasukeSource.shadow));
 assert(d.rows.some(r=>r.p2.frame===287&&!r.p2.steelBody&&r.p2.sasukeSource.shadow));
 assert(d.rows.some(r=>r.p2.frame===289&&!r.p2.sasukeSource.shadow));
 assert(d.rows.some(r=>r.sasukeDownJ.cyan>0)&&d.rows.some(r=>r.sasukeDownJ.shock.effects.some(e=>e.source===701)));
 assert([790,795,805,814,823].every(f=>d.rows.some(r=>r.p1.frame===f)));
 assert(d.rows.some(r=>r.sasukeDownJ.effects.some(e=>e.source===543))&&d.rows.some(r=>r.sasukeDownJ.effects.some(e=>e.source===261)));
 assert(d.rows.some(r=>r.p2.sasukeSource?.qiDelta===10));
 // Far from the opponent, the same real chord remains an empty swing.
 await p.keyboard.down(reverse?"ArrowLeft":"ArrowRight");await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>330,"far standing");await p.keyboard.up(reverse?"ArrowLeft":"ArrowRight");
 await wait(w=>w.f.p2.pose==="idle"&&w.f.p2.facing===(reverse?1:-1),"far source-facing idle");
 const tick=(await read()).f.tick;await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad1");
 await wait(w=>w.f.p2.active==="sasuke-down-j","far S+J");await p.keyboard.up("Numpad1");await p.keyboard.up("ArrowDown");
 await wait(w=>w.f.p2.pose==="idle","far S+J returns");
 const far=await p.evaluate(tick=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>tick),tick);
 assert(far.some(r=>r.p2.frame===279));assert(!far.some(r=>r.contacts?.length));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const titleRow=w=>w.pause.paint.rows.find(r=>r.key==="game-title");
 await mid(titleRow(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(titleRow(w));
 const yesRow=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
 w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"title confirm");await mid(yesRow(w));
 w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yesRow(w));
 const exited=await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 await p.clock.runFor(3500);assert.equal((await read()).f.tick,exited.f.tick);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({fighter:"sasuke",source:548,frames:[...new Set(d.rows.map(r=>r.p2.frame))],contacts:d.rows.flatMap(r=>r.contacts),paint:d.obs.downJ,impact:d.obs.impact,voices:d.obs.sounds,portrait:true,title:true}));
 }
 }
}finally{await b.close();}
