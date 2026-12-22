// Verified noncold title and actual source Mode40 selection; no combat admission.
// This starts on the acknowledged title, not original cold Logo/UPDATE.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {verifyJ1PairPause} from "./helpers/verify-j1-pair-pause.mjs";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","training-fight");
url.searchParams.set("training-pause","original");
url.searchParams.set("training-hitstop-pause","original");
url.searchParams.set("touch-menu","original");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  const p=await c.newPage(), errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{
    const voices=[],proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
    const name=n=>{
      const a=n.buffer;if(!a)return null;
      if(n.loop&&a.sampleRate===16000&&a.numberOfChannels===2){
        if(a.length===893952)return "op";
        if(a.length===929088)return "select";
        if(a.length===991872)return "loading";
        if(a.length===479808)return "city-map";
      }
      if(a.sampleRate===44100&&a.numberOfChannels===1&&a.length===8064)return "j1-swing";
      if(a.sampleRate===22050&&a.numberOfChannels===1){
        return ({37216:"opener",6341:"focus",13750:"confirm",7423:"ichigo-hit",16128:"naruto-hit"})[a.length]??null;
      }
      return null;
    };
    proto.start=function(...a){const k=name(this);if(k)voices.push(["start",k,this.context.state]);return Reflect.apply(start,this,a);};
    proto.stop=function(...a){const k=name(this);if(k)voices.push(["stop",k,this.context.state]);return Reflect.apply(stop,this,a);};
    Object.defineProperty(window,"__bvnTitleAudioProof",{get:()=>voices.slice()});
  });
  const now=Date.UTC(2026,0,1);
  await p.clock.install({time:now});await p.clock.pauseAt(now+1000);
  assert((await p.goto(url.href)).ok());
  const cdp=await c.newCDPSession(p);
  const read=()=>p.evaluate(()=>({title:window.bvnStockTitleEvidence,select:window.bvnCharacterSelectEvidence,
    battle:window.bvnStockTrainingFightEvidence?.combatAdmission===true,ready:document.querySelector("#duel")?.dataset.renderer,
    audio:window.__bvnTitleAudioProof}));
  const until=async(fn,label)=>{
    for(let i=0;i<400;i++){
      const w=await read();if(fn(w))return w;
      if(errors.length)throw new Error(errors.join("; "));
      await p.clock.runFor(12);await sleep(8);
    }
    throw new Error(label+" "+JSON.stringify(await read()));
  };
  const tap=async(x,y,id)=>{
    const rect=await p.locator("#duel").boundingBox();assert(rect?.height>0);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id,x:Math.round(rect.x+x*rect.width/800),y:Math.round(rect.y+y*rect.height/600),
    }]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  };
  const start=await until(w=>w.title,"Original title did not build");
  assert.equal(start.ready,"native-html5");
  assert(!start.title.titleInput&&!start.select&&!start.battle);
  assert.deepEqual(start.audio,[]);
  assert(await p.locator("[data-round-start]").isHidden(),"Artificial second entry button exists");
  await tap(390,300,1);
  assert.equal((await read()).title.phase,"title","Early title gesture skipped standby");
  assert(!(await read()).audio.some(a=>a[1]==="opener"));
  const idle=await until(w=>w.title.titleInput&&w.title.rootFrame===50&&w.title.drawn?.stage==="title-hold","F50 authored title hold missing");
  assert(idle.title.rows.length===0&&!idle.select);
  const titleShot=process.env.BVN_TITLE_WAIT_SCREENSHOT?await p.screenshot():null;
  await tap(390,300,2);
  const opening=(await read()).title;
  assert.equal(opening.phase,"menu-opening");
  assert.equal(opening.rootFrame,65);
  const open=await until(w=>w.title.menuInput&&w.title.rootFrame===75&&w.title.drawn?.stage==="menu-hold","Original menu never became active");
  assert.deepEqual(open.audio.slice(0,2),[["start","op","running"],["start","opener","running"]]);
  assert.equal(open.title.focus,null);
  const tapRow=async(key,id)=>{
    const w=await read(),row=w.title.rows.find(row=>row.key===key);
    assert(row&&row.y<590,"Original visible row unavailable: "+key);
    await tap(row.x+row.width/2,row.y+row.height/2,id);
  };
  await p.evaluate(()=>Object.defineProperty(window,"__trainingCanvas",{value:document.querySelector("#duel")}));
  await tapRow("training",3);
  const focus=(await read()).title;
  assert(focus.focus===3||focus.focus==="training");
  assert.equal(focus.phase,"ready");
  assert(!(await read()).select,"First Training touch must only focus");
  await p.clock.runFor(210);
  const menuShot=process.env.BVN_TITLE_MENU_SCREENSHOT?await p.screenshot():null;
  await tapRow("training",4);
  assert.equal((await read()).title.phase,"confirm");
  await p.clock.runFor(780);
  assert(!(await read()).select,"Mode40 opened before actual source confirmation delay");
  const boardEntry=await until(w=>w.select?.mode===40&&w.select.stage==="fighter"&&w.select.phase==="enter",
    "No same-page original Mode40 selector");
  assert(!boardEntry.select.inputReady&&!boardEntry.battle);
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  assert(await p.locator("[data-round-start]").isHidden());
  const ready=await until(w=>w.select.mode===40&&w.select.inputReady,"Original Training fighter board never unlocked");
  assert(ready.select.verified);
  assert.deepEqual(ready.select.focus,[0,9]);
  await tap(40,125,5);
  const p1=await until(w=>w.select.seats[0].frame===13&&!w.select.seats[1].hidden,
    "Ichigo confirmation did not pass focus on same fighter board");
  assert.equal(p1.select.seats[0].id,"ichigo");
  assert.deepEqual([p1.select.seats[1].slot,p1.select.seats[1].frame],[9,null]);
  await tap(750,125,6);
  const p2=await until(w=>w.select.seats[1].frame===5,"Real P1 touch did not lock Naruto as training target");
  assert.equal(p2.select.seats[1].id,"naruto");
  assert.equal(p2.select.mode,40);
  await p.clock.runFor(200);
  assert(!(await read()).select.inputReady&&!((await read()).battle),"Second selection prematurely entered assist/battle");
  const assist=await until(w=>w.select.mode===40&&w.select.stage==="assist"&&w.select.inputReady,
    "Mode40 never reached genuine original assist reveal");
  assert(!assist.battle);
  assert.deepEqual(assist.select.focus,[0,9]);
  await tap(40,125,7);
  const a1=await until(w=>w.select.seats[0].frame===13&&!w.select.seats[1].hidden,"No authored Kon training assist selection");
  assert.equal(a1.select.seats[0].id,"kon");
  assert(a1.select.events.some(e=>e.type==="training-assist-turn"&&e.inputSeat===1&&e.mode===40));
  await tap(750,125,8);
  const a2=await until(w=>w.select.seats[1].frame===5,"No authored Garra training assist selection");
  assert.equal(a2.select.seats[1].id,"garra");
  const map=await until(w=>w.select.mode===40&&w.select.stage==="map"&&w.select.inputReady,
    "Original Training route never reached selection-only map");
  assert.deepEqual([map.select.fighters,map.select.assists,map.select.mapId],
    [["ichigo","naruto"],["kon","garra"],"random"]);
  const tapZone=(z,id)=>tap(z.x+z.width/2,z.y+z.height/2,id);
  await tapZone(map.select.mapPaint.hitZones.right,9);
  const chosen=await until(w=>w.select.mapId==="xianshi","Original right control did not select Xianshi");
  await tapZone(chosen.select.mapPaint.hitZones.center,10);
  const covered=await until(w=>w.select.mode===40&&w.select.transfer,"Signed map→loading transfer absent");
  assert(!covered.battle);
  const loading=await until(w=>w.select.mode===40&&w.select.stage==="loading"&&w.select.loading,
    "Original Mode40 loading panel did not build");
  assert.deepEqual([loading.select.loading.mode,loading.select.loading.completed,loading.select.selectedMap],
    [40,0,"xianshi"]);
  assert(!loading.battle);
  const readyLoading=await until(w=>w.select.loading?.phase==="ready-boundary"&&w.select.loading.completed===6,
    "Mode40 loading did not report six genuine job callbacks");
  const jobs=readyLoading.select.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id]);
  assert.deepEqual(jobs,[["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],
    ["map","xianshi"],["fight-bgm",null]]);
  assert.equal(readyLoading.select.loading.panelY,80);
  const training=()=>p.evaluate(()=>{
    const f=window.bvnStockTrainingFightEvidence;
    if(!f)return null;
    const {rows,...meta}=f;return {...meta,last:rows?.at(-1)};
  });
  const waitFight=async(fn,label)=>{
    for(let i=0;i<1000;i++){
      if(errors.length)throw new Error(errors.join("; "));
      const f=await training();if(f&&fn(f.last,f))return f;
      await p.clock.runFor(10);await sleep(4);
    }
    throw new Error(label+" "+JSON.stringify(await training()));
  };
  const init=await waitFight((r,f)=>f.mode===40&&r&&r.p1?.qi===300&&r.p2?.qi===300,
    "Source Training battle did not actually build from original loading");
  const born=init.last;
  assert.deepEqual([born.p1.hp,born.p2.hp],[1000,1000]);
  assert.equal(born.clockTime??born.time??init.hud?.time??null,null,"Training requires original infinite time");
  assert(!born.movie&&!born.roundOpening&&!born.cpu);
  const transfer=init.transfer??init.receipt??init.boundary;
  assert.equal(transfer?.sourceFrame,26);
  assert.equal(born.actionEnabled,true);
  assert.equal(init.hud?.timer,"infinity");
  assert.equal(init.mapMusic,"city");
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  assert(await p.locator("[data-round-start]").isHidden(),"Unexpected synthetic battle Start control");
  const audioAtEntry=(await read()).audio;
  assert.deepEqual(audioAtEntry.filter(a=>["op","select","loading","city-map"].includes(a[1])),
    [["start","op","running"],["stop","op","running"],["start","select","running"],["stop","select","running"],
      ["start","loading","running"],["stop","loading","running"],["start","city-map","running"]]);
  const gap=r=>Math.abs(r.p1.x-r.p2.x);
  await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
  const moved=await waitFight(r=>r&&r.p1.x>born.p1.x&&r.p2.x<born.p2.x&&gap(r)<=43,
    "Both actual independent hardware seats failed to move toward overlap");
  await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");
  await p.clock.runFor(55);
  const pre=await training();
  assert(gap(pre.last)>20&&gap(pre.last)<=47);
  if(process.env.BVN_J1_PAIR){
    await verifyJ1PairPause(p,waitFight,read,process.env.BVN_J1_PAIR);
    assert.deepEqual(errors,[]);
  }else{
  const control=await p.locator('#local-duel-controls [data-key="KeyJ"]').boundingBox();
  assert(control?.height>0,"Touch control absent from actual Training fight");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:11,
    x:Math.round(control.x+control.width/2),y:Math.round(control.y+control.height/2)}]});
  const entry=await waitFight(r=>r&&r.p1.admitted===127,"Physical J did not enter original attack");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const sample=async(fn,label)=>{
    for(let i=0;i<1200;i++){
      if(errors.length)throw new Error(errors.join("; "));
      const f=await training();if(f&&fn(f.last,f))return f;
      // Sample less than one source world step so Escape is dispatched before natural thaw.
      await p.clock.runFor(2);await sleep(1);
    }
    throw new Error(label+" "+JSON.stringify(await training()));
  };
  const hit=await sample(r=>r?.p2.hp===960&&r.hitstop?.counter===3&&r.contacts?.some(c=>
    c.attacker==="p1"&&c.sourceFrame===131),"Actual P1 J F131 freeze3 not captured");
  await p.keyboard.down("Escape");
  const paused=await sample((r,e)=>r&&e.pause?.open&&r.paused,"Escape did not pause the live hitstop");
  await p.keyboard.up("Escape");
  const frozen=paused.last,residual=frozen.hitstop.counter;
  assert.equal(residual,hit.last.hitstop.counter);
  assert(residual>0);
  assert.deepEqual([frozen.p1.x,frozen.p1.y,frozen.p1.frame,frozen.p2.x,frozen.p2.y,frozen.p2.frame,frozen.p2.hp],
    [hit.last.p1.x,hit.last.p1.y,hit.last.p1.frame,hit.last.p2.x,hit.last.p2.y,hit.last.p2.frame,960]);
  assert.equal(frozen.world,hit.last.world);
  await p.clock.runFor(380);
  const still=await training();
  assert(still.pause.open&&still.last.paused&&still.last.hitstop.counter===residual);
  assert.deepEqual(still.hud,paused.hud);
  assert.deepEqual((await read()).audio.filter(a=>a[1]==="city-map"),[["start","city-map","running"]]);
  const pausedRows=await p.evaluate(start=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=start),frozen.tick);
  assert(pausedRows.length>4&&pausedRows.every(r=>!r.worldRan&&r.paused&&
    r.world===frozen.world&&r.hitstop.counter===residual&&r.p2.hp===960&&r.p1.frame===frozen.p1.frame&&r.p2.frame===frozen.p2.frame));
  const shot=process.env.BVN_TRAINING_HITSTOP_PAUSE_SHOT?await p.screenshot():null;
  await p.keyboard.down("Escape");
  const resumed=await sample((r,e)=>!e.pause?.open&&r?.worldRan===true,"Fresh real Escape did not resume on the same world wall");
  await p.keyboard.up("Escape");
  assert.equal(resumed.last.tick,still.last.tick+1);
  assert.equal(resumed.last.world,frozen.world+1);
  assert.equal(resumed.last.hitstop.counter,residual-1);
  assert(resumed.last.hitstop.counter>0,"Resume incorrectly waited for counter zero");
  const thaw=await sample(r=>r&&r.tick>=resumed.last.tick&&r.hitstop?.counter===0,"Residual hitstop did not decrement to natural zero");
  const resumedRows=await p.evaluate(({from,to})=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=from&&r.tick<=to),
    {from:resumed.last.tick,to:thaw.last.tick});
  assert.deepEqual(resumedRows.map(r=>[r.world,r.worldRan,r.hitstop.counter]),Array.from({length:residual},
    (_,i)=>[frozen.world+i+1,true,residual-i-1]));
  assert(resumedRows.every(r=>!r.paused&&r.p2.hp===960&&!r.contacts?.length));
  assert.deepEqual((await read()).audio.filter(a=>a[1]==="city-map"),[["start","city-map","running"]]);
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_TRAINING_HITSTOP_PAUSE_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:init.scope,mode:40,sameCanvas:true,realContact:131,realEscape:true,
    counterOnHit:3,residual,resumeCounter:resumed.last.hitstop.counter,nativeCountdown:resumedRows.map(r=>r.hitstop.counter),
    firstResumedWorldRan:true,cityStarts:1}));
  }
}finally{await b.close();}
