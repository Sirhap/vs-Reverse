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
 const orderMode=process.env.BVN_TEAM_ORDER;
 async function finishOrder(){
   const panel=async(id,seat)=>{
     const current=await read(),row=current.s.paint.panels.find(r=>r.role==="fighter"&&r.seat===seat&&r.id===id);
     assert(row);await tap(row.x+125,row.y+35);
   };
   const key=async(code)=>{await p.keyboard.down(code);await p.clock.runFor(45);await p.keyboard.up(code);await p.clock.runFor(45);};
   let r=await wait(w=>w.s?.teamOrder?.activeSeat===1&&w.s.inputReady,"P1 order");
   const sfx=r.media.sfx;
   await panel("renji",1);r=await wait(w=>w.s.teamOrder.groups[0].items[0].index===1,"P1 non-default first");
   assert.equal(r.s.teamOrder.groups[0].items[0].id,"renji");
   await p.clock.runFor(220);await panel("renji",1);assert.equal((await read()).s.teamOrder.groups[0].items.filter(i=>i.index!==null).length,1);
   await key("KeyS");await key("KeyJ");r=await wait(w=>w.s.teamOrder.activeSeat===2,"P1 automatic last and P2 turn");
   assert.deepEqual(r.s.teamOrder.groups[0].items.map(i=>[i.id,i.index]),[["renji",1],["rukia",2],["ichigo",3]]);
   await key("Numpad1");assert.equal((await read()).s.teamOrder.groups[1].items.filter(i=>i.index!==null).length,0);
   await panel("naruto",2);r=await wait(w=>w.s.teamOrder.groups[1].items[0].index===1,"P2 first");
   await p.clock.runFor(220);await panel("sasuke",2);
   r=await wait(w=>w.s.teamOrder.order,"both teams ordered");
   assert.deepEqual(r.s.teamOrder.order,[["renji","rukia","ichigo"],["naruto","sasuke","ichigo"]]);assert(r.media.sfx>=sfx+4);
   return r.s.teamOrder.finishedAt;
 }
 let finishedAt=null;
 if(orderMode==="early")finishedAt=await finishOrder();

 w=await wait(w=>w.s?.teamLoading?.phase==="awaiting-team-order"&&w.notice.includes("尚未接入")||w.s?.teamLoading?.phase==="failed"&&w.notice.includes("加载失败"),"actual team queue");
 if(orderMode==="late")finishedAt=await finishOrder();
 if(orderMode&&!missing){
   w=await wait(w=>w.s?.teamOrder?.readyAt!==null&&w.s?.teamOrder?.readyAt!==undefined,"both source gates");
   const o=w.s.teamOrder,gate=o.events.find(e=>e.type==="team-order-resource-boundary")??w.s.teamOrderEvents.find(e=>e.type==="team-order-resource-boundary");
   assert(gate&&o.readyAt>=gate.loadAt);assert(gate.orderAt===finishedAt);
   if(orderMode==="late"){assert(gate.loadAt<gate.orderAt);assert(o.readyAt-finishedAt>=1000);}
   else{assert(gate.loadAt>=gate.orderAt);assert(o.readyAt-gate.loadAt<100);}
   assert.deepEqual(o.order,[["renji","rukia","ichigo"],["naruto","sasuke","ichigo"]]);
   assert.deepEqual(w.s.paint.panels.filter(r=>r.role==="fighter").map(r=>r.id),o.order.flat());
   const proof=await p.evaluate(async()=>{
     const api=await import("./core/stock-team-order.mjs");
     const {teamOrder,teamPlan,teamLoading}=window.bvnCharacterSelectEvidence;
     return {ready:api.isStockTeamOrderReady(teamOrder,teamPlan,teamLoading),
       orderClone:api.isStockTeamOrderReady({...teamOrder},teamPlan,teamLoading),
       snapshotClone:api.isStockTeamOrderReady(teamOrder,teamPlan,{...teamLoading})};
   });
   assert.deepEqual(proof,{ready:true,orderClone:false,snapshotClone:false});
   const handoff=await p.evaluate(async()=>{
     const api=await import("./core/stock-team-loading.mjs"),rules=await import("./core/stock-team-round-rules.mjs");
     const {teamReadyReceipt,teamPlan,teamOrder,teamLoading}=window.bvnCharacterSelectEvidence;
     if(!teamReadyReceipt)return null;
     window.oldTeamMediaProof=teamReadyReceipt;
     const roster=rules.createStockTeamRosterProjection(teamReadyReceipt);
     const reflection=api.createStockTeamLoading(teamPlan,{now:0,loadMap:()=>null});
     const earlyRejected=reflection.takeReady(teamOrder)===null;reflection.dispose();
     return {live:api.isStockTeamReadyReceipt(teamReadyReceipt),copyRejected:!api.isStockTeamReadyReceipt({...teamReadyReceipt}),
       earlyRejected, transferred:teamLoading.transferred,roster,receipt:teamReadyReceipt,
       handoffCount:teamLoading.events.filter(e=>e.type==="team-media-handoff").length};
   });
   assert(handoff&&handoff.live&&handoff.copyRejected&&handoff.earlyRejected&&handoff.transferred);
   assert.equal(handoff.handoffCount,1);assert.equal(handoff.receipt.distinctPackInstances,38);
   assert.deepEqual(handoff.receipt.teams.map(t=>t.map(m=>[m.id,m.cacheKey,m.comicType,m.selectionIndex])),[
      [["renji","p1_renji",0,2],["rukia","p1_rukia",0,1],["ichigo","p1_ichigo",0,0]],
      [["naruto","p2_naruto",1,2],["sasuke","p2_sasuke",1,1],["ichigo","p2_ichigo",0,0]]]);
   assert.deepEqual(handoff.roster.groups.map(g=>[g.members[g.active].id,g.removed]),[["renji",[]],["naruto",[]]]);
   assert.equal(handoff.roster.battleReady,false);

 }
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
   if(orderMode){assert(w.s.teamOrder.orderSelected);assert.equal(w.s.teamOrder.readyAt,null);assert.equal(w.s.teamOrder.battleReady,false);assert(!w.s.teamReadyReceipt);assert.equal(load.transferred,false);}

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
 if(orderMode&&!missing){
   const disposed=await p.evaluate(async()=>!(await import("./core/stock-team-loading.mjs")).isStockTeamReadyReceipt(window.oldTeamMediaProof));
   assert(disposed);
 }
 console.log(JSON.stringify({fighters:plan.fighters,assists:plan.assists,map:plan.mapId,jobs:plan.jobs.length,loading:{phase:load.phase,completed:load.completed,receipts:load.receipts.map(r=>[r.id,r.cacheKey,r.parts]),bgm:load.events.filter(e=>e.type==="team-bgm-track").map(e=>[e.id,e.frames]),error:load.error},blocked,media:w.media,battleReady:plan.battleReady,order:w.s.teamOrder?.order,orderReady:w.s.teamOrder?.readyAt??null,mediaReceipt:w.s.teamReadyReceipt?{cacheKeys:w.s.teamReadyReceipt.teams.map(t=>t.map(m=>m.cacheKey)),distinctPackInstances:w.s.teamReadyReceipt.distinctPackInstances}:null,orderGate:w.s.teamOrderEvents?.find(e=>e.type==="team-order-resource-boundary")??null,returned:true}));
}finally{await browser.close();}
