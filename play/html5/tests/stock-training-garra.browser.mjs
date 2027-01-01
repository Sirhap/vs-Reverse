// Verified noncold title and actual source Mode40 selection; no combat admission.
// This starts on the acknowledged title, not original cold Logo/UPDATE.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {setTimeout as sleep} from "node:timers/promises";
import {writeFile} from "node:fs/promises";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const defaultEntry=process.env.BVN_DEFAULT_ENTRY==="1";
const assistHud=defaultEntry||process.env.BVN_TRAINING_FZ==="1";
if(defaultEntry)assert(!url.search&&!url.hash,"CAT-A must use the real default entry");
else{
  url.searchParams.set("mode","training-fight");
  url.searchParams.set("training-garra","original");
  if(assistHud)url.searchParams.set("training-fz","original");
  url.searchParams.set("touch-menu","original");
}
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
    assert(idle.audio.some(a=>a[0]==="start"&&a[1]==="op"),"Cold entry starts title BGM");
  }else{
    const start=await until(w=>w.title,"Original title did not build");
    assert.equal(start.ready,"native-html5");assert(!start.title.titleInput&&!start.select&&!start.battle);
    assert.deepEqual(start.audio,[]);
    await tap(390,300,1);assert.equal((await read()).title.phase,"title","Early title gesture skipped standby");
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
  const pre=await waitFight(r=>r?.garra&&r.p2.fzqi===100&&r.p1.frame===1&&r.p2.frame===1&&r.p1.y===570&&r.p2.y===570,
    "Signed P2 Garra and original full assist gauge not ready");
  const before=pre.last;
  assert.deepEqual([before.p1.x,before.p1.y,before.p2.x,before.p2.y],[374.1,570,637.1,570]);
  const button=await p.locator('#local-duel-controls [data-key="Numpad6"]').boundingBox();
  assert(button?.height>0,"Actual P2 assist fingertip control missing");
  const konControl=p.locator('#local-duel-controls [data-key="KeyO"]');
  if(defaultEntry)assert(await konControl.isVisible(),"default dual assistant Kon must remain visible");
  else assert(await konControl.isHidden());
  const ev=(r,type)=>r?.garra?.events?.find(e=>e.type===type);
  const child=r=>r.garra?.child??r.garra?.attacker??r.garra?.detached;
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{
    id:11,x:Math.round(button.x+button.width/2),y:Math.round(button.y+button.height/2),
  }]});
  const entered=await waitFight(r=>ev(r,"garra-summon")||ev(r,"garra-portal")?.phase==="enter",
    "Real P2 assist did not admit Garra");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  assert.equal(ev(entered.last,"garra-summon")?.owner,"p2");
  assert([0,.2].includes(entered.last.p2.fzqi));
  const frozen=await waitFight(r=>r?.garra?.frame===16,"Original F16 cinematic absent");
  assert.equal(frozen.last.garra.mapHidden,true);
  const back=await waitFight(r=>r?.garra?.frame===38,"Original Garra F38 map restore absent");
  assert.equal(back.last.garra.mapHidden,false);
  const spawned=await waitFight(r=>ev(r,"garra-detach"),"Original F44 independent child not spawned");
  const detach=ev(spawned.last,"garra-detach");
  assert.deepEqual([detach.frame,detach.symbolId,detach.ownerId,detach.x,detach.y],[44,50,"p2",374.1,480.85]);
  assert.deepEqual([child(spawned.last)?.frame,child(spawned.last)?.x,child(spawned.last)?.y],[2,detach.x,detach.y]);
  const hit=await waitFight(r=>r?.p1.hp===950&&r.contacts?.some(c=>c.attacker==="garra"&&c.sourceFrame===7),
    "Detached child did not make one actual original F7 contact");
  const contact=hit.last.contacts.find(c=>c.attacker==="garra");
  assert.deepEqual([contact.sourceFrame,contact.hitType,contact.hpBefore,contact.hpAfter,contact.freeze],[7,5,1000,950,24]);
  assert(contact.hitRect.width>0&&contact.hitRect.height>0);
  assert.equal(hit.last.p2.hp,1000);
  if(assistHud){
    assert.equal(hit.hud.assists[0].fzqi,100);
    assert(hit.hud.assists[1].fzqi>0&&hit.hud.assists[1].fzqi<100);
    assert.equal(hit.hud.assists[1].readyVisible,false);
    const canvasAlpha=await p.evaluate(()=>{
      const ctx=document.querySelector("#duel").getContext("2d");
      return [ctx.getImageData(55,550,1,1).data[3],ctx.getImageData(742,550,1,1).data[3]];
    });
    assert.deepEqual(canvasAlpha,[255,255]);
  }
  const shot=process.env.BVN_TRAINING_GARRA_SHOT?await p.screenshot():null;
  await waitFight(r=>child(r)?.frame===30&&child(r)?.visible===false,"Detached child did not remove at own F30");
  await waitFight(r=>ev(r,"garra-remove")?.frame===84||r?.garra?.frame===84&&!r.garra.visible,
    "Independent Garra actor did not remove at F84");
  await waitFight(r=>r?.p2.fzqi===100&&r.tick>entered.last.tick,"Original P2 assistance gauge failed to refill");
  if(assistHud){
    const visible=await waitFight((_,e)=>e.hud?.assists?.[1]?.fzqi===100&&e.hud.assists[1].readyVisible,
      "Original P2 assistance gauge did not render its recovered value/READY");
    assert.equal(visible.hud.assists[0].fzqi,100);
  }
  const trace=await p.evaluate(()=>window.bvnStockTrainingFightEvidence.rows);
  const from=trace.findIndex(r=>r.tick===entered.last.tick);
  const refill=trace.findIndex((r,i)=>i>from&&(r.restore??r.restoration)?.patches?.some(p=>
    p.seat==="p2"&&p.key==="fzqi"&&p.after===100));
  assert(from>=0&&refill>from);
  assert.equal(trace.slice(from+1,refill+1).filter(r=>r.worldRan).length,120);
  assert(trace.slice(from,refill+1).every(r=>r.p1.fzqi===100));
  assert(trace.slice(from,refill+1).some(r=>!r.worldRan));
  assert.equal(trace.flatMap(r=>r.contacts??[]).filter(c=>c.attacker==="garra").length,1);
  const spent=trace.filter(r=>ev(r,"garra-summon"));
  assert.equal(spent.length,1);
  const cues=(await read()).audio.filter(a=>a[0]==="start"&&a[1].startsWith("garra-"));
  assert.deepEqual(cues,[10,8,27,53,6,10].map(id=>["start","garra-"+id,"running"]));
  assert.deepEqual(errors,[]);
  if(shot)await writeFile(process.env.BVN_TRAINING_GARRA_SHOT,shot,{flag:"wx"});
  console.log(JSON.stringify({scope:init.scope,mode:40,defaultEntry,physicalP2Touch:true,cinematic:[16,38],
    detach:[44,detach.x,detach.y],childHit:7,targetHp:950,childRemoval:30,rootRemoval:84,assistRestoreCallbacks:120,assistHud}));
}finally{await b.close();}
