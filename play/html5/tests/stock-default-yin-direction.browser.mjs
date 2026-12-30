import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const missing=process.env.BVN_YIN_DIRECTION_MISSING,parts={manifest:"stock-yin-direction-j/manifest.json",atlas:"stock-yin-direction-u/actor.png",voice:"stock-yin-direction-j/sound-153.wav",magic:"stock-light-magic-hit-effects/manifest.json"};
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
  CanvasRenderingContext2D.prototype.drawImage=function(image,...args){if(this.canvas.id==="duel"&&(image.width===94&&image.height===1536||image.width===306&&image.height===3830))m.actor++;return orig.call(this,image,...args);};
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
 const route=process.env.BVN_YIN_DIRECTION??"down-j",inputs={"down-j":[300,["ArrowDown","Numpad1"]],"up-j":[353,["ArrowUp","Numpad1"]],u:[402,["Numpad4"]],"down-u":[449,["ArrowDown","Numpad4"]],"up-u":[500,["ArrowUp","Numpad4"]]};
 assert(Object.hasOwn(inputs,route));
 const [start,keys]=inputs[route],mirror=process.env.BVN_YIN_MIRROR==="1";
 if(mirror){
  await wait(ready,"mirror birth");
  await p.keyboard.down("KeyD");await wait(w=>w.f.p2.x-w.f.p1.x<60&&w.f.p2.x>w.f.p1.x,"approach target by P1 real walk",4);
  await p.keyboard.down("KeyK");await wait(w=>w.f.p1.x>w.f.p2.x+45&&w.f.p1.pose==="jump","P1 real cross jump",4);await p.keyboard.up("KeyD");await p.keyboard.up("KeyK");
  await wait(ready,"actual opposite-side landing");
  await p.keyboard.down("KeyA");await wait(w=>w.f.p1.facing===-1&&w.f.p1.pose==="walk","P1 face back",4);await p.keyboard.up("KeyA");await wait(ready,"mirrored stand");
  const now=(await read()).f;assert(now.p1.x>now.p2.x&&now.p1.facing===-1&&now.p1.y===now.p2.y,JSON.stringify(now));
 }
 for(const near of mirror?[true]:[false,true]){
  await wait(ready,"ready");let w=await read(),inward=w.f.p2.x>w.f.p1.x?"ArrowLeft":"ArrowRight",away=inward==="ArrowLeft"?"ArrowRight":"ArrowLeft",gap=Math.abs(w.f.p2.x-w.f.p1.x);
  if(near){const range=route==="down-u"?130:route==="u"||route==="up-u"?90:29;
   if(gap<range+10){await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>range+25,"expand true gap",4);await p.keyboard.up(away);}
   await p.keyboard.down(inward);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)<=range&&z.f.p2.facing===(inward==="ArrowLeft"?-1:1),"near actual walk",4);await p.keyboard.up(inward);}
  else {await p.keyboard.down(away);await wait(z=>Math.abs(z.f.p2.x-z.f.p1.x)>240&&z.f.p2.facing===(away==="ArrowLeft"?-1:1),"remote reverse",4);await p.keyboard.up(away);}
  await wait(ready,"real stand");
  if(near&&route==="up-u"){
   const ground=(await read()).f.p1.y;await p.keyboard.down("KeyK");
   await wait(z=>z.f.p1.y<=ground-32&&z.f.p1.pose==="jump","real target airborne",4);await p.keyboard.up("KeyK");
  }
  const pre=(await read()).f,t=pre.tick,media0=await p.evaluate(()=>({draws:yinObserved.actor,sounds:yinObserved.formats.length}));
  const touchInput=near&&route==="down-u";
  if(touchInput){
   const points=[];for(const [i,k] of keys.entries()){const r=await p.locator('#local-duel-controls [data-key="'+k+'"]').boundingBox();assert(r?.width);points.push({id:10+i,x:r.x+r.width/2,y:r.y+r.height/2});}
   await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:points});
  }else for(const k of keys)await p.keyboard.down(k);
  await wait(z=>z.f.yinClock?.frame===start,"source start "+route,4);
  if(touchInput)await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  else for(const k of [...keys].reverse())await p.keyboard.up(k);
  await wait(ready,"source and victim recover");const h=await rows(t),hit=h.flatMap(z=>z.contacts).filter(q=>q.attacker==="p2"),media=await p.evaluate(m=>({draws:yinObserved.actor-m.draws,sounds:yinObserved.formats.slice(m.sounds)}),media0);
  const sounds={"down-j":[[11688,22050,1],[8064,44100,10]],"up-j":[[15342,22050,1],[8261,22050,2]],u:[[9696,22050,1],[8064,44100,2]],"down-u":[[12832,22050,1],[19512,22050,1]],"up-u":[[9696,22050,1],[8064,44100,2]]}[route];
  for(const [len,hz,count] of sounds)assert.equal(media.sounds.filter(x=>x[0]===len&&x[1]===hz&&x[2]===1).length,count,JSON.stringify({route,near,expected:[len,hz,count],media}));
  const effects=[...new Set(h.flatMap(z=>z.yinGround.effects.map(e=>e.source)))],actual=h.filter(z=>z.yinClock).map(z=>z.yinClock.frame);
  assert(actual.length>10&&media.draws>10);assert.equal(actual[0],start);assert(!actual.includes(start-1));
  const contacts=hit.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter,q.hurtVelocity]);
  if(mirror)assert(pre.p2.facing===1&&pre.p1.x>pre.p2.x&&hit.every(q=>q.hurtVelocity.x===({kj1:2,zh1:3,zh12:-8,zh2:15,zh3:2,zh31:-8})[q.id]));
  console.log(JSON.stringify({route,near,mirror,touchInput,face:pre.p2.facing,contacts,effects,media,freeze:h.filter(z=>z.contacts.length).map(z=>{let n=0;while(h.some(q=>q.tick===z.tick+n+1&&!q.worldRan))n++;return n;}),shine:Math.max(...h.map(z=>z.yinGround.shine)),slow:h.filter(z=>z.yinSlow?.left>0).length,captures:h.at(-1).yinGround.captures,states:h.filter(z=>z.yinClock&&[305,504,511,512,513,359,361,363,365,375,381,451,456,457,464,465].includes(z.yinClock.frame)&&z.worldRan).map(z=>[z.yinClock.frame,z.p1.x,z.p1.y,z.p2.x,z.p2.y,z.p2.facing,z.yinClock.bodyWarm,z.yinClock.teleported])}));
  if(route==="up-j"){
   const warp=h.find(z=>z.yinClock?.frame===361&&z.yinClock.teleported);assert(warp);assert(Math.abs(warp.yinClock.x-warp.p1.x)===50&&warp.yinClock.y===warp.p1.y);
   assert([359,360,361,362].every(f=>h.some(z=>z.yinClock?.frame===f&&!z.yinClock.bodyWarm)));
   assert(h.filter(z=>z.yinSlow?.left>0).length===30&&h.at(-1).yinGround.captures>0);
   const dust=[];for(let j=1;j<h.length;j++){const a=h[j-1],b=h[j],d=a.yinGround.effects.find(x=>x.source===386),n=b.yinGround.effects.find(x=>x.source===386);if(d&&n&&d.frame>1&&b.yinSlow?.left>0&&b.tick===a.tick+1)dust.push([d.frame,n.frame,b.yinSlow.effectAnimation]);}
   assert(dust.some(z=>z[2])&&dust.some(z=>!z[2]),JSON.stringify({dust}));
   assert(dust.every(([a,b,pulse])=>b-a===Number(pulse)),JSON.stringify({dust}));
   assert([386,507,519].every(k=>effects.includes(k)));assert.deepEqual(hit.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter]),[["kj2",365,6,920],["kj21",373,1,880]]);
  }else if(!near)assert.deepEqual(hit,[]);
  else if(route==="down-j"){assert.deepEqual(hit.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter]),Array.from({length:7},(_,i)=>["kj1",305+4*i,1,980-20*i]));assert(effects.includes(519));}
  else if(route==="u"){assert.deepEqual(hit.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter]),[["zh1",406,4,970],["zh12",416,4,940]]);assert(effects.includes(690));}
  else if(route==="down-u"){assert.deepEqual(hit.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter]),[["zh2",465,5,870]]);assert(effects.includes(679)&&h.some(r=>r.yinGround.shine>=.3)&&h.at(-1).yinGround.captures>0);const z=h.find(r=>r.contacts.some(q=>q.id==="zh2"));assert(z&&Array.from({length:23},(_,i)=>h.find(r=>r.tick===z.tick+i+1)).every(r=>r&&!r.worldRan)&&h.find(r=>r.tick===z.tick+24)?.worldRan);}
  else {assert.deepEqual(hit.map(q=>[q.id,q.sourceFrame,q.hitType,q.hpAfter,q.hurtVelocity.y]),[["zh3",504,4,960,-5],["zh31",511,4,920,8]]);assert(effects.includes(690));}
 }
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause.titleConfirm.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({yinChain:!missing,retired:true}));
 }
}finally{await b.close();}
