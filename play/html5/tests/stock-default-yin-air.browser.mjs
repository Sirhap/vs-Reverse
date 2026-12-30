import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_YIN_AIR_MISSING,parts={art:"stock-yin-air/actor.png",manifest:"stock-yin-air/manifest.json",voice:"stock-yin-air/sound-60.wav",floor:"rukia-air-u-floor-effects/heavy-floor.png",floorVoice:"stock-rukia-air-u-floor-audio/heavy-floor.wav",dashClip:"stock-air-dash-fx/air.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.yinObserved={sounds:[],formats:[],actor:0,dashActor:0,airFx:0,jumpGround:0,jumpAir:0,jumpLand:0,screen:0,face:0,flash:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===241&&image.height===1321)m.actor++;if(image.width===89&&image.height===133)m.dashActor++;if(image.width===69&&image.height===1028)m.airFx++;if(image.width===342&&image.height===22)m.jumpGround++;if(image.width===111&&image.height===101)m.jumpAir++;if(image.width===333&&image.height===17)m.jumpLand++;if(image.width===966&&image.height===2433)m.flash++;}return orig.call(this,image,...args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,f:window.bvnStockTrainingFightEvidence?.rows?.at(-1),pause:window.bvnStockTrainingFightEvidence?.pause,admitted:window.bvnStockTrainingFightEvidence?.combatAdmission,returned:window.bvnStockTrainingFightEvidence?.returnedToTitle,notice:document.querySelector("#asset-status")?.textContent}));
 async function wait(fn,label,stepMs=22){for(let i=0;i<1450;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(stepMs);await sleep(4);}const w=await read();throw Error(label+" "+JSON.stringify({s:w.s?.stage,ids:w.s?.seats?.map(x=>[x.id,x.frame]),loading:w.s?.loading,events:w.s?.events?.slice(-5),notice:w.notice,t:w.t?.phase,f:w.f}));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const titleGeneration=(await wait(w=>w.t.titleInput,"title")).t.generation;await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 let row=w.t.rows.find(r=>r.key==="training");await mid(row);await p.clock.runFor(260);row=(await read()).t.rows.find(r=>r.key==="training");await mid(row);
 w=await wait(w=>w.s?.stage==="fighter"||w.t?.menuInput&&w.notice?.startsWith("练习素材已准备好")||missing==="dashClip"&&w.notice?.startsWith("暂时无法进入练习"),"stock practice package");
 if(missing==="dashClip"){
  // Original air #365 is a shared practice prerequisite; absence fails before fighter selection, not a later seat.
  assert(blocked>0);assert(!w.s&&!w.admitted&&w.notice.startsWith("暂时无法进入练习"));assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log(JSON.stringify({missing,blocked,preflightDenied:true,admitted:false}));
 }else{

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
 }else if(["j-air-target","u-air-target"].includes(route)){
  const u=route.startsWith("u"),pre=await approach(u?64:29),t=pre.tick;
  await press(["Numpad2"],launch);
  if(!u)await wait(z=>z.f.p2.y<530,"actual J caster altitude before source",4);
  // P1 takes a real jump on the same input poll as P2's source attack, not a synthetic elevated body.
  await press(["KeyK",u?"Numpad4":"Numpad1"],z=>z.f.yinAirClock?.phase===(u?"air-u":"air-j")&&z.f.p1.pose==="jump");
  await wait(idle,"air-vs-air recovery");const h=await rowsFrom(t),hits=h.flatMap(z=>z.contacts.filter(c=>c.attacker==="p2"&&c.target==="p1"&&c.id===(u?"tz":"tk")).map(c=>({c,fromY:z.p2.y,toY:z.p1.y}))),m=await p.evaluate(()=>yinObserved);
  assert.equal(hits.length,1,JSON.stringify({hits,air:h.filter(z=>z.yinAirClock).map(z=>[z.yinAirClock.frame,z.p2.x,z.p2.y,z.p1.x,z.p1.y])}));
  const hit=hits[0];assert(hit.fromY<570&&hit.toY<570,JSON.stringify(hit));assert.equal(hit.c.hpAfter,u?900:960);assert.equal(hit.c.hurtVelocity.y,u?10:8);
  assert(h.some(z=>z.yinGround.effects.some(e=>e.source===(u?507:690))));
  if(u){assert(h.some(z=>z.yinGround.effects.some(e=>e.source===280)&&z.yinGround.effects.some(e=>e.source===246)));assert(m.formats.some(q=>q[0]===33888&&q[1]===22050));assert(h.every(z=>!z.yinGround.effects.some(e=>e.source===543||e.source===261)));}
  console.log(JSON.stringify({route,hit,actor:m.actor,pcm:m.formats.filter(q=>[2778,11688,12691,33888].includes(q[0]))}));
 }else if(["incoming","incoming-attack","incoming-dash","incoming-o"].includes(route)){
  const airDash=route==="incoming-dash",attack=route==="incoming-attack",burst=route==="incoming-o",pre=await approach(airDash?250:29),t=pre.tick;
  await press(["Numpad2"],launch);
  if(!airDash&&!attack)await wait(z=>["descent","fall"].includes(z.f.yinJump?.phase)&&z.f.p2.y>=497&&z.f.p2.y<507,"actual descending body aligned before Ichigo startup",4);
  if(airDash){await press(["Numpad3"],z=>z.f.p2.active==="dash"&&z.f.p2.yinDash.airborne&&z.f.p2.frame===31);await wait(z=>z.f.p2.yinDash.receipt?.frame===40,"actual air brake setup",4);}
  if(attack){await press(["KeyJ"],z=>z.f.p1.active==="attack"&&[129,130].includes(z.f.p1.frame));await p.keyboard.down("Numpad1");}
  else await press(["KeyJ"],z=>z.f.p1.active==="attack"&&[129,130,131].includes(z.f.p1.frame));
  let struck;try{struck=(await wait(z=>z.f.contacts.some(c=>c.attacker==="p1"&&c.target==="p2"&&c.kind==="hit"),"actual airborne ordinary hit",4)).f;}catch(e){const a=await rowsFrom(t);console.log(JSON.stringify({route,trace:a.filter(z=>z.p1.active==="attack"||z.p2.active==="dash"||z.yinAirClock).slice(0,80).map(z=>[z.p1.frame,z.p1.x,z.p1.y,z.p2.frame,z.p2.x,z.p2.y,z.p2.active,z.p2.yinDash.allowed,z.yinJump?.phase,z.contacts])}));throw e;}
  if(attack)await p.keyboard.up("Numpad1");
  const v=struck.contacts.find(c=>c.attacker==="p1"&&c.target==="p2"&&c.kind==="hit");
  assert.equal(v.hpAfter,960);assert.equal(v.hurtVelocity.y,-3);assert(struck.p2.y<570&&struck.p2.active==="candidate-hurt"&&struck.p2.yinDash.inAir&&struck.yinAirHurt,JSON.stringify({v,p2:struck.p2,hurt:struck.yinAirHurt}));
  if(attack)assert.equal(struck.yinAirHurt.from,"yin-air");
  if(airDash){assert.equal(struck.yinAirHurt.from,"dash");assert.equal(struck.p2.yinDash.receipt.phase,"hurt");assert([42,43,44].includes(struck.p2.yinDash.receipt.frame));}
  if(burst){const enter=(await press(["Numpad6"],z=>z.f.p2.burst?.hold>30,true)).f;assert(enter.p2.y<570);assert.deepEqual([enter.p2.energy,enter.p2.qi,enter.p2.fzqi],[0,200,100]);}
  await wait(idle,"original air hurt/fall recovery");const h=await rowsFrom(t),m=await p.evaluate(()=>yinObserved);
  assert(h.some(z=>z.p2.frame>=938&&z.p2.frame<=945&&z.yinAirHurt));assert(h.at(-1).p2.y===570);
  if(attack)assert(h.every(z=>!z.contacts.some(c=>c.attacker==="p2"&&c.id==="tk")));
  if(airDash)assert(h.some(z=>z.yinGround.dashShadow.events.some(e=>e.type==="shadow-stop"&&e.frame===struck.p2.yinDash.receipt.frame)));
  if(burst){const hold=h.filter(z=>z.p2.burst?.hold>0),hit=h.flatMap(z=>z.contacts).find(v=>v.energyBurst===true);assert(hold.length===42&&hold.slice(1).every(z=>!z.worldRan));assert(hit&&hit.hpAfter===950&&hit.hitType===5);assert(h.every(z=>!z.garra?.events?.some(e=>e.type==="garra-summon")));for(const n of [21572,31505])assert(m.formats.some(x=>x[0]===n));assert(m.flash>0);}
  else assert(h.every(z=>!z.p2.burst));
  console.log(JSON.stringify({route,hit:v,y:struck.p2.y,from:struck.yinAirHurt,receipt:struck.p2.yinDash.receipt,burst:burst?h.flatMap(z=>z.contacts).find(v=>v.energyBurst===true):null,returnY:h.at(-1).p2.y}));
 }else if(route==="air-o-denied"){
  await away();await press(["Numpad2"],launch);const t=(await read()).f.tick;
  await p.keyboard.down("Numpad5");await p.clock.runFor(80);await p.keyboard.up("Numpad5");
  await p.keyboard.down("Numpad6");await p.clock.runFor(140);await p.keyboard.up("Numpad6");await wait(idle,"air O ordinary refusal returns");
  const h=await rowsFrom(t);assert(h.some(z=>z.p2.assist&&z.p2.yinDash.inAir)&&h.some(z=>z.p2.super&&z.p2.yinDash.inAir));assert(h.every(z=>!z.p2.burst&&!z.yinBishaClock&&!z.garra?.events?.some(e=>e.type==="garra-summon")&&z.p2.fzqi===100&&z.p2.qi===300));
  console.log(JSON.stringify({route,denied:true,plainAir:true}));
 }else if(route==="dash-low-incoming"){
  const pre=await approach(250),t=pre.tick;
  await press(["Numpad2"],launch);
  await wait(z=>z.f.yinJump?.jumpTimes===1&&["descent","fall"].includes(z.f.yinJump.phase)&&z.f.p2.y>=552&&z.f.p2.y<558,"actual downward dash permission",4);
  await press(["Numpad3"],z=>z.f.p2.active==="dash"&&z.f.p2.yinDash.airborne);
  const setup=(await wait(z=>z.f.p2.active==="dash"&&z.f.p2.yinDash.airborne&&!z.f.p2.yinDash.inAir&&z.f.p2.frame===40,"true physical floor brake setup",4)).f;
  await press(["KeyJ"],z=>z.f.p1.active==="attack"&&[129,130,131].includes(z.f.p1.frame));
  let struck;try{struck=(await wait(z=>z.f.contacts.some(c=>c.attacker==="p1"&&c.target==="p2"&&c.kind==="hit"),"true post-floor airborne-origin dash hit",4)).f;}catch(e){const h=await rowsFrom(t);console.log(JSON.stringify({route,setup:setup.p2,trace:h.filter(z=>z.p1.active==="attack"||z.p2.active==="dash").slice(-70).map(z=>[z.p1.frame,z.p1.x,z.p1.y,z.p2.frame,z.p2.x,z.p2.y,z.p2.active,z.contacts])}));throw e;}
  const v=struck.contacts.find(c=>c.attacker==="p1"&&c.target==="p2"&&c.kind==="hit");console.log(JSON.stringify({route,hit:v,p2:struck.p2,yinAirHurt:struck.yinAirHurt,shadow:struck.yinGround?.dashShadow}));
  assert.equal(v.hpAfter,960);assert.equal(struck.p2.y,570);assert.equal(struck.p2.active,"candidate-hurt");
  assert.equal(struck.p2.yinDash.receipt.phase,"hurt");assert.equal(struck.p2.yinDash.airborne,false);assert.equal(struck.p2.yinDash.gravity,true);assert.equal(struck.p2.yinDash.cross,false);assert([42,43,44].includes(struck.p2.yinDash.receipt.frame));assert.equal(struck.yinAirHurt,null);
  await wait(idle,"native grounded hurt returns");const h=await rowsFrom(t);assert(h.some(z=>z.yinGround.dashShadow.events.some(e=>e.type==="shadow-stop"&&e.frame===struck.p2.yinDash.receipt.frame)));
 }else if(["dash-early-floor","dash-early-i","dash-early-wi","dash-early-si"].includes(route)){
  await wait(ready,"native low air dash birth");await press(["Numpad2"],launch);
  const jump=(await wait(z=>z.f.yinJump?.jumpTimes===1&&["descent","fall"].includes(z.f.yinJump.phase)&&z.f.p2.y>=552&&z.f.p2.y<558,"actual descending low airborne grant",4)).f,t=jump.tick;
  await press(["Numpad3"],z=>z.f.p2.active==="dash"&&z.f.p2.yinDash.airborne);
  await wait(z=>z.f.p2.active==="dash"&&!z.f.p2.yinDash.inAir&&z.f.p2.frame<42,"actual early air-dash physically lands",4);
  if(route==="dash-early-floor"){
   await p.keyboard.down("Numpad6");await wait(z=>z.f.garra?.events?.some(e=>e.type==="garra-summon"),"source grounded brake O",4);await p.keyboard.up("Numpad6");
   await wait(idle,"source early dash and assist recover");
   const h=await rowsFrom(t),launchRow=h.find(z=>z.p2.yinDash.receipt?.events.some(e=>e.type==="dash-launch")),i=h.findIndex(z=>z.garra?.events?.some(e=>e.type==="garra-summon")),pre=h[i-1]?.p2,post=h[i]?.p2;
   assert(launchRow&&launchRow.p2.yinDash.airborne&&launchRow.p2.energy===70);const expected=launchRow.p2.yinDash.inAir?365:386;
   assert(h.some(z=>z.yinGround.effects.some(e=>e.source===expected))&&h.every(z=>!z.yinGround.effects.some(e=>e.source===(expected===365?386:365))));
   assert(i>0&&pre.active==="dash"&&[42,43,44].includes(pre.frame)&&pre.actionState===0&&pre.y===570&&!pre.yinDash.inAir&&pre.yinDash.airborne,JSON.stringify({pre,post}));
   assert(h.slice(0,i).some(z=>z.p2.assist&&z.p2.active==="dash"&&z.p2.frame<42)&&h.slice(0,i).every(z=>z.p2.fzqi===100&&!z.p2.burst));assert([0,.2].includes(post.fzqi));
   const returned=h.findIndex(z=>z.p2.yinDash.receipt?.frame===45&&z.p2.frame===65);assert(returned>=0&&h[returned].yinJump?.phase==="fall"&&h[returned].yinJump.jumpTimes===0&&h.slice(returned+1).some(z=>z.yinJump?.phase==="landing"&&z.yinJump.jumpTimes===2));
   console.log(JSON.stringify({route,launch:{frame:launchRow.p2.frame,y:launchRow.p2.y,physicalAir:launchRow.p2.yinDash.inAir,effect:expected},before:[pre.active,pre.frame,pre.y,pre.actionState],after:[post.active,post.frame,post.fzqi],end:[65,70]}));
  }else{
   const [keys,f,qi]=route==="dash-early-wi"?[["ArrowUp","Numpad5"],671,200]:route==="dash-early-si"?[["ArrowDown","Numpad5"],786,0]:[["Numpad5"],596,200];
   const entered=(await press(keys,z=>z.f.yinBishaClock?.frame===f,true)).f;assert.equal(entered.yinBishaClock.from,"dash");assert.equal(entered.p2.energy,70);assert.equal(entered.p2.qi,qi);assert(entered.p2.yinDash.receipt.phase==="cancel"&&!entered.p2.yinDash.airborne&&!entered.p2.yinDash.cross);
   await wait(idle,"native low air-origin grounded cast recovery");
   const h=await rowsFrom(t),i=h.findIndex(z=>z.yinBishaClock?.frame===f),pre=h[i-1]?.p2;assert(i>0&&pre.active==="dash"&&pre.yinDash.airborne&&!pre.yinDash.inAir&&pre.y===570&&pre.frame>=31&&pre.frame<42);
   assert(Math.abs(entered.p2.x-pre.x-10*pre.facing)<1e-7&&h.some(z=>z.yinGround.dashShadow.events.some(e=>e.type==="shadow-stop"&&e.frame===pre.frame)));
   console.log(JSON.stringify({route,from:[pre.frame,pre.y,pre.x],to:[f,entered.p2.x],energy:entered.p2.energy,qi,receipt:entered.p2.yinDash.receipt.phase}));
  }
 }else if(["dash-left","dash-right"].includes(route)){
  const face=route==="dash-left"?-1:1,dir=face===-1?"ArrowLeft":"ArrowRight",opp=face===-1?"ArrowRight":"ArrowLeft";
  await wait(ready,"dash birth");
  if((await read()).f.p2.facing!==face){await press([dir],z=>z.f.p2.facing===face&&z.f.p2.pose==="walk");await wait(ready,"actual facing");}
  await press(["Numpad2"],launch);const pre=(await wait(z=>z.f.p2.y<485&&z.f.yinJump?.jumpTimes===1&&z.f.p2.facing===face,"first true high jump with one remaining",4)).f,t=pre.tick;
  const first=(await press([opp,"Numpad3"],z=>z.f.p2.active==="dash"&&z.f.p2.yinDash.airborne&&z.f.p2.yinDash.receipt?.frame===31,true)).f;
  assert.equal(first.p2.facing,face);assert.equal(first.p2.energy,pre.p2.energy-30);
  assert.deepEqual([first.p2.yinDash.raw,first.p2.yinDash.cross,first.p2.yinDash.allowed,first.p2.yinDash.gravity,first.p2.yinDash.jumpTimes],[20*face,true,false,false,0]);
  await p.keyboard.down("Numpad5");await wait(z=>z.f.p2.yinDash?.receipt?.frame===42,"true air brake",4);const brake=(await read()).f;assert.deepEqual([brake.p2.yinDash.damping,brake.p2.yinDash.cross,brake.p2.yinDash.allowed],[10,false,true]);
  await p.keyboard.up("Numpad5");await wait(z=>z.f.p2.active==="move"&&z.f.p2.yinDash.receipt?.frame===45&&z.f.p2.yinDash.gravity,"true original fall",4);
  const fall=(await read()).f;assert(fall.yinJump&&fall.yinJump.jumpTimes===0);
  const check=fall.tick;await p.keyboard.down("Numpad3");await p.clock.runFor(90);await p.keyboard.up("Numpad3");await wait(idle,"air dash returns original ground");
  const h=await rowsFrom(t),dash=h.filter(z=>z.p2.active==="dash"),events=h.flatMap(z=>z.yinGround.dashShadow.events),shadows=h.flatMap(z=>z.yinGround.dashShadow.paintOrder),m=await p.evaluate(()=>yinObserved);
  assert(dash.length>0&&dash.every(z=>Math.abs(z.p2.y-first.p2.y)<1e-7));assert(h.every(z=>!z.yinBishaClock));assert(h.filter(z=>z.tick>check).every(z=>z.p2.active!=="dash"));
  assert(h.some(z=>z.yinGround.effects.some(e=>e.source===365))&&h.every(z=>!z.yinGround.effects.some(e=>e.source===386)));
  assert(shadows.length&&shadows.every(z=>z.rgbOffset.join()==="150,150,150")&&events.some(z=>z.type==="shadow-start"&&z.frame===31)&&events.some(z=>z.type==="shadow-stop"&&z.frame===45));
  assert(m.dashActor>0&&m.airFx>0&&m.formats.filter(x=>x.join()==="17952,22050,1").length===1);
  console.log(JSON.stringify({route,face,energy:[pre.p2.energy,first.p2.energy],y:first.p2.y,x:[first.p2.x,brake.p2.x,fall.p2.x],brake:brake.p2.yinDash,fall:fall.yinJump,shadow:shadows.length,actor:m.dashActor,airFx:m.airFx,secondDenied:true}));
 }else if(route==="double-jump"){
  const before=await away(),t0=before.tick,baseMedia=await p.evaluate(()=>({sounds:yinObserved.formats.length,jumpGround:yinObserved.jumpGround,jumpAir:yinObserved.jumpAir,jumpLand:yinObserved.jumpLand}));await press(["Numpad2"],launch);const first=(await wait(z=>z.f.yinJump?.jumpTimes===1&&z.f.p2.y<485,"actual first jump",4)).f;
  const second=(await press(["Numpad2"],z=>z.f.yinJump?.jumpTimes===0&&z.f.yinJump?.phase==="rise")).f;assert(second.p2.y<first.p2.y);
  const t=second.tick;await p.keyboard.down("Numpad3");await p.clock.runFor(160);await p.keyboard.up("Numpad3");
  await wait(idle,"actual double jump naturally lands");const h=await rowsFrom(t);assert(h.some(z=>z.p2.yinDash.inAir)&&h.every(z=>z.p2.active!=="dash"&&!z.p2.yinDash.receipt));
  const all=await rowsFrom(t0),events=all.filter(z=>z.narutoJump?.event).map(z=>[z.narutoJump.event,z.tick]),fx=all.flatMap(z=>z.narutoJump?.fx??[]),media=await p.evaluate(n=>({formats:yinObserved.formats.slice(n.sounds),jumpGround:yinObserved.jumpGround-n.jumpGround,jumpAir:yinObserved.jumpAir-n.jumpAir,jumpLand:yinObserved.jumpLand-n.jumpLand}),baseMedia);
  for(const [event,key] of [["launch","launch"],["air-launch","air"],["land","land"]]){assert.equal(events.filter(q=>q[0]===event).length,1,JSON.stringify(events));assert(fx.some(e=>e.key===key&&e.seat===2&&e.sourceFrame===1));}
  assert(media.jumpGround>0&&media.jumpAir>0&&media.jumpLand>0);assert.equal(media.formats.filter(q=>q.join()==="8064,11025,1").length,2);assert.equal(media.formats.filter(q=>q.join()==="3990,22050,1").length,1);
  console.log(JSON.stringify({route,first:[first.p2.y,first.yinJump.jumpTimes],second:[second.p2.y,second.yinJump.jumpTimes],dashDenied:true,events,draws:[media.jumpGround,media.jumpAir,media.jumpLand],pcm:media.formats.filter(q=>q.join()==="8064,11025,1"||q.join()==="3990,22050,1")}));
 }else if(route==="roof-drop"){
  await wait(ready,"roof approach");await press(["ArrowLeft"],z=>z.f.p2.x<235);await wait(ready,"under roof");await press(["Numpad2"],launch);
  const roof=(await wait(z=>ready(z)&&Math.abs(z.f.p2.y-493.2)<.01,"real roof landing")).f;
  const drop=(await press(["ArrowDown","Numpad2"],z=>z.f.p2.pose==="jump"&&z.f.p2.y>493.2,true)).f;
  assert(drop.yinJump&&drop.yinJump.jumpTimes===0);await wait(z=>ready(z)&&z.f.p2.y===570,"true floor landing");
  const t=(await read()).f.tick;await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad2");await p.clock.runFor(130);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");const h=await rowsFrom(t);
  assert(h.every(z=>z.p2.y===570&&z.yinJump?.event!=="drop"));console.log(JSON.stringify({route,roof:roof.p2.y,drop:drop.p2.y,groundDropDenied:true}));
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
 }
}finally{await b.close();}
