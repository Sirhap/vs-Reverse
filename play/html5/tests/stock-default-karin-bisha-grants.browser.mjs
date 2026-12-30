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
 const range=(f,lo,hi)=>f>=lo&&f<hi;
 const group=process.env.BVN_KARIN_BISHA_GRANT_GROUP??"chain-a";
 const routes={I:[null,578,"karinNeutralClock",100],WI:["ArrowUp",668,"karinUpperClock",100],SI:["ArrowDown",804,"karinSuperClock",300]};
 const cases={
  "chain-a":[["chain",196,201,"SI",true],["chain",226,234,"I",true],["chain",226,234,"WI",true]],
  "chain-b":[["chain",226,234,"SI",true],["chain",257,263,"I",true],["chain",257,263,"SI",true],["chain",196,201,"I",false],["chain",196,201,"WI",false],["chain",257,263,"WI",false]],
  "direction":[["up-j",368,375,"I",true],["down-u",465,471,"I",true],["up-j",368,375,"WI",false],["down-u",465,471,"SI",false]],
  "heal":[["heal",744,754,"WI",true],["heal",744,754,"SI",true]],
  "walk":[["walk",10,19,"I",true],["walk",10,19,"WI",true]],
 }[group];assert(cases);
 if(["chain-b","direction"].includes(group)){
  const r=(await ready()).f,away=r.p2.x>r.p1.x?"ArrowRight":"ArrowLeft";
  await p.keyboard.down(away);await wait(w=>w.f.p2.pose==="walk"&&w.f.p2.facing===Math.sign(w.f.p2.x-w.f.p1.x)&&Math.abs(w.f.p2.x-w.f.p1.x)>310,"actual reversed remote face",4);await p.keyboard.up(away);await ready();
 }
 let walking=null;
 async function source(from,lo,hi,to){
  if(from==="walk"){const f=(await read()).f;walking=f.p2.x<500?"ArrowRight":"ArrowLeft";await p.keyboard.down(walking);await wait(w=>w.f.p2.pose==="walk"&&range(w.f.p2.frame,lo,hi),"native walk grant",4);}
  else if(from==="chain"){
   await p.keyboard.down("Numpad1");await wait(w=>w.f.p2.active==="candidate-j"&&range(w.f.p2.frame,lo,hi),"native "+from+" "+lo,4);await p.keyboard.up("Numpad1");
  }else if(from==="heal"){
   await p.keyboard.down("ArrowUp");await p.keyboard.down("Numpad5");await wait(w=>[668,669].includes(w.f.karinUpperClock?.frame),"native WI",4);await p.keyboard.up("Numpad5");await p.keyboard.up("ArrowUp");
   await wait(w=>w.f.karinUpperClock?.free&&range(w.f.karinUpperClock.frame,lo,hi)&&w.f.p2.qi>=routes[to][3],"native healing grant",4);
  }else{
   const d=from==="up-j"?"ArrowUp":"ArrowDown",k=from==="up-j"?"Numpad1":"Numpad4";
   await p.keyboard.down(d);await p.keyboard.down(k);await wait(w=>w.f.karinClock?.route===from,"native direction "+from,4);await p.keyboard.up(k);await p.keyboard.up(d);
   await wait(w=>w.f.karinClock?.route===from&&range(w.f.p2.frame,lo,hi),"native direction grant "+lo,4);
  }
 }
 const proof=[];
 for(const [from,lo,hi,to,allowed] of cases){
  await ready();await p.clock.runFor(20);await source(from,lo,hi,to);const grant=(await read()).f;
  const [direction,targetFrame,field,cost]=routes[to];
  if(direction)await p.keyboard.down(direction);await p.keyboard.down("Numpad5");
  if(allowed){
   w=await wait(w=>[targetFrame,targetFrame+1].includes(w.f[field]?.frame),"actual "+from+"→"+to,4);
   await p.keyboard.up("Numpad5");if(direction)await p.keyboard.up(direction);if(walking){await p.keyboard.up(walking);walking=null;}
   assert.equal(w.f.p2.qi,grant.p2.qi-cost);
   const rows=(await trace()).filter(r=>r.tick>=grant.tick),at=rows.findIndex(r=>r.tick>grant.tick&&[targetFrame,targetFrame+1].includes(r[field]?.frame));
   assert(at>0&&rows.slice(Math.max(0,at-2),at).some(r=>range(r.p2.frame,lo,hi)));
   proof.push([from,grant.p2.frame,to,w.f[field].frame,w.f.p2.qi,grant.p2.facing]);console.log(JSON.stringify({verified:proof.at(-1)}));
  }else{
   // Observe the input sampled by a genuine callback inside the original window.
   await wait(w=>w.f.p2.super&&range(w.f.p2.frame,lo,hi),"actual forbidden "+from+"→"+to+" sampled",4);
   await p.keyboard.up("Numpad5");if(direction)await p.keyboard.up(direction);
   const rows=(await trace()).filter(r=>r.tick>=grant.tick);
   assert(rows.some(r=>r.p2.super&&range(r.p2.frame,lo,hi)));assert(!rows.some(r=>r[field]));assert(rows.every(r=>r.p2.qi===grant.p2.qi));
   proof.push([from,grant.p2.frame,to,"denied",grant.p2.facing]);console.log(JSON.stringify({verified:proof.at(-1)}));
  }
  await ready();
 }
 console.log(JSON.stringify({group,proof}));
 await p.keyboard.down("Escape");w=await wait(w=>w.pause?.open,"pause");await p.keyboard.up("Escape");
 const tr=w=>w.pause.paint.rows.find(r=>r.key==="game-title");await mid(tr(w));w=await wait(w=>w.pause?.paint?.focus==="game-title","title focus");await mid(tr(w));
 const yr=w=>w.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");w=await wait(w=>w.pause?.titleConfirm?.tweenProgress===1,"confirm");await mid(yr(w));w=await wait(w=>w.pause?.titleConfirm?.paint?.focus==="yes","yes focus");await mid(yr(w));
 await wait(w=>w.t?.generation===titleGeneration+1&&w.returned&&!w.admitted,"return title");assert(await p.locator("#local-duel-controls").isHidden());
 console.log(JSON.stringify({retired:true}));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await b.close();}
