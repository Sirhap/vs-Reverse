import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_YIN_O_MISSING,parts={art:"stock-energy-burst/effects.png"};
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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===966&&image.height===2433)m.flash++;}return orig.call(this,image,...args);};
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


 const route=process.env.BVN_YIN_O_ROUTE??"hurt",idle=z=>z.f.p1.pose==="idle"&&z.f.p2.pose==="idle"&&!z.f.freeze,full=z=>ready(z)&&z.f.p2.qi===300&&z.f.p2.fzqi===100,
  summoned=z=>z.garra?.events?.some(e=>e.type==="garra-summon");
 async function close(){let z=(await wait(full,"full source qi and assist")).f;const dir=z.p1.x<z.p2.x?"KeyD":"KeyA";if(Math.abs(z.p1.x-z.p2.x)>29)await press([dir],q=>Math.abs(q.f.p1.x-q.f.p2.x)<=29&&q.f.p1.facing===(dir==="KeyD"?1:-1));return (await wait(full,"real melee idle")).f;}
 if(route==="hurt"){
  const f=await close(),t=f.tick;await press(["KeyJ"],z=>z.f.p2.active==="candidate-hurt"&&z.f.p2.hp===960);const enter=(await press(["Numpad6"],z=>z.f.p2.burst?.hold>30,true)).f;
  assert.equal(enter.p2.fzqi,100);await wait(z=>z.f.p1.hp===950,"original energy burst hits");await wait(z=>full(z)&&!z.f.p2.burst,"native burst and training recovery");
  const h=await rows(t),holds=h.filter(z=>z.p2.burst?.hold>0),hit=h.flatMap(z=>z.contacts).find(k=>k.energyBurst===true),m=await p.evaluate(()=>({art:yinObserved.flash,pcm:yinObserved.formats}));
  assert.equal(holds.length,42);assert(holds.slice(1).every(z=>!z.worldRan));assert.deepEqual([holds[0].p2.energy,holds[0].p2.qi,holds[0].p2.fzqi],[0,200,100]);assert(hit&&hit.hitType===5&&hit.hpAfter===950&&hit.hitVO.power===50);assert(h.some(z=>z.yinGround.effects.some(e=>e.source===679)));assert(h.some(z=>z.p2.burst?.steel===1)&&h.every(z=>!summoned(z)));for(const n of [21572,31505])assert(m.pcm.some(x=>x[0]===n));assert(m.art>0);
  console.log(JSON.stringify({route,hold:holds.length,energy:holds[0].p2.energy,qi:holds[0].p2.qi,assist:holds[0].p2.fzqi,hit,art:m.art,pcm:m.pcm.filter(x=>[21572,31505].includes(x[0]))}));
 }else if(route==="stand"||route==="guard"||route==="guard-held"){
  await close();if(route!=="stand"){await p.keyboard.down("ArrowDown");await wait(z=>z.f.p2.active==="yin-guard"&&z.f.p2.yinDefense.active&&z.f.p2.frame===926,"native guard");}
  const t=(await read()).f.tick;
  if(route==="guard-held"){await press(["KeyJ"],z=>z.f.contacts.some(h=>h.kind==="block"&&h.target==="p2"));assert((await read()).f.p2.yinDefense.hiting);}
  await p.keyboard.down("Numpad6");await wait(z=>summoned(z.f),"ordinary O Garra real summon",4);await p.keyboard.up("Numpad6");if(route!=="stand")await p.keyboard.up("ArrowDown");
  await wait(z=>z.f.p1.hp===950,"original detached Garra hit");await wait(full,"assist recovered");
  const h=await rows(t),spawn=h.find(z=>summoned(z)),event=spawn.garra.events.find(e=>e.type==="garra-summon");
  assert.deepEqual([event.fzqiBefore,event.fzqiAfter],[100,0]);assert([0,.2].includes(spawn.p2.fzqi));assert(h.every(z=>!z.p2.burst));
  if(route==="guard-held"){const blocked=h.filter(z=>z.p2.yinDefense.hiting&&z.p2.assist);assert(blocked.length&&blocked.every(z=>z.p2.fzqi===100&&!summoned(z)));assert(!spawn.p2.yinDefense.hiting&&spawn.p2.actionState===20);}
  console.log(JSON.stringify({route,spawn:event,state:spawn.p2.actionState,afterCallbackFzqi:spawn.p2.fzqi,held:route==="guard-held",hit:950}));
 }else if(route==="dash-held"||route==="dash-roof-held"){
  await wait(full,"full native assist");const roof=route==="dash-roof-held";
  if(roof){await press(["ArrowLeft"],z=>z.f.p2.x<235);await wait(full,"under left roof");await press(["Numpad2"],z=>z.f.p2.pose==="jump"&&z.f.p2.y<525);await wait(z=>full(z)&&Math.abs(z.f.p2.y-493.2)<.01,"actual left roof landing");}
  const f=(await read()).f,dir=roof?"ArrowRight":f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft",t=f.tick;
  await press([dir,"Numpad3"],z=>z.f.p2.yinDash?.receipt?.phase==="motion",true);
  if(roof)await wait(z=>z.f.p2.active==="dash"&&z.f.p2.x>315&&z.f.p2.frame<42,"actual roof departed",4);
  await p.keyboard.down("Numpad6");await wait(z=>summoned(z.f),"held O source dash grant",4);await p.keyboard.up("Numpad6");
  const h=await rows(t),i=h.findIndex(z=>summoned(z)),pre=h[i-1]?.p2,post=h[i]?.p2;
  assert(i>0&&h.slice(0,i).some(z=>z.p2.assist&&z.p2.active==="dash"&&z.p2.frame<42));assert(h.slice(0,i).every(z=>z.p2.fzqi===100));assert([0,.2].includes(post.fzqi));assert(h.every(z=>!z.p2.burst));
  if(roof){assert(h.slice(0,i).some(z=>z.p2.frame===42&&Math.abs(z.p2.y-493.2)<.01));assert.equal(pre.y,570,JSON.stringify({pre,post}));assert(pre.active==="move"&&pre.actionState===0);}
  else{assert(pre.active==="dash"&&[42,43,44].includes(pre.frame)&&pre.actionState===0,JSON.stringify({pre,post}));assert.equal(pre.y,570);}
  await wait(full,"original assist and dash recovered");console.log(JSON.stringify({route,before:[pre.active,pre.frame,pre.actionState,pre.y],after:[post.active,post.frame,post.actionState,post.y],pollDenied:true}));
 }else if(route==="attack-held"){
  await wait(full,"original full assist");const f=(await read()).f,away=f.p2.x>f.p1.x?"ArrowRight":"ArrowLeft";await press([away],z=>Math.abs(z.f.p2.x-z.f.p1.x)>170&&z.f.p2.facing===(away==="ArrowRight"?1:-1));await wait(full,"real remote idle");
  await press(["Numpad1"],z=>[151,152,153].includes(z.f.p2.frame));const t=(await read()).f.tick;await p.keyboard.down("Numpad6");await wait(z=>summoned(z.f),"held O only after real idle",4);await p.keyboard.up("Numpad6");await wait(full,"assist finished");
  const h=await rows(t),i=h.findIndex(z=>summoned(z));assert(i>0&&h.slice(0,i).some(z=>z.p2.assist&&z.p2.active==="candidate-j")&&h.slice(0,i).every(z=>z.p2.fzqi===100));assert.equal(h[i].p2.actionState,0);assert([0,.2].includes(h[i].p2.fzqi));assert(h.every(z=>!z.p2.burst));console.log(JSON.stringify({route,pollDenied:true,spawnOnIdle:true}));
 }else if(route==="low-qi"){
  await close();for(let i=0;i<3;i++){
   let z=(await wait(idle,"true source idle")).f;const dir=z.p1.x<z.p2.x?"KeyD":"KeyA";
   await press([dir],q=>q.f.p1.facing===(dir==="KeyD"?1:-1)&&Math.abs(q.f.p2.x-q.f.p1.x)<=29);z=(await wait(idle,"actual melee")).f;const before=z.p2.qi;
   await press(["KeyJ"],q=>q.f.p1.active==="attack"&&q.f.p1.frame===130);const middle=(await read()).f.world;await wait(q=>q.f.p1.frame===130&&q.f.world===middle+1,"true intermediate callback",4);
   z=(await press(["Numpad5"],q=>q.f.p2.active==="candidate-hurt")).f;assert(Math.abs(z.p2.qi-(before-100+3.2))<1e-7);
  }
  const f=(await read()).f;assert(f.p2.qi<100&&f.p2.energy>=50&&f.p2.active==="candidate-hurt");await p.keyboard.down("Numpad6");await p.clock.runFor(45);await p.keyboard.up("Numpad6");await wait(idle,"ordinary hurt recovery");
  const h=await rows(f.tick);assert(h.some(z=>z.p2.assist&&z.p2.active==="candidate-hurt")&&h.every(z=>!z.p2.burst&&!summoned(z)));console.log(JSON.stringify({route,qi:f.p2.qi,energy:f.p2.energy,denied:true}));
 }else throw Error("unknown Yin O route");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause.titleConfirm.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true}));
 }
}finally{await b.close();}
