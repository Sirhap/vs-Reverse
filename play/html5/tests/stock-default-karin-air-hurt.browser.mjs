import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await c.addInitScript(()=>{
  const m=window.karinAirHurtObserved={hurt:0,hit:0,sounds:[]},draw=CanvasRenderingContext2D.prototype.drawImage,src=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"){if(image.width===93&&image.height===1208)m.hurt++;if(image.width===116&&image.height===605)m.hit++;}return draw.call(this,image,...a);};
  AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&!this.loop)m.sounds.push(this.buffer.length);return src.apply(this,a);};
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
 await tap(690,198);await wait(w=>w.s.seats[1].slot===18,"P2 Karin focus");
 if(!(await read()).s.seats[1].frame)await tap(690,198);
 await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assists");
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 Kon");await tap(750,125);
 w=await wait(w=>w.s.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.fighters,["ichigo","karin"]);assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","map city");await p.clock.runFor(900);
 await mid(w.s.mapPaint.hitZones.center);
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const group=process.env.BVN_KARIN_AIR_HURT_GROUP??"move",trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),at=async(f,label)=>(await wait(f,label,4)).f;
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle",ready=()=>wait(idle,"both idle"),observed=()=>p.evaluate(()=>karinAirHurtObserved);
 let r=(await ready()).f;
 if(group==="high"){
  await p.keyboard.down("ArrowRight");await at(w=>w.f.p2.x>880,"P2 make room");await p.keyboard.up("ArrowRight");await ready();
  await p.keyboard.down("d");await at(w=>w.f.p1.x>735,"P1 below right roof");await p.keyboard.up("d");await ready();
  await p.keyboard.down("k");await at(w=>w.f.p1.y<530,"P1 actual jump");await p.keyboard.up("k");await at(w=>idle(w)&&w.f.p1.y<550,"P1 roof rest");
  await p.keyboard.down("a");await at(w=>w.f.p1.x<=733&&w.f.p1.facing===-1,"P1 roof edge facing outward");await p.keyboard.up("a");r=(await ready()).f;assert(r.p1.x>712.5&&r.p1.y<550);
  await p.keyboard.down("ArrowLeft");await at(w=>w.f.p2.x<690,"P2 beyond roof edge");await p.keyboard.up("ArrowLeft");await ready();
 }else{await p.keyboard.down("ArrowLeft");await at(w=>group==="dash"?w.f.p2.x<=605:Math.abs(w.f.p2.x-w.f.p1.x)<=37,"approach");await p.keyboard.up("ArrowLeft");await ready();}
 r=(await ready()).f;console.log(JSON.stringify({approach:[r.p1.x,r.p1.y,r.p2.x,r.p2.y]}));const baseline=await observed();
 await p.keyboard.down("Numpad2");await at(w=>w.f.karinJump?.jumps===1&&w.f.p2.frame===54,"jump");await p.keyboard.up("Numpad2");
 r=await at(w=>w.f.karinJump?.phase==="descent"&&w.f.p2.y>=(group==="dash"||group==="air-u"?545:group==="landing"?530:group==="high"?440:500)&&w.f.p2.y<570,"low descent");console.log(JSON.stringify({approachAir:[r.tick,r.p2.x,r.p2.y,r.p2.frame,r.p2.vecY]}));
 if(group==="dash"){
  await p.keyboard.down("Numpad3");await at(w=>[22,23].includes(w.f.karinDash?.frame)&&w.f.karinDash.airborne,"air dash");await p.keyboard.up("Numpad3");r=await at(w=>w.f.karinDash?.frame===30,"pre-brake");
 }else if(group==="air-u"){
  await p.keyboard.down("Numpad4");r=await at(w=>[124,125].includes(w.f.karinAir?.frame),"air U before projectile");await p.keyboard.up("Numpad4");
 }
 const begin=r.tick;await p.keyboard.down("j");r=await at(w=>w.f.p1.frame===130&&w.f.p1.active==="attack","Ichigo F130");await p.keyboard.up("j");
 const hurt=await at(w=>w.f.p2.active==="candidate-hurt"&&w.f.p2.hp===960,"real first-J victim");console.log(JSON.stringify({hurt:[hurt.tick,hurt.p2.x,hurt.p2.y,hurt.p2.frame,hurt.p2.vecX,hurt.p2.vecY,hurt.karinHurt]}));
 let resumed=null,second=null;
 if(group==="high"){
  resumed=await at(w=>w.f.karinJump?.event==="karin-air-hurt-end"&&w.f.p2.y<570&&w.f.karinJump.jumps===1,"actual high hurt resumes original fall");assert.equal(resumed.p2.frame,64);console.log(JSON.stringify({highResume:[resumed.tick,resumed.p2.y,resumed.karinJump]}));
  await p.keyboard.down("Numpad2");second=await at(w=>w.f.karinJump?.jumps===0&&w.f.p2.frame===54&&w.f.p2.vecY<0,"preserved second jump after hurt");await p.keyboard.up("Numpad2");console.log(JSON.stringify({highSecond:[second.tick,second.p2.y,second.p2.frame,second.karinJump.jumps]}));
 }
 await ready();const rows=(await trace()).filter(q=>q.tick>=begin),hits=rows.flatMap(q=>q.contacts??[]).filter(h=>h.attacker==="p1"&&h.target==="p2"),media=await observed(),air=rows.filter(q=>q.karinHurt);
 assert.equal(hits.length,1);const h=hits[0];assert([131,132].includes(h.sourceFrame)&&h.hpBefore===1000&&h.hpAfter===960&&h.hitType===1&&h.hitRect.width>0&&h.hitRect.height>0);
 assert.equal(hurt.p2.frame,989);assert(rows.some(q=>q.p2.frame>=989&&q.p2.frame<=996));assert(rows.filter(q=>q.p2.active==="move"&&q.p2.pose==="idle").every(q=>q.p2.y===570));assert.equal(rows.at(-1).p2.y,570);assert.equal(rows.at(-1).p2.pose,"idle");
 if(group==="high"){
  assert.equal(resumed.p2.hp,960);assert.equal(second.p2.hp,960);
  assert.equal(rows.at(-1).p2.hp,1000);
  const restores=rows.flatMap(q=>q.restore?.patches??[]).filter(q=>q.seat==="p2"&&q.key==="hp");
  assert.deepEqual(restores,[{seat:"p2",key:"hp",before:960,after:1000,delta:40,reason:"training-restore"}]);
 }else assert.equal(rows.at(-1).p2.hp,960);
 if(group!=="landing"){
  assert.equal(h.hurtVelocity.y,-3);assert(hurt.karinHurt?.inAir&&hurt.karinHurt.hitGap===4&&!hurt.karinHurt.canBeHit);assert(air.some(q=>q.p2.y<hurt.p2.y));if(group==="high")assert(air.at(-1).p2.y<570&&resumed&&second);else assert(air.some(q=>q.p2.y>=570));assert(air.some(q=>q.karinHurt.hitGap===0&&q.karinHurt.canBeHit));
  const expected=group==="move"||group==="high"?"move":group==="dash"?"dash":"karin-air";assert.equal(hurt.karinHurt.from,expected);assert.equal(hurt.karinHurt.jumpTimes,group==="move"||group==="high"?1:0);
  if(group==="dash")assert(rows.some(q=>q.tick<hurt.tick&&q.karinDash?.airborne&&q.karinDash.frame>=32&&q.karinDash.frame<36&&q.karinDash.hittable));
  if(group==="air-u")assert(rows.every(q=>!(q.karinAirShots??[]).length));
 }else{assert.equal(h.hurtVelocity.y,0);assert(!air.length);assert(rows.some(q=>q.tick<hurt.tick&&q.karinJump?.phase==="landing"));}
 assert(media.hurt>baseline.hurt&&media.hit>baseline.hit);const sounds=media.sounds.slice(baseline.sounds.length);assert(sounds.includes(8064)&&sounds.includes(7423));
 console.log(JSON.stringify({group,hit:h,from:hurt.karinHurt,trajectory:air.map(q=>[q.tick,q.p2.frame,q.p2.y,q.p2.vecY,q.karinHurt.hitGap]),media:{hurt:media.hurt-baseline.hurt,hit:media.hit-baseline.hit,sounds},retiredHP:rows.at(-1).p2.hp}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 console.log(JSON.stringify({retired:true}));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
