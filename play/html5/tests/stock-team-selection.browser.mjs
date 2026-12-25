import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname)&&!url.search&&!url.hash);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const c=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"}),p=await c.newPage();
 const errors=[],external=[];let blocked=0;const missing=process.env.BVN_TEAM_MISSING;p.on("pageerror",e=>errors.push(e.message));
 await c.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();external.push(r.request().url());return r.abort();});
 if(missing)await c.route("**/assets/"+missing,async r=>{
   const seat=Number(process.env.BVN_TEAM_MISSING_SEAT??0);
   if(seat&&await p.evaluate(()=>window.bvnCharacterSelectEvidence?.teamLoading?.activeJob?.seat)!==seat)return r.continue();
   blocked++;return r.abort();
 });
 await c.addInitScript(()=>{
   const metric=window.teamSelectionMedia={stacks:0,sfx:0};
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(...args){
     if(this.canvas.id==="duel"&&this.globalAlpha>0&&this.globalAlpha<.75)metric.stacks++;
     return draw.apply(this,args);
   };
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer&&!this.loop)metric.sfx++;return start.apply(this,args);};
 });
 const read=()=>p.evaluate(()=>({t:window.bvnStockTitleEvidence,s:window.bvnCharacterSelectEvidence,notice:document.querySelector("#asset-status")?.textContent,media:window.teamSelectionMedia,battle:!!window.bvnStockTrainingFightEvidence}));
 async function wait(fn,label){for(let i=0;i<600;i++){const w=await read();if(errors.length)throw Error(errors.join(";"));if(fn(w))return w;await p.clock.runFor(22);await sleep(4);}throw Error(label+" "+JSON.stringify(await read()));}
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=z=>tap(z.x+z.width/2,z.y+z.height/2);
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);await p.goto(url.href);
 let w=await wait(w=>w.t?.boot?.button&&Math.abs(w.t.boot.panelY-100)<.001,"UPDATE");await mid(w.t.boot.button);
 const generation=(await wait(w=>w.t.titleInput,"title")).t.generation;
 await tap(396,300);w=await wait(w=>w.t.menuInput,"menu");
 await mid(w.t.rows.find(r=>r.key==="team"));w=await wait(w=>w.t.rows.some(r=>r.key==="team-cpu"),"team submenu");
 await p.clock.runFor(360);w=await read();await mid(w.t.rows.find(r=>r.key==="team-cpu"));w=await read();await mid(w.t.rows.find(r=>r.key==="team-cpu"));
 w=await wait(w=>w.s?.mode===12&&w.s.inputReady||w.t?.menuInput&&w.notice?.includes("尚未准备"),"Mode12");
 if(!w.s){await sleep(200);await mid(w.t.rows.find(r=>r.key==="team-cpu"));w=await wait(w=>w.s?.mode===12&&w.s.inputReady,"Mode12 retry");}
 function picks(w,i,n){return w.s?.seats?.[i].teamPicks?.length===n;}
 await tap(40,125);w=await wait(w=>picks(w,0,1)&&w.s.inputReady,"P1 first");assert.equal(w.s.seats[0].slot,1);
 await tap(40,125);w=await read();assert.deepEqual(w.s.seats[0].teamPicks,["ichigo"]);assert.equal(w.s.seats[0].slot,1);
 await tap(110,125);w=await wait(w=>picks(w,0,2)&&w.s.inputReady,"P1 second");assert.equal(w.s.seats[0].slot,2);
 await tap(180,125);w=await wait(w=>picks(w,0,3)&&w.s.inputReady&&!w.s.seats[1].hidden,"P1 third");
 assert.deepEqual(w.s.seats[0].teamPicks,["ichigo","rukia","renji"]);
 await tap(40,125);await tap(40,125);w=await wait(w=>picks(w,1,1)&&w.s.inputReady,"P2 cross-team duplicate");
 await tap(620,125);await tap(620,125);w=await wait(w=>picks(w,1,2)&&w.s.inputReady,"P2 second");
 await tap(750,125);await tap(750,125);w=await wait(w=>w.s?.stage==="assist"&&w.s.inputReady,"assist");
 assert.deepEqual(w.s.fighterChoices,[["ichigo","rukia","renji"],["ichigo","sasuke","naruto"]]);
 await tap(40,125);await wait(w=>w.s.seats[0].frame===13&&!w.s.seats[1].hidden,"P1 assist");await tap(750,125);
 w=await wait(w=>w.s?.stage==="map"&&w.s.inputReady,"map");assert.deepEqual(w.s.assists,["kon","garra"]);
 await mid(w.s.mapPaint.hitZones.right);w=await wait(w=>w.s.mapId==="xianshi","city");await p.clock.runFor(400);await mid(w.s.mapPaint.hitZones.center);
 w=await wait(w=>w.s?.teamPlan,"selection boundary");const plan=w.s.teamPlan;
 assert.deepEqual(plan.jobs.map(j=>j.id),["ichigo","rukia","renji","ichigo","sasuke","naruto","kon","garra","xianshi",null]);
 assert.deepEqual(plan.jobs.slice(0,6).map(j=>j.cacheKey),["p1_ichigo","p1_rukia","p1_renji","p2_ichigo","p2_sasuke","p2_naruto"]);
 assert.equal(plan.completed,0);assert.equal(plan.battleReady,false);assert.equal(plan.orderSelected,false);assert.equal(w.battle,false);
 assert(w.media.stacks>0&&w.media.sfx>=8);
 w=await wait(w=>w.s?.teamLoading?.phase==="awaiting-team-order"&&w.notice.includes("尚未接入")||w.s?.teamLoading?.phase==="failed"&&w.notice.includes("加载失败"),"actual team queue");
 const load=w.s.teamLoading;
 const receiptProof=await p.evaluate(async()=>{
   const api=await import("./core/stock-team-loading.mjs");
   const {teamPlan,teamLoading}=window.bvnCharacterSelectEvidence;
   let rejected=false;
   try{api.createStockTeamLoading({...teamPlan},{now:0,loadMap:()=>null});}catch{rejected=true;}
   return {owned:teamLoading.receipts.every(r=>api.isStockTeamLoadingReceipt(r,teamPlan)),
     clonesRejected:teamLoading.receipts.every(r=>!api.isStockTeamLoadingReceipt({...r},teamPlan)),rejected};
 });
 assert.deepEqual(receiptProof,{owned:true,clonesRejected:true,rejected:true});

 if(missing){
   assert(blocked>0);assert.equal(load.phase,"failed");assert.equal(load.battleReady,false);assert(load.completed<10);
   assert(load.error);assert(!load.resourcesReady);assert(w.notice.includes("加载失败"));
   const expected={ "stock-renji-motion/actor.png":["renji",2], "fight-bgm/bleach.mp3":[null,9],"walk/ichigo.png":["ichigo",3]}[missing];
   if(expected)assert.deepEqual([load.error.job.id,load.completed],expected);
   assert.equal(load.events.filter(e=>e.type==="team-load-job").length,load.completed+1);
 }else{
   assert.equal(load.phase,"awaiting-team-order");assert.equal(load.completed,10);assert.equal(load.dispatched,10);
   assert.deepEqual(load.receipts.map(r=>r.id),plan.jobs.map(j=>j.id));
   assert.deepEqual(load.cacheKeys,[...plan.jobs.slice(0,8).map(j=>j.cacheKey)]);
   assert(load.receipts.every(r=>r.sourceVerified&&r.parts>0));
   assert.equal(load.events.filter(e=>e.type==="team-bgm-track").length,7);
   assert(load.events.find(e=>e.type==="team-load-job").at-load.entered>=1000);
   assert(load.events.find(e=>e.type==="team-loading-ready").at-load.events.find(e=>e.type==="team-panel-in").at>=3000);
   assert.equal(load.panelY,80);assert.equal(load.resourcesReady,true);assert.equal(load.orderSelected,false);assert.equal(load.battleReady,false);
   assert.equal(w.s.paint.panels.length,8);assert(w.notice.includes("尚未接入"));
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 await p.getByRole("button",{name:"返回标题"}).click();await wait(w=>w.t?.generation>generation&&w.t.titleInput,"return title");
 console.log(JSON.stringify({fighters:plan.fighters,assists:plan.assists,map:plan.mapId,jobs:plan.jobs.length,loading:{phase:load.phase,completed:load.completed,receipts:load.receipts.map(r=>[r.id,r.cacheKey,r.parts]),bgm:load.events.filter(e=>e.type==="team-bgm-track").map(e=>[e.id,e.frames]),error:load.error},blocked,media:w.media,battleReady:plan.battleReady,returned:true}));
}finally{await browser.close();}
