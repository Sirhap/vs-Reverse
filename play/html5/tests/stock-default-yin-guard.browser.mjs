import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_YIN_GUARD_MISSING,parts={art:"zhao3-contact-fx/guard-603.png",voice:"zhao3-contact-fx/sound-2.wav",opponent:"stock-ichigo-guard/ichigo.png"};
if(missing)assert(Object.hasOwn(parts,missing));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 let blocked=0;if(missing)await c.route("**/assets/"+parts[missing],r=>{blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.yinObserved={sounds:[],formats:[],actor:0,screen:0,face:0,flash:0,ichigoGuard:0},src=AudioBufferSourceNode.prototype.start,orig=CanvasRenderingContext2D.prototype.drawImage;
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop){m.sounds.push(this.buffer.length);m.formats.push([this.buffer.length,this.buffer.sampleRate,this.buffer.numberOfChannels]);}return src.apply(this,a);};
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"){if(image.width===61&&image.height===506)m.actor++;if(image.width===162&&image.height===1135)m.flash++;if(image.width===64&&image.height===119)m.ichigoGuard++;}return orig.call(this,image,...args);};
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

 const route=process.env.BVN_YIN_GUARD_ROUTE??"block";
 const enterGuard=async()=>{await p.keyboard.down("ArrowDown");return wait(z=>z.f.p2.yinDefense?.active&&z.f.p2.frame===926,"native F926 held guard",4);};
 const leaveGuard=async()=>{await p.keyboard.up("ArrowDown");await wait(z=>z.f.p2.frame===929,"native F929 recovery",4);await wait(ready,"native F1 idle");};
 if(["opponent-j","opponent-rear","opponent-si"].includes(route)){
  const superMove=route==="opponent-si",rear=route==="opponent-rear";
  await press(["ArrowLeft"],z=>z.f.p2.x>z.f.p1.x+5&&z.f.p2.x-z.f.p1.x<=(superMove?170:29)&&z.f.p2.facing===-1);
  await wait(ready,"real defender approach");
  await p.keyboard.down("KeyS");let first=(await wait(z=>z.f.p1.active==="guard"&&z.f.p1.guarding&&z.f.p1.frame===756,"first-form Ichigo guard",4)).f;
  if(rear){await press(["KeyA"],z=>z.f.p1.active==="guard"&&z.f.p1.facing===-1);first=(await wait(z=>z.f.p1.guarding&&z.f.p1.frame===756,"actual back-facing guard",4)).f;}
  assert(first.p1.x<first.p2.x-5&&first.p1.facing===(rear?-1:1)&&first.p2.facing===-1);
  const t=first.tick,pcm0=await p.evaluate(()=>({guard:yinObserved.ichigoGuard,sounds:yinObserved.formats.length}));
  if(superMove){
   await press(["ArrowDown","Numpad5"],z=>z.f.p2.frame===786);
   await wait(z=>z.f.contacts.some(h=>h.attacker==="p2"&&h.id==="cbs"),"real SI final guard contact",4);
  }else{
   await press(["Numpad1"],z=>[151,152].includes(z.f.p2.frame));
   await wait(z=>z.f.contacts.some(h=>h.attacker==="p2"&&h.id==="k1"),"real first sword contact",4);
  }
  if(!rear&&!superMove)await wait(z=>z.f.p1.guarding&&z.f.p1.guardHold===0,"actual held guard recovery",4);
  await p.keyboard.up("KeyS");await wait(ready,"defender and caster recover");
  const tr=await rows(t),hs=tr.flatMap(z=>z.contacts).filter(h=>h.attacker==="p2"),fx=[...new Set(tr.flatMap(z=>z.yinGround.effects.map(e=>e.source)))];
  const media=await p.evaluate(n=>({guard:yinObserved.ichigoGuard-n.guard,pcm:yinObserved.formats.slice(n.sounds)}),pcm0);
  console.log(JSON.stringify({route,first:[first.p1.x,first.p2.x,first.p1.facing,first.p1.energy],contacts:hs.map(h=>[h.kind,h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.energyBefore,h.energyAfter,h.effectType,h.holdAnimation,h.hitGap]),fx,media,hold:[...new Set(tr.map(z=>z.p1.guardBreakHold).filter(n=>n!==null&&n!==undefined))]}));
  assert(media.guard>0,"original #642 guard sprite");
  if(superMove){
   const last=hs.at(-1),normal=hs.slice(0,-1);
   assert.equal(normal.length,15);assert.deepEqual(normal.map(h=>h.sourceFrame),Array.from({length:15},(_,i)=>823+4*i));
   assert(normal.every(h=>h.kind==="block"&&h.id==="cbs1"&&h.effectType===4&&h.hitVO.power===20&&h.hpBefore-h.hpAfter===1&&h.energyBefore-h.energyAfter===4));
   assert.deepEqual([last.kind,last.id,last.sourceFrame,last.hitVO.isBreakDef,last.effectType,last.energyCost,last.hpBefore-last.hpAfter,last.extraChip,last.energyAfter,last.holdAnimation,last.hitGap],["break","cbs",885,true,5,90,45,30,0,42,10]);
   assert(last.energyBefore<90&&fx.includes(678)&&fx.includes(663)&&fx.includes(679));
   assert.equal(media.pcm.filter(x=>x.join()==="13824,22050,1").length,15);assert.equal(media.pcm.filter(x=>x.join()==="14842,22050,1").length,1);assert.equal(media.pcm.filter(x=>x.join()==="9216,11025,1").length,1);assert(tr.some(z=>z.p1.frame===777&&z.p1.guardBreakHold===42)&&tr.some(z=>z.p1.frame===784&&z.p1.guardBreakHold===0));assert.equal(tr.at(-1).p1.frame,1);
   const impact=tr.findIndex(z=>z.contacts.some(h=>h.kind==="break"));assert(tr.slice(impact+1,impact+30).every(z=>!z.worldRan)&&tr[impact+30].worldRan);
  }else{
   assert.equal(hs.length,1);const q=hs[0];assert.equal(q.sourceFrame,153);assert.equal(q.hitVO.power,20);
   if(rear){assert.deepEqual([q.kind,q.hpBefore,q.hpAfter],["hit",1000,980]);assert(!fx.includes(571));assert(!media.pcm.some(x=>x.join()==="13824,22050,1"));}
   else{assert.deepEqual([q.kind,q.hpBefore,q.hpAfter,q.energyBefore,q.energyAfter,q.effectType,q.holdAnimation],["block",1000,999,100,96,2,5]);assert(fx.includes(571));assert.equal(media.pcm.filter(x=>x.join()==="13824,22050,1").length,1);assert(tr.some(z=>z.p1.frame===759));}
  }
 }else if(["block","rear"].includes(route)){
  await press(["KeyD"],z=>Math.abs(z.f.p2.x-z.f.p1.x)<=29&&z.f.p1.facing===1);await wait(ready,"real adjacent fighters");
  let first=(await enterGuard()).f;if(route==="rear"){await press(["ArrowRight"],z=>z.f.p2.facing===1&&z.f.p2.pose==="guard");first=(await wait(z=>z.f.p2.yinDefense?.active&&z.f.p2.frame===926,"actual turned guard",4)).f;assert(first.p2.x>first.p1.x+5&&first.p2.facing===1&&first.p1.facing===1,JSON.stringify({p1:first.p1,p2:first.p2}));}
  const t=first.tick,pcm0=await p.evaluate(()=>({...yinObserved,sounds:yinObserved.formats.length}));
  await press(["KeyJ"],z=>z.f.contacts.some(h=>h.attacker==="p1"&&h.sourceFrame===131));
  if(route==="block"){
   await p.keyboard.down("Numpad5");await wait(z=>z.f.worldRan&&z.f.p2.super&&z.f.p2.yinDefense?.hiting,"real held input during guard hit",4);await p.keyboard.up("Numpad5");
   await wait(z=>z.f.p2.yinDefense?.active&&!z.f.p2.yinDefense.hiting,"native guard hold recovery");await leaveGuard();
  }else{await p.keyboard.up("ArrowDown");await wait(ready,"rear wound recovers");}
  const h=await rows(t),hits=h.flatMap(z=>z.contacts).filter(k=>k.attacker==="p1"),q=hits[0],m=await p.evaluate(n=>({actor:yinObserved.actor-n.actor,flash:yinObserved.flash-n.flash,pcm:yinObserved.formats.slice(n.sounds)}),pcm0);
  const collision=h.find(z=>z.contacts.some(k=>k.attacker==="p1"));console.log(JSON.stringify({pre:[first.p1.x,first.p2.x,first.p1.facing,first.p2.facing],collision:[collision?.p1.x,collision?.p2.x,collision?.p1.facing,collision?.p2.facing],kind:q?.kind}));
  assert.equal(hits.length,1);assert.equal(q.id,"k1");assert.equal(q.sourceFrame,131);
  if(route==="block"){
   assert.deepEqual([q.kind,q.hpBefore,q.hpAfter,q.energyBefore,q.energyAfter,q.effectType],["block",1000,998,100,92,1]);
   assert(h.some(z=>z.p2.yinDefense?.hiting&&z.p2.super)&&h.every(z=>!z.yinBishaClock));
   assert(h.some(z=>z.p2.frame===929)&&h.at(-1).p2.frame===1);
   assert(m.actor>0&&m.flash>0&&m.pcm.filter(x=>x.join()==="13750,22050,1").length===1);
   assert(h.some(z=>z.yinGround.effects.some(e=>e.source===603)));
  }else{assert.deepEqual([q.kind,q.hpBefore,q.hpAfter],["hit",1000,960]);assert.equal(m.flash,0);}
  console.log(JSON.stringify({route,guard:first.p2.yinDefense,firstFrame:first.p2.frame,facing:first.p2.facing,contact:q,media:m,retired:h.at(-1).p2.pose}));
 }else if(route==="break"){
  await press(["KeyD"],z=>Math.abs(z.f.p2.x-z.f.p1.x)<=29&&z.f.p1.facing===1);await wait(ready,"actual break approach");
  const first=(await enterGuard()).f;assert.equal(first.p2.energy,100);
  const hits=[],marks=[];let broken=false;
  for(let i=0;i<20;i++){
   let now=(await wait(z=>z.f.p1.pose==="idle"&&z.f.p2.yinDefense?.active&&!z.f.p2.yinDefense.hiting&&!z.f.freeze,"ready repeated real guard")).f;
   if(now.p2.x-now.p1.x>29){await press(["KeyD"],z=>z.f.p2.x-z.f.p1.x<=29);now=(await wait(z=>z.f.p1.pose==="idle","approach after knockback")).f;}
   const pcm0=await p.evaluate(()=>({flash:yinObserved.flash,sounds:yinObserved.formats.length})),start=now.tick;
   const contact=(await press(["KeyJ"],z=>z.f.contacts.some(h=>h.attacker==="p1"&&h.sourceFrame===131))).f,h=contact.contacts.find(x=>x.attacker==="p1");console.log(JSON.stringify({iteration:i,kind:h.kind,energy:[h.energyBefore,h.energyAfter],hp:[h.hpBefore,h.hpAfter]}));
   assert(h.id==="k1"&&h.effectType===1&&h.energyAfter===Math.max(0,h.energyBefore-8));
   if(h.kind==="break"){assert(h.energyBefore<8&&h.hpAfter===h.hpBefore-6);broken=true;await p.keyboard.up("ArrowDown");await wait(ready,"real break recovery");}
   else {assert(h.kind==="block"&&h.hpAfter===h.hpBefore-2);await wait(z=>z.f.p1.pose==="idle"&&z.f.p2.yinDefense?.active&&!z.f.p2.yinDefense.hiting,"after guard contact");}
   const trace=await rows(start),impact=trace.findIndex(z=>z.tick===contact.tick);assert(impact>=0);const count=h.kind==="break"?29:2;assert(trace.slice(impact+1,impact+count+1).length===count&&trace.slice(impact+1,impact+count+1).every(z=>!z.worldRan)&&trace[impact+count+1]?.worldRan);hits.push([h.kind,h.energyBefore,h.energyAfter,h.hpBefore,h.hpAfter,count+1]);const media=await p.evaluate(n=>({flash:yinObserved.flash-n.flash,pcm:yinObserved.formats.slice(n.sounds)}),pcm0);marks.push({kind:h.kind,media,effects:[...new Set(trace.flatMap(z=>z.yinGround.effects.map(e=>e.source)))]});
   if(broken)break;
  }
  console.log(JSON.stringify({route,hits,marks}));assert(broken&&hits.filter(z=>z[0]==="break").length===1);assert(marks.every(z=>z.effects.includes(603)&&z.media.pcm.some(x=>x.join()==="13750,22050,1")));assert(marks.at(-1).effects.includes(679)&&marks.at(-1).media.pcm.some(x=>x.join()==="9216,11025,1"));
 }else if(["grant-j","grant-u","grant-si"].includes(route)){
  await press(["ArrowRight"],z=>Math.abs(z.f.p2.x-z.f.p1.x)>240&&z.f.p2.facing===1);await wait(ready,"true away");
  const first=(await enterGuard()).f;
  const [key,frame]=route==="grant-j"?["Numpad1",300]:route==="grant-u"?["Numpad4",449]:["Numpad5",786];
  await press([key],z=>z.f.p2.frame===frame);await p.keyboard.up("ArrowDown");await wait(ready,"grant returns F1");
  const h=await rows(first.tick),i=h.findIndex(z=>z.p2.frame===frame);assert(i>0&&h[i-1].p2.active==="yin-guard"&&h[i-1].p2.yinDefense.grant);
  assert.equal(h[i].p2.yinDefense.active,false);assert(h.every(z=>!z.contacts.length));
  if(route==="grant-si")assert.equal(h[i].p2.qi,first.p2.qi-300);
  console.log(JSON.stringify({route,grant:h[i-1].p2.frame,source:frame,qi:h[i].p2.qi,contacts:0}));
 }else if(route==="roof"||route==="floor-drop"){
  if(route==="roof"){
   await press(["ArrowLeft"],z=>z.f.p2.x<235);await wait(ready,"under actual roof");
   await press(["Numpad2"],z=>z.f.p2.pose==="jump"&&z.f.p2.y<525);await wait(z=>ready(z)&&Math.abs(z.f.p2.y-493.2)<.01,"original roof landing");
  }
  const f=(await enterGuard()).f;await p.keyboard.down("Numpad2");await p.clock.runFor(80);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
  if(route==="roof")await wait(z=>z.f.p2.y>f.p2.y+10,"native roof becomes fall");else await wait(ready,"ground rejects drop");
  const h=await rows(f.tick);if(route==="roof"){assert(h.some(z=>z.p2.active==="move"&&z.p2.pose==="jump"));assert(f.p2.y<500);}
  else assert(h.every(z=>z.p2.y===f.p2.y&&z.p2.pose!=="jump"));
  console.log(JSON.stringify({route,originalY:f.p2.y,afterY:h.at(-1).p2.y,poses:[...new Set(h.map(z=>z.p2.pose))]}));await wait(ready,"return idle");
 }else throw Error("unknown Yin guard route");
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause.titleConfirm.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({retired:true}));
 }
}finally{await b.close();}
