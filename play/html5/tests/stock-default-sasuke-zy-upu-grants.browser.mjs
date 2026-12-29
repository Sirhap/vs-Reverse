import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const next=process.env.BVN_ZY_GRANT_NEXT??"upj",reverse=process.env.BVN_ZY_UPU_REVERSE==="1",grant=Number(process.env.BVN_ZY_UPU_CANCEL??0),missing=process.env.BVN_ZY_UPU_MISSING,parts={throws:"stock-sasuke-zy-throws/manifest.json",dash:"stock-sasuke-zy-dash/sound-588.wav",manifest:"stock-sasuke-zy-upu/manifest.json",atlas:"stock-sasuke-zy-upu/actor.png",heavy:"stock-heavy-hit-effects/heavy-hit.png"};

if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.zyObserved={sounds:[],formats:[],actor:0,ink:0,throwPaint:0,dashPaint:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===195&&image.height===1392)m.throwPaint++;if(image.width===195&&image.height===1149)m.dashPaint++;if(image.width===195&&image.height===778)m.actor++;if(image.width===197&&image.height===1773)m.ink++;}return orig.call(this,image,...args);};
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
 const toward=reverse?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(toward);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<=(31),"real close");await p.keyboard.up(toward);await wait(idle,"close settled");
 const start=(await read()).f.tick,cdp=await c.newCDPSession(p),box=await p.locator('#local-duel-controls [data-key="Numpad4"]').boundingBox(),up=await p.locator('#local-duel-controls [data-key="ArrowUp"]').boundingBox();assert(box?.width&&up?.width);
 const touchDown=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:box.x+box.width/2,y:box.y+box.height/2},{id:8,x:up.x+up.width/2,y:up.y+up.height/2}]}),touchUp=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 if(next==="throw1"||next==="throw2"){
  const kind=next==="throw1"?1:2,action=kind===1?"Numpad1":"Numpad4",face=reverse?1:-1;
  await p.keyboard.down(toward);
  // Crossed sides have different authored BDMN offsets. Walk into the target
  // instead of treating a 31-unit anchor distance as proof of a catch.
  await p.clock.runFor(176);
  const before=(await read()).f;assert.equal(before.p2.facing,face);assert.equal(before.p2.pose,"walk");
  if(kind===1)await p.keyboard.down(action);else await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:box.x+box.width/2,y:box.y+box.height/2}]});
  const actionRow=(await wait(w=>w.f.p2.active!=="move","native directional buffered throw")).f;
  assert.equal(actionRow.p2.active,"zy-throw",JSON.stringify({before:[before.p1.x,before.p1.y,before.p1.facing,before.p2.x,before.p2.y,before.p2.facing],after:[actionRow.p2.active,actionRow.p2.frame,actionRow.p2.x]}));await p.keyboard.up(toward);
  if(kind===1)await p.keyboard.up(action);else await touchUp();
  await wait(w=>w.f.p1.hp===(kind===1?950:850),"separate original finishing rectangle");await wait(w=>idle(w)&&w.f.p1.hp===1000,"native full recovery");
  const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2");
  assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hitType,h.hpAfter,h.hurtVelocity.x+0]),kind===1?[["sh1",457,11,1000,0],["sh12",463,3,950,5*face]]:[["sh2",481,11,1000,0],["sh22",487,9,850,15*face]]);
  const m=await p.evaluate(()=>window.zyObserved);assert(m.throwPaint>0);for(const n of [5344,17280,kind===1?8261:17792])assert(m.sounds.includes(n),"source PCM "+n);
  const wall=rows.findIndex(r=>r.contacts?.some(h=>h.id==="sh"+kind));assert.equal(rows.slice(wall+1).findIndex(r=>r.worldRan),23);assert.equal(rows[wall].p1.frame,777);
  console.log(JSON.stringify({next,face,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hurtVelocity]),paint:m.throwPaint,pcm:m.sounds}));
 }else if(next.startsWith("guard-")){
  const skill=next==="guard-u",attack=skill?"Numpad4":"Numpad1",mark=skill?371:256;
  await p.keyboard.down("ArrowDown");const g=await wait(w=>w.f.p2.active==="guard"&&w.f.p2.frame===796,"actual curse guard");
  await p.keyboard.down("j");await wait(w=>w.f.p2.hp===998,"actual front guard");await p.keyboard.up("j");
  await wait(w=>w.f.p2.frame===796&&!w.f.freeze&&w.f.p1.pose==="idle","hold before cancel");
  const old=(await read()).f;await p.keyboard.down(attack);
  const n=await wait(w=>w.f.p2.active===(skill?"zy-down-u":"zy-down-j"),"native guard cancel");
  assert(n.f.tick-old.tick<=4);await p.keyboard.up(attack);await p.keyboard.up("ArrowDown");
  await wait(w=>w.f.p2.pose==="idle","guard strike recovered");
  const rs=(await trace()).filter(r=>r.tick>=start),hits=rs.flatMap(r=>r.contacts??[]);
  assert(hits.some(h=>h.attacker==="p1"&&h.kind==="block"&&h.hpAfter===998));
  assert(rs.some(r=>r.p2.frame===mark)&&!rs.some(r=>r.tick>old.tick&&r.tick<n.f.tick&&r.p2.pose==="idle"));
  const pcm=(await p.evaluate(()=>window.zyObserved)).sounds;assert(pcm.includes(13824));assert(pcm.includes(skill?13759:21376));
  console.log(JSON.stringify({next,guard:g.f.p2.frame,from:old.p2.frame,to:n.f.p2.frame,delta:n.f.tick-old.tick,hit:hits.map(h=>[h.id,h.kind,h.hpAfter]),pcm}));
 }else if(next.endsWith("-dash")){
  const [from]=next.split("-"),grants={j2:160,j3:193,sj:266,wj:230,u:331};
  if(from==="j2"||from==="j3"){
   for(const [f,edge] of [[132,139],[150,160],...(from==="j3"?[[181,193]]:[])]){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=f&&w.f.p2.frame<edge,"chain startup");await p.keyboard.up("Numpad1");await wait(w=>w.f.p2.frame>=edge&&w.f.p2.frame<edge+6,"chain grant");}
  }else if(from==="wj"||from==="sj"||from==="u"){
   const dir=from==="wj"?"ArrowUp":from==="sj"?"ArrowDown":null,key=from==="u"?"Numpad4":"Numpad1";
   if(dir)await p.keyboard.down(dir);await p.keyboard.down(key);await wait(w=>w.f.p2.frame>=(from==="wj"?212:from==="sj"?252:314),"action");
   await p.keyboard.up(key);if(dir)await p.keyboard.up(dir);
   await wait(w=>w.f.p2.frame>=grants[from]&&w.f.p2.frame<grants[from]+5,"dash grant");
  }
  const before=(await read()).f,dir=reverse?-1:1;await p.keyboard.down(dir===1?"ArrowRight":"ArrowLeft");
  const db=await p.locator('#local-duel-controls [data-key="Numpad3"]').boundingBox();assert(db);
  if(reverse){await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:9,x:db.x+db.width/2,y:db.y+db.height/2}]});}
  else await p.keyboard.down("Numpad3");
  const launch=await wait(w=>w.f.p2.active==="dash","actual signed dash start");
  if(reverse)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});else await p.keyboard.up("Numpad3");await p.keyboard.up(dir===1?"ArrowRight":"ArrowLeft");
  const end=await wait(w=>w.f.p2.active==="move"&&w.f.p2.pose==="idle","dash idle"),rows=(await trace()).filter(r=>r.tick>=launch.f.tick&&r.tick<=end.f.tick),raw=rows.find(r=>r.p2.frame===22),brake=rows.find(r=>r.p2.frame===25),pcm=(await p.evaluate(()=>window.zyObserved)).sounds.filter(x=>x===12678);
  assert(launch.f.tick-before.tick<=3);assert.equal(raw.p2.vecX,80*dir);assert.equal(brake.p2.vecX,0);assert.equal(raw.p2.energy,before.p2.energy-20);assert.equal(pcm.length,1);const dashPaint=await p.evaluate(()=>window.zyObserved.dashPaint);assert(dashPaint>0);
  assert(rows.every(r=>r.p2.active!=="dash"||r.p2.actionState===15));console.log(JSON.stringify({from,dir,frame:before.p2.frame,entry:launch.f.p2.frame,x:[launch.f.p2.x,end.f.p2.x],energy:raw.p2.energy,dashPaint,pcm}));
 }else{
 if(next==="j3-jump"){
  for(const [first,end,last] of [[132,139,144],[150,160,167],[181,193,201]]){await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=first&&w.f.p2.frame<end,"actual J chain startup");await p.keyboard.up("Numpad1");await wait(w=>w.f.p2.frame>=end&&w.f.p2.frame<last,"actual J chain grant");}
 }else{
  await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad4");await wait(w=>w.f.p2.active==="zy-up-u","actual upper U startup");await p.keyboard.up("ArrowUp");await p.keyboard.up("Numpad4");await wait(w=>w.f.p2.frame>=439&&w.f.p2.frame<453,"actual upper U grant");
 }
 const grantTick=(await read()).f.tick;
 if(next==="upj"){await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");}else await p.keyboard.down("Numpad2");
 const result=await wait(w=>next==="upj"?w.f.p2.active==="zy-up-j":w.f.p2.pose==="jump","actual direct ground grant");
 assert(result.f.tick-grantTick<8,"no idle before derived action");
 if(next==="upj"){await p.keyboard.up("ArrowUp");await p.keyboard.up("Numpad1");}else await p.keyboard.up("Numpad2");
 await wait(w=>idle(w)&&!w.f.p2.zyUpUChildren?.length&&w.f.p1.hp===1000,"both recovered");
 const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="p2");
 assert(!rows.some(r=>r.tick>grantTick&&r.tick<result.f.tick&&r.p2.pose==="idle"));
 if(next==="upj")assert(rows.some(r=>r.p2.frame>=221&&r.p2.frame<=223));else assert(rows.some(r=>r.p2.pose==="jump"&&r.p2.y<570));
 const proof=await p.evaluate(()=>window.zyObserved);
 console.log(JSON.stringify({next,from:rows.filter(r=>r.tick<=grantTick).at(-1)?.p2.frame,to:result.f.p2.frame,action:result.f.p2.actionState,delta:result.f.tick-grantTick,hits:hits.map(h=>[h.id,h.sourceFrame,h.hpAfter]),sourcePcm:proof.sounds,actor:proof.actor}));
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }
}finally{await b.close();}
