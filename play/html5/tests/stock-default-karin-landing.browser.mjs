import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await c.addInitScript(()=>{
  const m=window.karinFloorObserved={motion:0,j:0,sounds:[]},draw=CanvasRenderingContext2D.prototype.drawImage,src=AudioBufferSourceNode.prototype.start;
  CanvasRenderingContext2D.prototype.drawImage=function(image,...a){if(this.canvas.id==="duel"){if(image.width===70&&image.height===1588)m.motion++;if(image.width===60&&image.height===270)m.j++;}return draw.call(this,image,...a);};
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
 const group=process.env.BVN_KARIN_LANDING_GROUP??"double",trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle",ready=()=>wait(idle,"both idle");
 const jump=w=>w.f.karinJump,at=async f=>(await wait(f,"native jump boundary",4)).f;
 let r=(await ready()).f,proof=[];
 const log=(label,q)=>{proof.push([label,q.tick,q.p2.frame,q.p2.y,q.p2.vecY,q.karinJump?.phase,q.karinJump?.jumps,q.karinJump?.jumpGrant,q.karinJump?.landingGrant]);console.log(JSON.stringify({step:proof.at(-1)}));};
 const takeoff=async()=>{await p.keyboard.down("Numpad2");const n=await at(w=>jump(w)?.phase==="rise"&&jump(w).jumps===1&&w.f.p2.frame===54);await p.keyboard.up("Numpad2");log("launch",n);return n;};
 if(group==="double"){
  await takeoff();r=await at(w=>jump(w)?.jumps===1&&jump(w).jumpGrant&&w.f.p2.y<570);log("second-grant",r);
  await p.keyboard.down("Numpad2");let n=await at(w=>jump(w)?.jumps===0&&w.f.p2.frame===54&&w.f.p2.vecY<0);await p.keyboard.up("Numpad2");assert(n.p2.y<550);log("second-launch",n);
  r=await at(w=>jump(w)?.jumps===0&&jump(w).jumpGrant&&w.f.p2.y<570);await p.keyboard.down("Numpad2");n=await at(w=>w.f.p2.k&&jump(w)?.jumps===0);await p.clock.runFor(44);await p.keyboard.up("Numpad2");log("third-denied",n);
  const rows=(await trace()).filter(q=>q.tick>=r.tick);assert(rows.some(q=>q.p2.k&&q.karinJump?.jumps===0));assert(rows.every(q=>q.karinJump?.jumps===0&&q.p2.frame!==54));
 }else if(group==="air-end"){
  await takeoff();r=await at(w=>jump(w)?.phase==="descent"&&w.f.p2.y<500);await p.keyboard.down("Numpad1");await at(w=>w.f.karinAir?.phase==="air-j");await p.keyboard.up("Numpad1");
  r=await at(w=>jump(w)?.phase==="fall"&&jump(w).jumps===0&&w.f.p2.y<565&&w.f.karinAirSpent);log("spent-air-end",r);
  await p.keyboard.down("Numpad2");await at(w=>w.f.p2.k&&jump(w)?.jumps===0);await p.keyboard.up("Numpad2");await p.keyboard.down("Numpad4");await p.clock.runFor(24);await p.keyboard.up("Numpad4");const rows=(await trace()).filter(q=>q.tick>=r.tick);assert(rows.every(q=>!q.karinAir&&q.p2.frame!==54));
 }else if(group==="roof"){
  await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad2");r=await at(w=>w.f.p2.active==="karin-guard"&&w.f.p2.down&&w.f.p2.k);assert.equal(r.p2.y,570);assert(!r.karinJump);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");await ready();log("bottom-guard-no-drop",r);
  await p.keyboard.down("ArrowRight");await at(w=>w.f.p2.x>765);await p.keyboard.up("ArrowRight");await ready();await takeoff();
  r=await at(w=>idle(w)&&w.f.p2.y<550);const roof=r.p2.y;log("roof-rest",r);assert(Math.abs(roof-492.2)<.001);
  await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad2");r=await at(w=>jump(w)?.phase==="drop"||jump(w)?.phase==="fall"&&w.f.p2.y>roof);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");log("roof-drop",r);
 }else assert.fail("unknown landing group");
 r=await at(w=>jump(w)?.phase==="landing"&&!jump(w).landingGrant);assert([69,70].includes(r.p2.frame));log("early-landing",r);
 await p.keyboard.down("Numpad1");const denied=await at(w=>w.f.p2.j&&jump(w)?.phase==="landing"&&!jump(w).landingGrant);await p.keyboard.up("Numpad1");assert.equal(denied.p2.active,"move");log("early-J-denied",denied);
 r=await at(w=>jump(w)?.phase==="landing"&&jump(w).landingGrant);assert(r.p2.frame>=71&&r.p2.frame<74);log("landing-J-grant",r);
 await p.keyboard.down("Numpad1");const j=await at(w=>w.f.p2.active==="candidate-j"&&[165,166].includes(w.f.p2.frame));await p.keyboard.up("Numpad1");log("landing-J",j);
 const rows=(await trace()).filter(q=>q.tick>=r.tick),idx=rows.findIndex(q=>q.p2.active==="candidate-j");assert(idx>0&&rows.slice(Math.max(0,idx-2),idx).some(q=>q.karinJump?.landingGrant&&q.p2.frame>=71&&q.p2.frame<74));
 r=(await ready()).f;assert.equal(r.p2.y,570);const media=await p.evaluate(()=>karinFloorObserved);assert(media.motion>0&&media.j>0&&media.sounds.includes(8064));console.log(JSON.stringify({group,proof,media,land:r.p2.y}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 console.log(JSON.stringify({retired:true}));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
