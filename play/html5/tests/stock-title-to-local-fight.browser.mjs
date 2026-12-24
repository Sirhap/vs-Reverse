// Trusted Chromium touch-to-Mode21 with independent original keyboard seats.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
const home=process.env.BVN_MODE21_HOME==="1";
if(home){assert(!url.search&&!url.hash);}else{
  url.searchParams.set("mode","cpu-cold");
  url.searchParams.set("touch-menu","original");
}
const naruto=process.env.BVN_NARUTO_ENTRY==="1",badNaruto=naruto&&process.env.BVN_NARUTO_BAD==="1";
if(naruto)assert(home);
const multiRun=process.env.BVN_LOCAL_MULTI==="1";
const garraRun=process.env.BVN_LOCAL_GARRA==="1",missing=process.env.BVN_GARRA_MISSING;
const required={actor:"garra-assist/actor.png",child:"garra-assist/attacker.png",audio:"garra-audio/garra-root-43.wav",hit:"garra-hit-audio/garra-type5-hit.wav"};
if(garraRun||missing||multiRun)assert(home&&!process.env.BVN_MODE21_KEY_CONFIG&&!process.env.BVN_MODE21_RANDOM);
if(missing)assert(Object.hasOwn(required,missing));
if(naruto)assert(!garraRun&&!missing&&!multiRun);
const keyed=process.env.BVN_MODE21_KEY_CONFIG==="1"?await import("./helpers/mode21-key-config.mjs"):null;
const randomPair=process.env.BVN_MODE21_RANDOM==="1"?await import("./helpers/mode21-random-seats.mjs"):null;
if(randomPair)assert(home&&!keyed,"Exercise genuine factory twin cursors on the default homepage");
const randomLocks=[];
const stage=label=>{if(process.env.BVN_TRACE_STAGE)console.error(label);};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
async function run(){
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  await context.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  if(badNaruto)await context.route("**/assets/jump/naruto.png*",r=>r.abort());
  let blocked=0;
  if(missing)await context.route("**/assets/"+required[missing],r=>{blocked++;return r.abort();});
  const p=await context.newPage();
  const portraitRequests=[];p.on("response",r=>{if(r.url().includes("/battle-hud/portrait-naruto.png")&&r.ok())portraitRequests.push(r.url());});
  if(garraRun||missing||multiRun)await p.addInitScript(()=>{
    const cells=[],cues=[],draw=CanvasRenderingContext2D.prototype.drawImage,start=AudioBufferSourceNode.prototype.start;
    CanvasRenderingContext2D.prototype.drawImage=function(image,...a){
      const result=Reflect.apply(draw,this,[image,...a]);
      if(this.canvas.id==="duel"&&a.length===8&&((image.width===62&&image.height===1513)||(image.width===108&&image.height===802)||(image.width===187&&image.height===1989))){
        const id=[image.width,...a.slice(0,4)].join("/");
        if(!cells.includes(id))cells.push(id);
      }
      return result;
    };
    AudioBufferSourceNode.prototype.start=function(...a){
      const b=this.buffer,id=b?.numberOfChannels===1?({"22050:8992":10,"11025:13248":8,"22050:11520":27,"11025:4130":53,"11025:9216":6,"22050:35210":62,"22050:17952":37})[b.sampleRate+":"+b.length]:null;
      if(id)cues.push([id,this.context.state]);return Reflect.apply(start,this,a);
    };
    Object.defineProperty(window,"__garraProof",{get:()=>({cells:[...cells],cues:cues.slice()})});
  });
  const errors=[];p.on("pageerror",e=>errors.push(e.message));
  const fake=Date.UTC(2026,0,1);
  await p.clock.install({time:fake});await p.clock.pauseAt(fake+1000);
  if(keyed)await keyed.configureMode21Keys({p,coldUrl:url});
  assert((await p.goto(url.href)).ok());
  const cdp=await context.newCDPSession(p);
  const tap=async(x,y,id)=>{
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:Math.round(x),y:Math.round(y),id}]});
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  };
  const pick=async(x,y,id)=>{
    const r=await p.locator("#duel").boundingBox();
    assert(r?.height>0);
    return tap(r.x+r.width*x/800,r.y+r.height*y/600,id);
  };
  const titleUntil=async(fn,label)=>{
    for(let i=0;i<900;i++){
      const t=await p.evaluate(()=>window.bvnStockTitleEvidence);
      if(t&&fn(t))return t;
      await p.clock.runFor(12);await new Promise(resolve=>setTimeout(resolve,6));
    }
    throw new Error(label);
  };
  const update=await titleUntil(t=>t.boot?.button&&Math.abs(t.boot.panelY-100)<.01,"No UPDATE");
  const ack=update.boot.button;
  await pick(ack.x+(ack.width??ack.w)/2,ack.y+(ack.height??ack.h)/2,20);
  await titleUntil(t=>t.titleInput&&t.rootFrame===50,"No acknowledged title F50");
  await pick(400,300,21);
  await titleUntil(t=>t.menuInput&&t.rootFrame===75,"No accessible parent menu");
  const menuRow=async(key,id)=>{
    const t=await titleUntil(t=>t.rows.some(r=>r.key===key),"Missing menu row "+key);
    const r=t.rows.find(r=>r.key===key);
    await pick(r.x+r.width/2,r.y+r.height/2,id);
  };
  await p.evaluate(()=>Object.defineProperty(window,"__bvnMode21SameDocument",{value:true}));
  await menuRow("single",22);await p.clock.runFor(230);
  await menuRow("people",23);
  await titleUntil(t=>t.section==="single"&&t.phase==="ready"&&
    (t.focus===1||t.focus==="people"),"First 2P tap did not only focus");
  await p.clock.runFor(210);
  assert.equal(await p.evaluate(()=>window.bvnCharacterSelectEvidence??null),null);
  if(keyed)await p.keyboard.down("h");
  await menuRow("people",24);
  await titleUntil(t=>t.phase==="confirm","2P did not enter original confirmation animation");
  await p.clock.runFor(750);
  assert.equal(await p.evaluate(()=>window.bvnCharacterSelectEvidence??null),null,"Mode21 opened before the source confirmation delay");
  const board=()=>p.evaluate(()=>window.bvnCharacterSelectEvidence);
  const boardUntil=async(fn,label,tries=300)=>{
    for(let i=0;i<tries;i++){
      const r=await board();if(r&&fn(r))return r;
      if(errors.length)throw new Error(errors.join("; "));
      await p.clock.runFor(12);await new Promise(resolve=>setTimeout(resolve,6));
    }
    throw new Error(label+" "+JSON.stringify(await board()));
  };
  if(badNaruto){
    for(let i=0;i<1100&&!(await p.locator("#asset-status").textContent()).includes("双人对战素材未就绪");i++){
      await p.clock.runFor(18);await new Promise(r=>setTimeout(r,6));
    }
    assert.match(await p.locator("#asset-status").textContent(),/双人对战素材未就绪/);
    assert.equal(await board(),undefined);assert.equal(await p.evaluate(()=>window.bvnLocalDuelEvidence??null),null);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({narutoMissingJump:true,selectorRejected:true,buildRejected:true}));
  }else{
  const entry=await boardUntil(r=>r.mode===21,"Missing same-page Mode21");
  assert.equal(entry.inputReady,false);
  assert.equal(await p.evaluate(()=>window.__bvnMode21SameDocument),true);
  assert(await p.locator("[data-round-start]").isHidden());
  stage("selector");
  const initial=await boardUntil(r=>r.verified&&r.inputReady,"Original Mode21 controls never unlocked");
  assert.deepEqual(initial.focus,[0,9]);
  assert.deepEqual(initial.seats.map(seat=>seat.hidden),[false,false]);
  if(keyed)await keyed.checkMode21Selectors({p,board});
  if(home){
    await p.keyboard.down("d");await boardUntil(r=>r.focus[0]===1,"P1 could not browse unavailable fighter");
    await p.keyboard.up("d");await p.clock.runFor(50);await p.keyboard.down("j");
    const bounded=await boardUntil(r=>r.events.some(e=>e.type==="selection-boundary"&&e.id==="rukia"),"Missing real selection boundary");
    assert.equal(bounded.seats[0].frame,null);assert.match(await p.locator("#asset-status").textContent(),/双人对战.*一护/);
    await p.keyboard.up("j");await p.clock.runFor(45);await p.keyboard.down("a");await boardUntil(r=>r.focus[0]===0,"Return to Ichigo");
    await p.keyboard.up("a");await p.clock.runFor(45);
  }
  const hitBeforeSelection=await board();
  assert.deepEqual(hitBeforeSelection.seats.map(s=>s.frame),[null,null]);
  if(randomPair){
    for(const stage of ["fighter","assist"])randomLocks.push(await randomPair.confirmConcurrentRandomPair({p,board,boardUntil,stage}));
  }else{
    await p.keyboard.down("j");
    await boardUntil(r=>r.seats[0].frame===5,"P1 did not confirm Ichigo");
    await p.keyboard.up("j");
    await p.keyboard.down("Numpad1");
    const selected=await boardUntil(r=>r.seats[0].frame===13&&r.seats[1].frame===13,"Both independent fighter selections did not lock");
    assert.deepEqual(selected.seats.map(s=>s.id),["ichigo","naruto"]);
    stage("assist");
    const assist=await boardUntil(r=>r.stage==="assist"&&r.inputReady,"Assist selection never unlocked");
    assert.deepEqual(assist.focus,[0,9]);
    await p.clock.runFor(80);
    assert.equal((await board()).seats[1].frame,null,"Held fighter confirmation inherited into assist");
    await p.keyboard.up("Numpad1");
    await p.keyboard.down("j");
    const kon=await boardUntil(r=>r.seats[0].frame===5,"P1 did not confirm Kon");
    await p.keyboard.up("j");
    assert.equal(kon.seats[0].id,"kon");
    assert.equal(kon.seats[1].frame,null);
    await p.keyboard.down("Numpad1");
    const garra=await boardUntil(r=>r.seats[1].frame===5,"P2 did not confirm Garra");
    await p.keyboard.up("Numpad1");
    assert.equal(garra.seats[1].id,"garra");
  }
  const map=await boardUntil(r=>r.stage==="map"&&r.inputReady,"Original map selection missing");
  assert.deepEqual([map.mode,map.fighters,map.assists,map.mapId],[21,["ichigo","naruto"],["kon","garra"],"random"]);
  await p.keyboard.press("ArrowRight");await p.keyboard.press("Numpad1");
  assert.equal((await board()).mapId,"random","P2 controlled shared map selection");
  const zone=async(z,id)=>pick(z.x+z.width/2,z.y+z.height/2,id);
  await zone(map.mapPaint.hitZones.right,25);
  const mapped=await boardUntil(r=>r.mapId==="xianshi","P1 did not choose Xianshi");
  await zone(mapped.mapPaint.hitZones.center,26);
  stage("loading");
  const loading=await boardUntil(r=>r.stage==="loading","Native loading never appeared");
  assert.deepEqual([loading.mode,loading.loading.completed,loading.selectedMap],[21,0,"xianshi"]);
  stage("loading-hold");
  if(missing){
    const failed=await boardUntil(r=>r.loading?.phase==="failed","Missing Garra package was admitted",1200);
    assert(blocked>0);assert.equal(failed.loading.completed,3);
    assert(failed.events.some(e=>e.type==="load-failed"&&e.job.id==="garra"&&e.job.seat===2));
    await p.clock.runFor(3500);assert.equal(await p.evaluate(()=>window.bvnLocalDuelEvidence??null),null);
    assert.deepEqual(await p.evaluate(()=>window.__garraProof.cues),[]);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({missing,completed:3,admitted:false}));return;
  }
  const ready=await boardUntil(r=>r.loading?.phase==="ready-boundary","Six independent loading jobs did not complete",1100);
  assert.deepEqual(ready.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id]),
    [["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],["map","xianshi"],["fight-bgm",null]]);
  const readBattle=()=>p.evaluate(()=>{
    const b=window.bvnLocalDuelEvidence;
    return b?{scope:b.scope,mode:b.mode,bout:b.bout,clockOrigin:b.clockOrigin,players:b.players,
      cpu:b.cpu,pause:b.pause,returnedToTitle:b.returnedToTitle,rows:b.rows.slice(-1)}:null;
  });
  const waitBattle=async(predicate,label)=>{
    for(let i=0;i<700;i++){
      const e=await readBattle(),r=e?.rows?.at(-1);
      if(r&&predicate(r,e))return {r,e};
      if(errors.length)throw new Error(errors.join("; "));
      await p.clock.runFor(12);await new Promise(resolve=>setTimeout(resolve,6));
    }
    throw new Error(label+" "+JSON.stringify((await readBattle())?.rows?.at(-1)));
  };
  stage("build");
  const intro=await waitBattle((r,e)=>e.mode===21&&r.movie?.id==="ichigo","Missing native Ichigo intro");
  assert.deepEqual([intro.e.scope,intro.e.bout,intro.e.clockOrigin,intro.r.clockTime],
    ["stock-mode21-initial-fight",1,"fresh",60]);
  await waitBattle(r=>r.movie?.id==="naruto","Missing native Naruto intro");
  stage("opening");
  const opening=await waitBattle(r=>r.origin?.opening?.rootFrame===58,"Missing locked F58");
  assert(!opening.r.sourceActionOpen);
  stage("live");
  const live=await waitBattle(r=>r.stage==="active"&&r.sourceActionOpen,"Missing original F88 action gate");
  assert.deepEqual([live.r.p1.hp,live.r.p2.hp,live.r.clockTime],[1000,1000,60]);
  assert.notEqual(live.r.p2HumanInput,false);
  assert.equal(live.e.cpu??null,null,"Unexpected CPU/tape in local duel");
  if(home&&process.env.BVN_MODE21_PAUSE==="1"){
    const pause=()=>p.evaluate(()=>{const e=window.bvnLocalDuelEvidence,r=e.rows.at(-1);return {open:e.pause?.open,menuTick:e.pause?.menuTick,view:e.pause?.paint?.view,world:[r.tick,r.clockTime,r.p1.hp,r.p2.hp,r.p1.x,r.p2.x]};});
    await p.keyboard.down("Escape");await p.clock.runFor(55);await p.keyboard.up("Escape");await p.clock.runFor(70);
    const frozen=await pause();assert(frozen.open&&frozen.view==="pause");await p.clock.runFor(1800);
    const held=await pause();assert.deepEqual(held.world,frozen.world);assert(held.menuTick>frozen.menuTick);
    await p.keyboard.down("Escape");await p.clock.runFor(55);await p.keyboard.up("Escape");await p.clock.runFor(70);
    assert.equal((await pause()).open,false);console.log(JSON.stringify({mode21Pause:true,worldStopped:true,resumed:true}));
  }
  if(naruto){
    assert.deepEqual(live.e.players,[{seat:1,id:"ichigo",input:"human"},{seat:2,id:"naruto",input:"human"}]);
    assert.equal(live.r.p2.id,"naruto");assert(portraitRequests.length>0,"Original Naruto HUD portrait loaded");
    const held=async code=>{
      const b=await p.locator('#local-duel-controls [data-key="'+code+'"]').boundingBox();
      assert(b&&b.width>=38);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:77,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)}]});
    };
    const release=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await held("Numpad2");
    const rising=await waitBattle(r=>r.p2.inAir&&r.p2.y<live.r.p2.y-20&&r.p2.k,"P2 real jump touch");
    await release();
    await waitBattle(r=>!r.p2.inAir&&r.p2.frame===1,"P2 original landing");
    await held("ArrowLeft");
    await waitBattle(r=>r.p2.pose==="walk"&&r.p2.x<live.r.p2.x-24&&r.p2.left,"P2 touch walk");
    await release();await waitBattle(r=>r.p2.frame===1,"P2 touch release");
    await held("Numpad1");
    const slash=await waitBattle(r=>r.p2.pose==="attack"&&r.p2.j,"P2 touch J");
    await release();const settled=await waitBattle(r=>r.p2.frame===1,"P2 returns to idle");
    assert.equal(settled.r.p1.hp,1000,"Far real slash may not damage");
    console.log(JSON.stringify({narutoTouch:true,rising:rising.r.p2.y,slash:slash.r.p2.frame,farHp:settled.r.p1.hp}));
  }
  if(keyed)await keyed.checkOldFightKeys({p,live,readBattle});
  if(multiRun){
    assert(await p.locator('#local-duel-controls [data-key="KeyO"]').isVisible());
    assert(await p.locator('#local-duel-controls [data-key="Numpad6"]').isVisible());
    // Real source gap for both standing contact lanes.
    await p.keyboard.down("ArrowLeft");
    await waitBattle(r=>r.p2.x-r.p1.x<=103,"Move P2 into Kon range");
    await p.keyboard.up("ArrowLeft");
    const positioned=await waitBattle(r=>r.p1.frame===1&&r.p2.frame===1&&Math.abs(r.p2.x-r.p1.x-99)<1e-6,"Settle at source gap99");
    const ev=(r,who,type)=>r[who]?.events?.find(e=>e.type===type);
    const downBoth=async()=>{await p.keyboard.down("o");await p.keyboard.down("Numpad6");};
    const upBoth=async()=>{await p.keyboard.up("o");await p.keyboard.up("Numpad6");};
    await downBoth();
    const born=await waitBattle(r=>ev(r,"kon","kon-summon")&&ev(r,"garra","garra-summon"),"Both full independent gauges must be accepted on one world wall");
    await upBoth();
    assert.equal(born.r.kon.x,positioned.r.p1.x-30);
    assert.equal(born.r.garra.x,positioned.r.p2.x+30);
    assert(born.r.kon.fzqi<=.2&&born.r.garra.fzqi<=.2);
    const konBlack=await waitBattle(r=>r.kon.frame===15&&r.kon.paused,"Kon cinematic");
    assert(konBlack.r.garra.visible&&konBlack.r.garra.frame<16);
    const konHold=await waitBattle(r=>r.kon.frame===22,"Kon effect clock did not advance");
    assert.equal(konHold.r.garra.frame,konBlack.r.garra.frame);
    const garraBlack=await waitBattle(r=>r.garra.frame===16&&r.garra.paused,"Garra must reach own cinematic after Kon thaws");
    assert(garraBlack.r.kon.visible&&!garraBlack.r.kon.paused);
    const garraHold=await waitBattle(r=>r.garra.frame===25,"Garra effect clock did not advance");
    assert.equal(garraHold.r.kon.frame,garraBlack.r.kon.frame);
    const sandHit=await waitBattle(r=>r.contacts.some(c=>c.attacker==="garra"&&c.sourceFrame===7),"Garra must actually hit during shared overlap");
    assert.equal(sandHit.r.p1.hp,950);assert(sandHit.r.kon.visible);
    if(process.env.BVN_MODE21_FIGHT_SCREENSHOT)await writeFile(process.env.BVN_MODE21_FIGHT_SCREENSHOT,await p.screenshot(),{flag:"wx"});
    const konHit=await waitBattle(r=>r.contacts.some(c=>c.attacker==="kon"&&c.sourceFrame===63),"Kon must retain independent contact");
    assert.equal(konHit.r.p2.hp,990);
    await waitBattle(r=>r.kon.buff?.attackRate===1.3,"Kon owner buff must survive the other assist");
    await waitBattle(r=>r.garra.frame===84&&!r.garra.visible&&r.kon.visible,"Garra independently removed before Kon");
    await waitBattle(r=>!r.kon.visible&&!r.garra.visible,"Kon independently returned");
    const {cells,cues}=await p.evaluate(()=>window.__garraProof);
    assert(cells.some(c=>c.startsWith("187/"))&&cells.some(c=>c.startsWith("62/"))&&cells.includes("108/1/296/80/93"));
    assert(cues.some(c=>c[0]===62&&c[1]==="running")&&cues.some(c=>c[0]===27&&c[1]==="running"));
    await p.clock.runFor(19000);await waitBattle(r=>r.kon.fzqi===100&&r.garra.fzqi===100,"Both original gauges recovered");
    // Stagger one actor animation: Garra F16 and Kon F15 then register together.
    await p.keyboard.down("Numpad6");await waitBattle(r=>r.garra.frame===3,"Second Garra F3");await p.keyboard.up("Numpad6");
    await p.keyboard.down("o");await waitBattle(r=>ev(r,"kon","kon-summon"),"Second Kon while Garra active");await p.keyboard.up("o");
    const both=await waitBattle(r=>r.kon.paused&&r.garra.paused,"Both cinematics independently registered");
    assert.deepEqual([both.r.kon.frame,both.r.garra.frame],[15,16]);
    const firstRelease=await waitBattle(r=>!r.kon.paused&&r.garra.paused&&r.kon.frame===30,"First release cannot resume world");
    const held=await waitBattle(r=>r.garra.frame===33,"Remaining Garra cinematic");
    assert.equal(held.r.kon.frame,firstRelease.r.kon.frame);
    await waitBattle(r=>!r.kon.paused&&!r.garra.paused&&r.garra.frame>=38,"Last registration releases world");
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({mode:21,defaultEntry:true,physicalBoth:true,bothSpend:true,konDamage:10,garraDamage:50,independentExit:true,bothCinematicsRegistered:true,firstReleaseStoppedWorld:true,secondReleaseWorldResumed:true,drawnCells:cells.length}));return;
  }
  if(garraRun){
    const button=await p.locator('#local-duel-controls [data-key="Numpad6"]').boundingBox();
    assert(button?.height>0);assert(await p.locator('#local-duel-controls [data-key="KeyO"]').isVisible());
    const ev=(r,type)=>r.garra?.events?.find(e=>e.type===type);
    const press=async()=>{
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{id:31,x:Math.round(button.x+button.width/2),y:Math.round(button.y+button.height/2)}]});
    },release=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await press();
    const summon=await waitBattle(r=>ev(r,"garra-summon"),"P2 touch did not summon");
    await release();
    assert.deepEqual([ev(summon.r,"garra-summon").owner,ev(summon.r,"garra-summon").fzqiBefore,ev(summon.r,"garra-summon").fzqiAfter],["p2",100,0]);
    assert(summon.r.garra.fzqi<=.2);
    await waitBattle(r=>r.garra.frame>=4,"Garra did not advance");
    await p.keyboard.down("Numpad6");
    const denied=await waitBattle(r=>r.garra.frame>=7,"Depleted request stalled actor");
    await p.keyboard.up("Numpad6");
    assert(denied.r.garra.fzqi<100&&!ev(denied.r,"garra-summon"));
    const dark=await waitBattle(r=>r.garra.frame===16,"No source F16");
    assert(dark.r.garra.black);
    const back=await waitBattle(r=>r.garra.frame===38,"No source F38");
    assert(!back.r.garra.black);
    const detached=await waitBattle(r=>ev(r,"garra-detach"),"No detached sand child");
    const d=ev(detached.r,"garra-detach");
    assert.deepEqual([d.frame,d.symbolId,d.ownerId,d.x,d.y],[44,50,"p2",374.1,480.85]);
    const hit=await waitBattle(r=>r.p1.hp===950&&r.contacts.some(c=>c.attacker==="garra"),"No real Garra hit");
    const h=hit.r.contacts.find(c=>c.attacker==="garra");assert.deepEqual([h.sourceFrame,h.hpBefore,h.hpAfter,h.hitType,h.freeze],[7,1000,950,5,24]);
    if(process.env.BVN_MODE21_FIGHT_SCREENSHOT)await writeFile(process.env.BVN_MODE21_FIGHT_SCREENSHOT,await p.screenshot(),{flag:"wx"});
    await waitBattle(r=>r.garra.child?.frame===30&&!r.garra.child.visible,"Child not retired at F30");
    await waitBattle(r=>ev(r,"garra-remove")?.frame===84&&!r.garra.visible,"Root not retired at F84");
    const {cells,cues}=await p.evaluate(()=>window.__garraProof);
    assert(cells.includes("62/1/1/34/54")&&cells.includes("108/1/296/80/93"),"Signed source cels not drawn");
    assert.deepEqual(cues,[10,8,27,53,6,10].map(id=>[id,"running"]));
    await p.clock.runFor(18000);
    await waitBattle(r=>r.garra.fzqi===100,"Source FZ did not regenerate");
    await press();await waitBattle(r=>ev(r,"garra-summon"),"Second full gauge not admitted");await release();
    const readPause=()=>p.evaluate(()=>window.bvnLocalDuelEvidence.pause);
    const waitPause=async(fn,label)=>{for(let i=0;i<160;i++){const v=await readPause();if(fn(v))return v;await p.clock.runFor(25);}throw Error(label+" "+JSON.stringify(await readPause()).slice(-1200));};
    await p.keyboard.down("Escape");await p.clock.runFor(60);await p.keyboard.up("Escape");await p.clock.runFor(70);
    const pause=await waitPause(v=>v.open&&v.paint?.view==="pause","Pause active Garra");
    const row=(v,key)=>(v.confirm??v.paint).rows.find(r=>r.key===key||r.action===key);
    const pauseTap=async(z,id)=>{assert(z);await pick(z.x+z.width/2,z.y+z.height/2,id);await p.clock.runFor(110);};
    await pauseTap(row(pause,"game-title"),33);await pauseTap(row(await readPause(),"game-title"),34);
    await waitPause(v=>v.titleConfirmOpen&&v.confirm?.rows?.length,"Title confirm");await p.clock.runFor(250);
    await pauseTap(row(await readPause(),"yes"),35);await pauseTap(row(await readPause(),"yes"),36);
    await titleUntil(t=>t.generation>1&&t.titleInput,"Active Garra exit did not return title");
    const count=await p.evaluate(()=>window.__garraProof.cues.length);await p.clock.runFor(3500);assert.equal(await p.evaluate(()=>window.__garraProof.cues.length),count);
    assert(await p.locator("#local-duel-controls").isHidden());
    assert(await p.evaluate(()=>window.bvnLocalDuelEvidence.returnedToTitle));
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({mode:21,defaultEntry:true,physicalP2Touch:true,damage:50,childHit:7,childRemoval:30,rootRemoval:84,actorCells:cells.length,audioCues:cues.length,exitClean:true}));return;
  }
  const move=keyed?"g":"ArrowLeft",attack=keyed?"f":"Numpad1";
  await p.keyboard.down(move);
  stage("walk");
  const walking=await waitBattle(r=>r.p2.pose==="walk"&&Math.abs(r.p1.x-r.p2.x)<=35&&r.p2.x<live.r.p2.x,
    "Actual P2 arrow did not approach P1");
  assert.equal(walking.r.p1.x,live.r.p1.x);
  await p.keyboard.up(move);
  await p.clock.runFor(65);
  await p.keyboard.down(attack);
  stage("hit");
  const hit=await waitBattle(r=>r.p1.hp===980,"P2 physical J did not hit");
  await p.keyboard.up(attack);
  assert.equal(hit.r.p2.hp,1000);
  if(naruto){
    const generation=(await p.evaluate(()=>window.bvnStockTitleEvidence?.generation))??1;
    await p.keyboard.down("Escape");await waitBattle((r,e)=>e.pause?.open,"Real local pause");
    await p.keyboard.up("Escape");
    const option=async(key,kind,id)=>{const {e}=await waitBattle((r,e)=>e.pause?.[kind]?.rows?.some(v=>v.key===key),"Original "+key);
      const b=e.pause[kind].rows.find(v=>v.key===key);await zone(b,id);};
    await option("game-title","paint",81);
    await waitBattle((r,e)=>e.pause?.paint?.focus==="game-title","Focus return title");
    await option("game-title","paint",82);
    await waitBattle((r,e)=>e.pause?.titleConfirmOpen&&e.pause?.confirm?.panelY===150,"Original confirmation opened");
    await option("yes","confirm",83);
    await waitBattle((r,e)=>e.pause?.confirm?.focus==="yes","Focus YES");
    await option("yes","confirm",84);
    await titleUntil(t=>t.generation>generation&&t.phase==="title","Returned to title");
    assert(await p.locator("#local-duel-controls").isHidden());
    console.log(JSON.stringify({narutoEntry:true,keyboardDamage:20,returned:true,originalPortrait:portraitRequests.length}));
  }
  assert.equal(await p.evaluate(()=>window.__bvnMode21SameDocument),true);
  assert.deepEqual(errors,[]);
  if(process.env.BVN_MODE21_FIGHT_SCREENSHOT)
    await writeFile(process.env.BVN_MODE21_FIGHT_SCREENSHOT,await p.screenshot(),{flag:"wx"});
  console.log(JSON.stringify({scope:"stock-mode21-initial-fight",mode:21,sameDocument:true,viewport:[844,390],
    controls:"Chromium simulated touch menu, trusted keyboard seats and P2 combat",sixJobs:true,p2HitDamage:20,...(randomPair?{randomLocks}:{}),...(keyed?{p2Move:move,p2Attack:attack,p2ColdRoute:url.search,oldKeysIgnored:true,p2HitAt:hit.r.tick}: {})}));
  }
}
try{await run();}finally{await browser.close();}
