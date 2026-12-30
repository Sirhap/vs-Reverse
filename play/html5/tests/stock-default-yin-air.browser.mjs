import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_YIN_AIR_MISSING,parts={art:"stock-yin-air/actor.png",manifest:"stock-yin-air/manifest.json",voice:"stock-yin-air/sound-60.wav",floor:"rukia-air-u-floor-effects/heavy-floor.png",floorVoice:"stock-rukia-air-u-floor-audio/heavy-floor.wav"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.yinObserved={sounds:[],formats:[],actor:0,screen:0,face:0,flash:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===241&&image.height===1321)m.actor++;}return orig.call(this,image,...args);};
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
 const press=async(keys,pred,touch=false)=>{
  if(touch){const boxes=await Promise.all(keys.map(k=>p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox()));assert(boxes.every(x=>x?.width));await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:boxes.map((z,id)=>({id,x:z.x+z.width/2,y:z.y+z.height/2}))});try{return await wait(pred,keys.join("+"),4);}finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}}
  for(const k of keys)await p.keyboard.down(k);try{return await wait(pred,keys.join("+"),4);}finally{for(const k of [...keys].reverse())await p.keyboard.up(k);}
 };


 const route=process.env.BVN_YIN_AIR_ROUTE??"j-near",idle=z=>z.f.p1.pose==="idle"&&z.f.p2.pose==="idle"&&!z.f.freeze,air=z=>z.f.yinAirClock,rowsFrom=t=>rows(t);
 async function approach(gap){
  let f=(await wait(ready,"ready before horizontal position")).f,dir=f.p2.x>f.p1.x?"ArrowLeft":"ArrowRight",d=Math.abs(f.p2.x-f.p1.x);
  if(d>gap)await press([dir],z=>Math.abs(z.f.p2.x-z.f.p1.x)<=gap&&z.f.p2.facing===(dir==="ArrowLeft"?-1:1));
  else if(d<gap-8){const away=dir==="ArrowLeft"?"ArrowRight":"ArrowLeft";await press([away],z=>Math.abs(z.f.p2.x-z.f.p1.x)>=gap+8);await wait(ready,"backed away");await press([dir],z=>Math.abs(z.f.p2.x-z.f.p1.x)<=gap);}
  return (await wait(ready,"actual settled position")).f;
 }
 async function away(){const f=(await wait(ready,"ready")).f,dir=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";
  if(Math.abs(f.p2.x-f.p1.x)<290||f.p2.facing!==(dir==="ArrowRight"?1:-1))await press([dir],z=>Math.abs(z.f.p2.x-z.f.p1.x)>=280&&z.f.p2.facing===(dir==="ArrowRight"?1:-1));
  return (await wait(ready,"far face away")).f;}
 const launch=z=>z.f.p2.pose==="jump"&&z.f.p2.y<565&&z.f.yinJump?.phase==="rise";
 if(["j-near","u-near","j-mirror","u-mirror","j-empty","u-empty","chain"].includes(route)){
  const mirror=route.endsWith("mirror"),near=route.endsWith("near")||mirror,u=route.startsWith("u"),chain=route==="chain";
  if(mirror){await wait(ready,"mirror birth");await approach(29);
   await p.keyboard.down("KeyD");await press(["KeyK"],z=>z.f.p1.x>z.f.p2.x+45&&z.f.p1.pose==="jump");await p.keyboard.up("KeyD");await wait(ready,"mirror landing");
   await press(["KeyA"],z=>z.f.p1.facing===-1&&z.f.p1.pose==="walk");await wait(ready,"mirror facing");
  }
  const f=near?await approach(u?64:29):await away(),t=f.tick;
  if(mirror)assert(f.p2.facing===1&&f.p1.x>f.p2.x);

  await press(["Numpad2"],launch);
  await press([u?"Numpad4":"Numpad1"],z=>z.f.yinAirClock?.phase===(u?"air-u":"air-j"),near);
  if(chain){await wait(z=>air(z)?.frame===93,"actual F93 U permission",4);await press(["Numpad4"],z=>air(z)?.phase==="air-u");}
  await wait(idle,"original air returns through landing");const h=await rowsFrom(t),j=h.filter(z=>z.yinAirClock?.phase==="air-j"),uu=h.filter(z=>z.yinAirClock?.phase==="air-u"),hits=h.flatMap(z=>z.contacts.filter(x=>x.attacker==="p2"&&x.target==="p1"&&["tk","tz"].includes(x.id))),obs=await p.evaluate(()=>yinObserved);
  assert(h.some(z=>z.yinJump?.phase==="landing"||z.yinJump?.phase==="fall"));assert(obs.actor>0);
  if(!u){assert(j.some(z=>z.yinAirClock.frame===89)&&obs.formats.some(x=>x[0]===2778&&x[1]===44100));}
  if(u||chain){assert(uu.some(z=>z.yinAirClock.frame===106&&z.yinAirClock.qiDelta===5));assert(uu.some(z=>z.yinAirClock.frame===109&&z.yinAirClock.vecY===-10));for(const n of [11688,12691])assert(obs.formats.some(x=>x[0]===n&&x[1]===22050));}
  if(chain){const i=h.findIndex(z=>z.yinAirClock?.phase==="air-u");assert(i>0&&h[i-1].yinAirClock?.frame===93);}
  if(near){
   assert(hits.length===1,JSON.stringify({hits,first:h.filter(z=>z.yinAirClock).slice(0,15).map(z=>[z.yinAirClock.frame,z.p2.x,z.p2.y,z.p1.x,z.p1.y])}));
   assert.equal(hits[0].hitVO.power,u?100:40);assert.equal(hits[0].hitType,u?6:4);assert.equal(hits[0].hpAfter,u?900:960);assert.equal(hits[0].hurtVelocity.x,(mirror?1:-1)*(u?10:4));assert(h.some(z=>z.yinGround.effects.some(e=>e.source===(u?507:690))));
   if(u){assert(h.some(z=>z.yinGround.effects.some(e=>e.source===280)&&z.yinGround.effects.some(e=>e.source===246)));assert(h.every(z=>!z.yinGround.effects.some(e=>e.source===543||e.source===261)));assert(obs.formats.some(x=>x[0]===33888&&x[1]===22050));}
  }else assert.equal(hits.length,0,JSON.stringify(hits));
  console.log(JSON.stringify({route,frames:{j:[...new Set(j.map(z=>z.yinAirClock.frame))],u:[...new Set(uu.map(z=>z.yinAirClock.frame))]},hits,actor:obs.actor,pcm:obs.formats.filter(x=>[2778,11688,12691].includes(x[0]))}));
 }else if(route==="landing"){
  await away();await press(["Numpad2"],launch);await wait(z=>z.f.p2.y<480,"actual higher jump",4);
  await press(["Numpad1"],z=>air(z)?.phase==="air-j");await wait(z=>z.f.yinJump?.phase==="fall"&&z.f.yinAirSpent,"source J spent then fall",4);
  const t=(await read()).f.tick;await p.keyboard.down("Numpad1");await wait(z=>z.f.p2.active==="candidate-j"&&z.f.p2.frame>=150,"actual landing grants ordinary J",4);await p.keyboard.up("Numpad1");await wait(idle,"ordinary J recovery");
  const h=await rowsFrom(t),i=h.findIndex(z=>z.p2.active==="candidate-j");assert(i>0&&h.slice(0,i).every(z=>!z.yinAirClock));assert(h[i-1].yinJump?.landingGrant===true,JSON.stringify(h.slice(i-4,i+1).map(z=>[z.p2.active,z.p2.frame,z.yinJump])));
  console.log(JSON.stringify({route,landing:h[i-1].yinJump,pre:h[i-1].p2.frame,groundJ:h[i].p2.frame,secondAirDenied:true}));
 }else throw Error("unknown Yin air route");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause.titleConfirm.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true}));
 }
}finally{await b.close();}
