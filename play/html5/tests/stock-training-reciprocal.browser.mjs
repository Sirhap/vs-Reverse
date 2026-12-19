// Original noncold title → Mode40, with real reciprocal landscape-touch combat.
// This starts on the acknowledged title, not original cold Logo/UPDATE.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","training-fight");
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
      if(a.sampleRate===44100&&a.numberOfChannels===1&&a.length===8064)return "stock-j-swing-58-or-73";
      if(a.sampleRate===22050&&a.numberOfChannels===1){
        return ({37216:"opener",6341:"focus",13750:"confirm",16128:"naruto-j-hit-3"})[a.length]??null;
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
  const control=await p.locator('#local-duel-controls [data-key="KeyJ"]').boundingBox();
  assert(control?.height>0,"Touch control absent from actual Training fight");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:11,
    x:Math.round(control.x+control.width/2),y:Math.round(control.y+control.height/2)}]});
  const entry=await waitFight(r=>r&&r.p1.admitted===127,"Physical J did not enter original attack");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const hit=await waitFight(r=>r&&r.p2.hp===960,"Actual original Ichigo J did not damage target");
  const restored=await waitFight(r=>r&&r.p2.hp===1000&&r.p1.hp===1000,"Source Training did not restore HP in same bout");
  assert.deepEqual([restored.last.p1.qi,restored.last.p2.qi],[300,300]);
  const trace=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
  const hitRow=trace.find(r=>r.contacts?.some(c=>c.attacker==="p1"&&c.target==="p2"&&[131,132].includes(c.sourceFrame)&&
    c.hpBefore===1000&&c.hpAfter===960));
  assert(hitRow,"Expected genuine source overlap contact, not a synthetic damage patch");
  const reset=trace.find(r=>r.restore?.patches?.some(p=>p.seat==="p2"&&p.key==="hp"&&p.before===960&&p.after===1000)||
    r.restoration?.patches?.some(p=>p.seat==="p2"&&p.key==="hp"&&p.before===960&&p.after===1000));
  assert(reset,"No actual Training HP recovery patch");
  {
    const from=trace.findIndex(r=>r===hitRow),to=trace.findIndex(r=>r===reset);
    assert(to>from+1);
    const hurtEnd=trace.slice(from,to).findLastIndex(r=>[21,22].includes(r.p2.actionState));
    assert(hurtEnd>=0);
    assert.equal(trace.slice(from+hurtEnd+1,to+1).filter(r=>r.worldRan??!r.heldByFreeze).length,60);
  }
  const down=async(key,id)=>{
    const rect=await p.locator(`#local-duel-controls [data-key="${key}"]`).boundingBox();
    assert(rect?.height>0,`${key} touch button absent`);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id,x:Math.round(rect.x+rect.width/2),y:Math.round(rect.y+rect.height/2),
    }]});
  };
  const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  const calm=await waitFight(r=>r?.p1.actionState===0&&r.p2.actionState===0&&!r.p1.j&&!r.p2.j,
    "Both seats did not settle after original unblock");
  const startTick=calm.last.tick;
  const takeoffX=calm.last.p1.x;
  await down("Numpad2",12);
  await waitFight(r=>r?.tick>startTick&&r.p2.k&&r.p2.actionState===14,"Touch P2 K not admitted");
  await up();
  const airborne=await waitFight(r=>r?.tick>startTick&&r.p2.y<568&&!r.p1.k,"Authentic P2 jump did not displace");
  assert.equal(airborne.last.p1.x,takeoffX);
  await waitFight(r=>r?.tick>airborne.last.tick&&r.p2.y===570&&r.p2.actionState===0&&!r.p2.k,
    "P2 did not land and recover from the admitted touch jump");
  const safe=r=>gap(r)>=25&&gap(r)<=38&&r.p1.facing===1&&r.p2.facing===-1;
  for(let i=0;i<12&&!safe((await training()).last);i++){
    await down(gap((await training()).last)<25?"ArrowRight":"ArrowLeft",20+i);
    await p.clock.runFor(35);await up();await p.clock.runFor(58);
  }
  const beforeCounter=(await training()).last;
  assert(safe(beforeCounter),`Independent P2 adjustment failed: ${gap(beforeCounter)}`);
  const narutoSounds=(a)=>a.filter(([op,name])=>op==="start"&&["stock-j-swing-58-or-73","naruto-j-hit-3"].includes(name));
  // Symbols #58/#73 decode to identical signed PCM. Isolate the #58
  // playback by its new P2-only attack owner, not by bytes alone.
  const beforeCounterAudio=narutoSounds((await read()).audio);
  assert.deepEqual(beforeCounterAudio,[["start","stock-j-swing-58-or-73","running"]]);
  await down("Numpad1",40);
  const counterEntry=await waitFight(r=>r?.tick>beforeCounter.tick&&r.p2.admitted===128&&r.p2.j&&!r.p1.j,
    "Physical P2 J did not enter its own original attack");
  await up();
  const counter=await waitFight(r=>r?.tick>=counterEntry.last.tick&&r.p1.hp===980&&r.p2.hp===1000,
    "Actual original Naruto J did not remove 20 HP");
  const shot=process.env.BVN_TRAINING_RECIPROCAL_SHOT?await p.screenshot():null;
  const counterRestored=await waitFight(r=>r?.tick>counter.last.tick&&r.p1.hp===1000&&r.p2.hp===1000,
    "Reciprocal hit did not recover on the same Training bout");
  const afterCounter=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
  const reciprocal=afterCounter.filter(r=>r.tick>=counterEntry.last.tick)
    .flatMap(r=>r.contacts??[]);
  assert.equal(reciprocal.length,1);
  const reciprocalHit=reciprocal[0];
  assert.deepEqual([reciprocalHit.attacker,reciprocalHit.target,reciprocalHit.hpBefore,reciprocalHit.hpAfter],["p2","p1",1000,980]);
  assert([132,133].includes(reciprocalHit.sourceFrame));
  assert(afterCounter.filter(r=>r.tick>startTick).every(r=>!r.p1.j&&!r.p1.k&&r.p1.admitted==null));
  assert.deepEqual(narutoSounds((await read()).audio).slice(beforeCounterAudio.length),[
    ["start","stock-j-swing-58-or-73","running"],["start","naruto-j-hit-3","running"],
  ]);
  assert.equal(counterRestored.hud?.timer,"infinity");
  if(shot)await writeFile(process.env.BVN_TRAINING_RECIPROCAL_SHOT,shot,{flag:"wx"});
  assert(trace.every(r=>!r.movie&&!r.cpu&&!r.roundOpening&&!r.result));
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({scope:init.scope,mode:40,sameCanvas:true,bothSeatsMoved:true,actualTouchAttack:true,
    initialQi:300,trainingTime:"infinity",realHit:hitRow.contacts[0].sourceFrame,damage:40,restoredHp:1000,
    noCpuOrIntro:true,restorationPatchObserved:Boolean(reset),p2TouchJump:true,p2AirborneWitnessY:airborne.last.p2.y,
    p2ContactFrame:reciprocalHit.sourceFrame,p2Damage:20,p2Sounds:[58,3]}));
}finally{await b.close();}
