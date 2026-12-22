// Exercise the authentic noncold title → Mode40 → first ground L route.
// This starts on the acknowledged title, not original cold Logo/UPDATE.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","training-fight");
const seat=process.env.BVN_DASH_SEAT??"p1";
assert(["p1","p2"].includes(seat));
url.searchParams.set("training-ground-dash","original-"+seat);
const brakeCase=process.env.BVN_DASH_BRAKE;
if(brakeCase)assert(["hit","miss"].includes(brakeCase)&&seat==="p2");
const energyCase=process.env.BVN_DASH_ENERGY==="1";
if(energyCase)assert.equal(seat,"p1");
const airCase=process.env.BVN_AIR_DASH==="1";
const wallCase=process.env.BVN_DASH_WALL;
if(wallCase)assert(["map","camera"].includes(wallCase)&&seat==="p2"&&!brakeCase);
const crossMode=process.env.BVN_DASH_CROSS==="1"||!!brakeCase||!!wallCase;
if(crossMode){assert.equal(seat,"p2");url.searchParams.set("training-dash-cross","original");}
const shadowMode=process.env.BVN_DASH_SHADOW==="1"||!!brakeCase;
if(shadowMode)url.searchParams.set("training-dash-shadow","original");
url.searchParams.set("touch-menu","original");
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const portrait=process.env.BVN_DASH_PORTRAIT==="1";
  const c=await b.newContext({viewport:portrait?{width:390,height:844}:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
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
      if(a.sampleRate===22050&&a.numberOfChannels===1){
        return ({37216:"opener",6341:"focus",13750:"confirm",17952:"dash-air",7423:"ichigo-hit"})[a.length]??null;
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
    for(let i=0;i<1050;i++){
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
  const other=seat==="p1"?"p2":"p1";
  const initialDash=await waitFight(r=>r&&r.overlayFrame===null&&r[seat].y===570&&r[other].y===570&&r[seat].frame===1&&r[other].frame===1&&r[seat].energy===100,
    "Source dash-enabled Training never reached normal grounded state");
  if(energyCase){
    const {verifyDashEnergy}=await import("./helpers/verify-dash-energy.mjs");
    await verifyDashEnergy(p,waitFight);
    assert.deepEqual(errors,[]);
  }else if(airCase){
    const {verifyAirDash}=await import("./helpers/verify-air-dash.mjs");
    await verifyAirDash(p,waitFight,seat);
    assert.deepEqual(errors,[]);
  }else if(wallCase){
    const {verifyDashWall}=await import("./helpers/verify-dash-wall.mjs");
    await verifyDashWall(p,waitFight,wallCase);
    assert.deepEqual(errors,[]);
  }else if(brakeCase){
    const {verifyDashBrake}=await import("./helpers/verify-dash-brake.mjs");
    await verifyDashBrake(p,waitFight,initialDash.last,brakeCase);
    assert.deepEqual(errors,[]);
  }else if(crossMode){
    const {verifyNearDash}=await import("./helpers/verify-near-dash.mjs");
    await verifyNearDash(p,waitFight,initialDash.last);
    assert.deepEqual(errors,[]);
  }else{
  const origin=initialDash.last;
  assert.deepEqual([origin.p1.x,origin.p1.y,origin.p2.x,origin.p2.y],[374.1,570,637.1,570]);
  const selector='#local-duel-controls [data-key="Numpad3"]';
  const touchPoint=seat==="p2"?await p.locator(selector).boundingBox():null;
  if(seat==="p2")assert(touchPoint?.height>0,"Actual P2 touch dash button missing");
  if(seat==="p1")await p.keyboard.down("l");
  else await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
    id:11,x:Math.round(touchPoint.x+touchPoint.width/2),y:Math.round(touchPoint.y+touchPoint.height/2),
  }]});
  const windup=await waitFight(r=>r?.tick>origin.tick&&r.dash?.events?.some(e=>e.type==="dash-enter"&&e.frame===34)&&r[seat].energy===80,
    "Physical dash did not admit original F34 and spend 20 energy");
  if(seat==="p1")await p.keyboard.up("l");
  else await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const launch=await waitFight(r=>r?.tick>=windup.last.tick&&r[seat].frame===35,
    "Original F35 grounded dash launch missing");
  assert.equal(launch.last[other].x,origin[other].x);
  const authorizedSeat=seat==="p1"?1:2;
  assert.equal(launch.groundDash?.seat,authorizedSeat);
  assert.equal(launch.last.dash?.seat,authorizedSeat);
  assert.equal(launch.last.dash.frame,35);
  const moving=await waitFight(r=>r?.tick>launch.last.tick&&(r[seat].x-origin[seat].x)*(seat==="p1"?1:-1)>0,
    "Original grounded dash did not actually travel");
  const dust=launch.groundDash?.fx?.[0];
  assert.deepEqual([dust?.symbol,dust?.sourceFrame,dust?.x,dust?.y],[386,1,origin[seat].x,570],
    "Original #386 dust missing on F35");
  assert.equal(launch.last[seat].x,origin[seat].x,"F35 writes velocity after the world movement");
  const shadowOrder=row=>row?.dashShadow?.paintOrder??[];
  const shadowShot=process.env.BVN_TRAINING_DASH_SHADOW_SHOT;
  let shot=null;
  if(shadowMode){
    const rendered=await waitFight((r,e)=>r&&[41,42].includes(r[seat].frame)&&shadowOrder(r).length>=2&&
      e.groundDash?.shadow?.paintOrder?.length>=2,"Original F41/42 frame never rendered two actual signed shadows");
    assert.equal(rendered.groundDash.shadow.active,true);
    if(shadowShot||process.env.BVN_TRAINING_GROUND_DASH_SHOT)shot=await p.screenshot();
  }else if(process.env.BVN_TRAINING_GROUND_DASH_SHOT)shot=await p.screenshot();
  const stopFrame=seat==="p1"?46:44;
  const stopped=await waitFight(r=>r?.tick>moving.last.tick&&r[seat].frame===stopFrame,
    "Source character-specific grounded dash stop did not occur");
  const recover=await waitFight(r=>r?.tick>stopped.last.tick&&r[seat].frame===1,"Source F49 callback did not restore idle");
  const trace=await p.evaluate(({from,to})=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=from&&r.tick<=to),
    {from:windup.last.tick,to:recover.last.tick});
  assert(trace.every(r=>r[other].x===origin[other].x&&r[other].y===570&&r[seat].y===570&&
    r.p1.hp===1000&&r.p2.hp===1000&&!(r.contacts?.length)));
  const direction=seat==="p1"?1:-1;
  const steps=trace.slice(1).map((r,i)=>direction*(r[seat].x-trace[i][seat].x));
  assert(steps.some(dx=>dx>0)&&steps.every(dx=>dx>=-1e-8));
  assert(Math.abs(steps[0]-(windup.last.dash.frame===35?(seat==="p1"?7.5:10):0))<1e-8,
    "Newly authored F35 velocity spent before original outer sample");
  const speed=Math.max(...steps);
  assert(Math.abs(speed-(seat==="p1"?7.5:10))<1e-6,"Original 2.5× movement rate was not embodied in true frames");
  const distance=direction*(recover.last[seat].x-origin[seat].x);
  assert(Math.abs(distance-(seat==="p1"?176.25:195))<1e-8);
  assert.equal(recover.last.dash?.frame,49);
  assert.equal(recover.last[seat].energy,80);
  assert.equal(trace.findIndex(r=>r[seat].frame===1),trace.length-1);
  const finalFrame=trace.at(-2)?.[seat].frame;
  assert.equal(finalFrame,48,"Idle did not follow original F49 callback");
  await p.clock.runFor(180);
  assert.equal((await training()).last[seat].frame,1,"Physical released dash automatically repeated");
  let shadowProof=false;
  if(shadowMode){
    const extended=await p.evaluate(t=>window.bvnStockTrainingFightEvidence.rows.filter(r=>r.tick>=t),windup.last.tick);
    const orderedCaptures=new Map();
    for(const r of extended){
      const drawn=shadowOrder(r);
      assert(drawn.every((stamp,i)=>i===0||drawn[i-1].frame>=stamp.frame),
        "Signed snapshots did not paint newest first");
      for(const v of drawn){
        const before=orderedCaptures.get(v.id);
        if(!before)orderedCaptures.set(v.id,v);
        else {
          assert.deepEqual([v.fighterId,v.frame,v.x,v.y,v.facing],
            [before.fighterId,before.frame,before.x,before.y,before.facing]);
          assert(v.alpha<=before.alpha+1e-8);
        }
      }
    }
    const captured=[...orderedCaptures.values()];
    assert.deepEqual(captured.map(v=>v.frame),[37,40,43,46]);
    const expected=seat==="p1"?[411.6,456.6,501.6,546.6]:[587.1,527.1,467.1,442.1];
    for(const [i,v] of captured.entries()){
      assert(Math.abs(v.x-expected[i])<1e-6&&v.y===570&&v.facing===direction);
      assert(Math.abs(v.alpha-.7)<1e-8);
      assert.equal(v.fighterId,seat==="p1"?"ichigo":"naruto");
    }
    const ended=extended.find(r=>r.dash?.frame===49);
    assert(ended&&ended.dashShadow?.active===false);
    const old=new Set(extended.filter(r=>r.tick<ended.tick).flatMap(r=>shadowOrder(r).map(v=>v.id)));
    assert(extended.filter(r=>r.tick>=ended.tick).every(r=>shadowOrder(r).every(v=>old.has(v.id))));
    const drained=await waitFight((r,e)=>r?.dashShadow?.active===false&&shadowOrder(r).length===0&&
      e.groundDash?.shadow?.paintOrder?.length===0,"Stopped shadows never fully drained");
    assert(drained.last.tick>=ended.tick);
    await p.clock.runFor(180);
    assert.deepEqual(shadowOrder((await training()).last),[],"Released dash created a residual new shadow");
    shadowProof=true;
  }
  assert.deepEqual((await read()).audio.filter(a=>a[1]==="dash-air"),[["start","dash-air","running"]]);
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile((shadowMode&&shadowShot)||process.env.BVN_TRAINING_GROUND_DASH_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:init.scope,mode:40,seat,sameCanvas:true,spend:20,launch:35,stopFrame,
    maxPerWorld:speed,distance,sourceDust:386,shadowProof,realAudio:true,recovery:49,
    input:seat==="p1"?"trusted physical keyboard KeyL":`Chromium ${portrait?"portrait":"landscape"}-simulated touch Numpad3`}));
  }
}finally{await b.close();}
