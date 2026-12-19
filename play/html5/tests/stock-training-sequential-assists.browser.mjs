// Verified noncold title and actual source Mode40 selection; no combat admission.
// This starts on the acknowledged title, not original cold Logo/UPDATE.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","training-fight");
url.searchParams.set("training-assists","sequential");
url.searchParams.set("training-fz","original");
const assistHud=process.env.BVN_TRAINING_FZ==="1";
if(assistHud)url.searchParams.set("training-fz","original");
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
      if(a.numberOfChannels===1){
        const garra={"22050:8992":"garra-10","11025:13248":"garra-8","22050:11520":"garra-27",
          "11025:4130":"garra-53","11025:9216":"garra-6"};
        if(garra[a.sampleRate+":"+a.length])return garra[a.sampleRate+":"+a.length];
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
  if(assistHud){
    assert.deepEqual(init.hud.assists.map(a=>[a.id,a.fzqi,a.readyVisible]),[["kon",100,true],["garra",100,true]]);
    assert(!init.hud.omitted.includes("assists"));
  }
  assert.equal(init.mapMusic,"city");
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  assert(await p.locator("[data-round-start]").isHidden(),"Unexpected synthetic battle Start control");
  const audioAtEntry=(await read()).audio;
  assert.deepEqual(audioAtEntry.filter(a=>["op","select","loading","city-map"].includes(a[1])),
    [["start","op","running"],["stop","op","running"],["start","select","running"],["stop","select","running"],
      ["start","loading","running"],["stop","loading","running"],["start","city-map","running"]]);
  const pre=await waitFight(r=>r?.garra&&r?.kon&&r.p2.fzqi===100&&r.p1.fzqi===100&&r.p1.frame===1&&r.p2.frame===1&&r.p1.y===570&&r.p2.y===570,
    "Experimental both-assist ports were not armed on actual Training");
  const before=pre.last;
  assert.deepEqual([before.p1.x,before.p1.y,before.p2.x,before.p2.y],[374.1,570,637.1,570]);
  assert.deepEqual([before.assistAdmission.policy,before.assistAdmission.availability],["sequential-drained-experiment",[1,2]]);
  const ev=(r,kind,type)=>r?.[kind]?.events?.find(e=>e.type===type);
  const control=async key=>{
    const rect=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();
    assert(rect?.height>0,"Missing actual assist control "+key);
    return rect;
  };
  const down=async(key,id)=>{
    const q=await control(key);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
      id,x:Math.round(q.x+q.width/2),y:Math.round(q.y+q.height/2),
    }]});
  };
  const release=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await down("Numpad6",11);
  const entered=await waitFight(r=>ev(r,"garra","garra-summon"),"Actual P2 Garra touch did not enter");
  await release();
  assert.equal(entered.last.assistAdmission.reservationSeat,2);
  assert.equal(ev(entered.last,"garra","garra-summon").owner,"p2");
  await down("KeyO",12);
  const denied=await waitFight(r=>r?.tick>entered.last.tick&&r.assistAdmission.deniedSeats?.includes(1),
    "Physical P1 request during owned P2 activity was not explicitly denied");
  assert.equal(denied.last.p1.fzqi,100);
  assert(!ev(denied.last,"kon","kon-portal"));
  await release();
  const garraHit=await waitFight(r=>r?.p1.hp===950&&r.contacts?.some(c=>c.attacker==="garra"&&c.sourceFrame===7),
    "Actual standalone P2 assist did not do source F7 −50");
  assert.equal(garraHit.last.p2.hp,1000);
  const drained=await waitFight(r=>r?.tick>garraHit.last.tick&&r.assistAdmission.reservationSeat==null&&
    r.p1.frame===1&&r.p2.frame===1&&r.p1.actionState===0&&r.p2.actionState===0,
    "Garra did not fully drain and return actual actors to ordinary stance");
  assert.equal(drained.last.p1.fzqi,100);
  assert(Math.abs(drained.last.p1.x-before.p1.x)<1e-6,"P1 planted source position changed horizontally");
  const initialTrace=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
  assert(!initialTrace.some(r=>ev(r,"kon","kon-portal")),"Rejected Kon request later replayed automatically");
  const gap=r=>r.p2.x-r.p1.x;
  await p.keyboard.down("ArrowLeft");
  await waitFight(r=>r&&r.p2.left&&gap(r)<=103+1e-6,"Actual P2 did not approach source Kon spacing");
  await p.keyboard.up("ArrowLeft");
  const at=await waitFight(r=>r&&Math.abs(gap(r)-99)<1e-6&&!r.p2.left&&r.p2.frame===1&&r.p1.frame===1,
    "Real P2 release did not settle gap 99");
  assert(at.last.tick>drained.last.tick);
  assert.equal(at.last.p2.hp,1000);
  const p1HpBeforeKon=at.last.p1.hp;
  await down("KeyO",13);
  const summoned=await waitFight(r=>r?.tick>at.last.tick&&ev(r,"kon","kon-portal")&&r.p1.fzqi<=.2+1e-6,
    "Fresh actual P1 O after genuine drain did not summon Kon");
  await release();
  assert.equal(summoned.last.assistAdmission.reservationSeat,1);
  const hit=await waitFight(r=>r?.contacts?.some(c=>c.attacker==="kon"&&c.sourceFrame===63)&&r.p2.hp===990,
    "Second sequential assistance did not hit on original F63");
  assert([950,1000].includes(p1HpBeforeKon));
  assert(hit.last.p1.hp===p1HpBeforeKon||p1HpBeforeKon===950&&hit.last.p1.hp===1000);
  assert(hit.last.contacts.every(c=>c.target!=="p1"));
  const shot=process.env.BVN_TRAINING_SEQUENTIAL_ASSISTS_SHOT?await p.screenshot():null;
  const atHitTrace=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
  const both=await waitFight(r=>r?.tick>hit.last.tick&&r.p1.fzqi===100&&r.p2.fzqi===100&&
    r.assistAdmission.reservationSeat==null,"Both used assistance gauges did not restore/drain");
  const latestTrace=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
  const trace=[...new Map([...initialTrace,...atHitTrace,...latestTrace].map(r=>[r.tick,r])).values()];
  const contacts=trace.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="garra"||c.attacker==="kon");
  assert.deepEqual(contacts.map(c=>[c.attacker,c.sourceFrame,c.hpBefore,c.hpAfter]),[
    ["garra",7,1000,950],["kon",63,1000,990]]);
  const patches=trace.flatMap(r=>(r.restore??r.restoration)?.patches??[]).filter(p=>p.key==="fzqi"&&p.after===100);
  assert(patches.some(p=>p.seat==="p1")&&patches.some(p=>p.seat==="p2"));
  if(p1HpBeforeKon===950&&hit.last.p1.hp===1000)assert(trace.some(r=>r.tick>at.last.tick&&r.tick<=hit.last.tick&&
    r.restore.patches.some(p=>p.seat==="p1"&&p.key==="hp"&&p.before===950&&p.after===1000)));
  assert(both.last.tick>summoned.last.tick&&summoned.last.tick>garraHit.last.tick);
  assert.equal(await p.evaluate(()=>window.__trainingCanvas===document.querySelector("#duel")),true);
  assert.deepEqual((await read()).audio.filter(a=>a[1]==="city-map"),[["start","city-map","running"]]);
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_TRAINING_SEQUENTIAL_ASSISTS_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:init.scope,policy:"sequential-drained-experiment",mode:40,sameCanvas:true,
    garraContact:7,konContact:63,rejectedP1WhileP2Busy:true,noReplay:true,bothAssistsRefilled:true,
    originalOverlapClaim:false,cityStarts:1}));
}finally{await b.close();}
