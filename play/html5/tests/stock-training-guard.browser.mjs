// Verified noncold title and actual source Mode40 selection; no combat admission.
// This starts on the acknowledged title, not original cold Logo/UPDATE.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const home=process.env.BVN_DEFAULT_ENTRY==="1";
if(home)assert(!url.search&&!url.hash);
else{
url.searchParams.set("mode","training-fight");
url.searchParams.set("training-guard","original");
url.searchParams.set("touch-menu","original");
}
const viewport=process.env.BVN_TRAINING_GUARD_PORTRAIT==="1"?{width:390,height:844}:{width:844,height:390};
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const c=await b.newContext({viewport,isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  await c.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  const p=await c.newPage(), errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(()=>{
    const voices=[],proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop;
    const name=n=>{
      const a=n.buffer;if(!a)return null;
      if(a.sampleRate===11025&&a.numberOfChannels===1&&a.length===9216)return "break";
      if(n.loop&&a.sampleRate===16000&&a.numberOfChannels===2){
        if(a.length===893952)return "op";
        if(a.length===929088)return "select";
        if(a.length===991872)return "loading";
        if(a.length===479808)return "city-map";
      }
      if(a.sampleRate===22050&&a.numberOfChannels===1){
        return ({37216:"opener",6341:"focus",13750:"confirm",13824:"guard"})[a.length]??null;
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
    for(let i=0;i<(home?800:400);i++){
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
  if(home){
    const boot=await until(w=>w.title?.boot?.button&&Math.abs(w.title.boot.panelY-100)<.01&&w.title.rootFrame===50,"Default UPDATE");
    const button=boot.title.boot.button;
    await tap(button.x+(button.width??button.w)/2,button.y+(button.height??button.h)/2,20);
    idle=await until(w=>w.title?.titleInput&&w.title.rootFrame===50&&w.title.boot?.phase!==boot.title.boot.phase,"Original title unlocked");
    assert.equal(idle.ready,"native-html5");assert(!idle.select&&!idle.battle);
  }else{
    const start=await until(w=>w.title,"Original title did not build");
    assert.equal(start.ready,"native-html5");
    assert(!start.title.titleInput&&!start.select&&!start.battle);
    assert.deepEqual(start.audio,[]);
    assert(await p.locator("[data-round-start]").isHidden(),"Artificial second entry button exists");
    await tap(390,300,1);
    assert.equal((await read()).title.phase,"title","Early title gesture skipped standby");
    assert(!(await read()).audio.some(a=>a[1]==="opener"));
    idle=await until(w=>w.title.titleInput&&w.title.rootFrame===50&&w.title.drawn?.stage==="title-hold","F50 authored title hold missing");
  }
  assert(idle.title.rows.length===0&&!idle.select);
  const titleShot=process.env.BVN_TITLE_WAIT_SCREENSHOT?await p.screenshot():null;
  await tap(390,300,2);
  const opening=(await read()).title;
  assert.equal(opening.phase,"menu-opening");
  assert.equal(opening.rootFrame,65);
  const open=await until(w=>w.title.menuInput&&w.title.rootFrame===75&&w.title.drawn?.stage==="menu-hold","Original menu never became active");
  assert.deepEqual(open.audio.filter(a=>["op","opener"].includes(a[1])).slice(0,2),[["start","op","running"],["start","opener","running"]]);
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
  if(home){
    assert(init.hud.energy);assert(await p.locator('#local-duel-controls [data-key="KeyO"]').isVisible());
    assert(await p.locator('#local-duel-controls [data-key="KeyU"]').isVisible());
  }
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
  assert.deepEqual([pre.last.p1.hp,pre.last.p2.hp,pre.last.p1.energy,pre.last.p2.energy],[1000,1000,100,100]);
  const directionCase=process.env.BVN_GUARD_DIRECTION;
  if(process.env.BVN_TRAINING_BREAK==="1"){
    const {verifyGuardBreak}=await import("./helpers/verify-guard-break.mjs");
    await verifyGuardBreak(p,waitFight);
    assert.deepEqual(errors,[]);
  }else if(directionCase){
    const {verifyGuardDirection}=await import("./helpers/verify-guard-direction.mjs");
    await verifyGuardDirection(p,waitFight,directionCase);
    assert.deepEqual(errors,[]);
  }else{
  const dual=process.env.BVN_TRAINING_GUARD_DUAL==="1";
  const target=await p.locator('#local-duel-controls [data-key="ArrowDown"]').boundingBox();
  assert(target?.height>0);
  const guardPoint={id:21,x:Math.round(target.x+target.width/2),y:Math.round(target.y+target.height/2)};
  const touch=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
  if(dual)await touch("touchStart",[guardPoint]);else await p.keyboard.down("ArrowDown");
  const guard=await waitFight(r=>r?.p2.down&&r.p2.guarding&&r.p2.frame===1018,
    "Trusted held P2 ArrowDown did not establish signed original F1018");
  const control=await p.locator('#local-duel-controls [data-key="KeyJ"]').boundingBox();
  assert(control?.height>0,"Actual Training touch J missing");
  const jPoint={id:11,x:Math.round(control.x+control.width/2),y:Math.round(control.y+control.height/2)};
  const jDown=(withGuard=false)=>touch("touchStart",withGuard?[guardPoint,jPoint]:[jPoint]);
  const jUp=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await jDown(dual);
  await waitFight(r=>r?.p1.admitted===127&&r.p2.down&&r.p2.guarding,"Independent P1 touch not admitted during block");
  if(!dual)await jUp();
  const blocked=await waitFight(r=>r?.p2.hp===998&&r.contacts?.some(c=>c.target==="p2"&&c.kind==="block"),
    "Original front guard did not block genuine Ichigo J");
  const r=blocked.last,block=r.contacts.find(c=>c.kind==="block");
  assert([131,132].includes(block.sourceFrame));
  assert.deepEqual([r.p1.hp,r.p2.hp,r.p2.energy,block.hpBefore,block.hpAfter],[1000,998,92,1000,998]);
  assert(r.p2.down&&r.p2.guarding&&r.p2.energyCooldown>0);
  assert(block.hitRect.width>0&&block.hitRect.height>0);
  assert(guard.last.tick<r.tick);
  assert(blocked.hud?.energy,"Original energy gauge paint missing");
  const calls=(await read()).audio.filter(v=>v[1]==="guard");
  assert.deepEqual(calls,[["start","guard","running"]]);
  const shot=process.env.BVN_TRAINING_GUARD_SHOT?await p.screenshot():null;
  if(dual)await jUp();else await p.keyboard.up("ArrowDown");
  await waitFight(v=>v&&!v.p2.down&&v.p2.frame===1021,"Natural source guard release F1021 did not run");
  const recovered=await waitFight(v=>v&&!v.p2.down&&!v.p2.guarding&&v.p2.frame===1&&v.p1.frame===1,
    "Guarded fighters did not settle naturally after release");
  if(gap(recovered.last)>46){
    await p.keyboard.down("d");
    await waitFight(v=>v&&gap(v)<=43,"P1 could not genuinely reapproach");
    await p.keyboard.up("d");
    await p.clock.runFor(52);
  }
  const beforeSecond=await training();
  assert(!beforeSecond.last.p2.guarding);
  await jDown();
  await waitFight(v=>v&&v.tick>beforeSecond.last.tick&&v.p1.admitted===127,"Fresh independent J did not admit after release");
  await jUp();
  const hit=await waitFight(v=>v?.contacts?.some(c=>c.target==="p2"&&c.kind==="hit"&&c.hpBefore-c.hpAfter===40),
    "Unblocked re-hit did not cause actual 40 damage");
  const red=hit.last.contacts.find(c=>c.target==="p2"&&c.kind==="hit");
  assert.equal(hit.last.p2.hp,red.hpAfter);
  assert([131,132].includes(red.sourceFrame));
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_TRAINING_GUARD_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:init.scope,mode:40,defaultEntry:home,viewport,sameCanvas:true,
    defenseInput:dual?"Chromium simulated touch P2 ArrowDown":"trusted keyboard P2 ArrowDown",attackInput:"Chromium simulated touch P1 J",
    guardFrame:1018,sourceFrame:block.sourceFrame,chip:2,staminaAfter:92,releaseFrame:1021,unblockedDamage:40}));
  }
}finally{await b.close();}
