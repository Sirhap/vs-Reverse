// Trusted Chromium touch-to-Mode21 with independent original keyboard seats.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {writeFile} from "node:fs/promises";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname));
url.searchParams.set("mode","cpu-cold");
url.searchParams.set("touch-menu","original");
url.searchParams.set("local-results","original");
const stage=label=>{if(process.env.BVN_TRACE_STAGE)console.error(label);};
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
  const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,serviceWorkers:"block"});
  await context.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
  const p=await context.newPage();
  const errors=[];p.on("pageerror",e=>errors.push(e.message));
  const fake=Date.UTC(2026,0,1);
  await p.clock.install({time:fake});await p.clock.pauseAt(fake+1000);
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
    for(let i=0;i<500;i++){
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
  const entry=await boardUntil(r=>r.mode===21,"Missing same-page Mode21");
  assert.equal(entry.inputReady,false);
  assert.equal(await p.evaluate(()=>window.__bvnMode21SameDocument),true);
  assert(await p.locator("[data-round-start]").isHidden());
  stage("selector");
  const initial=await boardUntil(r=>r.verified&&r.inputReady,"Original Mode21 controls never unlocked");
  assert.deepEqual(initial.focus,[0,9]);
  assert.deepEqual(initial.seats.map(seat=>seat.hidden),[false,false]);
  const hitBeforeSelection=await board();
  assert.deepEqual(hitBeforeSelection.seats.map(s=>s.frame),[null,null]);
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
  const ready=await boardUntil(r=>r.loading?.phase==="ready-boundary","Six independent loading jobs did not complete",1100);
  assert.deepEqual(ready.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id]),
    [["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],["map","xianshi"],["fight-bgm",null]]);
  const readBattle=()=>p.evaluate(()=>{
    const b=window.bvnLocalDuelEvidence;
    return b?{scope:b.scope,mode:b.mode,bout:b.bout,clockOrigin:b.clockOrigin,players:b.players,
      cpu:b.cpu,rows:b.rows.slice(-1)}:null;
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
  await p.keyboard.down("ArrowLeft");
  stage("walk");
  const walking=await waitBattle(r=>r.p2.pose==="walk"&&Math.abs(r.p1.x-r.p2.x)<=35&&r.p2.x<live.r.p2.x,
    "Actual P2 arrow did not approach P1");
  assert.equal(walking.r.p1.x,live.r.p1.x);
  await p.keyboard.up("ArrowLeft");
  await p.clock.runFor(65);
  await p.keyboard.down("Numpad1");
  stage("hit");
  const hit=await waitBattle(r=>r.p1.hp===980,"P2 physical J did not hit");
  await p.keyboard.up("Numpad1");
  assert.equal(hit.r.p2.hp,1000);
  assert(hit.r.clockTime>0);
  stage("time-over");
  // Drive the browser's own scheduled animation frames, without modifying game or timer state.
  await p.clock.runFor(Math.max(0,hit.r.clockTime-2)*1000);
  const time=await waitBattle(r=>r.round===1&&r.clockTime===0&&r.result?.card?.kind==="timeOver",
    "Match never reached its own TIME OVER");
  assert.deepEqual([time.r.p1.hp,time.r.p2.hp,time.r.result.p1Wins,time.r.result.p2Wins],[980,1000,0,1]);
  const timeShot=process.env.BVN_MODE21_TIMEOVER_SCREENSHOT?await p.screenshot():null;
  stage("winner");
  const winning=await waitBattle(r=>r.round===1&&r.result?.card?.kind==="winner"&&r.result.card.frame===56,
    "TIME OVER did not reach its original winner pose");
  assert.deepEqual([winning.r.clockTime,winning.r.result.card.seat,winning.r.result.card.perfect],[0,2,true]);
  const winShot=process.env.BVN_MODE21_TIMED_WINNER_SCREENSHOT?await p.screenshot():null;
  stage("round-two");
  const reset=await waitBattle(r=>r.round===2&&!r.sourceActionOpen,"Round 2 did not reset while input was locked");
  assert.deepEqual([reset.r.p1.hp,reset.r.p2.hp,reset.r.clockTime,reset.r.result.p1Wins,reset.r.result.p2Wins],
    [1000,1000,60,0,1]);
  const next=await waitBattle(r=>r.round===2&&r.sourceActionOpen,"Second round never reopened at F88");
  assert.equal(next.r.result.nextRound.rootFrame,88);
  const rows=await p.evaluate(()=>window.bvnLocalDuelEvidence.rows.map(r=>({round:r.round,result:r.result})));
  assert(rows.some(r=>r.round===1&&r.result?.transitionFrame===26),"Original result transition F26 was absent");
  assert(!rows.some(r=>r.round===1&&r.result?.card?.kind==="ko"),"TIME OVER was incorrectly a KO");
  assert.equal(await p.evaluate(()=>window.__bvnMode21SameDocument),true);
  assert.deepEqual(errors,[]);
  if(timeShot)await writeFile(process.env.BVN_MODE21_TIMEOVER_SCREENSHOT,timeShot,{flag:"wx"});
  if(winShot)await writeFile(process.env.BVN_MODE21_TIMED_WINNER_SCREENSHOT,winShot,{flag:"wx"});
  if(process.env.BVN_MODE21_ROUND2_SCREENSHOT)
    await writeFile(process.env.BVN_MODE21_ROUND2_SCREENSHOT,await p.screenshot(),{flag:"wx"});
  console.log(JSON.stringify({scope:"stock-mode21-initial-fight natural TIME OVER",mode:21,sameDocument:true,
    viewport:[844,390],p2HitDamage:20,originalTimerReachedZero:true,winner:2,nextRoundGate:88}));
}finally{await browser.close();}
