// Verify the actual Mode40 pause, move list, title return and clean second match.
import {observeVillagePaint,verifyVillageJourney} from "./helpers/training-village-journey.mjs";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const forest=process.env.BVN_SENLIN_ROUTE,missingForest=!!forest&&process.env.BVN_MISSING_SENLIN==="1";
const forestTest=forest?await import("./helpers/training-senlin-journey.mjs"):null;
const jian=process.env.BVN_JIANCHANG_ROUTE,missingJian=!!jian&&process.env.BVN_MISSING_JIANCHANG==="1";
const jianTest=jian||forest?await import("./helpers/training-jianchang-journey.mjs"):null;
const konoha=process.env.BVN_KONOHA_ROUTE;
const konohaTest=konoha?await import("./helpers/training-konoha-journey.mjs"):null;
const village=process.env.BVN_VERIFY_VILLAGE==="1",secondMap=forest?"senlin":jian?"jianchang":konoha?"muyecun":village?"liuhunjie":"xianshi";
const missingVillage=process.env.BVN_MISSING_VILLAGE==="1";
const missingKonoha=!!konoha&&process.env.BVN_MISSING_KONOHA==="1";
if(missingVillage)assert(village);
const narutoAdmission=process.env.BVN_NARUTO_TRAINING_ADMISSION==="1";
const narutoTest=narutoAdmission?await import("./helpers/training-naruto-admission.mjs"):null;
const ichigoAdmission=process.env.BVN_ICHIGO_ADMISSION==="1";
const ichigoTest=ichigoAdmission?await import("./helpers/training-ichigo-admission.mjs"):null;
const checkContinue=process.env.BVN_TRAINING_CONTINUE==="1";
const defaultEntry=process.env.BVN_DEFAULT_ENTRY==="1";
if(village||konoha||jian||forest||ichigoAdmission||narutoAdmission)assert(defaultEntry);
if(defaultEntry)assert(!url.search&&!url.hash,"Default route must not have switches");
else {
  url.searchParams.set("mode","training-fight");
  url.searchParams.set("training-pause","original");
  url.searchParams.set("training-return","original");
  url.searchParams.set("touch-menu","original");
}
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const c=await b.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  if(missingForest)await c.route("**/assets/senlin/tree.png*",r=>r.abort());
  if(missingJian)await c.route("**/assets/jianchang/wind.mp3*",r=>r.abort());
  if(missingKonoha)await c.route("**/assets/muyecun/map.png*",r=>r.abort());
  if(missingVillage)await c.route("**/assets/liuhunjie/front.png*",r=>r.abort());
  const p=await c.newPage(), errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  if(ichigoAdmission)await p.addInitScript(ichigoTest.observeIchigoSheets);
  if(narutoAdmission)await p.addInitScript(narutoTest.observeNarutoSheets);
  if(village)await p.addInitScript(observeVillagePaint);
  if(jian||forest)await p.addInitScript(jianTest.observeJianchang);
  if(forest)await p.addInitScript(forestTest.observeSenlinPaint);
  if(konoha)await p.addInitScript(konohaTest.observeKonohaPaint);
  await p.addInitScript(()=>{
    const voices=[],proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
    const name=n=>{
      const a=n.buffer;if(!a)return null;
      if(n.loop&&a.sampleRate===22050&&a.numberOfChannels===2&&a.length===661248)return "village-map";
      if(n.loop&&a.sampleRate===16000&&a.numberOfChannels===2){
        if(a.length===893952)return "op";
        if(a.length===929088)return "select";
        if(a.length===991872)return "loading";
        if(a.length===479808)return window.__windBuffers?.has(a)?"wind-map":"city-map";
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
    const settled=await until(w=>w.title?.boot?.button&&Math.abs(w.title.boot.panelY-100)<.01&&w.title.rootFrame===50,"Default Logo/UPDATE did not settle",800);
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
  if(defaultEntry)assert(await p.locator("#offline-panel").isVisible(),"Offline utility must be available at title");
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
  if(defaultEntry)assert(await p.locator("#offline-panel").isHidden(),"Offline utility covers selector");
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
    "Mode40 loading did not report six genuine job callbacks",900);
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
  const city=()=>read().then(e=>e.audio.filter(a=>a[1]==="city-map"));
  const here=p.url();
  const initialSelectionGeneration=(await read()).select?.generation??1;
  const initialTitleGeneration=(await read()).title?.generation??1;
  if(ichigoAdmission)await ichigoTest.verifyIchigoAdmission({p,cdp,waitFight,init});
  if(narutoAdmission)await narutoTest.verifyNarutoAdmission({p,cdp,waitFight,init});
  assert(init.pause,"Training must expose the original pause control");
  if(defaultEntry){
    // Exit with a genuinely damaged opponent and a live movement input, rather than restarting a pristine bout.
    await p.keyboard.down("d");await p.keyboard.down("ArrowLeft");
    await waitFight(r=>r?.p1.x>born.p1.x&&r.p2.x<born.p2.x&&r.p2.x-r.p1.x<=43,"No actual approach");
    await p.keyboard.up("d");await p.keyboard.up("ArrowLeft");await p.clock.runFor(55);
    await p.keyboard.down("j");
    const hit=await waitFight(r=>r?.contacts.some(h=>h.attacker==="p1"&&h.target==="p2"&&h.hpBefore===1000&&h.hpAfter===960),
      "First practice never acquired a real outstanding HP deficit");
    await p.keyboard.up("j");await p.keyboard.down("d");
    await waitFight(r=>r?.tick>hit.last.tick+4&&r.worldRan&&r.p1.right&&r.p2.hp===960,
      "Did not exit hitstop with actual movement held and recovery pending");
  }
  if(checkContinue){
    assert(defaultEntry);
    const {verifyTrainingContinue}=await import("./helpers/training-continue.mjs");
    await verifyTrainingContinue({p,waitFight,tap,training});
  }
  await p.keyboard.down("Escape");
  const pause=await waitFight((r,e)=>e.pause?.open===true,"Trusted Escape did not open Training pause");
  await p.keyboard.up("Escape");
  assert.equal(pause.pause.focus??pause.pause.index,2);
  if(defaultEntry){
    assert.equal(pause.last.p2.hp,960,"Open the pause before Training returns the lost HP");
    await p.keyboard.up("d");
  }
  const frozen=pause.last;
  if(checkContinue)assert(frozen.kon.visible&&frozen.p1.fzqi<2);
  const sameBattle=r=>assert.deepEqual([r.p1,r.p2,r.clockTime],[frozen.p1,frozen.p2,frozen.clockTime]);
  const option=(e,key)=>{
    const p=e.pause?.titleConfirm?.paint??e.titleConfirm?.paint??e.pause?.paint;
    return p?.rows?.find(r=>r.key===key||r.action===key);
  };
  const touchOption=(option,id)=>tap(option.x+option.width/2,option.y+option.height/2,id);
  const modal=e=>e.pause?.titleConfirm??e.titleConfirm??e.pause?.confirm;
  const moveRow=pause.pause.paint.rows.find(r=>r.key==="move-list");assert(moveRow);
  await touchOption(moveRow,23);
  const focusedList=await waitFight((r,e)=>e.pause?.paint?.focus==="move-list","Move list focus missing");
  await touchOption(focusedList.pause.paint.rows.find(r=>r.key==="move-list"),24);
  const list=await waitFight((r,e)=>e.pause?.paint?.view==="move-list"&&e.pause.paint.moveListReady,"Signed move list never opened");
  assert(list.pause.paint.draws.some(d=>d.kind==="move-list-bitmap"&&d.symbol===2219&&d.width===800&&d.height===600));
  sameBattle(list.last);
  if(checkContinue){
    assert.equal(list.last.world,frozen.world);assert.deepEqual(list.last.kon,frozen.kon);
    const panel=p.locator("#representative-move-list");
    assert(await panel.isVisible());assert((await panel.innerText()).includes("黑崎·一护"));
  }
  if(process.env.BVN_MOVELIST_SHOT)await writeFile(process.env.BVN_MOVELIST_SHOT,await p.screenshot(),{flag:"wx"});
  await touchOption(list.pause.paint.rows.find(r=>r.key==="back"),25);
  const back=await waitFight((r,e)=>e.pause?.paint?.view==="pause","Move list BACK did not restore pause");
  sameBattle(back.last);
  if(checkContinue)assert.equal(await p.locator("#representative-move-list").count(),0);
  const menuTitle=back.pause.paint.rows.find(r=>r.key==="game-title");
  assert(menuTitle);
  await touchOption(menuTitle,31);
  const gameFocus=await waitFight((r,e)=>e.pause?.open&&(e.pause.focus??e.pause.index)===0&&!modal(e)?.open,
    "First actual GAME TITLE touch must only focus");
  sameBattle(gameFocus.last);
  const focusTitle=gameFocus.pause.paint.rows.find(r=>r.key==="game-title");
  await touchOption(focusTitle,32);
  const modalOpening=await waitFight((r,e)=>modal(e)?.open,"Second GAME TITLE touch did not open original confirmation");
  const m=modal(modalOpening);
  assert.equal(m.paint.verified,true);
  assert.equal(m.paint.focus,"no");
  assert(m.tweenProgress<1);
  await p.clock.runFor(115);
  assert(modal(await training()).tweenProgress<1,"BACK TITLE did not honor original 200ms reveal");
  const no=await waitFight((r,e)=>modal(e)?.open&&modal(e).tweenProgress===1,"Original title confirmation never settled");
  assert.equal(modal(no).paint.focus,"no");
  sameBattle(no.last);
  const shot=process.env.BVN_TITLE_CONFIRM_SHOT?await p.screenshot():null;
  await touchOption(option(no,"no"),33);
  const stayed=await waitFight((r,e)=>e.pause?.open&&!modal(e)?.open&&(e.pause.focus??e.pause.index)===0,
    "Actual NO did not return to original paused Training");
  sameBattle(stayed.last);
  assert.deepEqual(await city(),[["start","city-map","running"]]);
  await touchOption(stayed.pause.paint.rows.find(r=>r.key==="game-title"),34);
  const openedAgain=await waitFight((r,e)=>modal(e)?.open&&modal(e).tweenProgress===1,"Did not reopen original BACK TITLE");
  await touchOption(option(openedAgain,"yes"),35);
  const focusedYes=await waitFight((r,e)=>modal(e)?.open&&modal(e).paint.focus==="yes",
    "First real YES touch did not focus affirmative option");
  sameBattle(focusedYes.last);
  await touchOption(option(focusedYes,"yes"),36);
  const title=await until(w=>w.title?.phase==="title"&&w.title.rootFrame<=3&&w.title.rootFrame>=2&&
    w.title.generation===initialTitleGeneration+1&&w.title.drawn?.stage==="enter"&&w.title.drawn.index===0,"Fresh original title generation did not paint from F2");
  assert(!title.title.titleInput);
  assert.equal(p.url(),here);
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  assert(await p.locator("#local-duel-controls").isHidden());
  const old=await training();
  assert(old.returnedToTitle===true||old.pause?.returnedToTitle===true,"Prior Training lifetime did not record returned state");
  assert.deepEqual(await city(),[["start","city-map","running"],["stop","city-map","running"]]);

  if(checkContinue)await p.waitForFunction(()=>trainingKonMedia.ended===1,null,{polling:25,timeout:5000});
  const retired=checkContinue?await p.evaluate(()=>trainingKonMedia):null;
  if(checkContinue)assert(retired.frames>0&&retired.voices===1&&retired.ended===1,JSON.stringify(retired));
  const handedOff=(await read()).audio;
  const stopped=handedOff.findIndex(a=>a[0]==="stop"&&a[1]==="city-map");
  assert.deepEqual(handedOff.slice(stopped,stopped+3),[["stop","city-map","running"],["start","op","running"],["start","confirm","running"]]);
  await until(w=>w.title?.rootFrame===50&&w.title.titleInput&&w.title.drawn?.stage==="title-hold","Second original title never unlocked");
  if(defaultEntry)assert(await p.locator("#offline-panel").isVisible(),"Offline utility did not return to title");
  await tap(400,300,37);
  const menuAgain=await until(w=>w.title?.rootFrame===75&&w.title.menuInput,"Second original title menu did not unlock");
  const train=menuAgain.title.rows.find(r=>r.key==="training");
  await touchOption(train,38);
  await p.clock.runFor(210);
  const train2=(await read()).title.rows.find(r=>r.key==="training");
  await touchOption(train2,39);
  const newSelect=await until(w=>w.select?.generation===initialSelectionGeneration+1&&
    w.select.mode===40&&w.select.stage==="fighter"&&w.select.inputReady,"Actual second Training selection never opened");
  assert.deepEqual(newSelect.select.focus,[0,9]);
  assert.deepEqual(newSelect.select.seats.map(s=>s.frame),[null,null]);
  assert.equal(p.url(),here);
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  let secondBattleVerified=false;
  if(defaultEntry||process.env.BVN_VERIFY_SECOND_BATTLE==="1"){
    const freshBoard=w=>w.select?.generation===initialSelectionGeneration+1&&w.select.mode===40;
    let blockedNaruto=0;
    if(narutoAdmission)await c.route("**/assets/jump/naruto.png*",r=>{blockedNaruto++;return r.abort();});
    let blockedIchigo=0;
    if(ichigoAdmission)await c.route("**/assets/jump/ichigo.png*",r=>{blockedIchigo++;return r.abort();});
    await tap(40,125,40);
    const i2=await until(w=>freshBoard(w)&&w.select.seats[0].frame===13&&!w.select.seats[1].hidden,
      "Second Training did not genuinely confirm Ichigo");
    assert.equal(i2.select.seats[0].id,"ichigo");
    await tap(750,125,41);
    const n2=await until(w=>freshBoard(w)&&w.select.seats[1].frame===5,
      "Second Training did not genuinely confirm Naruto");
    assert.equal(n2.select.seats[1].id,"naruto");
    const assist2=await until(w=>freshBoard(w)&&w.select.stage==="assist"&&w.select.inputReady,
      "Second Training assists did not unlock");
    assert.deepEqual(assist2.select.focus,[0,9]);
    await tap(40,125,42);
    const k2=await until(w=>freshBoard(w)&&w.select.seats[0].frame===13&&!w.select.seats[1].hidden,
      "Second Kon selection was not confirmed");
    assert.equal(k2.select.seats[0].id,"kon");
    await tap(750,125,43);
    const g2=await until(w=>freshBoard(w)&&w.select.seats[1].frame===5,
      "Second Garra selection was not confirmed");
    assert.equal(g2.select.seats[1].id,"garra");
    const map2=await until(w=>freshBoard(w)&&w.select.stage==="map"&&w.select.inputReady,"Second map not ready");
    assert.deepEqual([map2.select.fighters,map2.select.assists,map2.select.mapId],
      [["ichigo","naruto"],["kon","garra"],"random"]);
    await touchOption(map2.select.mapPaint.hitZones.right,44);
    const extra=forest?["xianshi","liuhunjie","jingyantin","shuangji","shihunjietongdao","jianchang","zoulang","muyecun","wenquan","pubu","louding","yuzhibocun"]:jian?["xianshi","liuhunjie","jingyantin","shuangji","shihunjietongdao"]:konoha?["xianshi","liuhunjie","jingyantin","shuangji","shihunjietongdao","jianchang","zoulang"]:village?["xianshi"]:[];
    for(const [i,id] of extra.entries()){const m=await until(w=>freshBoard(w)&&w.select.mapId===id,"Original map "+id);await touchOption(m.select.mapPaint.hitZones.right,46+i); }
    const selected2=await until(w=>freshBoard(w)&&w.select.mapId===secondMap,"Second map absent");
    await touchOption(selected2.select.mapPaint.hitZones.center,45);
    const load2=await until(w=>freshBoard(w)&&w.select.stage==="loading"&&w.select.loading?.completed===0,
      "Second genuine loading did not start from zero");
    assert.equal(load2.select.loading.mode,40);
    assert.deepEqual(await city(),[["start","city-map","running"],["stop","city-map","running"]]);
    if(ichigoAdmission){
      const failed=await until(w=>freshBoard(w)&&w.select?.loading?.phase==="failed","Missing Ichigo jump sheet must refuse admission");
      assert(blockedIchigo>0);assert.equal(failed.select.loading.completed,0);
      assert(failed.select.events.some(e=>e.type==="load-failed"&&e.job.id==="ichigo"&&e.job.seat===1));
      await p.clock.runFor(3500);assert(!(await read()).battle);assert((await training()).returnedToTitle);
      console.log(JSON.stringify({ichigoMissingJump:true,completed:failed.select.loading.completed,battle:false}));
    }else if(narutoAdmission){
      const failed=await until(w=>freshBoard(w)&&w.select?.loading?.phase==="failed","Missing Naruto jump sheet must refuse pair admission");
      assert(blockedNaruto>0);assert.equal(failed.select.loading.completed,0);
      // The first shared pack verifies both fighters' native jump media, so
      // a missing P2 sheet must reject that first job, not admit a half-pair.
      assert(failed.select.events.some(e=>e.type==="load-failed"&&e.job.id==="ichigo"&&e.job.seat===1));
      await p.clock.runFor(3500);assert(!(await read()).battle);assert((await training()).returnedToTitle);
      console.log(JSON.stringify({narutoMissingJump:true,completed:failed.select.loading.completed,battle:false}));
    }else if(missingVillage||missingKonoha||missingJian||missingForest){
      const failed=await until(w=>w.select?.loading?.phase==="failed","Missing foreground must reject the actual queue");
      assert(failed.select.events.some(e=>e.type==="load-failed"&&e.job.id===secondMap));
      await p.clock.runFor(3500);
      assert(!(await read()).battle);
      assert((await training()).returnedToTitle,"Must not reuse the prior city battle");
      assert(!(await read()).audio.some(a=>a[1]===(jian||forest?"wind-map":"village-map")));
      if(missingVillage&&process.env.BVN_RECOVER_MISSING_VILLAGE==="1"){
        // Repair the server-side fault without replacing the scene or game state.
        await c.unroute("**/assets/liuhunjie/front.png*");
        const guide=p.getByRole("region",{name:"练习选择范围"});
        assert.match(await guide.locator("output").textContent(),/加载失败/);
        await guide.getByRole("button",{name:"返回标题"}).tap();
        await until(w=>w.title?.generation===initialTitleGeneration+2&&w.title.titleInput,"Return from failed signed resource queue");
        await tap(400,300,61);
        let retryMenu=await until(w=>w.title?.menuInput,"Failure recovery menu");
        await touchOption(retryMenu.title.rows.find(r=>r.key==="training"),62);
        await p.clock.runFor(210);
        const retryBoard=w=>w.select?.generation===initialSelectionGeneration+2&&w.select.mode===40;
        // Preparing a fresh signed practice host after a failed queue is
        // asynchronous; confirm the visible focused row if it returns ready.
        for(let attempt=0;attempt<18;attempt++){
          const current=await read();if(retryBoard(current))break;
          if(current.title?.menuInput&&current.title.rows.some(r=>r.key==="training"&&r.focused)){
            await p.keyboard.down("KeyJ");await p.clock.runFor(110);await p.keyboard.up("KeyJ");
          }
          await p.clock.runFor(900);await sleep(80);
        }
        await until(w=>retryBoard(w)&&w.select.stage==="fighter"&&w.select.inputReady,"Fresh third selector");
        await tap(40,125,64);await until(w=>retryBoard(w)&&w.select.seats[0].frame===13,"Fresh Ichigo");
        await tap(750,125,65);await until(w=>retryBoard(w)&&w.select.stage==="assist"&&w.select.inputReady,"Fresh assists");
        await tap(40,125,66);await until(w=>retryBoard(w)&&w.select.seats[0].frame===13,"Fresh Kon");
        await tap(750,125,67);let recovered=await until(w=>retryBoard(w)&&w.select.stage==="map"&&w.select.inputReady,"Fresh map");
        await touchOption(recovered.select.mapPaint.hitZones.right,68);
        recovered=await until(w=>retryBoard(w)&&w.select.mapId==="xianshi","Fresh city cursor");
        await touchOption(recovered.select.mapPaint.hitZones.right,69);
        recovered=await until(w=>retryBoard(w)&&w.select.mapId==="liuhunjie","Repaired original village");
        await touchOption(recovered.select.mapPaint.hitZones.center,70);
        const loaded3=await until(w=>retryBoard(w)&&w.select.loading?.phase==="ready-boundary"&&w.select.loading.completed===6,
          "Third genuine six signed callbacks",900);
        assert.deepEqual(loaded3.select.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id]),
          [["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],["map","liuhunjie"],["fight-bgm",null]]);
        const retryFight=await waitFight((r,e)=>e.generation===(init.generation??1)+1&&e.mapId==="liuhunjie"&&r?.actionEnabled===true,"Repaired map really playable");
        assert.deepEqual([retryFight.last.p1.hp,retryFight.last.p2.hp,retryFight.last.p1.qi,retryFight.last.p2.qi],[1000,1000,300,300]);
        await waitFight(r=>r?.world>=retryFight.last.world+125,"Recovered battle advances beyond old restoration windows");
        const clean=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
        assert(clean.every(r=>r.p1.hp===1000&&r.p2.hp===1000&&!r.p1.j&&!r.p2.j&&!r.contacts.length));
        assert(!clean.some(r=>r.restore?.patches?.some(p=>p.key==="hp")));
        await verifyVillageJourney({p,live:retryFight,waitFight,touchOption,until,generation:initialTitleGeneration+2});
        console.log(JSON.stringify({failedVillage:true,retryThroughTitle:true,loaded:6,recoveredMap:"liuhunjie",sameCanvas:await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel"))}));
      }
    }else{
      const ready2=await until(w=>freshBoard(w)&&w.select.loading?.phase==="ready-boundary"&&w.select.loading.completed===6,
        "Second Training did not complete six genuine resource callbacks",900);
      assert.deepEqual(ready2.select.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id]),
        [["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],["map",secondMap],["fight-bgm",null]]);
      const generation=(init.generation??1)+1;
      const live2=await waitFight((r,e)=>e.generation===generation&&e.mode===40&&r?.actionEnabled===true,
        "Second live Training did not acquire an independent actual fight generation");
      assert.deepEqual([live2.last.p1.hp,live2.last.p2.hp,live2.last.p1.qi,live2.last.p2.qi],[1000,1000,300,300]);
      assert.deepEqual([live2.last.p1.x,live2.last.p2.x],forest?[528.1,791.1]:jian?[874.1,1137.1]:[374.1,637.1]);
      assert.equal(live2.hud?.timer,"infinity");
      assert.equal((live2.transfer??live2.receipt??live2.boundary)?.sourceFrame,26);
      assert(!live2.returnedToTitle&&!live2.pause?.open&&!live2.last.p1.j&&!live2.last.p2.j);
      assert(!(live2.last.contacts?.length));
      if(defaultEntry){
        // Beyond the original 60/120-world recovery windows, an inherited delay
        // would produce a spurious HP patch even if fresh actors already started at full HP.
        await waitFight(r=>r?.world>=live2.last.world+125,"Fresh Training world did not advance");
        const clean=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
        assert(clean.every(r=>r.p1.hp===1000&&r.p2.hp===1000&&!r.p1.j&&!r.p2.j&&!r.p1.right&&!r.contacts.length));
        if(checkContinue){
          assert.deepEqual(await p.evaluate(()=>trainingKonMedia),retired);
          assert(clean.every(r=>r.p1.fzqi===100&&r.p2.fzqi===100&&!r.kon?.visible&&!r.kon?.buff&&!r.garra?.visible&&!r.groundUShots?.length));
          console.log(JSON.stringify({retired,from:live2.last.world,to:clean.at(-1).world}));
        }
        assert(!clean.some(r=>r.restore?.patches?.some(p=>p.key==="hp")),"Old HP restoration fired in the new bout");
      }
      assert.equal(p.url(),here);
      assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
      if(village||konoha||jian||forest){
        const journey=forest?forestTest.verifySenlinJourney:jian?jianTest.verifyJianchangJourney:konoha?konohaTest.verifyKonohaJourney:verifyVillageJourney;
        await journey({p,live:live2,waitFight,touchOption,until,generation:initialTitleGeneration+1,route:forest||jian||konoha});
        assert.deepEqual(await city(),[["start","city-map","running"],["stop","city-map","running"]]);
        const bgm=jian||forest?"wind-map":"village-map";
        assert.deepEqual((await read()).audio.filter(a=>a[1]===bgm),[["start",bgm,"running"],["stop",bgm,"running"]]);
      }else assert.deepEqual(await city(),[["start","city-map","running"],["stop","city-map","running"],["start","city-map","running"]]);
      secondBattleVerified=true;
    }
  }
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_TITLE_CONFIRM_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:init.scope,defaultEntry,pendingHpCleared:defaultEntry,moveListVerified:true,mode:40,sameCanvas:true,sameURL:true,touchGameTitle:true,
    noPreservedPausedScene:true,yesReturned:true,titleGeneration:title.title.generation,selectorGeneration:newSelect.select.generation,
    villageVerified:village&&secondBattleVerified,missingVillageRejected:missingVillage,...(konoha?{konoha,missingKonoha,secondMap}:{}),...(jian?{jian,missingJian,secondMap}:{}),...(forest?{forest,missingForest,secondMap}:{}),cityStarts:secondBattleVerified&&!village&&!konoha&&!jian&&!forest?2:1,cityStops:1,secondBattleVerified}));
}finally{await b.close();}
