import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const reverse=process.env.BVN_ZY_DOWNU_REVERSE==="1",guardTest=process.env.BVN_ZY_DOWNU_GUARD==="1",grant=Number(process.env.BVN_ZY_DOWNU_CANCEL??375),missing=process.env.BVN_ZY_DOWNU_MISSING,parts={manifest:"stock-sasuke-zy-downu/manifest.json",atlas:"stock-sasuke-zy-downu/actor.png",heavy:"stock-heavy-hit-effects/heavy-hit.png"};

if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.zyObserved={sounds:[],formats:[],actor:0,ink:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===205&&image.height===3489)m.actor++;if(image.width===197&&image.height===1773)m.ink++;}return orig.call(this,image,...args);};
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
 await tap(455,145);await wait(w=>w.s.seats[1].slot===5,"P2 Cursed Sasuke focus");
 if(!(await read()).s.seats[1].frame)await tap(455,145);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","sasuke_zy"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Cursed Sasuke chain admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="sasuke_zy"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.zyObserved);assert.equal(paints.actor,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 await wait(idle,"initial rest");const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 if(reverse){await p.keyboard.down("ArrowLeft");await wait(w=>w.f.p2.x-w.f.p1.x<80,"near crossing");await p.keyboard.up("ArrowLeft");await wait(idle,"rest before cross");await p.keyboard.down("d");await p.keyboard.down("k");await wait(w=>w.f.p1.x>w.f.p2.x+50,"actual players cross");await p.keyboard.up("d");await p.keyboard.up("k");await wait(w=>idle(w)&&w.f.p1.y===570,"ground reverse rest");}
 if(guardTest){await p.keyboard.down("a");await wait(w=>w.f.p1.x<=10,"real guard wall");await p.keyboard.up("a");await wait(idle,"guard wall rest");}
 const toward=reverse?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(toward);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<=(guardTest?45:31),"real close");await p.keyboard.up(toward);await wait(idle,"close settled");
 const start=(await read()).f.tick,cdp=await c.newCDPSession(p);
 const box=async k=>{const q=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(q?.width);return {x:q.x+q.width/2,y:q.y+q.height/2};};
 const down=await box("ArrowDown"),u=await box("Numpad4");
 async function attack(cancel=false){
  if(reverse)await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:1,...down},{id:2,...u}]});
  else{await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad4");}
  await wait(w=>w.f.p2.active==="zy-down-u","native down U");
  if(reverse)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  else{await p.keyboard.up("Numpad4");await p.keyboard.up("ArrowDown");}
  if(cancel){await wait(w=>w.f.p2.frame===grant,"native down U J1 grant");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j"&&w.f.p2.frame<139,"actual J1 cancel");await p.keyboard.up("Numpad1");}
  await wait(w=>w.f.p2.pose==="idle","native action end");
 }
 if(guardTest){
  assert(await p.locator('#local-duel-controls [data-key="KeyS"]').isVisible());
  await p.keyboard.down("s");await wait(w=>w.f.p1.guarding&&w.f.p1.frame===756,"native #642 guard");
  await attack();let hits=(await trace()).flatMap(r=>r.contacts??[]).filter(h=>h.id==="zh2"),h=hits[0];
  assert(h&&h.kind==="block"&&h.hpAfter===992&&h.energyBefore===100&&h.energyAfter===10);
  if(Math.abs((await read()).f.p2.x-(await read()).f.p1.x)>55){await p.keyboard.down(toward);await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)<50,"real second guard range");await p.keyboard.up(toward);}
  await wait(w=>w.f.p1.guarding&&w.f.p2.pose==="idle","still in native guard");
  await attack();await p.keyboard.up("s");
  await wait(w=>idle(w),"guard recovery");
  hits=(await trace()).flatMap(r=>r.contacts??[]).filter(h=>h.id==="zh2");assert.deepEqual(hits.map(h=>[h.kind,h.hpAfter]),[["block",992],["break",968]]);assert(hits[1].energyBefore<90&&hits[1].energyAfter===0&&hits[1].holdAnimation===42);console.log(JSON.stringify({guardTest,hits}));
 }else{
  await attack(true);await wait(w=>idle(w)&&w.f.p1.hp===1000,"actual fly recovery");
  const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2"),h=hits[0];
  assert(h&&h.id==="zh2"&&h.hpAfter===840&&h.hitType===9&&h.hitVO.isBreakDef===true&&h.hurtVelocity.x===(reverse?10:-10));
  assert(rows.some(r=>r.p2.frame===375||r.p2.frame===383)&&rows.some(r=>r.p2.active==="candidate-j"&&r.p2.frame===133));
  assert(rows.some(r=>r.zyJ3?.shock?.effects.some(x=>x.source===701))&&rows.some(r=>r.p1.actionState===22));
  console.log(JSON.stringify({reverse,grant,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hurtVelocity])}));
 }
 const proof=await p.evaluate(()=>window.zyObserved);assert(proof.actor>10);assert(proof.formats.some(x=>x.join()==="17792,22050,2")&&proof.formats.some(x=>x.join()==="13759,11025,1")&&proof.formats.some(x=>x.join()==="17792,22050,1"));console.log(JSON.stringify({proof}));
 const away=reverse?"ArrowLeft":"ArrowRight";await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)>205,"actual remote");await p.keyboard.up(away);await wait(idle,"far idle");
 const far=(await read()).f.tick;await attack();await wait(idle,"far source end");const misses=(await trace()).filter(r=>r.tick>far);assert(misses.some(r=>r.p2.frame===371)&&!misses.some(r=>r.contacts?.length));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }
}finally{await b.close();}
