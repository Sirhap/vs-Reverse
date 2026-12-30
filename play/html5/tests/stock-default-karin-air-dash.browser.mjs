import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const missing=process.env.BVN_KARIN_AIR_DASH_MISSING;let blocked=0;
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 if(missing)await c.route("**/assets/"+missing,async r=>{const job=await p.evaluate(()=>window.bvnCharacterSelectEvidence?.loading?.activeJob??null);if(job?.id!=="karin"||job?.seat!==2)return r.continue();blocked++;return r.abort();});
 await c.addInitScript(()=>{
  const m=window.karinDashObserved={air:0,ground:0,actor:0,sounds:[]},draw=CanvasRenderingContext2D.prototype.drawImage,src=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"){if(image.width===69&&image.height===1028)m.air++;if(image.width===110&&image.height===538)m.ground++;if(image.width===39&&image.height===116)m.actor++;}return draw.call(this,image,...a);};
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
 if(missing){w=await wait(w=>w.s?.loading?.phase==="failed","missing authorized native air-dash clip");assert(blocked>0&&w.s.loading.completed===1);assert(w.s.events.some(e=>e.type==="load-failed"&&e.job.id==="karin"&&e.job.seat===2));await p.clock.runFor(3500);assert(!(await read()).admitted);assert.equal(await p.evaluate(()=>karinDashObserved.air),0);console.log(JSON.stringify({missing,blocked,completed:1,admitted:false}));}else{
 await wait(w=>w.f?.actionEnabled&&w.f.overlayFrame===null,"train");
 const group=process.env.BVN_KARIN_AIR_DASH_GROUP??"left",trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows),observed=()=>p.evaluate(()=>karinDashObserved);
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle",ready=()=>wait(idle,"both idle"),at=async(f,label="native air dash boundary")=>(await wait(f,label,4)).f;
 let r=(await ready()).f;const facing=group==="right"?1:-1,proof=[];
 const log=(label,a)=>{const d=a.karinDash;proof.push([label,a.tick,a.p2.x,a.p2.y,a.p2.energy,a.p2.energyCooldown,a.p2.energyOverLoad,d?.frame,d?.raw,d?.cross,d?.hittable,d?.gravity,d?.jumps,a.karinJump?.jumps]);console.log(JSON.stringify({step:proof.at(-1)}));};
 if(group==="right"){
  await p.keyboard.down("ArrowLeft");await at(w=>w.f.p2.x<500,"left space");await p.keyboard.up("ArrowLeft");await ready();
  await p.keyboard.down("ArrowRight");await at(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===1,"face right");await p.keyboard.up("ArrowRight");await ready();
 }
 if(group==="low"){
  for(let i=0;i<4;i++){
   const dir=i%2===0?"ArrowLeft":"ArrowRight";await p.keyboard.down(dir);await p.keyboard.down("Numpad3");const n=await at(w=>[22,23].includes(w.f.karinDash?.frame)&&w.f.p2.active==="dash","real low ground dash");await p.keyboard.up("Numpad3");await p.keyboard.up(dir);assert.equal(n.p2.energy,80-20*i);await ready();
  }
 }
 const baseline=await observed();
 const launchJump=async(targetY)=>{await p.keyboard.down("Numpad2");await at(w=>w.f.karinJump?.jumps===1&&w.f.p2.frame===54,"first jump");await p.keyboard.up("Numpad2");return at(w=>w.f.karinJump?.jumps===1&&w.f.karinJump.phase==="rise"&&w.f.p2.y<targetY,"air grant near");};
 r=await launchJump(group==="low"?545:500);log("air-admit",r);assert.equal(r.p2.facing,group==="low"?1:facing);const energy=r.p2.energy,begin=r.tick;
 if(group==="low")assert(energy<30&&!r.p2.energyOverLoad);else assert.equal(energy,100);
 await p.keyboard.down("Numpad3");r=await at(w=>[22,23].includes(w.f.karinDash?.frame)&&w.f.karinDash.airborne,"air startup");await p.keyboard.up("Numpad3");log("entry",r);
 const paid=Math.max(0,energy-30),y=r.p2.y;assert.equal(r.p2.energy,paid);assert.equal(r.p2.energyOverLoad,group==="low");assert.equal(r.karinDash.jumps,0);assert.equal(r.karinDash.cooldown,24-(r.karinDash.frame-22));assert(!r.karinDash.cross&&!r.karinDash.hittable&&!r.karinDash.gravity);
 r=await at(w=>w.f.karinDash?.frame===25,"source launch");log("launch",r);assert.equal(r.karinDash.raw,30*r.p2.facing);assert(r.karinDash.cross&&!r.karinDash.hittable&&!r.karinDash.gravity);assert.equal(r.karinDash.cooldown,21);assert.equal(r.p2.y,y);const launchX=r.p2.x,launchFacing=r.p2.facing;
 if(group!=="low"){
  await p.keyboard.down("Numpad5");const denied=await at(w=>w.f.p2.super&&w.f.karinDash?.airborne&&w.f.karinDash.frame>=25&&w.f.karinDash.frame<32,"air I actually sampled");await p.keyboard.up("Numpad5");assert(!denied.karinNeutralClock&&!denied.karinUpperClock&&!denied.karinSuperClock&&denied.p2.qi===300);
 }
 r=await at(w=>w.f.karinDash?.frame===32,"source brake");log("brake",r);assert.equal(r.karinDash.raw,0);assert(!r.karinDash.cross&&r.karinDash.hittable&&!r.karinDash.gravity);assert.equal(r.karinDash.cooldown,14);assert.equal(r.p2.energy,paid);assert(Math.abs(r.p2.x-launchX-210*launchFacing)<1e-6);
 r=await at(w=>w.f.karinDash?.frame===36&&w.f.p2.active==="move"&&w.f.p2.frame===64,"source F36 fall");log("end",r);assert.equal(r.karinDash.cooldown,10);assert(r.karinDash.gravity&&r.karinJump?.jumps===0);const end=r.tick;
 const rows=(await trace()).filter(q=>q.tick>=begin&&q.tick<=end);assert(rows.some(q=>q.karinGround?.effects?.some(e=>e.source===365)));assert(!rows.filter(q=>q.karinDash?.airborne&&q.karinDash.frame>=25&&q.karinDash.frame<32).some(q=>q.karinGround?.effects?.some(e=>e.source===386)&&group!=="low"));assert(rows.filter(q=>q.karinDash?.airborne&&q.p2.active==="dash").every(q=>q.p2.y===y));assert.equal(rows.filter(q=>q.karinDash?.events?.some(e=>e.type==="dash-launch"&&e.airborne)).length,1);
 if(group==="left"){
  await p.keyboard.down("Numpad3");r=await at(w=>w.f.p2.dashHeld&&w.f.karinJump?.jumps===0,"second air L actually sampled");await p.keyboard.up("Numpad3");assert(r.p2.active==="move");log("repeat-air-dash-denied",r);
  await p.keyboard.down("Numpad1");r=await at(w=>w.f.karinAir?.phase==="air-j","dash retained J permission");await p.keyboard.up("Numpad1");log("after-dash-J",r);
 }
 await ready();
 if(group==="low"){
  r=await launchJump(545);assert(r.p2.energy<30&&r.p2.energyOverLoad&&r.karinJump.jumps===1);log("overload-air-grant",r);
  await p.keyboard.down("Numpad3");const n=await at(w=>w.f.p2.dashHeld&&w.f.karinJump?.jumps===1,"actual overloaded L");await p.keyboard.up("Numpad3");assert(n.p2.active==="move"&&n.p2.energy>=r.p2.energy&&n.p2.energyOverLoad);log("overload-L-denied",n);await ready();
 }
 const media=await observed();assert(media.air>baseline.air&&media.actor>baseline.actor);const sounds=media.sounds.slice(baseline.sounds.length);assert.equal(sounds.filter(n=>n===17952).length,1);if(group!=="low")assert.equal(media.ground,baseline.ground);console.log(JSON.stringify({group,proof,media:{air:media.air-baseline.air,ground:media.ground-baseline.ground,actor:media.actor-baseline.actor,sounds},paid}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 console.log(JSON.stringify({retired:true}));
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
