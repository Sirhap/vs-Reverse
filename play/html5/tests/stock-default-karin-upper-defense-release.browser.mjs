import assert from "node:assert/strict";import {createRequire} from "node:module";import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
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
 const idle=w=>w.f.p1.pose==="idle"&&w.f.p2.pose==="idle",trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const ready=()=>wait(w=>idle(w)&&w.f.p2.qi===300,"full native Qi");
 const wi=async()=>{await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");
  const r=await wait(w=>[668,669].includes(w.f.karinUpperClock?.frame),"native WI",4);await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");return r.f;};
 await ready();await wi();
 const early=(await wait(w=>w.f.karinUpperClock?.frame===730&&!w.f.karinUpperClock.free,"pre-grant healing",4)).f;
 await p.keyboard.down("ArrowDown");await p.clock.runFor(18);await p.keyboard.up("ArrowDown");
 let rows=(await trace()).filter(r=>r.tick>=early.tick);assert(rows.some(r=>r.p2.down&&r.karinUpperClock&&!r.karinUpperClock.free));assert(!rows.some(r=>r.karinGuard));
 let grant=(await wait(w=>w.f.karinUpperClock?.free&&w.f.karinUpperClock.frame===744,"exact source all acts",4)).f;
 // Original setAllAct opens guard on this frame only.
 await p.keyboard.down("ArrowDown");await p.clock.runFor(35);await p.keyboard.up("ArrowDown");
 rows=(await trace()).filter(r=>r.tick>grant.tick&&r.tick<=grant.tick+3);const guard=rows.find(r=>r.p2.active==="karin-guard"&&[965,966].includes(r.p2.frame));
 console.log(JSON.stringify({firstGuardAttempt:rows.map(r=>[r.tick,r.p2.frame,r.p2.down,r.karinUpperClock?.free,r.karinGuard?.frame])}));assert(guard,"F744 must directly enter native guard");
 assert.equal(guard.karinUpperClock,null);assert.equal(guard.p2.y,570);console.log(JSON.stringify({earlyDenied:true,guardFrom:grant.karinUpperClock.frame,guardTo:guard.p2.frame}));
 await ready();await wi();grant=(await wait(w=>w.f.karinUpperClock?.free&&w.f.karinUpperClock.frame===744,"floor all-act grant",4)).f;
 // Source renderFloorAction first enters defense; doJumpDown is denied on
 // the bottom. S+K therefore leaves the healer for guard, not a fake drop
 // and not a lingering healing loop.
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad2");
 await p.clock.runFor(35);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
 rows=(await trace()).filter(r=>r.tick>grant.tick&&r.tick<=grant.tick+3);assert(rows.some(r=>r.p2.down&&r.p2.k&&r.p2.active==="karin-guard"&&!r.karinUpperClock));assert(rows.every(r=>r.p2.y===570&&r.p2.frame!==64));
 console.log(JSON.stringify({bottomDropDenied:true,guardStillAccepted:true}));await ready();
 await p.keyboard.down("ArrowRight");await wait(w=>w.f.p2.x>765,"walk below original right roof",4);await p.keyboard.up("ArrowRight");await ready();
 await p.keyboard.down("Numpad2");await wait(w=>w.f.p2.y<530,"actual jump",4);await p.keyboard.up("Numpad2");
 const roof=(await wait(w=>idle(w)&&w.f.p2.y<550&&w.f.p2.qi===300,"native roof rest")).f.p2.y;
 await wi();grant=(await wait(w=>w.f.karinUpperClock?.free&&w.f.karinUpperClock.frame===744,"roof all-act grant",4)).f;
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad2");
 await p.clock.runFor(35);await p.keyboard.up("Numpad2");await p.keyboard.up("ArrowDown");
 const direct=(await trace()).find(r=>r.tick>grant.tick&&r.tick<=grant.tick+3&&r.p2.active==="move"&&r.p2.frame===64&&r.karinUpperClock===null);
 assert(direct,"F744 must directly consume the real roof drop");
 await wait(w=>idle(w)&&w.f.p2.y===570,"native bottom land");
 rows=(await trace()).filter(r=>r.tick>=grant.tick);const at=rows.findIndex(r=>r.p2.frame===64&&r.karinUpperClock===null);
 assert(at>0&&rows.slice(Math.max(0,at-2),at).some(r=>r.karinUpperClock?.free));
 console.log(JSON.stringify({roof,from:grant.karinUpperClock.frame,drop:64,land:570}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 console.log(JSON.stringify({retired:true}));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
