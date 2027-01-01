import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const defaultEntry=process.env.BVN_DEFAULT_ENTRY==="1";
if(defaultEntry)assert(!url.search&&!url.hash,"CAT-A default entry must not use query switches");
else{
  url.searchParams.set("mode","training-fight");
  url.searchParams.set("training-kon","original");
  url.searchParams.set("touch-menu","original");
}
const missing=process.env.BVN_KON_MISSING;
const required={actor:"kon-actor/actor.png",audio:"kon-audio/kon-root-62.wav",grant:"kon-owner-buff/grant.png"};
if(missing)assert(defaultEntry&&Object.hasOwn(required,missing));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
async function run(){
  const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  let blocked=0;
  if(missing)await c.route("**/assets/"+required[missing],r=>{blocked++;return r.abort();});
  const p=await c.newPage(), errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{
    // Observe the original actor cells actually drawn to the duel canvas.
    const cells=new Set(),draw=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
      const result=Reflect.apply(draw,this,[image,...args]);
      if(this.canvas.id==="duel"&&image.width===187&&image.height===1989&&args.length===8)
        cells.add(args.slice(0,4).join("/"));
      return result;
    };
    Object.defineProperty(window,"__konCells",{get:()=>[...cells]});
    const voices=[],proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
    const name=n=>{
      const a=n.buffer;if(!a)return null;
      if(n.loop&&a.sampleRate===16000&&a.numberOfChannels===2){
        if(a.length===893952)return "op";
        if(a.length===929088)return "select";
        if(a.length===991872)return "loading";
        if(a.length===479808)return "city-map";
      }
      if(a.numberOfChannels===1){
        const kon={"22050:17952":"kon-portal","11025:13248":"kon-blackout","11025:4130":"kon-swing1",
          "22050:35210":"kon-swing2","22050:16128":"kon-type2"};
        if(kon[a.sampleRate+":"+a.length])return kon[a.sampleRate+":"+a.length];
      }
      if(a.sampleRate===22050&&a.numberOfChannels===1){
        return ({37216:"opener",6341:"focus",13750:"confirm"})[a.length]??null;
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
  const until=async(fn,label,attempts=400)=>{
    for(let i=0;i<attempts;i++){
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
  let idle;
  if(defaultEntry){
    const settled=await until(w=>w.title?.boot?.button&&Math.abs(w.title.boot.panelY-100)<.01&&w.title.rootFrame===50,"Default Logo/UPDATE did not settle",900);
    const button=settled.title.boot.button;
    await tap(button.x+(button.width??button.w)/2,button.y+(button.height??button.h)/2,22);
    idle=await until(w=>w.title?.titleInput&&w.title.rootFrame===50&&w.title.boot?.phase!==settled.title.boot.phase,"Default UPDATE did not dismiss");
    assert.equal(idle.ready,"native-html5");
    assert(!idle.select&&!idle.battle);
    assert(idle.audio.some(a=>a[0]==="start"&&a[1]==="op"),"Cold entry did not start title BGM");
  }else{
    const start=await until(w=>w.title,"Original title did not build");
    assert.equal(start.ready,"native-html5");
    assert(!start.title.titleInput&&!start.select&&!start.battle);
    assert.deepEqual(start.audio,[]);
    await tap(390,300,1);
    assert.equal((await read()).title.phase,"title","Early title gesture skipped standby");
    assert(!(await read()).audio.some(a=>a[1]==="opener"));
    idle=await until(w=>w.title.titleInput&&w.title.rootFrame===50&&w.title.drawn?.stage==="title-hold","F50 authored title hold missing");
  }
  assert(await p.locator("[data-round-start]").isHidden(),"Artificial second entry button exists");
  assert(idle.title.rows.length===0&&!idle.select);
  const titleShot=process.env.BVN_TITLE_WAIT_SCREENSHOT?await p.screenshot():null;
  await tap(390,300,2);
  const opening=(await read()).title;
  assert.equal(opening.phase,"menu-opening");
  assert.equal(opening.rootFrame,65);
  const open=await until(w=>w.title.menuInput&&w.title.rootFrame===75&&w.title.drawn?.stage==="menu-hold","Original menu never became active");
  if(defaultEntry)assert(open.audio.some(a=>a[0]==="start"&&a[1]==="opener"));
  else assert.deepEqual(open.audio.slice(0,2),[["start","op","running"],["start","opener","running"]]);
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
  if(missing){
    const failed=await until(w=>w.select?.loading?.phase==="failed","Incomplete Kon package admitted");
    assert(blocked>0);assert.equal(failed.select.loading.completed,2);
    assert.deepEqual(failed.select.events.filter(e=>e.type==="load-complete").map(e=>e.job.id),["ichigo","naruto"]);
    assert(failed.select.events.some(e=>e.type==="load-failed"&&e.job.id==="kon"&&e.job.seat===1));
    await p.clock.runFor(3500);const later=await read();
    assert(!later.battle&&!later.audio.some(a=>a[1]==="city-map"||a[1].startsWith("kon-")));
    assert.deepEqual(errors,[]);console.log(JSON.stringify({missing,completed:2,admitted:false}));return;
  }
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
  const gap=r=>r.p2.x-r.p1.x;
  const atStart=await waitFight(r=>r?.kon&&r.p1.fzqi===100&&r.p1.frame===1&&r.p2.frame===1,
    "Original Mode40 Kon was not signed/enabled with full assist gauge");
  assert(Math.abs(atStart.last.p1.x-374.1)<1e-6);
  await p.keyboard.down("ArrowLeft");
  await waitFight(r=>r&&r.p2.left&&gap(r)<=103+1e-6,"Actual P2 did not approach the Kon source lane");
  await p.keyboard.up("ArrowLeft");
  const poised=await waitFight(r=>r&&Math.abs(gap(r)-99)<1e-6&&!r.p2.left&&r.p1.frame===1&&r.p2.frame===1,
    "Physical old vector did not settle on 99 px");
  const before=poised.last;
  assert.deepEqual([before.p1.y,before.p2.y,before.p1.facing,before.p2.facing],[570,570,1,-1]);
  assert(Math.abs(before.p1.x-374.1)<1e-6);
  const controls=p.locator('#local-duel-controls [data-key="KeyO"]');
  const button=await controls.boundingBox();
  assert(button?.height>0,"Original Kon touch control absent");
  // The default entry now admits the two independent original assists;
  // the historical Kon-only query remains a separate bounded legacy route.
  const p2Assist=p.locator('#local-duel-controls [data-key="Numpad6"]');
  if(defaultEntry)assert(await p2Assist.isVisible(),"Default verified Garra control missing");
  else assert(await p2Assist.isHidden(),"Kon-only query must not expose P2 assist");
  assert(await p.locator('#local-duel-controls [data-key="Numpad0"]').evaluateAll(list=>list.every(e=>e.hidden||!e.getClientRects().length)),"Unexpected unmapped P2 assist control");
  const ev=(r,type)=>r?.kon?.events?.find(x=>x.type===type);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
    id:11,x:Math.round(button.x+button.width/2),y:Math.round(button.y+button.height/2),
  }]});
  const spawned=await waitFight(r=>r&&r.tick>before.tick&&(ev(r,"kon-portal")||r.kon?.frame>=2&&r.p1.fzqi<1),
    "Physical P1 O did not trigger one actual Kon spawn");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  assert(spawned.last.p1.fzqi>=0&&spawned.last.p1.fzqi<=.2+1e-6);
  // Make another real request while depleted; it may not rewind F2 or spend.
  await waitFight(r=>r?.kon.frame>=4,"First summon did not advance");
  await p.keyboard.down("o");
  const denied=await waitFight(r=>r?.kon.frame>=7,"Depleted request rewound/stalled the actor");
  await p.keyboard.up("o");
  assert(denied.last.p1.fzqi<100);
  const blackout=await waitFight(r=>r?.kon?.frame===15,"Original Kon F15 blackout never occurred");
  const dark=blackout.last;
  const thaw=await waitFight(r=>r?.kon?.frame===30,"Original Kon F30 never restored the world");
  assert(thaw.last.tick>dark.tick);
  assert.equal(dark.kon.mapHidden,true);
  assert.equal(thaw.last.kon.mapHidden,false);
  const hit=await waitFight(r=>r?.contacts?.some(c=>c.attacker==="kon"&&c.sourceFrame===63)&&r.p2.hp===990,
    "Kon did not make a true source F63 contact");
  const contact=hit.last.contacts.find(c=>c.attacker==="kon");
  assert.deepEqual([contact.sourceFrame,contact.hpBefore,contact.hpAfter,contact.hitType],[63,1000,990,2]);
  assert(contact.hitRect.width>0&&contact.hitRect.height>0);
  const shot=process.env.BVN_TRAINING_KON_SHOT?await p.screenshot():null;
  const buff=await waitFight(r=>ev(r,"kon-owner-power")||r?.kon?.frame===69&&r.kon.buff,
    "F69 did not grant owned source Kon power");
  const power=ev(buff.last,"kon-owner-power");
  if(power)assert.deepEqual([power.frame,power.delta,power.ownerRenderTicks],[69,.3,300]);
  const refill=await waitFight(r=>(r?.restore??r?.restoration)?.patches?.some(p=>p.seat==="p1"&&p.key==="fzqi"&&p.after===100),
    "Original Mode40 did not restore spent assist gauge");
  assert.equal(refill.last.p1.fzqi,100);
  assert(refill.last.kon?.frame<101,"Native assist gauge did not refill while original Kon still existed");
  await waitFight(r=>ev(r,"kon-remove")||r?.kon?.frame>=101||r?.kon?.removed===true||
    r?.kon?.frame==null&&r?.tick>buff.last.tick,"F101 original Kon removal not observed");
  const trace=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
  const removal=trace.find(r=>ev(r,"kon-remove"));assert(removal);
  assert.deepEqual([ev(removal,"kon-remove").frame,ev(removal,"kon-remove").parkedFrame,removal.kon.visible],[101,1,false]);
  const from=trace.findIndex(r=>r.tick===spawned.last.tick),to=trace.findIndex(r=>r.tick===refill.last.tick);
  assert(from>=0&&to>from);
  assert.equal(trace.slice(from+1,to+1).filter(r=>r.worldRan).length,120);
  assert(trace.slice(from,to).some(r=>!r.worldRan),"A real Kon cinematic/hitstop did not park admitted callbacks");
  assert(trace.slice(from,to+1).filter(r=>ev(r,"kon-portal")).length<=1);
  assert.equal(trace.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="kon").length,1);
  const cells=await p.evaluate(()=>window.__konCells);
  assert(cells.includes("1/1/30/40")&&cells.includes("1/1701/185/95"),"Original Kon rest and F63 strike were not drawn");
  const konAudio=(await read()).audio.filter(a=>a[0]==="start"&&a[1].startsWith("kon-"));
  assert.deepEqual(konAudio,["kon-portal","kon-blackout","kon-swing1","kon-swing2","kon-type2","kon-portal"]
    .map(cue=>["start",cue,"running"]));
  if(defaultEntry){
    assert.equal(p.url(),url.href);
    // Hold O through a fresh full bar: the existing member restarts F2
    // without a second key edge, even before reaching its F101 removal.
    await p.keyboard.down("o");
    const second=await waitFight(r=>ev(r,"kon-summon"),"Full gauge did not accept the second summon");
    const again=await waitFight(r=>r?.tick>second.last.tick&&r.restore.patches.some(p=>p.seat==="p1"&&p.key==="fzqi"),
      "Second assist never regained its gauge");
    assert(again.last.kon.visible&&again.last.kon.frame<101);
    const recall=await waitFight(r=>r?.tick>again.last.tick&&ev(r,"kon-summon"),"Held mode-0 O did not recall visible Kon");
    for(const row of [second.last,recall.last]){
      const e=ev(row,"kon-summon");assert.deepEqual([e.frame,e.fzqiBefore,e.fzqiAfter],[2,100,0]);
      assert(row.kon.frame<=3&&row.kon.visible&&row.p1.fzqi<=.2);
      assert.equal(row.kon.x,row.p1.x-30*row.p1.facing);
    }
    await p.keyboard.up("o");
    await p.keyboard.down("Escape");
    const paused=await waitFight((r,e)=>e.pause?.open,"Exit did not pause active Kon");
    await p.keyboard.up("Escape");
    const row=(e,k)=>e.pause.paint.rows.find(r=>r.key===k);
    await tapZone(row(paused,"game-title"),31);
    const focused=await waitFight((r,e)=>e.pause?.paint?.focus==="game-title","Title exit did not focus");
    await tapZone(row(focused,"game-title"),32);
    const modal=await waitFight((r,e)=>e.pause?.titleConfirm?.tweenProgress===1,"Title dialog did not open");
    const yes=e=>e.pause.titleConfirm.paint.rows.find(r=>r.key==="yes");
    await tapZone(yes(modal),33);
    const confirmed=await waitFight((r,e)=>e.pause?.titleConfirm?.paint?.focus==="yes","Title YES did not focus");
    await tapZone(yes(confirmed),34);
    await until(w=>w.title?.generation===idle.title.generation+1&&!w.battle,"Exit did not retire active assist");
    assert(await p.locator("#local-duel-controls").isHidden());
    const retired=await training();assert(retired.returnedToTitle&&!retired.combatAdmission);
    const starts=()=>p.evaluate(()=>window.__bvnTitleAudioProof.filter(a=>a[0]==="start"&&a[1].startsWith("kon-")).length);
    const count=await starts();await p.clock.runFor(3500);
    assert.equal((await training()).last.tick,retired.last.tick);
    assert.equal(await starts(),count,"Disposed assist emitted sound on the title screen");
  }
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_TRAINING_KON_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:init.scope,mode:40,defaultEntry,verifiedRecallAndExit:defaultEntry,actualTouch:true,settledGap:99,hitFrame:63,
    targetDamage:10,ownerBuffFrame:69,removalFrame:101,actorCellsDrawn:cells.length,konSoundStarts:konAudio.length,resetAssistCallbacks:120,assistAfter:100}));
}
try{await run();}finally{await b.close();}
