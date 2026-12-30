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
 const idle=w=>w.f.p2.pose==="idle"&&w.f.p1.pose==="idle"&&!w.f.freeze;
 const trace=()=>p.evaluate(()=>bvnStockTrainingFightEvidence.rows);
 const ready=()=>wait(w=>idle(w)&&w.f.p2.qi===300,"ready full original Qi");
 let earlyFrame=null;const casts=[],energyOnly=process.env.BVN_KARIN_DASH_ENERGY_ONLY==="1";
 const beginDash=async(frame=22)=>{
   await ready();await p.clock.runFor(20);const old=(await read()).f,dir=old.p2.x<500?"ArrowRight":"ArrowLeft";
   await p.keyboard.down(dir);await p.keyboard.down("Numpad3");
   let v=await wait(w=>frame===22?[22,23].includes(w.f.karinDash?.frame):w.f.karinDash?.frame===frame,"real dash F"+frame,4);await p.keyboard.up("Numpad3");await p.keyboard.up(dir);
   return {old,now:v.f};
 };
 // Native walking has no super grant. Hold a genuine walking direction
 // through the actual down+I polling callback (never normalize to idle).
 if(!energyOnly){
 let old=(await ready()).f,dir=old.p2.x<500?"ArrowRight":"ArrowLeft";
 await p.keyboard.down(dir);await wait(w=>w.f.p2.pose==="walk","native walk",4);
 const walkTick=(await read()).f.tick;await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");
 await p.clock.runFor(18);await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");await p.keyboard.up(dir);
 const walk=(await trace()).filter(r=>r.tick>=walkTick);assert(walk.some(r=>r.p2.pose==="walk"&&r.p2.super&&r.p2.down));assert(walk.every(r=>!r.karinSuperClock&&r.p2.qi===300));await ready();
 // The frame script grants all three supers at F25 only, clears at F32.
 const pending=await beginDash(22),earlyTick=pending.now.tick;earlyFrame=pending.now.karinDash.frame;
 await p.keyboard.down("Numpad5");await p.clock.runFor(18);await p.keyboard.up("Numpad5");
 let hist=(await trace()).filter(r=>r.tick>=earlyTick);assert(hist.some(r=>r.p2.super&&r.karinDash?.frame<25));assert(hist.every(r=>!r.karinNeutralClock&&r.p2.qi===300));
 const stop=(await wait(w=>w.f.karinDash?.frame===32,"actual source F32 brake",4)).f,lateTick=stop.tick;
 await p.keyboard.down("ArrowDown");await p.keyboard.down("Numpad5");await p.clock.runFor(18);await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowDown");
 hist=(await trace()).filter(r=>r.tick>=lateTick);assert(hist.some(r=>r.p2.super&&r.p2.down&&r.karinDash?.frame>=32));assert(hist.every(r=>!r.karinSuperClock&&r.p2.qi===300));await ready();}
 if(energyOnly){for(let i=0;i<2;i++){await beginDash(22);await ready();}}
 const routes=[["I",null,578,"karinNeutralClock",100],["WI","ArrowUp",668,"karinUpperClock",100],["SI","ArrowDown",804,"karinSuperClock",300]];
 for(const [kind,direction,frame,field,cost] of energyOnly?routes.slice(0,1):routes){
  const q=await beginDash(25),begin=q.now.tick;
  if(direction)await p.keyboard.down(direction);await p.keyboard.down("Numpad5");
  w=await wait(w=>[frame,frame+1].includes(w.f[field]?.frame),"true F25 dash to "+kind,4);
  await p.keyboard.up("Numpad5");if(direction)await p.keyboard.up(direction);
  assert.equal(w.f.karinDash,null);assert.equal(w.f.p2.qi,q.old.p2.qi-cost);
  const h=(await trace()).filter(r=>r.tick>=begin),i=h.findIndex(r=>[frame,frame+1].includes(r[field]?.frame));
  assert(i>0&&h[i-1].karinDash?.frame>=25&&h[i-1].karinDash?.frame<32);
  casts.push([kind,h[i-1].karinDash.frame,w.f[field].frame,w.f.p2.qi,w.f.p2.energy]);
  if(kind==="I"){
   await wait(w=>w.f.p2.active==="move"&&w.f.karinNeutralClock===null,"native I recovery idle");
   const after=(await trace()).filter(r=>r.tick>=begin),k=after.findIndex(r=>r.tick>w.f.tick&&r.p2.active==="move"&&r.karinNeutralClock===null);
   assert(k>0);const a=after[k-1],b=after[k];
   console.log(JSON.stringify({nativeEnergyExit:{before:[a.p2.frame,a.p2.energy,a.p2.energyCooldown],after:[b.p2.frame,b.p2.energy,b.p2.energyCooldown]}}));
   assert(a.p2.energy<100&&b.p2.energy<100&&b.p2.energy-a.p2.energy<=2);
  }
  await ready();
 }
 console.log(JSON.stringify({...(energyOnly?{}:{walkDenied:true,early:earlyFrame,late:32}),casts}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 console.log(JSON.stringify({retired:true}));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
