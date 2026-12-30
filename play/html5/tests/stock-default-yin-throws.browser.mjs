import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_YIN_THROW_MISSING,parts={manifest:"stock-yin-throws/manifest.json",atlas:"stock-yin-throws/actor.png",catchfx:"stock-catch-hit/manifest.json"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.yinObserved={sounds:[],formats:[],actor:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"&&image.width===74&&image.height===441)m.actor++;return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label,stepMs=22){for(let i=0;i<1450;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(stepMs);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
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
 await tap(180,198);await wait(w=>w.s.seats[1].slot===12,"P2 original Yin focus");
 if(!(await read()).s.seats[1].frame)await tap(180,198);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","yin"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 if(missing){
  const fail=await wait(w=>w.s?.loading?.phase==="failed","missing Yin asset admitted");
  assert(blocked>0);assert.equal(fail.s.loading.completed,1);
  assert.deepEqual(fail.s.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo"]);
  assert(fail.s.events.some(e=>e.type==="load-failed"&&e.job.id==="yin"&&e.job.seat===2));
  await p.clock.runFor(3500);assert(!(await read()).admitted);
  const paints=await p.evaluate(()=>window.yinObserved);assert.equal(paints.actor,0);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));
 }else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const ready=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle"&&w.f.p1.hp===1000&&w.f.p2.hp===1000&&!w.f.freeze;
 const cdp=await c.newCDPSession(p),rows=t=>p.evaluate(t=>bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),t);
 async function touch(down){if(!down)return cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});const q=await p.locator('#local-duel-controls [data-key="Numpad1"]').boundingBox();assert(q?.width);return cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:7,x:q.x+q.width/2,y:q.y+q.height/2}]});}
 async function press(keys,pred,touch=false){
  if(!touch){for(const k of keys)await p.keyboard.down(k);try{return await wait(pred,keys.join("+"),4);}finally{for(const k of [...keys].reverse())await p.keyboard.up(k);}}
  const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox()));assert(boxes.every(x=>x?.width));
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:boxes.map((z,id)=>({x:z.x+z.width/2,y:z.y+z.height/2,id}))});
  try{return await wait(pred,keys.join("+"),4);}finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
 }
 const mirror=process.env.BVN_YIN_MIRROR==="1";
 if(mirror){
  await wait(ready,"mirror birth");await p.keyboard.down("KeyD");await wait(z=>z.f.p2.x-z.f.p1.x<60&&z.f.p2.x>z.f.p1.x,"mirror walk",4);
  await p.keyboard.down("KeyK");await wait(z=>z.f.p1.x>z.f.p2.x+45&&z.f.p1.pose==="jump","true cross jump",4);await p.keyboard.up("KeyD");await p.keyboard.up("KeyK");
  await wait(ready,"mirror floor");await p.keyboard.down("KeyA");await wait(z=>z.f.p1.facing===-1&&z.f.p1.pose==="walk","face back",4);await p.keyboard.up("KeyA");await wait(ready,"mirror idle");
 }else {
  let birth=(await wait(ready,"ready")).f,dir=birth.p2.x>birth.p1.x?"ArrowLeft":"ArrowRight";
  await press([dir,"Numpad1"],z=>z.f.p2.active==="candidate-j");
  await wait(ready,"distant ordinary J must recover");let trace=await rows(birth.tick);
  assert(!trace.some(z=>z.yinThrow||z.contacts.some(q=>q.attacker==="p2")));
  const far=(await read()).f,away=far.p2.x>far.p1.x?"ArrowRight":"ArrowLeft";
  await press([away],z=>Math.abs(z.f.p2.x-z.f.p1.x)>240&&z.f.p2.facing===(away==="ArrowRight"?1:-1));
  await wait(ready,"true opposite stand");const t=(await read()).f.tick;
  await press([away,"Numpad4"],z=>z.f.yinClock?.group==="u");await wait(ready,"far U recover");
  trace=await rows(t);assert(!trace.some(z=>z.yinThrow||z.contacts.some(q=>q.attacker==="p2")));
  console.log(JSON.stringify({farJ:true,farU:true,actualThrow:false}));
 }
 for(const [kind,key,start,stop,touchInput] of [[1,"Numpad1",535,546,false],[2,"Numpad4",553,586,true]]){
  const prior=(await wait(ready,"ready")).f,dir=prior.p2.x>prior.p1.x?"ArrowLeft":"ArrowRight";
  if(Math.abs(prior.p2.x-prior.p1.x)>23.5)await press([dir],z=>Math.abs(z.f.p2.x-z.f.p1.x)<=23.5);
  await wait(ready,"actual warmed close stand");await p.clock.runFor(100);
  const w=(await read()).f,t=w.tick,mark=await p.evaluate(()=>({draws:yinObserved.actor,sounds:yinObserved.formats.length}));
  await press([dir,key],z=>z.f.yinThrow?.frame>=start&&z.f.yinThrow.frame<=start+1,touchInput);
  await wait(ready,"source throw and victim recover");const h=await rows(t),q=h.flatMap(z=>z.contacts).filter(k=>k.attacker==="p2"),fx=[...new Set(h.flatMap(z=>z.yinGround.effects.map(r=>r.source)))],media=await p.evaluate(m=>({draws:yinObserved.actor-m.draws,sounds:yinObserved.formats.slice(m.sounds)}),mark);
  const frames=[...new Set(h.filter(z=>z.yinThrow).map(z=>z.yinThrow.frame))];assert([start,start+1].includes(frames[0]));assert.deepEqual(frames,Array.from({length:stop-frames[0]},(_,i)=>frames[0]+i));
  assert(h.some(z=>z.yinThrow?.frame===start+1&&z.yinThrow.qiDelta===10));assert(h.filter(z=>z.yinThrow?.qiDelta===10).every(z=>z.yinThrow.frame===start+1));
  assert(media.draws>20&&media.sounds.filter(x=>x.join()===[5344,22050,1].join()).length===1&&fx.includes(397));
  const contacts=q.map(z=>[z.id,z.sourceFrame,z.hitType,z.hpAfter,z.hurtVelocity]);
  const freeze=h.filter(z=>z.contacts.some(q=>q.attacker==="p2")).map(z=>{let n=0;while(h.some(r=>r.tick===z.tick+n+1&&!r.worldRan))n++;return n;});
  console.log(JSON.stringify({kind,mirror,touchInput,contacts,fx,media,freeze,frames,body:h.filter(z=>z.p1.frame===777&&z.worldRan).length}));
  if(mirror)assert(q.every(z=>z.hurtVelocity.x===({sh1:0,sh2:0,sh12:5,sh22:0,sh23:10})[z.id]));
  if(kind===1){
   assert.deepEqual(q.map(z=>[z.id,z.sourceFrame,z.hitType,z.hpAfter]),[["sh1",536,11,1000],["sh12",541,3,950]]);
   assert(fx.includes(651)&&media.sounds.some(z=>z.join()===[8064,11025,1].join()));assert.deepEqual(freeze,[23,23]);
  }else{
   assert.deepEqual(q.map(z=>[z.id,z.sourceFrame,z.hitType,z.hpAfter]),[["sh2",554,11,1000],["sh22",560,1,970],["sh22",564,1,940],["sh22",568,1,910],["sh22",572,1,880],["sh23",576,1,850]]);
   assert(fx.includes(519)&&media.sounds.filter(z=>z.join()===[7423,22050,1].join()).length===5);assert.deepEqual(freeze,[23,2,2,2,2,2]);assert(h.some(z=>z.p1.active==="zhao3-fly"));
  }
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause.titleConfirm.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({yinChain:!missing,retired:true}));
 }
}finally{await b.close();}
