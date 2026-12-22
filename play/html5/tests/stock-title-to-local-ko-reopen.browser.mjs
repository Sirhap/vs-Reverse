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
  url.searchParams.set("local-ko-reopen","original");
}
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
  assert.deepEqual([map.mode,map.fighters,map.assists,map.mapId],[21,["ichigo","naruto"],["kon","garra"],home?"xianshi":"random"]);
  await p.keyboard.press("ArrowRight");await p.keyboard.press("Numpad1");
  assert.equal((await board()).mapId,home?"xianshi":"random","P2 controlled shared map selection");
  const zone=async(z,id)=>pick(z.x+z.width/2,z.y+z.height/2,id);
  if(!home)await zone(map.mapPaint.hitZones.right,25);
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
    return b?{scope:b.scope,mode:b.mode,bout:b.bout,clockOrigin:b.clockOrigin,clockReceiptKind:b.clockReceiptKind,players:b.players,priorResult:b.priorResult,clockHandoff:b.clockHandoff,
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
  const gap=r=>Math.abs(r.p1.x-r.p2.x);
  const point=async(key,id)=>{
    const b=await p.locator('#local-duel-controls [data-key="'+key+'"]').boundingBox();
    assert(b?.width>0&&b.height>0,"Missing actual touch control "+key);
    return {id,x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2)};
  };
  const down=async points=>cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:await Promise.all(points)});
  const up=()=>cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await down([point("KeyD",31),point("ArrowLeft",32)]);
  const walked=await waitBattle(r=>gap(r)<=45,"Both fighters did not approach");
  await up();await p.clock.runFor(50);
  assert(walked.r.p1.x>live.r.p1.x&&walked.r.p2.x<live.r.p2.x);
  const neutral=r=>r.p1.frame===1&&r.p2.frame===1&&r.p1.actionState===0&&r.p2.actionState===0&&
    !r.frozen&&!r.p1.inAir&&!r.p2.inAir&&!r.p1.j&&!r.p1.left&&!r.p1.right&&!r.p2.left&&!r.p2.right;
  const recover=async()=> (await waitBattle(neutral,"Fighters did not return to neutral")).r;
  const safe=r=>gap(r)>=22&&gap(r)<=47&&r.p1.facing===1&&r.p2.facing===-1;
  const allTicks=new Set();
  async function sweep(round){
  let finalHit;
  const ticks=new Set();
  for(let i=0;i<25;i++){
    let row=await recover();
    for(let k=0;!safe(row)&&k<16;k++){
      // At the east wall a retreat must last long enough to face back
      // without immediately snapping to the same body-push spacing.
      if(gap(row)<22){
        await down([point("KeyA",40+i)]);
        await waitBattle(r=>r.p1.left&&gap(r)>=38,"P1 could not step back from the wall");
      }else if(row.p2.facing!==-1){
        await down([point("ArrowLeft",170+i)]);
        await waitBattle(r=>r.p2.left&&r.p2.facing===-1,"P2 could not face back to P1");
      }else{
        await down([point("KeyD",40+i)]);
        await p.clock.runFor(gap(row)>57?92:35);
      }
      await up();await p.clock.runFor(35);
      row=await recover();
    }
    assert(safe(row),"Expected source grounded J range: "+JSON.stringify({gap:gap(row),p1:row.p1,p2:row.p2,round,hit:i+1}));
    assert.deepEqual([row.p1.hp,row.p2.hp,row.p1.y,row.p2.y,row.round],[1000,1000-40*i,570,570,round]);
    if(round===2&&i===24){
      // Advance the real clock while neutral before the decisive input. A rerun can
      // shift this wait by legitimate callbacks if the natural remainder is zero.
      const offset=Number(process.env.BVN_KO_FINAL_WAIT_MS??200);
      assert(Number.isInteger(offset)&&offset>=0&&offset<=900);
      await p.clock.runFor(offset);
      row=await recover();
    }
    await down([point("KeyJ",80+i)]);
    const admitted=await waitBattle(r=>r.tick>row.tick&&r.p1.admitted===127&&r.p1.j,"Physical J did not enter F127");
    await up();
    const probe=()=>p.evaluate(tick=>{
      const rows=window.bvnLocalDuelEvidence.rows;
      for(let j=rows.length-1;j>=0&&rows[j].tick>=tick;j--)
        if(rows[j].contacts.length)return rows[j];
      return null;
    },admitted.r.tick);
    let hit;
    for(let j=0;j<70&&!hit;j++){hit=await probe();if(!hit)await p.clock.runFor(10);}
    assert(hit,"Grounded J did not hit at input "+(i+1));
    const c=hit.contacts[0];
    assert.deepEqual([c.attacker,c.target,c.kind,c.hpBefore,c.hpAfter,hit.p2.hp],
      ["p1","p2",i===24?"ko":"hit",1000-40*i,960-40*i,960-40*i]);
    assert([131,132].includes(c.sourceFrame)&&!hit.p1.j&&!hit.p2.j&&hit.clockTime>0);
    assert(!allTicks.has(hit.tick),"Duplicate contact receipt");ticks.add(hit.tick);allTicks.add(hit.tick);
    finalHit=hit;
    if(i%5===4)stage("hit "+(i+1)+" timer "+hit.clockTime);
  }
  assert.equal(ticks.size,25);
  assert.deepEqual([finalHit.gamePhase,finalHit.p2.alive,finalHit.result.ko.uiPhase,finalHit.result.ko.actorFrame],
    ["ko-result",false,"delay",1033]);
  const ko=await waitBattle(r=>r.result?.ko?.sourceFrame===155&&r.result.ko.locked,"Missing actual original KO card");
  assert.equal(ko.r.clockTime,finalHit.clockTime);
  assert.equal(await p.evaluate(()=>window.bvnLocalDuelEvidence.resultPaint.koPaint?.frame),155);
  const won=await waitBattle(r=>r.result?.card?.kind==="winner"&&r.result.card.frame===56&&r.result.pose?.frame===963,
    "Normal KO did not reach original winner pose");
  assert.deepEqual([won.r.result.p1Wins,won.r.result.p2Wins,won.r.result.outcome.cause],[round,0,"ko"]);
  return {ko,won};
  }
  await sweep(1);
  const reset=await waitBattle(r=>r.round===2&&!r.sourceActionOpen,"KO did not open a new locked round");
  assert.equal(reset.r.result.nextRound.rootFrame,10);
  await down([point("KeyJ",109)]);await p.clock.runFor(96);await up();
  const next=await waitBattle(r=>r.round===2&&r.sourceActionOpen,"Second round never reopened at F88");
  assert.deepEqual([next.r.p1.hp,next.r.p2.hp,next.r.clockTime,next.r.result.nextRound.rootFrame],[1000,1000,60,88]);
  const proof=await p.evaluate(tick=>{
    const rows=window.bvnLocalDuelEvidence.rows;
    return {thaw:rows.some(r=>r.result?.ko?.sourceFrame===190&&!r.result.ko.locked),
      timeout:rows.some(r=>r.result?.card?.kind==="timeOver"),
      early:rows.some(r=>r.round===2&&r.tick<tick&&r.p1.j),
      leaked:rows.some(r=>r.round===2&&r.tick<tick&&(r.sourceActionOpen||r.p1.admitted))};
  },next.r.tick);
  assert.deepEqual(proof,{thaw:true,timeout:false,early:true,leaked:false});
  const {won:series}=await sweep(2);
  assert.equal(allTicks.size,50);
  assert.deepEqual([series.r.round,series.r.result.card.seat,series.r.result.card.perfect],[2,1,true]);
  const seriesShot=process.env.BVN_MODE21_SERIES_WINNER_SCREENSHOT?await p.screenshot():null;
  const returnView=()=>p.evaluate(()=>{
    const s=window.bvnCharacterSelectEvidence,d=window.bvnLocalDuelEvidence;
    return {s,r:d?.rows?.at(-1),phase:document.querySelector("#duel")?.dataset.selectorPhase,
      hidden:document.querySelector("#local-duel-controls")?.hidden,same:window.__bvnMode21SameDocument};
  });
  await p.keyboard.down("j");
  let handoff;
  for(let i=0;i<720;i++){
    const v=await returnView();
    if(v.phase==="enter"&&v.s?.mode===21&&v.s.verified){handoff=v;break;}
    if(errors.length)throw new Error(errors.join("; "));
    await p.clock.runFor(12);
  }
  assert(handoff,"Native original selector was not rebuilt after 2:0");
  assert(handoff.same&&handoff.hidden&&!handoff.s.inputReady);
  // Original runNext increments bookkeeping before branching to fightFinish.
  // This terminal receipt is not a playable third round.
  assert.deepEqual([handoff.r.round,handoff.r.result.completedRound,handoff.r.result.p1Wins,handoff.r.result.p2Wins],[3,2,2,0]);
  assert(!handoff.r.sourceActionOpen);
  assert(await p.locator("[data-round-start]").isHidden());
  await p.clock.runFor(300);
  assert.equal((await returnView()).s.inputReady,false,"New select unlocked before original 500ms");
  const returned=await boardUntil(r=>r.mode===21&&r.verified&&r.stage==="fighter"&&r.inputReady,
    "New Mode21 select controls never unlocked");
  assert.deepEqual(returned.focus,[0,9]);
  assert.deepEqual(returned.seats.map(r=>[r.frame,r.id,r.hidden]),[[null,null,false],[null,null,false]]);
  await p.keyboard.down("j");await p.clock.runFor(55);
  assert.equal((await board()).seats[0].frame,null,"Held key leaked into rebuilt selector");
  await p.keyboard.up("j");
  assert.equal((await returnView()).r.tick,handoff.r.tick,"Prior battle continued ticking under fresh select");
  const selectShot=process.env.BVN_MODE21_SERIES_RETURN_SCREENSHOT?await p.screenshot():null;
  // Confirm only the pair supported by the signed post-series battle.
  await p.keyboard.down("j");
  const secondP1=await boardUntil(r=>r.seats[0].frame===13,"Fresh P1 Ichigo confirmation missing");
  await p.keyboard.up("j");
  assert.equal(secondP1.seats[0].id,"ichigo");
  assert.equal(secondP1.seats[1].frame,null);
  await p.keyboard.down("Numpad1");
  const secondP2=await boardUntil(r=>r.seats[1].frame===5,"Fresh P2 Naruto confirmation missing");
  await p.keyboard.up("Numpad1");
  assert.equal(secondP2.seats[1].id,"naruto");
  const secondAssist=await boardUntil(r=>r.stage==="assist"&&r.inputReady,"Reopened assist selection never unlocked");
  assert.deepEqual(secondAssist.focus,[0,9]);
  await pick(40,125,157);
  const secondKon=await boardUntil(r=>r.seats[0].frame===5,"Fresh Kon confirmation missing");
  assert.equal(secondKon.seats[0].id,"kon");
  assert.equal(secondKon.seats[1].frame,null);
  await pick(750,125,158);
  const secondGarra=await boardUntil(r=>r.seats[1].frame===5,"Fresh Garra confirmation missing");
  assert.equal(secondGarra.seats[1].id,"garra");
  const secondMap=await boardUntil(r=>r.stage==="map"&&r.inputReady,"Reopened map selection missing");
  assert.deepEqual([secondMap.mode,secondMap.fighters,secondMap.assists,secondMap.mapId],
    [21,["ichigo","naruto"],["kon","garra"],home?"xianshi":"random"]);
  if(!home)await zone(secondMap.mapPaint.hitZones.right,160);
  const secondMapped=await boardUntil(r=>r.mapId==="xianshi","Xianshi was not newly focused");
  await zone(secondMapped.mapPaint.hitZones.center,161);
  const secondLoading=await boardUntil(r=>r.stage==="loading","Reopened loading did not appear");
  assert.deepEqual([secondLoading.mode,secondLoading.loading.completed,secondLoading.selectedMap],[21,0,"xianshi"]);
  const secondReady=await boardUntil(r=>r.loading?.phase==="ready-boundary","Reopened match was missing six real load completions",1100);
  assert.deepEqual(secondReady.events.filter(e=>e.type==="load-complete").map(e=>[e.job.kind,e.job.id]),
    [["fighter","ichigo"],["fighter","naruto"],["assist","kon"],["assist","garra"],["map","xianshi"],["fight-bgm",null]]);
  const freshIntro=await waitBattle((r,e)=>e.bout===2&&r.movie?.id==="ichigo","No fresh bout-2 Ichigo intro");
  assert.deepEqual([freshIntro.e.scope,freshIntro.e.mode,freshIntro.e.clockOrigin,freshIntro.r.clockTime],
    ["stock-mode21-post-series-fight",21,"completed-series-reused",60]);
  assert.deepEqual(freshIntro.e.priorResult,{completedRound:2,p1Wins:2,p2Wins:0});
  assert.equal(freshIntro.e.clockHandoff?.sameClock,true);
  assert.equal(freshIntro.e.clockReceiptKind,"ordinary-ko");
  assert.equal(freshIntro.e.clockHandoff.before.round,3);
  assert.equal(freshIntro.e.clockHandoff.after.round,1);
  await waitBattle((r,e)=>e.bout===2&&r.movie?.id==="naruto","No fresh bout-2 Naruto intro");
  const freshF58=await waitBattle((r,e)=>e.bout===2&&r.origin?.opening?.rootFrame===58,"No fresh native F58");
  assert.equal(freshF58.r.sourceActionOpen,false);
  const remainder=freshIntro.e.clockHandoff.before.renderTimeFrame;
  assert(Number.isInteger(remainder)&&remainder>0&&remainder<31,
    "Natural final KO left no nonzero divider carry; rerun in a fresh context with another legitimate pre-J wait");
  assert.equal(freshIntro.e.clockHandoff.after.renderTimeFrame,remainder);
  const f88=await waitBattle((r,e)=>e.bout===2&&r.origin?.opening?.rootFrame===88,"No fresh native F88 receipt");
  const active=await waitBattle((r,e)=>e.bout===2&&r.stage==="active"&&r.sourceActionOpen,"No fresh active action row after F88");
  assert.deepEqual([active.r.round,active.r.p1.hp,active.r.p2.hp,
    active.r.clockTime,active.r.result.p1Wins,active.r.result.p2Wins],[1,1000,1000,60,0,0]);
  assert(!active.r.p1.j&&!active.r.p2.j&&!active.r.contacts.length);
  assert.equal(active.e.cpu??null,null);
  const decrement=await waitBattle((r,e)=>e.bout===2&&r.clockTime===59,"Reopened clock never counted 60 to 59");
  const eligible=await p.evaluate(({begin,end})=>window.bvnLocalDuelEvidence.rows.filter(r=>
    r.tick>begin&&r.tick<=end&&r.stage==="active"&&r.sourceActionOpen&&r.animation),{begin:f88.r.tick,end:decrement.r.tick});
  assert.equal(eligible.length,31-remainder);
  assert.equal(eligible.at(-1)?.clockTime,59);
  assert.deepEqual(eligible.map(r=>r.countdownDivider),Array.from({length:31-remainder},(_,i)=>(remainder+i+1)%31));
  assert(eligible.slice(0,-1).every(r=>r.clockTime===60));
  assert(eligible.every(r=>!r.p1.j&&!r.p2.j&&r.contacts.length===0));
  await down([point("ArrowLeft",164)]);
  const p2Walk=await waitBattle((r,e)=>e.bout===2&&r.p2.pose==="walk"&&gap(r)<=35&&r.p2.x<active.r.p2.x,
    "Physical P2 could not approach in second bout");
  await up();
  assert.equal(p2Walk.r.p1.x,active.r.p1.x);
  await p.clock.runFor(65);
  await down([point("Numpad1",165)]);
  const strike=await waitBattle((r,e)=>e.bout===2&&r.p1.hp===980,"Physical P2 J did not damage P1 in new bout");
  await up();
  assert.equal(strike.r.p2.hp,1000);
  assert(await p.evaluate(()=>window.bvnLocalDuelEvidence.rows.some(r=>r.contacts?.some(c=>
    c.attacker==="p2"&&c.target==="p1"&&[132,133].includes(c.sourceFrame)&&c.hpAfter===980))));
  assert.equal(await p.evaluate(()=>window.__bvnMode21SameDocument),true);
  assert.deepEqual(errors,[]);
  if(seriesShot)await writeFile(process.env.BVN_MODE21_SERIES_WINNER_SCREENSHOT,seriesShot,{flag:"wx"});
  if(selectShot)await writeFile(process.env.BVN_MODE21_SERIES_RETURN_SCREENSHOT,selectShot,{flag:"wx"});
  if(process.env.BVN_MODE21_REOPEN_HIT_SCREENSHOT)
    await writeFile(process.env.BVN_MODE21_REOPEN_HIT_SCREENSHOT,await p.screenshot(),{flag:"wx"});
  console.log(JSON.stringify({scope:freshIntro.e.scope,mode:21,sameDocument:true,bout:2,scoreReset:[0,0],
    actualTouchHits:allTicks.size,remainder,firstDecrementCallbacks:eligible.length,sixFreshJobs:true,firstClock:60,sourceActionFrame:88,actualP2Damage:20,viewport:[844,390]}));
}finally{await browser.close();}
