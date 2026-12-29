import {proveSasukeReplacement,proveSasukeAssist} from "./stock-sasuke-o-proof.mjs";
import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const next=process.env.BVN_ZY_GRANT_NEXT??"all",reverse=process.env.BVN_ZY_UPU_REVERSE==="1",grant=Number(process.env.BVN_ZY_UPU_CANCEL??0),missing=process.env.BVN_ZY_UPU_MISSING,parts={ground:"stock-sasuke-zy-ground-bisha/manifest.json",upper:"stock-sasuke-zy-upper-bisha/manifest.json",super:"stock-sasuke-zy-super-bisha/manifest.json",throws:"stock-sasuke-zy-throws/manifest.json",dash:"stock-sasuke-zy-dash/sound-588.wav",manifest:"stock-sasuke-zy-upu/manifest.json",atlas:"stock-sasuke-zy-upu/actor.png",heavy:"stock-heavy-hit-effects/heavy-hit.png"};

if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.zyObserved={sounds:[],formats:[],actor:0,ink:0,throwPaint:0,dashPaint:0,bishaPaint:0,cutPaint:0,replacementPaint:0,garraActor:0,garraChild:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===992&&image.height===132)m.replacementPaint++;if(image.width===62&&image.height===1513)m.garraActor++;if(image.width===108&&image.height===802)m.garraChild++;if(image.width===195&&image.height===3449||image.width===197&&image.height===3672||image.width===302&&image.height===4912)m.bishaPaint++;if(image.width===800&&image.height===669)m.cutPaint++;if(image.width===195&&image.height===1392)m.throwPaint++;if(image.width===195&&image.height===1149)m.dashPaint++;if(image.width===195&&image.height===778)m.actor++;if(image.width===197&&image.height===1773)m.ink++;}return orig.call(this,image,...args);};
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
 const ready=()=>wait(w=>idle(w)&&w.f.p1.hp===1000&&w.f.p2.qi===300,"native full recovery"),cdp=await c.newCDPSession(p),touchUp=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
 const close=async()=>{
  await ready();let f=(await read()).f;
  if(f.p1.y!==570){const k=f.p1.x<500?"KeyD":"KeyA";await p.keyboard.down(k);await wait(w=>w.f.p1.y===570,"P1 real ground descent");await p.keyboard.up(k);await ready();}
  f=(await read()).f;if(f.p2.y!==570){const k=f.p2.x<500?"ArrowRight":"ArrowLeft";await p.keyboard.down(k);await wait(w=>w.f.p2.y===570,"P2 real ground descent");await p.keyboard.up(k);await ready();}
  f=(await read()).f;const toward=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight";
  if(Math.abs(f.p2.x-f.p1.x)>37||f.p2.facing!==(toward==="ArrowLeft"?-1:1)){await p.keyboard.down(toward);await wait(w=>w.f.p2.pose==="walk"&&Math.abs(w.f.p2.x-w.f.p1.x)<=37,"real close");await p.keyboard.up(toward);}
  return (await ready()).f;
 };
 if(next==="grants"||next==="grants-rest"){
  if(next==="grants")await proveSasukeReplacement(p,c,read,wait,{observe:()=>zyObserved});
  await proveSasukeAssist(p,c,read,wait,{guardFrame:796,observe:()=>zyObserved});
  await ready();
  // Held ordinary O must not fire inside the first native J and must not turn into replacement.
  let f=(await read()).f,out=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";await p.keyboard.down(out);
  await wait(w=>Math.abs(w.f.p2.x-w.f.p1.x)>150&&w.f.p2.pose==="walk","remote O setup");await p.keyboard.up(out);await ready();
  await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j"&&w.f.p2.frame>=133,"native J startup");await p.keyboard.up("Numpad1");
  const holdFrom=(await read()).f.tick;await p.keyboard.down("Numpad6");await wait(w=>w.f.garra?.frame>=2&&w.f.garra.frame<84,"still-held O legal on idle");await p.keyboard.up("Numpad6");
  const heldRows=(await trace()).filter(r=>r.tick>=holdFrom),summoned=heldRows.findIndex(r=>r.garra?.events?.some(e=>e.type==="garra-summon"));
  assert(summoned>0&&heldRows[summoned-1].p2.actionState===0&&heldRows[summoned].p2.fzqi===0&&!heldRows.some(r=>r.p2.narutoReplacement));await wait(w=>w.f.garra?.frame==null||w.f.garra.frame>=84,"held assistant exit");await ready();
  console.log(JSON.stringify({heldO:true,entry:heldRows[summoned].p2.frame}));
  const receipt=[];
  async function cast(from,kind){
   const before=(await read()).f,key=kind==="super"?"ArrowDown":kind==="upper"?"ArrowUp":null;if(key)await p.keyboard.down(key);await p.keyboard.down("Numpad5");
   const start=(await wait(w=>w.f.p2.active===(kind==="super"?"zy-super-bisha":"zy-bisha"),"direct "+from+" "+kind)).f;
   await p.keyboard.up("Numpad5");if(key)await p.keyboard.up(key);
   assert(start.tick-before.tick<=4);assert.equal(start.p2.qi,before.p2.qi-(kind==="super"?300:100));
   const rows=(await trace()).filter(r=>r.tick>before.tick&&r.tick<=start.tick);assert(!rows.some(r=>r.p2.pose==="idle"));
   await wait(w=>w.f.p2.pose==="idle"&&!w.f.p2.zyKirin?.length,"special completed");await ready();
   receipt.push({from,prior:before.p2.frame,next:start.p2.frame,delta:start.tick-before.tick,qi:start.p2.qi});
  }
  await close();await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=139&&w.f.p2.frame<143,"original J1 grant");await p.keyboard.up("Numpad1");await cast("J1","ground");
  await close();await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.frame>=230&&w.f.p2.frame<236,"original WJ grant");await p.keyboard.up("ArrowUp");await p.keyboard.up("Numpad1");await cast("WJ","upper");
  await close();await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===796,"guard active");await p.keyboard.up("ArrowDown");await wait(w=>w.f.p2.frame===799,"native short guard recovery");await cast("guard-recovery","super");
  console.log(JSON.stringify({receipt}));assert.equal(receipt.length,3);
  for(const action of ["Numpad1","Numpad4"]){
   await close();await p.keyboard.down("ArrowDown");await wait(w=>w.f.p2.frame===796,"guard active");await p.keyboard.up("ArrowDown");
   await wait(w=>w.f.p2.frame===799,"guard recovery step");const before=(await read()).f;
   await p.keyboard.down("ArrowDown");await p.keyboard.down(action);
   const x=(await wait(w=>w.f.p2.active===(action==="Numpad1"?"zy-down-j":"zy-down-u"),"native recovery cancel "+action)).f;
   await p.keyboard.up("ArrowDown");await p.keyboard.up(action);assert(x.tick-before.tick<=4);await ready();
   console.log(JSON.stringify({guard:"recovery",from:799,action:action,entry:x.p2.frame}));
  }
 }else{
 const results=[];
 for(const kind of next==="all"?["ground","upper","super"]:next==="rest"?["upper","super"]:[next]){
  let before=await close();
  if((kind==="upper"||reverse)&&before.p2.x>before.p1.x){
   await p.keyboard.down("d");await p.keyboard.down("k");
   await wait(w=>w.f.p1.x>w.f.p2.x+50,"actual players cross");
   await p.keyboard.up("d");await p.keyboard.up("k");await wait(idle,"reverse landing rest");before=await close();
  }
  const upper=kind==="upper",superMove=kind==="super",key=superMove?"ArrowDown":upper?"ArrowUp":null,face=before.p2.facing,start=before.tick,viaTouch=upper||reverse;
  if(key)await p.keyboard.down(key);
  const obs=await p.evaluate(()=>({paint:zyObserved.bishaPaint,cut:zyObserved.cutPaint,sounds:zyObserved.sounds.length}));
  if(viaTouch){const superButton=await p.locator('[data-key="Numpad5"]').boundingBox();assert(superButton?.width);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:9,x:superButton.x+superButton.width/2,y:superButton.y+superButton.height/2}]});}else await p.keyboard.down("Numpad5");
  const first=(await wait(w=>(superMove?w.f.p2.zySuperBisha?.only:w.f.p2.zyBisha?.only),"original signed cut-in "+kind)).f;assert.equal(first.p2.qi,superMove?0:200);
  if(viaTouch)await touchUp();else await p.keyboard.up("Numpad5");if(key)await p.keyboard.up(key);
  await wait(w=>w.f.p1.hp===(superMove?500:upper?720:700),"source finishing health "+kind);
  await ready();
  const rows=(await trace()).filter(r=>r.tick>=start),hits=rows.flatMap(r=>r.contacts??[]).filter(h=>h.attacker==="p2");
  const actual=hits.map(h=>[h.id,h.sourceFrame,h.hpAfter,h.hitType,h.hurtVelocity.x+0,h.hurtVelocity.y+0]);
  assert.deepEqual(actual,superMove?[["cbs1",10,800,9,0,0],["cbs",20,500,5,face*15,-16]]:upper?[["sbs",635,720,7,face*10,-14]]:[["bs1",553,940,9,face*10,0],...Array.from({length:7},(_,i)=>["bs",557+i*4,910-i*30,4,face*10,0]),["bs2",585,700,4,face*10,0]]);
  const m=await p.evaluate(o=>({paint:zyObserved.bishaPaint-o.paint,cut:zyObserved.cutPaint-o.cut,sounds:zyObserved.sounds.slice(o.sounds)}),obs);assert(m.paint>20&&m.cut>0,JSON.stringify(m));
  for(const n of superMove?[29952,74198,14452,91196,17792,9216]:upper?[13248,8261,50840,51350]:[13248,17792,9792,28375,13759])assert(m.sounds.includes(n),String(n));
  const cast=rows.filter(r=>(superMove?r.p2.zySuperBisha?.only:r.p2.zyBisha?.only));assert(cast.filter(r=>!r.worldRan).length>= (superMove?60:upper?24:56));assert(cast.every(r=>r.p1.x===first.p1.x));
  if(superMove){assert.deepEqual(hits.map(h=>[h.detachedSymbol,h.sourceQi.gain]),[[883,26],[883,39]]);assert(rows.some(r=>r.p2.zyKirin?.some(q=>q.frame===10)));}
  results.push({kind,face,actual,picture:[m.paint,m.cut],pcm:m.sounds,caster:cast.length});
  console.log(JSON.stringify(results.at(-1)));
 }
 if(next==="all"){assert.equal(results.length,3);assert.equal(results[0].face,-1);assert.equal(results[1].face,1);}
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }
}finally{await b.close();}
