import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_YIN_DASH_MISSING,parts={actor:"stock-yin-dash/actor.png",shadow:"stock-yin-dash/shadow.png"};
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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===89&&image.height===133)m.actor++;}return orig.call(this,image,...args);};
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


 const route=process.env.BVN_YIN_DASH_ROUTE??"motion",fullReady=z=>ready(z)&&z.f.p2.qi===300,launch=z=>z.f.p2.active==="dash"&&z.f.p2.frame===31;
 if(["wall-map","wall-camera"].includes(route)){
 const {verifyDefaultYinDashWall}=await import("./helpers/verify-default-yin-dash-wall.mjs");
 await verifyDefaultYinDashWall({p,read,wait,ready,press,rows,scenario:route.slice(5)});
 }else if(route==="motion"){
  for(const face of [-1,1]){
   let w=await wait(fullReady,"idle before dash");const toward=face===-1?"ArrowLeft":"ArrowRight",away=face===-1?"ArrowRight":"ArrowLeft",gap=face*(w.f.p1.x-w.f.p2.x);
   if(gap<80){await press([away],z=>face*(z.f.p1.x-z.f.p2.x)>=85);await wait(ready,"actual away idle");}
   else if(gap>105){await press([toward],z=>face*(z.f.p1.x-z.f.p2.x)<=105);await wait(ready,"actual near idle");}
   const pre=(await read()).f,t=pre.tick,pcm0=await p.evaluate(()=>({actor:yinObserved.actor,sounds:yinObserved.formats.length}));
   const first=(await press([toward,"Numpad3"],launch,face===1)).f;assert.equal(first.p2.energy,pre.p2.energy-20);
   assert.deepEqual([first.p2.yinDash.raw,first.p2.yinDash.damping,first.p2.yinDash.cross,first.p2.yinDash.allowed],[20*face,0,true,false]);
   const brake=(await wait(z=>z.f.p2.yinDash?.receipt?.frame===42,"native F42 brake",4)).f;
   assert.deepEqual([brake.p2.yinDash.damping,brake.p2.yinDash.cross,brake.p2.yinDash.allowed],[10,false,true]);
   if(face===-1){await p.keyboard.down("Numpad5");await wait(z=>z.f.p2.super&&z.f.p2.frame>=42&&z.f.p2.frame<45,"actual I held on brake",4);await p.keyboard.up("Numpad5");}
   await wait(ready,"native F45 idle");
   const h=await rows(t),m=await p.evaluate(n=>({actor:yinObserved.actor-n.actor,pcm:yinObserved.formats.slice(n.sounds)}),pcm0),shadows=h.flatMap(z=>z.yinGround.dashShadow.paintOrder),events=h.flatMap(z=>z.yinGround.dashShadow.events);
   assert(h.some(z=>z.p2.active==="dash"&&face*(z.p2.x-z.p1.x)>0));assert(Math.abs(brake.p2.x-first.p2.x-220*face)<1e-7&&Math.abs(h.at(-1).p2.x-first.p2.x-235*face)<1e-7);assert(h.every(z=>!z.yinBishaClock));assert(h.some(z=>z.p2.yinDash.receipt?.frame===45&&z.p2.frame===1));assert(h.some(z=>z.yinGround.effects.some(x=>x.source===386)));
   assert(shadows.length&&shadows.every(z=>z.rgbOffset.join()==="150,150,150"));assert(events.some(z=>z.type==="shadow-start"&&z.frame===31)&&events.some(z=>z.type==="shadow-stop"&&z.frame===45));assert(m.actor>0&&m.pcm.filter(x=>x.join()==="17952,22050,1").length===1);
   console.log(JSON.stringify({route,face,energy:[pre.p2.energy,first.p2.energy],raw:first.p2.yinDash.raw,brake:brake.p2.yinDash,launchX:first.p2.x,brakeX:brake.p2.x,endX:h.at(-1).p2.x,shadows:shadows.length,actor:m.actor,pcm:m.pcm}));
  }
 }else if(route==="roof"){
   await press(["ArrowLeft"],z=>z.f.p2.x<235);await wait(ready,"under left roof");await press(["Numpad2"],z=>z.f.p2.pose==="jump"&&z.f.p2.y<525);await wait(z=>ready(z)&&Math.abs(z.f.p2.y-493.2)<.01,"actual left roof landing");
   const t=(await read()).f.tick,first=(await press(["ArrowRight","Numpad3"],launch,true)).f;assert(Math.abs(first.p2.y-493.2)<.01);
   await wait(z=>z.f.p2.active==="dash"&&z.f.p2.x>315&&z.f.p2.frame<42,"actual dash outside roof",4);await p.keyboard.down("Numpad5");await wait(z=>z.f.p2.super&&z.f.p2.frame<42,"real I in departing dash",4);await p.keyboard.up("Numpad5");
   await wait(z=>ready(z)&&z.f.p2.y===570,"native gravity resumes after dash",4);const h=await rows(t),dash=h.filter(z=>z.p2.active==="dash");
   assert(dash.length&&dash.every(z=>Math.abs(z.p2.y-493.2)<.01)&&dash.some(z=>z.p2.x>315));assert(h.some(z=>z.p2.yinDash.receipt?.frame===45&&z.p2.frame===1&&Math.abs(z.p2.y-493.2)<.01));assert(h.some(z=>z.p2.pose==="jump"&&z.p2.y>493.2));assert(h.every(z=>!z.yinBishaClock));console.log(JSON.stringify({route,startY:first.p2.y,finalY:h.at(-1).p2.y,frames:[...new Set(dash.map(z=>z.p2.frame))],endX:h.at(-1).p2.x,airBishaDenied:true}));
 }else if(route==="resource"){
   const trace=[];
   for(let i=0;i<6;i++){
    const pre=(await wait(ready,"actual repeated dash idle")).f,dir=i%2?"ArrowRight":"ArrowLeft";
    const launched=(await press([dir,"Numpad3"],launch)).f;assert.equal(launched.p2.energy,Math.max(0,pre.p2.energy-20));trace.push([pre.p2.energy,launched.p2.energy]);
    await wait(ready,"dash to original F1");
   }
   assert.deepEqual(trace,[[100,80],[80,60],[60,40],[40,20],[20,0],[0,0]]);const t=(await read()).f.tick;
   await p.keyboard.down("Numpad3");await p.clock.runFor(70);await p.keyboard.up("Numpad3");await p.clock.runFor(20);
   const h=await rows(t);assert(h.length>2&&h.every(z=>z.p2.active!=="dash"&&z.p2.yinDash.receipt?.phase==="idle"&&z.p2.energy<20));console.log(JSON.stringify({route,trace,repeatedOverdrawDenied:true}));
 }else if(route==="brake-hit"){
   let f=(await wait(ready,"native dash brake setup")).f;
   if(f.p1.facing!==1){await press(["KeyD"],z=>z.f.p1.facing===1);await wait(ready,"P1 face right");f=(await read()).f;}
   const gap=f.p2.x-f.p1.x;if(gap<245||gap>255){await press([gap<245?"ArrowRight":"ArrowLeft"],z=>z.f.p2.x-z.f.p1.x>=245&&z.f.p2.x-z.f.p1.x<=255);await wait(ready,"actual brake range");}
   const t=(await read()).f.tick;await press(["ArrowLeft","Numpad3"],launch);await wait(z=>z.f.p2.yinDash.receipt?.frame===40,"actual near F40",4);
   await press(["KeyJ"],z=>z.f.p1.active==="attack"&&[129,130].includes(z.f.p1.frame));
   const hit=(await wait(z=>z.f.contacts.some(q=>q.attacker==="p1"&&q.target==="p2"&&q.kind==="hit"),"native brake receives hit",4)).f;
   assert.equal(hit.p2.hp,960);assert.equal(hit.p2.active,"candidate-hurt");assert.equal(hit.p2.yinDash.receipt.phase,"hurt");assert([42,43,44].includes(hit.p2.yinDash.receipt.frame));
   await wait(ready,"brake hurt returns idle");const h=await rows(t),i=h.findIndex(z=>z.contacts.some(q=>q.attacker==="p1"&&q.target==="p2"&&q.kind==="hit"));assert(i>0&&h.slice(0,i).every(z=>!z.contacts.some(q=>q.target==="p2")));assert(h.some(z=>z.yinGround.dashShadow.events.some(e=>e.type==="shadow-stop"&&e.frame===hit.p2.yinDash.receipt.frame)));
   console.log(JSON.stringify({route,pre:h[i-1].p2.frame,hurt:hit.p2.frame,brake:hit.p2.yinDash.receipt.frame,damage:40}));
 }else if(["cancel-i","cancel-wi","cancel-si","grant-j4"].includes(route)){
  await wait(fullReady,"full Qi");let f=(await read()).f,away=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";
  await press([away],z=>Math.abs(z.f.p2.x-z.f.p1.x)>300&&z.f.p2.facing===(away==="ArrowRight"?1:-1));await wait(fullReady,"far true away");
  if(route==="grant-j4"){
   await press(["Numpad1"],z=>[151,152].includes(z.f.p2.frame));for(const [g,k] of [[156,180],[188,206],[214,232]]){await wait(z=>z.f.p2.frame===g,"chain grant",4);await press(["Numpad1"],z=>[k,k+1].includes(z.f.p2.frame));}
   const before=(await wait(z=>z.f.p2.frame===245,"native J4 dash grant",4)).f;await press(["Numpad3"],launch,true);await wait(ready,"native dash recover");const h=await rows(before.tick),i=h.findIndex(z=>z.p2.active==="dash");
   assert(i>0&&h[i-1].p2.frame===245&&["startup","motion"].includes(h[i].p2.yinDash.receipt.phase));console.log(JSON.stringify({route,from:h[i-1].p2.frame,to:h[i].p2.frame}));
  }else{
   const start=(await read()).f.tick;await p.keyboard.down("Numpad3");const first=(await wait(launch,"native ground launch",4)).f;
   const [key,frame]=route==="cancel-wi"?["ArrowUp",671]:route==="cancel-si"?["ArrowDown",786]:[null,596];
   const n=(await press(key?[key,"Numpad5"]:["Numpad5"],z=>z.f.yinBishaClock?.frame===frame)).f;await p.keyboard.up("Numpad3");await wait(ready,"source cast recovery");
   const h=await rows(start),i=h.findIndex(z=>z.yinBishaClock?.frame===frame);assert(i>0&&h[i-1].p2.active==="dash"&&h[i-1].p2.frame===31);assert.equal(n.yinBishaClock.from,"dash");assert(Math.abs(n.p2.x-h[i-1].p2.x-10*h[i-1].p2.facing)<1e-7);assert.equal(n.p2.energy,first.p2.energy);assert.equal(n.p2.qi,route==="cancel-si"?0:200);assert.equal(n.p2.yinDash.cross,false);assert(h.some(z=>z.yinGround.dashShadow.events.some(e=>e.type==="shadow-stop"&&e.frame===31)));assert(h.every(z=>!z.contacts.length));console.log(JSON.stringify({route,from:h[i-1].p2.frame,to:n.p2.frame,energy:n.p2.energy,qi:n.p2.qi,receipt:n.p2.yinDash.receipt.phase,x:[h[i-1].p2.x,n.p2.x]}));
  }
 }else throw Error("unknown Yin dash route");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause.titleConfirm.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true}));
 }
}finally{await b.close();}
