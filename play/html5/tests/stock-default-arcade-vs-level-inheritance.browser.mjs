// Real same-document source lifetime: OPTION 2 -> SINGLE ARCADE mission ->
// actual Return Title -> OPTION 6 -> new ordinary Mode22 CPU. The original
// mission singleton and ConfigVO preference are distinct; no forced random,
// test route, GAME state/localStorage writes, reload, or actor mutation.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {randomUUID} from "node:crypto";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash&&["127.0.0.1","localhost"].includes(url.hostname));
const expectLevel=Number(process.env.BVN_ARCADE_VS_INHERITANCE_EXPECT_LEVEL??"2");
assert([2,6].includes(expectLevel),"Test expectation only; no game setting or RNG change");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:"block"});
 const p=await context.newPage(),errors=[],nav=[];
 p.on("pageerror",e=>errors.push(e.message));
 p.on("framenavigated",f=>{if(f===p.mainFrame())nav.push(f.url());});
 await context.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 const now=Date.UTC(2026,0,1);await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
 assert((await p.goto(url.href)).ok());
 // Private test marker, not a runtime hook. Written exactly once after
 // navigation, never re-created by an init script or new document.
 const marker=randomUUID();
 let timeOrigin=await p.evaluate(id=>{
   Object.defineProperty(window,"__sameDocumentFixtureMarker",{value:id});
   return performance.timeOrigin;
 },marker);
 const initialNavCount=nav.length,controlLifecycle={};
 const dashControl=()=>p.evaluate(()=>{
   const parent=document.querySelector("#local-duel-controls"),b=parent?.querySelector('.p1 [data-key="KeyL"]');
   return {present:!!b,hidden:b?.hidden??null,disabled:b?.disabled??null,aria:b?.getAttribute("aria-label")??null,
     text:b?.textContent?.trim()??null,parentHidden:parent?.hidden??null,parentDisplay:parent?getComputedStyle(parent).display:null};
 });
 const saveReport=async value=>{
   if(process.env.BVN_ARCADE_VS_INHERITANCE_REPORT)await writeFile(process.env.BVN_ARCADE_VS_INHERITANCE_REPORT,JSON.stringify(value,null,2)+"\n");
   console.log(JSON.stringify(value));
 };
 controlLifecycle.initial=await dashControl();
 assert(controlLifecycle.initial.present&&controlLifecycle.initial.hidden&&controlLifecycle.initial.disabled);
 const read=()=>p.evaluate(()=>{
   const t=window.bvnStockTitleEvidence,a=window.bvnStockArcadeEvidence,s=window.bvnCharacterSelectEvidence,
     g=window.bvnLocalDuelEvidence,c=window.bvnStockCandidateIntro;
   const r=g?.rows.at(-1),candidate=c?.ground;
   return {t,a,s,g:g&&{mode:g.mode,scope:g.scope,scene:g.scene,playable:g.playableRematch,
     last:r&&{tick:r.tick,stage:r.stage,open:r.sourceActionOpen,p1:r.p1,p2:r.p2,cpu:r.cpu,contacts:r.contacts}},
     candidate:candidate&&{reason:candidate.reason,tick:candidate.tick,p1:candidate.p1,p2:candidate.p2},
     notice:document.querySelector("#asset-status")?.textContent,settings:localStorage.getItem("bvn33-native-com-level"),
     marker:window.__sameDocumentFixtureMarker,timeOrigin:performance.timeOrigin};
 });
 async function wait(f,why,{step=30,limit=1400}={}){
   let s;for(let i=0;i<limit;i++){
     s=await read();assert.deepEqual(errors,[]);
     if(f(s))return s;
     await p.clock.runFor(step);await sleep(4);
   }
   throw Error(why+" "+JSON.stringify({phase:s?.a?.phase,title:s?.t?.phase,notice:s?.notice,board:s?.s?.stage,scope:s?.g?.scope,cpuReason:s?.g?.last?.cpu?.reason,candidateReason:s?.candidate?.reason}));
 }
 const tap=async(x,y)=>{const r=await p.locator("#duel").boundingBox();assert(r);await p.touchscreen.tap(r.x+x*r.width/800,r.y+y*r.height/600);};
 const mid=r=>{assert(r);return tap(r.x+(r.width??r.w)/2,r.y+(r.height??r.h)/2);};
 const row=async key=>mid((await read()).t.rows.find(r=>r.key===key));
 const menu=async()=>{await wait(s=>s.t?.titleInput,"visible source title");await tap(396,300);await wait(s=>s.t?.menuInput,"visible main menu");};
 const same=async()=>{const s=await read();assert.equal(s.marker,marker);if(timeOrigin>0&&s.timeOrigin>0)assert.equal(s.timeOrigin,timeOrigin);assert.equal(nav.length,initialNavCount);assert.equal(p.url(),url.href);};
 const settings=async(from,to,keys)=>{
   await row("option");await p.clock.runFor(220);await row("option");await p.clock.runFor(1150);
   let s=await read();assert.equal(s.t.settings?.values.AI_level,from);
   assert.equal(s.t.settings?.rows[2].key,"AI_level");
   await p.keyboard.press("s");await p.keyboard.press("s");
   for(const k of keys)await p.keyboard.press(k);
   await p.clock.runFor(32);s=await read();assert.equal(s.t.settings.values.AI_level,to);
   assert.equal(s.settings,from===1?null:String(from),"Do not publish pending selection before APPLY");
   for(let i=0;i<7;i++)await p.keyboard.press("s");
   await p.keyboard.press("j");await p.clock.runFor(32);
   assert.equal((await read()).settings,String(to));
   await same();await menu();
 };
 await wait(s=>s.t?.boot?.phase==="logo"||s.t?.boot?.button,"signed boot assets");
 const boot=await wait(s=>s.t?.boot?.button&&Math.abs(s.t.boot.panelY-100)<.001,"official update dialog");
 await mid(boot.t.boot.button);await p.clock.runFor(80);if((await read()).t.boot.phase==="notice")await p.keyboard.press("j");
 await wait(s=>s.t?.titleInput&&s.t.boot.phase==="title","real initial title");
 timeOrigin=await p.evaluate(()=>performance.timeOrigin);
 await menu();
 await settings(1,2,["d"]);
 await row("single");await wait(s=>s.t?.section==="single"&&s.t.rows.some(r=>r.key==="arcade"),"SINGLE menu");
 async function arcade(){await p.clock.runFor(260);await row("arcade");await p.clock.runFor(230);if((await read()).t.phase==="ready")await row("arcade");}
 await arcade();let w=await wait(s=>s.a?.phase==="tutorial"||s.t.phase==="ready"&&s.notice?.includes("再选一次"),"original Arcade tutorial");
 if(!w.a){await arcade();await wait(s=>s.a?.phase==="tutorial","same menu pending resource retry");}
 await tap(741,28);await p.clock.runFor(1020);await tap(741,28);
 await wait(s=>s.s?.mode===20&&s.s.stage==="fighter"&&s.s.inputReady,"Mode20 selection");
 await tap(40,125);await tap(40,125);
 w=await wait(s=>s.s?.stage==="assist"&&s.s.inputReady,"original Ichigo selected");
 assert.deepEqual(w.s.fighterChoices,["ichigo"]);await tap(40,125);
 w=await wait(s=>s.a?.mission,"GameMode20 real mission init after source confirmation");
 const mission=w.a.mission;
 assert.deepEqual([mission.aiLevel,mission.index,mission.p1.fighter,mission.p1.assister,mission.map,mission.p2.assister],
   [2,0,"ichigo","kon","muyecun","sai"]);
 assert(["naruto","sakura","sasuke"].includes(mission.p2.fighter));
 assert.equal(w.settings,"2");await same();
 const routeReady=s=>["active","candidate-active"].includes(s.a?.phase)||s.a?.phase?.includes("boundary")||s.a?.phase==="loading-failed";
 w=await wait(routeReady,"original battle or authored boundary after mission receipt");
 assert.notEqual(w.a.phase,"loading-failed","Mission failed before genuine scene handoff");
 assert.equal(w.a.loaded?.jobs,6,"actual original six loading receipts");
 const entered=w.a.phase;
 controlLifecycle.arcadeEntered=await dashControl();
 // The first village cohort does not expose all original actions. Entering
 // the scene by the real selector and pressing its ordinary physical K can
 // yield the real explicit boundary with a genuine Return Title button.
 // If an actual source AI boundary occurred before K, don't inject actions.
 if(["active","candidate-active"].includes(w.a.phase)){
   await p.keyboard.down("k");try{await p.clock.runFor(180);}finally{await p.keyboard.up("k");}
 }
 w=await wait(s=>s.a?.phase?.includes("boundary"),"normal Arcade title return affordance",{step:40,limit:240});
 const arcadeExit={entered,phase:w.a.phase,notice:w.notice,ai:w.g?.last?.cpu?.reason,candidate:w.candidate?.reason};
 controlLifecycle.arcadeExit=await dashControl();
 const quit=p.getByRole("button",{name:"返回标题",exact:true});
 assert(await quit.isVisible(),"No real Arcade Return Title UI");
 await quit.click();await wait(s=>s.t?.titleInput,"actual Return Title on same document");
 controlLifecycle.returnedTitle=await dashControl();
 await same();await menu();
 // Change ConfigVO without launching another MessionModel. Original Mode22
 // GameCtrl uses the already initialized mission AI_LEVEL, not this setting.
 await settings(2,6,["a","a"]);
 assert.equal((await read()).a.mission.aiLevel,2,"Old authentic mission receipt still reports Level2");
 controlLifecycle.afterSecondApply=await dashControl();
 const handoffReport={stage:"before-mode22-selection",sameDocument:true,mainDocumentNavigations:nav.length,mission,arcadeExit,
   configurationBeforeArcade:2,configurationAfterArcade:6,controlLifecycle};
 await saveReport(handoffReport);
 await row("single");await p.clock.runFor(230);await row("cpu");
 await p.clock.runFor(220);await row("cpu");
 const boardAt=stage=>wait(s=>s.s?.mode===22&&s.s.stage===stage&&s.s.inputReady,stage);
 for(const stage of ["fighter","assist"]){
   await boardAt(stage);await tap(40,125);
   const one=await wait(s=>s.s?.mode===22&&s.s.stage===stage&&s.s.seats[0].frame===13&&!s.s.seats[1].hidden,stage+" real P1 confirmation");
   assert.equal(one.s.seats[0].id,stage==="fighter"?"ichigo":"kon");
   await tap(750,125);
   const two=await wait(s=>s.s?.mode===22&&s.s.stage===stage&&s.s.seats[1].frame===5,stage+" real P2 confirmation");
   assert.equal(two.s.seats[1].id,stage==="fighter"?"naruto":"garra");
 }
 const map=await boardAt("map");assert.equal(map.s.mapId,"random");
 await mid(map.s.mapPaint.hitZones.right);
 const city=await wait(s=>s.s?.mapId==="xianshi","actual city choice");
 controlLifecycle.beforeMode22Build=await dashControl();
 await saveReport({...handoffReport,stage:"before-mode22-build",controlLifecycle});
 try{
   await mid(city.s.mapPaint.hitZones.center);
   await wait(s=>s.g?.mode===22&&s.g.last?.open&&s.g.last?.cpu&&s.g.playable,"new Mode22 source actor controls",{step:45,limit:1100});
 }catch(e){
   controlLifecycle.failedMode22=await dashControl();
   const at=await read();
   await saveReport({...handoffReport,stage:"failed-mode22-open",controlLifecycle,errors:errorMessages(e),
     actual:{mode:at.g?.mode,scope:at.g?.scope,last:at.g?.last,notice:at.notice}});
   throw e;
 }
 function errorMessages(e){return {pageErrors:errors.slice(),exception:String(e)};}
 controlLifecycle.mode22Opened=await dashControl();
 await saveReport({...handoffReport,stage:"mode22-open",controlLifecycle});
 assert(controlLifecycle.returnedTitle.hidden&&controlLifecycle.returnedTitle.disabled,
   "RED: Arcade title return left the borrowed KeyL control visible/enabled");
 assert(controlLifecycle.afterSecondApply.hidden&&controlLifecycle.afterSecondApply.disabled);
 assert.equal(controlLifecycle.mode22Opened.hidden,false);assert.equal(controlLifecycle.mode22Opened.disabled,false);
 assert.equal(controlLifecycle.mode22Opened.text,"受");assert.equal(controlLifecycle.mode22Opened.aria,"一号受身");
 await same();
 const rows=()=>p.evaluate(()=>bvnLocalDuelEvidence.rows.filter(r=>r.stage==="active"));
 const fresh=r=>r.cpu?.lastDecision?.tick===r.tick?r.cpu.lastDecision:null;
 const draw=(r,id)=>fresh(r)?.jump?.draws?.find(d=>d.id===id)??fresh(r)?.draws?.find(d=>d.id===id);
 let first=null,near=null,actualMove=null,last=null,axis=null;
 const steer=async next=>{if(next===axis)return;if(axis)await p.keyboard.up(axis);axis=next;if(axis)await p.keyboard.down(axis);};
 for(let i=0;i<300&&!first;i++){
   await p.clock.runFor(32);
   const trace=await rows();last=trace.at(-1);
   first=trace.find(r=>r.sourceActionOpen&&r.animation&&r.p1.pose==="idle"&&r.p2.pose==="idle"&&
     r.p1.actionState===0&&r.p2.actionState===0&&draw(r,"attack")&&draw(r,"dash"));
 }
 assert(first,"No actual same-document Mode22 source sample");
 const d=fresh(first),attack=draw(first,"attack"),dash=draw(first,"dash"),
   skill=draw(first,"zhao1")??draw(first,"zhao3");
 // Preserve exact actual receipt even if RED. Never wait for an impossible
 // Level2 attack after observing the old 6-valued CPU controller.
 const firstResult={tick:first.tick,level:first.cpu.sourceLevel??first.cpu.level,
   attack,dash,skill,decision:d,actors:[first.p1,first.p2],noHuman:first.p2HumanInput===false,tape:first.cpu.controlledTape};
 const expected={level:expectLevel,attack:expectLevel===2?1:10,
   dash:Math.abs(first.p1.x-first.p2.x)>200&&first.p2.energy>=40&&first.p1.facing!==first.p2.facing?(expectLevel===2?1:9):0,
   skill:expectLevel===2?.5:.2};
 const sameDocument=await same().then(()=>true);
 const report0={sameDocument,mainDocumentNavigations:nav.length,mission,arcadeExit,configurationBeforeArcade:2,configurationAfterArcade:6,controlLifecycle,first:firstResult,expected};
 await saveReport(report0);
 assert.equal(firstResult.level,expected.level,"RED: actual same-document VS source level differs from test expectation");
 assert.equal(attack.threshold,expected.attack,"RED: actual source J probability differs from expected native level");
 assert.equal(dash.threshold,expected.dash,"RED: actual source dash probability differs from expected native level");
 if(skill)assert.equal(skill.threshold,expected.skill);
 assert(firstResult.noHuman&&firstResult.tape===false);assert.deepEqual(errors,[]);
 // Extra real input/actor witness (not a forced random result). The key
 // press only orients P1; the CPU must continue to use the inherited source.
 try{
   for(let i=0;i<260&&expectLevel===2&&!near;i++){
     const trace=await rows(),latest=trace.at(-1);last=latest;
     assert(trace.every(r=>!r.p2HumanInput));
     actualMove??=trace.find(r=>r.tick>first.tick&&r.p2.x!==first.p2.x);
     near=trace.find(r=>r.tick>=first.tick&&r.sourceActionOpen&&r.p1.actionState===0&&
       r.p2.actionState===0&&Math.abs(r.p1.x-r.p2.x)<=65&&draw(r,"attack")?.threshold===expected.attack&&fresh(r)?.commands?.attack===true);
     if(!near){
       const dx=latest.p2.x-latest.p1.x;
       await steer(["idle","walk"].includes(latest.p1.pose)&&Math.abs(dx)>35?(dx>0?"d":"a"):null);
       await p.clock.runFor(33);
     }
   }
 }finally{await steer(null);}
 await same();assert.deepEqual(errors,[]);
 const report={...report0,actualCpuMovement:actualMove&&{tick:actualMove.tick,x:actualMove.p2.x},nearJ:near&&{
   tick:near.tick,decision:fresh(near),range:Math.abs(near.p1.x-near.p2.x),sourceLevel:near.cpu.sourceLevel},
   actualMode:(await read()).g.mode,last: last&&{tick:last.tick,p1:last.p1,p2:last.p2,cpu:last.cpu}};
 await saveReport(report);
 // The actual source roll is sufficient for the threshold regression.
 // A specific later probabilistic J is additional positive evidence only.
}finally{await browser.close();}
